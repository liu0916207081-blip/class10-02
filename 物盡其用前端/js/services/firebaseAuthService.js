import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";

export class FirebaseAuthService {
  static create(config) {
    const app = initializeApp(config);
    return new FirebaseAuthService(getAuth(app), app);
  }

  constructor(auth, app) {
    this.auth = auth;
    this.app = app;
  }

  getCurrentUser() {
    return this.auth.currentUser;
  }

  onAuthStateChanged(callback, onError) {
    return onAuthStateChanged(this.auth, callback, onError);
  }

  async signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(this.auth, provider);
    return result.user;
  }

  async signOut() {
    await signOut(this.auth);
  }
}
