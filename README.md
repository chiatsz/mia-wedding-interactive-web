# 💒 婚禮互動網頁與報到系統（GitHub Pages + GAS + Google Sheets）

一套專為婚禮現場設計的免費無伺服器互動網頁與報到系統，採 **GitHub Pages 靜態前端 + Google Apps Script (GAS) JSON API + Google Sheets 資料庫 + Google Drive 雲端相簿** 分離架構：

- **前端放 GitHub Pages**：乾淨網址、無 Google 頂部警告橫幅、手機原生支援拍貼機鏡頭 (`getUserMedia`) 與照片下載、LINE 分享更美觀。
- **後端放 GAS + Google Sheets**：只需貼上單一支 `gas/Code.gs`，自動建立 12 張工作表、內建 `LockService` 併發保護、照片直存 Google Drive 共享資料夾，並由每日排程自動寄出一週年時光膠囊 Email。

---

## 🏗️ 系統架構與檔案結構

```text
.
├── index.html                   # GitHub Pages 靜態前端入口
├── styles.css                   # 婚禮設計系統樣式（香檳金 × 奶油白 × 大螢幕深色舞台）
├── app.js                       # 四大模組互動邏輯（含零 CORS GAS API 串接＋離線彩排模式）
├── config.js                    # 設定 GAS_API_URL 連線網址
├── gas/
│   ├── Code.gs                  # Google Apps Script 後端（doGet / doPost JSON API + 試算表初始化 + 排程寄信）
│   └── appsscript.json          # GAS 專案設定檔（台北時區、Sheets/Drive/Mail 權限）
├── deploy-2-files/              # 備用：若不經 GitHub Pages、想純用 GAS 託管的 2 檔貼上版
├── .github/workflows/pages.yml  # 推送 main 分支自動發佈 GitHub Pages
└── DEPLOYMENT_GUIDE.md          # 詳細操作與婚禮現場實戰說明
```

---

## 🚀 快速上線步驟（GitHub Pages + GAS 分離部署）

