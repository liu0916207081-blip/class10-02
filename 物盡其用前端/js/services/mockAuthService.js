const AUTH_KEY="wu-jin-qi-yong-demo-auth";
export class MockAuthService{
 constructor(storage=globalThis.sessionStorage){this.storage=storage;const stored=this.#read();this.userId=stored&&stored!=="signed-out"?stored:"u_lin";this.active=stored!=="signed-out"}
 #read(){try{return this.storage?.getItem(AUTH_KEY)||null}catch{return null}}
 getCurrentUser(){return this.active?{uid:this.userId,provider:"google.com",isMock:true}:null}
 async signInWithGoogle(userId="u_lin"){if(!["u_lin","u_manager","u_chen","u_hsu","u_wang"].includes(userId))throw Error("無法使用這個模擬帳號。");this.userId=userId;this.active=true;try{this.storage?.setItem(AUTH_KEY,userId)}catch{}return this.getCurrentUser()}
 async signOut(){this.active=false;try{this.storage?.setItem(AUTH_KEY,"signed-out")}catch{}}
}
