/**
 * 婚禮互動網頁與報到系統 — GitHub Pages 前端設定檔 (config.js)
 *
 * 部署方式：
 * 1. 將 gas/Code.gs 部署為 Google Apps Script「網頁應用程式」（執行身分：我、存取權限：所有人）
 * 2. 將取得的 https://script.google.com/macros/s/xxxx/exec 網址貼到下方 GAS_API_URL
 * 3. 若留空，網頁會自動以「離線彩排預覽模式」運行，方便在正式串接前直接展示與測試
 */
window.WEDDING_CONFIG = {
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbyE8cJwkClhz-rp5ZdsuTzLfCT2QdgXsIALFhbUGMyjPNCko-LOU_Iw2zQImUesVr7zuA/exec'
};
