import {
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { MockRepository } from "./mockRepository.js";

const clone = (value) => JSON.parse(JSON.stringify(value));
const stable = (value) => JSON.stringify(value, (key, item) =>
  item && typeof item === "object" && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map((name) => [name, item[name]]))
    : item);
const without = (value, keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)));
const isoValue = (value) => value?.toDate ? value.toDate().toISOString() : value;
const recordFrom = (snapshot) => {
  const data = snapshot.data();
  for (const key of ["createdAt", "updatedAt", "lastMessageAt", "startAt", "dueAt", "returnedAt", "cancelledAt"]) {
    if (key in data) data[key] = isoValue(data[key]);
  }
  return { ...data, id: snapshot.id };
};
const compareById = (left, right) => new Map(left.map((row) => [row.id, row]));

export class FirestoreRepository extends MockRepository {
  constructor({ app, user, onChange = () => {}, onError = () => {} }) {
    super(null);
    this.db = getFirestore(app);
    this.uid = user.uid;
    this.onChange = onChange;
    this.onError = onError;
    this.unsubscribers = [];
    this.messageListeners = new Map();
    this.state = {
      user: {
        id: user.uid,
        name: (user.displayName || user.email?.split("@")[0] || "Google 會員").slice(0, 30),
        initial: [...(user.displayName || user.email?.split("@")[0] || "Google 會員")][0],
        photoURL: user.photoURL || "",
        bio: "",
      },
      communities: [],
      listings: [],
      loans: [],
      conversations: [],
      reviews: [],
    };
  }

  async start() {
    const userRef = doc(this.db, "users", this.uid);
    const userSnapshot = await getDoc(userRef);
    const authName = this.state.user.name;
    if (userSnapshot.exists()) {
      const saved = userSnapshot.data();
      this.state.user = { ...this.state.user, ...saved, id: this.uid, name: saved.displayName || authName };
      this.state.user.initial = [...this.state.user.name][0];
    } else {
      await setDoc(userRef, { ...this.#userRecord(), createdAt: serverTimestamp() });
    }

    const initialKeys = ["communities", "listings", "conversations", "lenderLoans", "borrowerLoans", "fromReviews", "toReviews"];
    const initialized = new Set();
    let resolveInitial;
    let rejectInitial;
    let initialSettled = false;
    const initial = new Promise((resolve, reject) => { resolveInitial = resolve; rejectInitial = reject; });
    // Live listeners are required here so members see listings, messages and loan changes from other accounts without refreshing.
    const watch = (key, source, apply) => {
      const unsubscribe = onSnapshot(source, (snapshot) => {
        apply(snapshot);
        initialized.add(key);
        if (!initialSettled && initialized.size === initialKeys.length) {
          initialSettled = true;
          resolveInitial();
        }
        this.onChange();
      }, (error) => {
        this.onError(error);
        if (!initialSettled) {
          initialSettled = true;
          rejectInitial(error);
        }
      });
      this.unsubscribers.push(unsubscribe);
    };

    watch("communities", collection(this.db, "communities"), (snapshot) => {
      this.state.communities = snapshot.docs.map(recordFrom);
    });
    watch("listings", collection(this.db, "listings"), (snapshot) => {
      this.state.listings = snapshot.docs.map(recordFrom);
    });
    watch("conversations", query(collection(this.db, "conversations"), where("participantIds", "array-contains", this.uid)), (snapshot) => {
      const existingMessages = new Map(this.state.conversations.map((row) => [row.id, row.messages || []]));
      this.state.conversations = snapshot.docs.map((entry) => {
        const row = recordFrom(entry);
        row.messages = existingMessages.get(row.id) || row.messages || [];
        row.unread = Number(row.unreadBy?.[this.uid] || 0);
        return row;
      });
      this.#syncMessageListeners();
    });
    watch("lenderLoans", query(collection(this.db, "loans"), where("lenderId", "==", this.uid)), (snapshot) => {
      this.#mergeLoans("lenderId", snapshot);
    });
    watch("borrowerLoans", query(collection(this.db, "loans"), where("borrowerId", "==", this.uid)), (snapshot) => {
      this.#mergeLoans("borrowerId", snapshot);
    });
    watch("fromReviews", query(collection(this.db, "reviews"), where("fromId", "==", this.uid)), (snapshot) => {
      this.#mergeReviews("fromId", snapshot);
    });
    watch("toReviews", query(collection(this.db, "reviews"), where("toId", "==", this.uid)), (snapshot) => {
      this.#mergeReviews("toId", snapshot);
    });

    try {
      await initial;
      return this;
    } catch (error) {
      this.destroy();
      throw error;
    }
  }

  destroy() {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.messageListeners.forEach((unsubscribe) => unsubscribe());
    this.unsubscribers = [];
    this.messageListeners.clear();
  }

  #userRecord() {
    return {
      id: this.uid,
      displayName: this.state.user.name,
      photoURL: this.state.user.photoURL || "",
      bio: this.state.user.bio || "",
      createdAt: this.state.user.createdAt || new Date().toISOString(),
    };
  }

  #mergeLoans(_field, snapshot) {
    const rows = new Map(this.state.loans.map((row) => [row.id, row]));
    snapshot.docs.forEach((entry) => rows.set(entry.id, recordFrom(entry)));
    const ids = new Set(snapshot.docs.map((entry) => entry.id));
    const changedField = _field;
    for (const row of [...rows.values()]) {
      if (row[changedField] === this.uid && !ids.has(row.id)) rows.delete(row.id);
    }
    this.state.loans = [...rows.values()];
  }

