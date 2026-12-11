export const CURRENT_USER = { id: "u_lin", name: "林珮甄", initial: "林", email: "lin.demo@example.test", bio: "喜歡讓好物找到下一位主人。" };
const daysFromNow = (days, hour=12) => { const d=new Date(); d.setDate(d.getDate()+days); d.setHours(hour,0,0,0); return d.toISOString(); };
export const SEED_DATA = {
  user: { ...CURRENT_USER },
  communities: [
    {id:"c_campus", name:"校園好物交流", icon:"🌿", description:"讓校園裡的好物找到下一位主人，分享、交換，也一起減少浪費。", location:"中央大學", createdBy:"u_manager", members:["u_lin","u_manager","u_chen","u_hsu","u_wang"], categories:["居家生活","生活家電","3C 數位","運動戶外","書籍文具","家具收納"]},
    {id:"c_heqing", name:"青禾租屋生活圈", icon:"🏠", description:"青禾及周邊租屋住戶的生活物品交流社群。", location:"青禾租屋社區", createdBy:"u_lin", members:["u_lin","u_chen","u_wang"], categories:["居家生活","廚房用品","家具收納","生活家電"]},
    {id:"c_book", name:"二手書交換社", icon:"📚", description:"讓讀過的書繼續旅行，找到喜歡它的讀者。", location:"校園社團", createdBy:"u_manager", members:["u_lin","u_manager","u_hsu"], categories:["教科書","文學","工具書","語言學習"]},
    {id:"c_riverside", name:"河畔共居交流站", icon:"🪴", description:"河畔社區住戶一起分享日常用品與生活經驗。", location:"河畔租屋社區", createdBy:"u_wang", members:["u_wang","u_hsu"], categories:["居家生活","廚房用品","運動戶外"]}
  ],
  listings: [
    {id:"l_lamp",ownerId:"u_chen",ownerName:"陳同學",communityId:"c_campus",category:"生活家電",title:"IKEA 可調式閱讀檯燈",description:"使用約一年，功能正常，附原廠燈泡。整理房間釋出，希望讓它繼續陪伴下一位讀者。",offerType:"sale",price:250,exchangeWanted:"",condition:"良好",locationText:"校園附近面交",status:"available",emoji:"💡",tone:1,createdAt:daysFromNow(-1)},
    {id:"l_cup",ownerId:"u_hsu",ownerName:"許同學",communityId:"c_campus",category:"居家生活",title:"手作陶瓷小花杯",description:"搬家整理，送給喜歡手作小物的你。杯身完整，約 300 ml。",offerType:"give",price:null,exchangeWanted:"",condition:"良好",locationText:"校園圖書館附近",status:"available",emoji:"☕",tone:2,createdAt:daysFromNow(-2)},
    {id:"l_mat",ownerId:"u_wang",ownerName:"王同學",communityId:"c_campus",category:"運動戶外",title:"Decathlon 瑜珈墊 6mm",description:"短期借用，需一起約定歸還日期。已清潔收納，歡迎私訊詢問。",offerType:"loan",price:null,exchangeWanted:"",condition:"良好",locationText:"校園活動中心",status:"reserved",emoji:"🧘",tone:3,createdAt:daysFromNow(-2)},
    {id:"l_desk",ownerId:"u_chen",ownerName:"陳同學",communityId:"c_heqing",category:"家具收納",title:"實木小邊桌・九成新",description:"希望交換收納籃或小型層架，桌面約 45 × 35 cm。",offerType:"exchange",price:null,exchangeWanted:"收納籃或小型層架",condition:"近全新",locationText:"青禾管理室附近",status:"available",emoji:"🪑",tone:4,createdAt:daysFromNow(-3)},
    {id:"l_camera",ownerId:"u_wang",ownerName:"王同學",communityId:"c_campus",category:"3C 數位",title:"Canon 底片相機・含背帶",description:"快門正常，附背帶，適合底片攝影入門。",offerType:"sale",price:600,exchangeWanted:"",condition:"良好",locationText:"校園正門附近",status:"available",emoji:"📷",tone:5,createdAt:daysFromNow(-4)},
    {id:"l_projector",ownerId:"u_lin",ownerName:"林珮甄",communityId:"c_campus",category:"生活家電",title:"迷你投影機",description:"適合居家觀影與簡報，短期借用中。",offerType:"loan",price:null,exchangeWanted:"",condition:"良好",locationText:"校園管理學院附近",status:"reserved",emoji:"📽️",tone:3,createdAt:daysFromNow(-13)},{id:"l_tripod",ownerId:"u_wang",ownerName:"王同學",communityId:"c_campus",category:"3C 數位",title:"相機腳架（輕便款）",description:"輕便三腳架，短期借用，約定歸還日。",offerType:"loan",price:null,exchangeWanted:"",condition:"良好",locationText:"校園正門附近",status:"available",emoji:"📷",tone:4,createdAt:daysFromNow(-3)},{id:"l_lantern",ownerId:"u_wang",ownerName:"王同學",communityId:"c_campus",category:"生活家電",title:"露營小燈可借用",description:"輕便充電式小燈，短期借用，請約定歸還日。",offerType:"loan",price:null,exchangeWanted:"",condition:"良好",locationText:"校園活動中心附近",status:"available",emoji:"🏮",tone:4,createdAt:daysFromNow(-3)},{id:"l_plant",ownerId:"u_lin",ownerName:"林珮甄",communityId:"c_heqing",category:"居家生活",title:"好照顧的虎尾蘭一盆",description:"窗邊就能長得很好，附素色陶盆。希望接手的人能好好照顧它。",offerType:"give",price:null,exchangeWanted:"",condition:"良好",locationText:"青禾社區交誼廳",status:"available",emoji:"🪴",tone:2,createdAt:daysFromNow(-1)},
    {id:"l_book",ownerId:"u_hsu",ownerName:"許同學",communityId:"c_book",category:"工具書",title:"設計思考入門（第二版）",description:"有少量畫線，不影響閱讀；歡迎同學接手。",offerType:"give",price:null,exchangeWanted:"",condition:"尚可",locationText:"校園人文大樓",status:"available",emoji:"📖",tone:3,createdAt:daysFromNow(-5)},
    {id:"l_thermos",ownerId:"u_lin",ownerName:"林珮甄",communityId:"c_campus",category:"居家生活",title:"保溫瓶 500ml",description:"日常使用，已清潔消毒，瓶蓋完整。",offerType:"give",price:null,exchangeWanted:"",condition:"良好",locationText:"校園管理學院",status:"reserved",emoji:"🫖",tone:1,createdAt:daysFromNow(-6),exchangeConfirmations:[],participantIds:["u_lin","u_hsu"]},
    {id:"l_box",ownerId:"u_chen",ownerName:"陳同學",communityId:"c_heqing",category:"家具收納",title:"透明收納盒（兩入）",description:"搬家整理，狀況良好，方便收納衣物。",offerType:"give",price:null,exchangeWanted:"",condition:"良好",locationText:"青禾租屋社區",status:"completed",emoji:"🧺",tone:4,createdAt:daysFromNow(-10),participantIds:["u_chen","u_lin"],exchangeConfirmations:["u_chen","u_lin"]}
  ],
  loans: [
    {id:"loan_due",listingId:"l_mat",lenderId:"u_wang",lenderName:"王同學",borrowerId:"u_lin",borrowerName:"林珮甄",communityId:"c_campus",startAt:daysFromNow(-4),dueAt:daysFromNow(2),status:"active",returnConfirmations:[]},
    {id:"loan_overdue",listingId:"l_projector",lenderId:"u_lin",lenderName:"林珮甄",borrowerId:"u_chen",borrowerName:"陳同學",communityId:"c_campus",startAt:daysFromNow(-12),dueAt:daysFromNow(-2),status:"active",returnConfirmations:[]},
    {id:"loan_requested",listingId:"l_lantern",lenderId:"u_wang",lenderName:"王同學",borrowerId:"u_hsu",borrowerName:"許同學",communityId:"c_campus",startAt:daysFromNow(1),dueAt:daysFromNow(8),status:"requested",returnConfirmations:[]},
    {id:"loan_returned",listingId:"l_projector",lenderId:"u_lin",lenderName:"林珮甄",borrowerId:"u_chen",borrowerName:"陳同學",communityId:"c_campus",startAt:daysFromNow(-24),dueAt:daysFromNow(-15),returnedAt:daysFromNow(-16),status:"returned",returnConfirmations:["u_lin","u_chen"]}
  ],
  conversations: [
    {id:"conv_thermos",listingId:"l_thermos",communityId:"c_campus",participantIds:["u_lin","u_hsu"],otherId:"u_hsu",otherName:"許同學",unread:1,messages:[{id:"m1",senderId:"u_hsu",senderName:"許同學",text:"你好，想確認保溫瓶的瓶蓋有沒有漏水？",createdAt:daysFromNow(0,9)},{id:"m2",senderId:"u_lin",senderName:"林珮甄",text:"沒有漏水喔，我已經清潔好了。",createdAt:daysFromNow(0,9)},{id:"m3",senderId:"u_hsu",senderName:"許同學",text:"太好了，請問明天下午方便在圖書館附近面交嗎？",createdAt:daysFromNow(0,10)}]},
    {id:"conv_lamp",listingId:"l_lamp",communityId:"c_campus",participantIds:["u_lin","u_chen"],otherId:"u_chen",otherName:"陳同學",unread:0,messages:[{id:"m4",senderId:"u_chen",senderName:"陳同學",text:"檯燈功能正常，燈泡也會一起附上。",createdAt:daysFromNow(-1,15)}]},
    {id:"conv_plant",listingId:"l_plant",communityId:"c_heqing",participantIds:["u_lin","u_wang"],otherId:"u_wang",otherName:"王同學",unread:0,messages:[{id:"m5",senderId:"u_wang",senderName:"王同學",text:"想請問虎尾蘭適合放在室內嗎？",createdAt:daysFromNow(-1,12)}]}
  ],
  reviews: []
};
export const DISPLAY_NAMES = {u_lin:"林珮甄",u_manager:"周管理員",u_chen:"陳同學",u_hsu:"許同學",u_wang:"王同學"};
