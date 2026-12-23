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

## 🔗 婚禮各端入口參數

假設 GitHub Pages 網址為 `BASE_URL`：
- **賓客互動與報到頁**：`BASE_URL?view=guest`（專屬 QR 可加 `&guest=G001`）
- **紅毯大螢幕投影頁**：`BASE_URL?view=screen`
- **收禮桌防呆輸入頁**：`BASE_URL?view=reception`（預設密碼 `8888`）
- **新娘專屬安心儀表板**：`BASE_URL?view=bride`（預設密碼 `5201314`）
- **主持人與系統後台**：`BASE_URL?view=admin`（預設密碼 `admin2026`）