  #mergeReviews(field, snapshot) {
    const rows = new Map(this.state.reviews.map((row) => [row.id, row]));
    snapshot.docs.forEach((entry) => rows.set(entry.id, recordFrom(entry)));
    const ids = new Set(snapshot.docs.map((entry) => entry.id));
    for (const row of [...rows.values()]) if (row[field] === this.uid && !ids.has(row.id)) rows.delete(row.id);
    this.state.reviews = [...rows.values()];
  }

  #syncMessageListeners() {
    const activeIds = new Set(this.state.conversations.map((row) => row.id));
    for (const [id, unsubscribe] of this.messageListeners) {
      if (!activeIds.has(id)) { unsubscribe(); this.messageListeners.delete(id); }
    }
    for (const id of activeIds) {
      if (this.messageListeners.has(id)) continue;
      const unsubscribe = onSnapshot(collection(this.db, "conversations", id, "messages"), (snapshot) => {
        const row = this.state.conversations.find((entry) => entry.id === id);
        if (!row) return;
        row.messages = snapshot.docs.map(recordFrom).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
        this.onChange();
      }, this.onError);
      this.messageListeners.set(id, unsubscribe);
    }
  }

  async #persistDiff(before, after) {
    const batch = writeBatch(this.db);
    let writes = 0;
    const syncCollection = (name, oldRows, newRows, transform = (row) => row, updateTransform = (row) => without(row, ["id", "createdAt"])) => {
      const oldMap = compareById(oldRows);
      const newMap = compareById(newRows);
      for (const [id] of oldMap) if (!newMap.has(id)) { batch.delete(doc(this.db, name, id)); writes += 1; }
      for (const [id, row] of newMap) {
        if (!oldMap.has(id) || stable(oldMap.get(id)) !== stable(row)) {
          const ref = doc(this.db, name, id);
          if (!oldMap.has(id)) batch.set(ref, { ...transform(row), createdAt: serverTimestamp() });
          else batch.set(ref, updateTransform(row), { merge: true });
          writes += 1;
        }
      }
    };

    syncCollection("communities", before.communities, after.communities);
    syncCollection("listings", before.listings, after.listings);
    syncCollection("loans", before.loans, after.loans, (row) => ({
      ...row,
      startAt: serverTimestamp(),
      dueAt: Timestamp.fromDate(new Date(row.dueAt)),
    }), (row) => ({
      ...without(row, ["id", "createdAt"]),
      startAt: Timestamp.fromDate(new Date(row.startAt)),
      dueAt: Timestamp.fromDate(new Date(row.dueAt)),
    }));
    syncCollection("reviews", before.reviews, after.reviews);

    const oldConversations = compareById(before.conversations);
    const newConversations = compareById(after.conversations);
    for (const [id] of oldConversations) if (!newConversations.has(id)) { batch.delete(doc(this.db, "conversations", id)); writes += 1; }
    for (const [id, conversation] of newConversations) {
      const oldConversation = oldConversations.get(id);
      const toStoredConversation = (row) => ({
        ...without(row, ["messages", "unread"]),
        unreadBy: row.unreadBy || {},
        lastMessageAt: row.messages?.at(-1)?.createdAt || row.lastMessageAt || "",
      });
      const stored = toStoredConversation(conversation);
      const oldMessages = compareById(oldConversation?.messages || []);
      const newMessages = compareById(conversation.messages || []);
      let hasNewMessage = false;
      for (const [messageId] of newMessages) if (!oldMessages.has(messageId)) hasNewMessage = true;
      if (!oldConversation || stable(toStoredConversation(oldConversation)) !== stable(stored)) {
        const ref = doc(this.db, "conversations", id);
        if (!oldConversation) batch.set(ref, { ...stored, createdAt: serverTimestamp() });
        else {
          const update = without(stored, ["id", "createdAt"]);
          if (hasNewMessage) update.lastMessageAt = serverTimestamp();
          batch.set(ref, update, { merge: true });
        }
        writes += 1;
      }
      for (const [messageId] of oldMessages) {
        if (!newMessages.has(messageId)) {
          batch.delete(doc(this.db, "conversations", id, "messages", messageId));
          writes += 1;
        }
      }
      for (const [messageId, message] of newMessages) {
        if (!oldMessages.has(messageId) || stable(oldMessages.get(messageId)) !== stable(message)) {
          const ref = doc(this.db, "conversations", id, "messages", messageId);
          if (!oldMessages.has(messageId)) batch.set(ref, { ...message, createdAt: serverTimestamp() });
          else batch.set(ref, without(message, ["id", "createdAt"]), { merge: true });
          writes += 1;
        }
      }
    }

    if (stable(before.user) !== stable(after.user)) {
      batch.set(doc(this.db, "users", this.uid), without(this.#userRecord(), ["id", "createdAt"]), { merge: true });
      writes += 1;
    }
    if (writes) await batch.commit();
  }

  async #mutate(method, args) {
    const before = this.snapshot();
    try {
      const result = MockRepository.prototype[method].apply(this, args);
      await this.#persistDiff(before, this.snapshot());
      return result;
    } catch (error) {
      this.state = before;
      this.onChange();
      throw error;
    }
  }

  async updateProfile(...args) { return this.#mutate("updateProfile", args); }
  async saveListing(...args) { return this.#mutate("saveListing", args); }
  async updateListingStatus(...args) { return this.#mutate("updateListingStatus", args); }
  async confirmExchange(...args) { return this.#mutate("confirmExchange", args); }
  async createCommunity(input) {
    const before = this.snapshot();
    const created = MockRepository.prototype.createCommunity.call(this, input);
    const row = this.state.communities.find((entry) => entry.id === created.id);
    row.createdAt = new Date().toISOString();
    try { await this.#persistDiff(before, this.snapshot()); return clone(row); }
    catch (error) { this.state = before; throw error; }
  }
  async joinCommunity(...args) { return this.#mutate("joinCommunity", args); }
  async leaveCommunity(...args) { return this.#mutate("leaveCommunity", args); }
  async updateCommunity(...args) { return this.#mutate("updateCommunity", args); }
  async addCategory(...args) { return this.#mutate("addCategory", args); }
  async removeMember(...args) { return this.#mutate("removeMember", args); }
  async respondLoan(...args) { return this.#mutate("respondLoan", args); }
  async cancelLoan(...args) { return this.#mutate("cancelLoan", args); }
  async confirmCancelLoan(...args) { return this.#mutate("confirmCancelLoan", args); }
  async markReturned(...args) { return this.#mutate("markReturned", args); }
  async confirmReturned(...args) { return this.#mutate("confirmReturned", args); }
  async startConversation(listingId) {
    const listing = this.listing(listingId);
    if (!listing) throw new Error("找不到此刊登。");
    if (!this.isMember(listing.communityId)) throw new Error("請先加入刊登所屬社群再開始交流。");
    if (listing.ownerId === this.uid) throw new Error("這是自己的刊登。");
    const participants = [this.uid, listing.ownerId].sort();
    const conversationId = `${listingId}__${participants.join("__")}`;
    const existing = this.state.conversations.find((row) => row.id === conversationId);
    if (existing) return clone(existing);
    const before = this.snapshot();
    const conversation = {
      id: conversationId,
      listingId,
      communityId: listing.communityId,
      participantIds: participants,
        participantNames: { [this.uid]: this.state.user.name, [listing.ownerId]: listing.ownerName },
      otherId: listing.ownerId,
      otherName: listing.ownerName,
      unreadBy: {},
      unread: 0,
      messages: [],
      status: "open",
      createdAt: new Date().toISOString(),
    };
    this.state.conversations.unshift(conversation);
    try {
      await this.#persistDiff(before, this.snapshot());
      return clone(conversation);
    } catch (error) {
      this.state = before;
      throw error;
    }
  }

  async requestLoan(listingId, dueAt) {
    const listing = this.listing(listingId);
    if (!listing || listing.offerType !== "loan" || listing.status !== "available") throw new Error("目前無法提出這筆借用請求。");
    if (!this.isMember(listing.communityId)) throw new Error("請先加入刊登所屬社群。");
    if (listing.ownerId === this.uid) throw new Error("不能向自己提出借用請求。");
    const due = new Date(dueAt);
    if (Number.isNaN(due.getTime()) || due <= new Date()) throw new Error("預計歸還日必須晚於今天。");
    if (this.state.loans.some((row) => row.listingId === listingId && ["requested", "active", "return_pending_confirmation"].includes(row.status))) throw new Error("此物品已有進行中的借用紀錄。");
    const before = this.snapshot();
    const conversationId = `${listingId}__${[this.uid, listing.ownerId].sort().join("__")}`;
    let conversation = this.state.conversations.find((row) => row.id === conversationId);
    if (!conversation) {
      conversation = {
        id: conversationId, listingId, communityId: listing.communityId,
        participantIds: [this.uid, listing.ownerId].sort(), otherId: listing.ownerId,
        participantNames: { [this.uid]: this.state.user.name, [listing.ownerId]: listing.ownerName },
        otherName: listing.ownerName, unreadBy: {}, unread: 0, messages: [], status: "open",
        createdAt: new Date().toISOString(),
      };
      this.state.conversations.unshift(conversation);
    }
    const row = {
      id: crypto.randomUUID(), listingId, lenderId: listing.ownerId, lenderName: listing.ownerName,
      borrowerId: this.uid, borrowerName: this.state.user.name, communityId: listing.communityId,
      conversationId, startAt: new Date().toISOString(), dueAt: due.toISOString(),
      status: "requested", returnConfirmations: [],
    };
    this.state.loans.unshift(row);
    try {
      await this.#persistDiff(before, this.snapshot());
      return clone(row);
    } catch (error) {
      this.state = before;
      throw error;
    }
  }

  async sendMessage(conversationId, text) {
    const conversation = this.state.conversations.find((row) => row.id === conversationId);
    if (!conversation || !conversation.participantIds.includes(this.uid)) throw new Error("無權存取此對話。");
    const value = text.trim();
    if (!value || value.length > 1000) throw new Error("訊息需為 1–1,000 個字。");
    const before = this.snapshot();
    conversation.messages.push({
      id: crypto.randomUUID(), senderId: this.uid, senderName: this.state.user.name,
      text: value, createdAt: new Date().toISOString(),
    });
    const recipientId = conversation.participantIds.find((id) => id !== this.uid);
    conversation.unreadBy = { ...(conversation.unreadBy || {}), [recipientId]: Number(conversation.unreadBy?.[recipientId] || 0) + 1 };
    conversation.unread = 0;
    try { await this.#persistDiff(before, this.snapshot()); }
    catch (error) { this.state = before; throw error; }
  }

  async markConversationRead(id) {
    const conversation = this.state.conversations.find((row) => row.id === id);
    if (!conversation || !conversation.participantIds.includes(this.uid)) return;
    const before = this.snapshot();
    conversation.unreadBy = { ...(conversation.unreadBy || {}), [this.uid]: 0 };
    conversation.unread = 0;
    await this.#persistDiff(before, this.snapshot());
  }

  async submitReview(input) {
    const before = this.snapshot();
    MockRepository.prototype.submitReview.call(this, input);
    const row = this.state.reviews.at(-1);
    row.id = `${input.referenceId}__${this.uid}`;
    try { await this.#persistDiff(before, this.snapshot()); return clone(row); }
    catch (error) { this.state = before; throw error; }
  }
}