### 1. 部署後端 API（Google Sheets + GAS，只需 1 個檔案）
1. 建立空白 [Google 試算表](https://sheets.new)，點選 **「擴充功能 → Apps Script」**。
2. 將 `gas/Code.gs` 完整貼入 `程式碼.gs` 並存檔。
3. 執行函式 **`setupWeddingWorkbook`**，自動建立 12 張工作表、範例資料與 Google Drive 共享相簿資料夾。
4. 點擊右上角 **「部署 → 新增部署作業 → 網頁應用程式」**：
   - 執行身分：**我**
   - 誰可以存取：**所有人**
5. 複製部署網址 `https://script.google.com/macros/s/xxxx/exec`。
6. 回到試算表重整頁面，點選上方選單 **`💒 婚禮系統管理 → 啟用「一週年時光膠囊」每日自動寄信排程`**。

### 2. 串接前端並發佈到 GitHub Pages
1. 打開 [`config.js`](./config.js)，將剛剛複製的 GAS 網址填入 `GAS_API_URL`。
2. 將本專案推送到你的 GitHub Repository（`main` 分支）。
3. 在 GitHub Repo 的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**，即自動發佈至 `https://<你的帳號>.github.io/<Repo名稱>/`！

> 💡 **免改程式碼快速測試串接**：即使 `config.js` 留空，也可以直接在網址列帶入 `?api=你的GAS網址` 測試連線。

---

## 🔌 GAS JSON API 介面規格（供外包或二次開發參考）

前端透過 `POST` 呼叫 `GAS_API_URL`，使用 `Content-Type: text/plain;charset=utf-8` 避開瀏覽器 CORS `OPTIONS` 預檢，Body 格式為：

```json
{
  "action": "checkInGuest",
  "payload": { "guestId": "G001", "title": "新郎大學室友", "avatar": "shiba" }
}
```

支援的 `action` 清單：

| 模組 | `action` | 說明 |
| :--- | :--- | :--- |
| 系統初始化 | `ping` / `getPublicSettings` / `getInitialBundle` | 測試連線、讀取婚禮公開設定與初始資料包 |
| 模組一（禮金） | `getBrideDashboardData` / `getReceptionData` / `recordGift` | 新娘安心儀表板統計、收禮桌名單查詢、防呆寫入禮金 |
| 模組二（迎賓） | `checkInGuest` / `cheerForTeam` / `getBigScreenFeed` | 賓客報到（客製角色、男／女方陣營、桌次圖與歡迎詞）、男女方聲勢集氣、大螢幕即時資料流 |
| 模組三（互動） | `completeQuest` / `postWallMessage` / `getQuizStatus` / `submitQuizAnswer` / `hostControlQuiz` | 尋寶任務完成、祝福彈幕牆、快問快答搶答與主持人控制 |
| 模組四（紀念） | `uploadPhotoBoothImage` / `submitTimeCapsule` | 拍貼合成照上傳 Google Drive 共享相簿、封存一週年時光膠囊 |
| 後台設定 | `updateWeddingSettings` | 更新新人姓名、婚期、尾款目標金額等設定 |

---

## 🔗 婚禮各控台獨立專頁網址

每個角色與後台管理功能皆已拆分為獨立頁面，彼此隔離、無跨角色干擾（假設 GitHub Pages 網址為 `BASE_URL` = `https://chiatsz.github.io/mia-wedding-interactive-web/`）：

### 一、現場四大角色獨立專頁＋控台總入口
| 控台專頁 | 獨立網址 | 使用對象／預設密碼 |
| :--- | :--- | :--- |
| 🎀 賓客報到與互動專頁 | `BASE_URL/index.html`（個人 QR 可加 `?guest=G001`） | 印在迎賓立牌／桌卡（純賓客視角，無後台按鈕） |
| 🧧 收禮桌防呆輸入專頁 | `BASE_URL/reception.html` | 招待平板（預設密碼 `8888`） |
| 👰 新娘專屬安心儀表板 | `BASE_URL/bride.html` | 新娘手機（預設密碼 `5201314`） |
| ✨ 紅毯大螢幕投影專頁 | `BASE_URL/screen.html` | 宴會廳投影機／主螢幕 |
| 💒 工作人員控台總入口 | `BASE_URL/portal.html` | 新人與總招待書籤入口（整合所有控台連結） |

### 二、管理後台八大獨立控台專頁（預設密碼 `admin2026`，同瀏覽器免重登）
| 後台控台 | 獨立網址 | 功能說明 |
| :--- | :--- | :--- |
| 📊 後台總覽與連線 | `BASE_URL/admin.html` | 即時數據總覽、GAS API 測試連線、QR 網址 |
| 👥 賓客名單管理控台 | `BASE_URL/admin-guests.html` | 賓客增刪改、Excel 批量貼上匯入、專屬連結 |
| 🧧 禮金帳冊對帳控台 | `BASE_URL/admin-gifts.html` | 禮金明細、喜餅補寄結案、匯出 Excel CSV |
| 🪑 桌次與座位圖控台 | `BASE_URL/admin-tables.html` | 桌次歡迎詞管理、即時 SVG 座位平面圖編輯 |
| 🧭 尋寶任務管理控台 | `BASE_URL/admin-quests.html` | 破冰任務、點數、徽章、拍照與通關密語設定 |
| ⚡ 快問快答主持控台 | `BASE_URL/admin-quiz.html` | 主持人現場遙控器與題庫增刪改 |
| 💬 祝福牆審核控台 | `BASE_URL/admin-messages.html` | 祝福留言審核、一鍵隱藏／恢復上牆／刪除 |
| ⚙️ 設定・相簿與膠囊 | `BASE_URL/admin-settings.html` | 婚禮資訊、尾款目標、三組密碼、相簿與膠囊 |

> 🧪 若想在單一頁面快速切換所有視角彩排測試，可開啟 `BASE_URL/preview.html`。

