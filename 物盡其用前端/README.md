# 物盡其用｜前端展示版

依據《物盡其用最終系統規格書》建立的原生 HTML、CSS、JavaScript 前端。支援 Firebase Authentication Google 登入；登入後由 Cloud Firestore 載入與即時同步物品、社群、借還、私訊和評價資料。Firebase 尚未設定時使用本機展示帳戶。

## 執行方式

先安裝 Firebase 與打包工具並建立前端 bundle：

```powershell
npm install
npm run build
```

然後在這個資料夾啟動靜態伺服器：

```powershell
python -m http.server 8000
```

瀏覽器開啟 `http://localhost:8000`。ES modules 無法直接以 `file://` 執行。

## 啟用真實 Google 登入

1. 在 Firebase Console 建立專案並註冊 Web App。
2. Authentication → Sign-in method → 啟用 Google provider。
3. Authentication → Settings → Authorized domains，加入本機測試網域 `localhost`，以及 GitHub Pages 實際網域（例如 `帳號.github.io`）。
4. 將 Web App 的 `apiKey`、`authDomain`、`projectId`、`appId` 填入 `js/firebase-config.js`，取代 `YOUR_...` 範例值。
5. 在 Firebase Console 為同一個專案建立 Standard 版 `(default)` Cloud Firestore 資料庫，部署本資料夾的 `firestore.rules` 與索引設定。登入後資料會依 UID 儲存；示範資料不會自動匯入正式資料庫。
6. 以 `http://localhost:8000` 或部署後的 HTTPS 網址開啟，再按「使用 Google 帳戶登入」。

目前 `js/firebase-config.js` 指向的專案尚未啟用 Cloud Firestore API，因此 CLI 尚不能列出資料庫或區域；建立／部署資料庫前，需先在該專案啟用 API 並選定資料庫區域。

Web App 設定值是瀏覽器端公開識別資訊；不可放入服務帳戶私鑰。Authentication 會驗證 Google 身分，Firestore Rules 限制個人資料、社群管理、刊登擁有權、對話參與者與借還雙方。私訊使用子集合，其他資料依登入 UID 即時同步。Firestore 尚未啟用時，畫面會顯示連線錯誤，不會把正式帳戶資料悄悄寫進本機展示資料。

## 已完成頁面

- 物品探索：跨社群瀏覽、關鍵字、交流方式、分類、社群與狀態篩選、刊登詳情。
- 社群交流：建立／加入／離開多個社群，建立者可編輯社群、管理成員與分類。
- 我的刊登：依狀態管理，建立與編輯贈送、交換、低價讓出及借出刊登。
- 借還管理：借用請求、出借方接受／婉拒、借入方標記歸還、出借方確認及逾期提示。
- 訊息中心：以刊登為脈絡的會員對會員私訊、未讀標示與訊息搜尋。
- 個人資料：修改顯示名稱與簡介、管理已加入社群、模擬登出與重設示範資料。
- 交流完成後由雙方分別確認、每人限留一則 1–5 星評價。
- 單張 JPG／PNG 照片瀏覽器縮圖，最長邊 960px 並壓縮成 JPEG，限制 350 KiB。
- 響應式桌面、平板及手機版；手機提供底部主要導覽。

## 模組分層

- `js/views.js`：頁面 HTML 呈現。
- `js/app.js`：導覽、表單、對話框與使用者操作協調。
- `js/services/firebaseAuthService.js`：使用 npm `firebase` 套件的 Google Popup 登入／登出。
- `js/services/firestoreRepository.js`：以 UID 隔離個人資料，監聽社群、刊登、對話訊息、借還和評價；使用 Firestore 即時監聽以同步其他會員的更新。
- `firestore.rules`、`firestore.indexes.json`：此網站專用的 prototype Firestore 規則與圖片欄位索引排除設定。
- `dist/app.js`：由 esbuild 打包 Firebase 與前端模組，供靜態網站載入。
- `js/firebase-config.js`：Firebase Web App 公開設定值。
- `js/services/mockAuthService.js`：Firebase 尚未設定時的模擬登入／登出。
- `js/services/mockRepository.js`：資料讀寫、欄位驗證及流程規則。
- `js/data/mockData.js`：展示初始資料。

Firebase Authentication 與 Firestore 均以獨立 adapter 串接；畫面與流程協調程式不直接呼叫 Firestore SDK。此資料夾有自己的 Firebase CLI 專案設定，不會套用工作區根目錄另一個網站的資料庫設定。

## 功能測試

需要 Node.js 20 或更新版本；於本資料夾執行：

```powershell
node --test tests/*.test.js
```

示範帳號只供本機測試兩方交流／借還流程；可在個人資料頁選擇「切換模擬會員」。模擬資料儲存在瀏覽器 localStorage；模擬登入狀態使用 sessionStorage。Firebase 登入狀態由 Firebase SDK 管理。

`tests/fixtures/sample-item.png` 是手動檢查刊登照片壓縮流程用的小型測試圖片。
