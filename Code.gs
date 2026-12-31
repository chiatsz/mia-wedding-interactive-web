/**
 * ============================================================================
 * 婚禮互動網頁與報到系統 — Google Apps Script 後端 (Code.gs)
 * ============================================================================
 * 涵蓋四大模組：
 * 1. 禮金即時確認與安心儀表板（新娘專屬儀表板 + 收禮桌防呆輸入）
 * 2. 專屬迎賓與即時報到系統（紅毯大螢幕連動 + 數位座位導航）
 * 3. 婚禮任務與點數闖關機制（破冰尋寶 + 即時排行榜 + 祝福彈幕牆 + 新人快問快答）
 * 4. 數位紀念品與延續性互動（拍貼機濾鏡上傳雲端相簿 + 一週年時光膠囊自動寄信）
 *
 * 使用方式：
 * 1. 建立一個空白的 Google 試算表，點擊「擴充功能 -> Apps Script」
 * 2. 貼上 Code.gs 與 Index.html（若用模組化版則加上 Styles.html 與 App.html）
 * 3. 執行 setupWeddingWorkbook()（或重整試算表後點選上方選單「💒 婚禮系統 -> 一鍵初始化工作表」）
 * 4. 點擊右上角「部署 -> 新增部署作業 -> 網頁應用程式」，權限選「所有人」即可啟用！
 */

// ----------------------------------------------------------------------------
// 工作表名稱常數
// ----------------------------------------------------------------------------
const SHEETS = {
  SETTINGS: 'Settings',
  TABLES: 'Tables',
  GUESTS: 'Guests',
  GIFTS: 'Gifts',
  QUESTS: 'Quests',
  QUEST_LOGS: 'QuestLogs',
  MESSAGES: 'Messages',
  QUIZ_QUESTIONS: 'QuizQuestions',
  QUIZ_STATE: 'QuizState',
  QUIZ_ANSWERS: 'QuizAnswers',
  PHOTOS: 'Photos',
  TIME_CAPSULES: 'TimeCapsules'
};

// ----------------------------------------------------------------------------
// Google Sheets 自訂選單
// ----------------------------------------------------------------------------
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('💒 婚禮系統管理')
      .addItem('1️⃣ 一鍵初始化所有工作表與範例資料', 'setupWeddingWorkbook')
      .addItem('2️⃣ 建立 Google Drive 婚禮共享相簿資料夾', 'setupWeddingPhotoFolder')
      .addItem('3️⃣ 啟用「一週年時光膠囊」每日自動寄信排程', 'setupTimeCapsuleTrigger')
      .addSeparator()
      .addItem('✉️ 立即測試發送今日到期之時光膠囊信件', 'sendScheduledTimeCapsules')
      .addToUi();
  } catch (e) {
    // 非試算表綁定情境時略過
  }
}

// ----------------------------------------------------------------------------
// 網頁應用程式入口 (doGet / doPost) — 同時支援：
// 1. GitHub Pages 靜態前端呼叫 GAS JSON API（零 CORS 預檢架構）
// 2. 直接由 GAS 託管 Index.html
// ----------------------------------------------------------------------------
function doGet(e) {
  const params = (e && e.parameter) || {};

  // 模式 A：作為 GitHub Pages 的 JSON API 呼叫（例如 ?action=getBigScreenFeed）
  if (params.action) {
    try {
      const payload = params.payload ? JSON.parse(params.payload) : params;
      const data = dispatchApiAction_(params.action, payload);
      return jsonOutput_({ ok: true, data: data });
    } catch (err) {
      return jsonOutput_({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  }

  // 模式 B：若 Apps Script 專案內有 Index.html，則直接渲染網頁；否則回傳 API 狀態
  try {
    const template = HtmlService.createTemplateFromFile('Index');
    template.initialView = params.view || 'guest';
    template.initialGuestId = params.guest || '';
    template.appUrl = getWebAppUrl_();

    const settings = getPublicSettings();
    const pageTitle = (settings.coupleNames || '張琮岱 & 廖美雅') + ' 婚禮互動與報到系統';

    return template
      .evaluate()
      .setTitle(pageTitle)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (noHtmlErr) {
    return jsonOutput_({
      ok: true,
      service: 'Wedding Interactive System GAS API',
      mode: 'API_ONLY',
      hint: '後端 API 運作正常！請將此部署網址填入 GitHub Pages 前端的 config.js (GAS_API_URL)。'
    });
  }
}

/**
 * 接收來自 GitHub Pages 的 POST JSON 請求
 * 前端請使用 Content-Type: text/plain;charset=utf-8 以避免瀏覽器 CORS OPTIONS 預檢
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const action = body.action;
    const payload = body.payload;

    if (!action) {
      throw new Error('缺少 action 參數');
    }

    const data = dispatchApiAction_(action, payload);
    return jsonOutput_({ ok: true, data: data });
  } catch (err) {
    return jsonOutput_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function dispatchApiAction_(action, payload) {
  switch (action) {
    case 'ping':
      return { pong: true, time: new Date().toISOString() };
    case 'getPublicSettings':
      return getPublicSettings();
    case 'getInitialBundle':
      return getInitialBundle(typeof payload === 'string' ? payload : (payload && payload.guestId) || '');
    case 'verifyRolePassword':
      return verifyRolePassword(payload && payload.role, payload && payload.password);
    case 'getBrideDashboardData':
      return getBrideDashboardData(typeof payload === 'string' ? payload : (payload && payload.password) || '');
    case 'getReceptionData':
      return getReceptionData(typeof payload === 'string' ? payload : (payload && payload.password) || '');
    case 'recordGift':
      return recordGift(payload || {});
    case 'checkInGuest':
      return checkInGuest(payload || {});
    case 'cheerForTeam':
      return cheerForTeam(payload || {});
    case 'getBigScreenFeed':
      return getBigScreenFeed();
    case 'completeQuest':
      return completeQuest(payload || {});
    case 'postWallMessage':
      return postWallMessage(payload || {});
    case 'getQuizStatus':
      return getQuizStatus(typeof payload === 'string' ? payload : (payload && payload.guestId) || '');
    case 'submitQuizAnswer':
      return submitQuizAnswer(payload || {});
    case 'hostControlQuiz':
      return hostControlQuiz(payload || {});
    case 'uploadPhotoBoothImage':
      return uploadPhotoBoothImage(payload || {});
    case 'submitTimeCapsule':
      return submitTimeCapsule(payload || {});
    case 'updateWeddingSettings':
      return updateWeddingSettings(payload || {});
    case 'adminGetOverview':
      return adminGetOverview(typeof payload === 'string' ? payload : (payload && payload.password) || '');
    case 'adminSaveGuest':
      return adminSaveGuest(payload || {});
    case 'adminDeleteGuest':
      return adminDeleteGuest(payload || {});
    case 'adminBulkImportGuests':
      return adminBulkImportGuests(payload || {});
    case 'adminSaveTable':
      return adminSaveTable(payload || {});
    case 'adminDeleteTable':
      return adminDeleteTable(payload || {});
    case 'adminSaveQuest':
      return adminSaveQuest(payload || {});
    case 'adminDeleteQuest':
      return adminDeleteQuest(payload || {});
    case 'adminSaveQuizQuestion':
      return adminSaveQuizQuestion(payload || {});
    case 'adminDeleteQuizQuestion':
      return adminDeleteQuizQuestion(payload || {});
    case 'adminModerateMessage':
      return adminModerateMessage(payload || {});
    case 'adminManageGift':
      return adminManageGift(payload || {});
    case 'adminDeletePhoto':
      return adminDeletePhoto(payload || {});
    default:
      throw new Error('未知的 API action: ' + action);
  }
}

function jsonOutput_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 供 HtmlService 模板引入子檔案（如 Styles.html、App.html）
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

let _reqWebAppUrl_ = null;
function getWebAppUrl_() {
  if (_reqWebAppUrl_ !== null) return _reqWebAppUrl_;
  try {
    _reqWebAppUrl_ = ScriptApp.getService().getUrl() || '';
  } catch (e) {
    _reqWebAppUrl_ = '';
  }
  return _reqWebAppUrl_;
}

// ----------------------------------------------------------------------------
// 一鍵初始化所有 Google Sheets 工作表與範例資料
// ----------------------------------------------------------------------------
function setupWeddingWorkbook() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('請將此 Apps Script 綁定於 Google 試算表中，或先建立試算表後再執行。');
  }

  const today = new Date();
  const weddingDate = Utilities.formatDate(today, 'Asia/Taipei', 'yyyy-MM-dd');
  const nextYear = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
  const anniversaryDate = Utilities.formatDate(nextYear, 'Asia/Taipei', 'yyyy-MM-dd');

  const schemas = [
    {
      name: SHEETS.SETTINGS,
      headers: ['Key', 'Value', 'Description'],
      rows: [
        ['coupleNames', '張琮岱 & 廖美雅', '新人姓名顯示'],
        ['coupleMonogram', '岱♥雅', '婚禮縮寫徽章'],
        ['groomName', '張琮岱', '新郎姓名'],
        ['brideName', '廖美雅', '新娘姓名'],
        ['weddingDate', weddingDate, '婚禮日期 (YYYY-MM-DD)'],
        ['anniversaryDate', anniversaryDate, '一週年時光膠囊自動寄信日 (YYYY-MM-DD)'],
        ['venueName', '幸福花苑宴會廳', '婚宴場地名稱'],
        ['targetGiftAmount', '680000', '尾款目標金額（新台幣）'],
        ['bridePassword', '5201314', '新娘安心儀表板密碼'],
        ['receptionPassword', '8888', '收禮桌人員密碼'],
        ['adminPassword', 'admin2026', '主持人與後台密碼'],
        ['groomCheers', '180', '男方親友（琮岱戰隊）集氣聲勢分數'],
        ['brideCheers', '160', '女方親友（美雅戰隊）集氣聲勢分數'],
        ['coupleEmail', Session.getActiveUser().getEmail() || 'couple@example.com', '一週年時光膠囊收件信箱（多組以逗號分隔）'],
        ['driveFolderId', '', '共享拍貼相簿的 Google Drive 資料夾 ID（留空自動建立）'],
        ['driveFolderUrl', '', '共享拍貼相簿的 Google Drive 公開連結']
      ]
    },
    {
      name: SHEETS.TABLES,
      headers: ['TableId', 'TableName', 'Zone', 'PosX', 'PosY', 'Seats', 'WelcomeMessage'],
      rows: [
        ['T0', '主桌', '中央前方', 50, 22, 12, '最親愛的家人們，謝謝您們一路以來的栽培與祝福，今天有您們見證琮岱與美雅的幸福，是我們最珍貴的禮物！'],
        ['T1', '琮岱摯友桌', '左側前排', 22, 40, 10, '琮岱的大學同窗與麻吉們！從宿舍宵夜吃到今天喝喜酒，今晚不醉不歸，記得幫男方親友衝聲勢！'],
        ['T2', '美雅閨蜜桌', '右側前排', 78, 40, 10, '美雅最愛的姊妹們！謝謝妳們陪我挑婚紗、聽我碎念，今天妳們都是全場最美，快幫女方戰隊集氣！'],
        ['T3', '設計研發戰友桌', '左側中排', 22, 60, 10, '感謝各位神隊友在籌備婚禮期間罩著進度，今天完全不用開會，安心享受大餐與遊戲！'],
        ['T4', '新郎球友熱血桌', '右側中排', 78, 60, 10, '週六早上七點的球場兄弟們，今天不用跑快攻，但快問快答跟聲勢大比拚一定要拿第一名！'],
        ['T5', '旅行同好桌', '左側後排', 22, 80, 10, '一起看過極光、追過櫻花的旅伴們，我們人生的新旅程今天正式啟航，謝謝你們來祝福！'],
        ['T6', '家族歡聚桌', '右側後排', 78, 80, 10, '親愛的叔叔阿姨與表兄弟姊妹們，好久不見！歡迎盡情享用佳餚，等下敬酒見！']
      ]
    },
    {
      name: SHEETS.GUESTS,
      headers: ['GuestId', 'Name', 'PhoneLast3', 'TableId', 'Side', 'Title', 'Avatar', 'CheckedIn', 'CheckInTime', 'Points', 'Badges', 'Note'],
      rows: [
        ['G001', '張志明', '318', 'T1', 'groom', '新郎大學室友', 'shiba|crown|sparkle|bowtie|sky', false, '', 150, '初來乍到', '吃素'],
        ['G002', '林佳穎', '902', 'T2', 'bride', '新娘頭號閨蜜', 'cat|flowerCrown|hearts|pearl|rose', true, new Date().toISOString(), 420, '初來乍到,祝福大使', ''],
        ['G003', '王大衛', '455', 'T3', 'groom', '神隊友工程師', 'penguin|partyHat|sunglasses|champagne|mint', true, new Date().toISOString(), 310, '初來乍到', ''],
        ['G004', '陳雅婷', '771', 'T2', 'bride', '伴娘團軍師', 'bunny|heartBand|smile|bouquet|peach', true, new Date().toISOString(), 530, '初來乍到,鷹眼偵探', ''],
        ['G005', '黃柏翰', '209', 'T4', 'groom', '三分球神射手', 'bear|beret|glasses|bowtie|gold', false, '', 0, '', '攜伴1位'],
        ['G006', '吳佩珊', '614', 'T1', 'bride', '社團學姊', 'fox|crown|sparkle|pearl|rose', true, new Date().toISOString(), 260, '初來乍到', '需兒童椅'],
        ['G007', '周子豪', '883', 'T5', 'groom', '冰島旅伴攝影師', 'shiba|beret|sunglasses|champagne|sky', false, '', 0, '', ''],
        ['G008', '蔡宜蓁', '126', 'T3', 'bride', '美雅設計夥伴', 'cat|flowerCrown|smile|bouquet|peach', false, '', 0, '', ''],
        ['G009', '許家豪', '540', 'T4', 'groom', '籃球隊長', 'bear|partyHat|sparkle|bowtie|gold', false, '', 0, '', ''],
        ['G010', '鄭曉嵐', '397', 'T6', 'bride', '表妹小幫手', 'bunny|heartBand|hearts|pearl|rose', true, new Date().toISOString(), 180, '初來乍到', '']
      ]
    },
    {
      name: SHEETS.GIFTS,
      headers: ['GiftId', 'Timestamp', 'GuestId', 'GuestName', 'Amount', 'Method', 'IsGroupGift', 'GroupMembers', 'NeedShipCake', 'CakeTaken', 'StaffName', 'Note'],
      rows: [
        ['GF-1001', new Date(Date.now() - 2400000).toISOString(), 'G002', '林佳穎', 6600, '現金', false, '', false, true, '招待小芸', ''],
        ['GF-1002', new Date(Date.now() - 1800000).toISOString(), 'G003', '王大衛', 3600, '現金', false, '', false, true, '招待小芸', ''],
        ['GF-1003', new Date(Date.now() - 1200000).toISOString(), 'G004', '陳雅婷', 12000, '現金', true, '陳雅婷、李小美、周琪琪', true, false, '招待阿哲', '寄至新竹市光復路'],
        ['GF-1004', new Date(Date.now() - 600000).toISOString(), 'G006', '吳佩珊', 6000, '現金', false, '', false, true, '招待阿哲', '']
      ]
    },
    {
      name: SHEETS.QUESTS,
      headers: ['QuestId', 'Title', 'Description', 'Points', 'BadgeName', 'RequirePhoto', 'SecretCode'],
      rows: [
        ['Q01', '與新娘爸爸合照', '找到今日最帥氣的岳父大人合照留念，上傳照片即完成！', 200, '岳父認證', true, ''],
        ['Q02', '上傳一道最愛的菜色', '拍下今天婚宴你最驚豔的一道料理並分享給大家！', 120, '婚宴美食家', true, ''],
        ['Q03', '找到戴貝雷帽的招待', '全場尋找戴著貝雷帽的神秘招待，向他索取今日通關密語！', 250, '鷹眼偵探', false, 'LOVE2026'],
        ['Q04', '同桌乾杯大合照', '與同桌親友舉杯合影，記錄最歡樂的瞬間！', 180, '氣氛擔當', true, ''],
        ['Q05', '留下你的祝福彈幕', '前往祝福留言牆發送一則祝福登上大螢幕。', 100, '祝福大使', false, ''],
        ['Q06', '封存一週年時光膠囊', '寫下給一年後新人的一句話，送出未來的驚喜。', 150, '時光旅人', false, '']
      ]
    },
    {
      name: SHEETS.QUEST_LOGS,
      headers: ['LogId', 'Timestamp', 'GuestId', 'GuestName', 'QuestId', 'QuestTitle', 'Points', 'PhotoUrl', 'Note'],
      rows: [
        ['QL-101', new Date(Date.now() - 1500000).toISOString(), 'G002', '林佳穎', 'Q05', '留下你的祝福彈幕', 100, '', '系統自動記錄'],
        ['QL-102', new Date(Date.now() - 900000).toISOString(), 'G004', '陳雅婷', 'Q03', '找到戴貝雷帽的招待', 250, '', '密語驗證通過']
      ]
    },
    {
      name: SHEETS.MESSAGES,
      headers: ['MsgId', 'Timestamp', 'GuestId', 'GuestName', 'TableName', 'Content', 'PhotoUrl', 'Approved'],
      rows: [
        ['M-101', new Date(Date.now() - 1600000).toISOString(), 'G002', '林佳穎', '美雅閨蜜桌', '美雅今天美到發光！琮岱要一輩子寵愛她喔！💕', '', true],
        ['M-102', new Date(Date.now() - 1100000).toISOString(), 'G003', '王大衛', '設計研發戰友桌', '恭喜琮岱跟美雅正式部署人生 2.0，幸福永無 Bug！🥂', '', true],
        ['M-103', new Date(Date.now() - 500000).toISOString(), 'G004', '陳雅婷', '美雅閨蜜桌', '從伴娘席看你們交換誓詞真的太感動了，百年好合！✨', '', true]
      ]
    },
    {
      name: SHEETS.QUIZ_QUESTIONS,
      headers: ['QuestionIndex', 'Question', 'OptionA', 'OptionB', 'OptionC', 'OptionD', 'CorrectIndex', 'TimeLimitSec', 'Story'],
      rows: [
        [1, '張琮岱和廖美雅第一次單獨約會是在哪裡？', '陽明山看夜景', '信義區獨立書店咖啡廳', '淡水老街吃阿給', '台南牛肉湯排隊現場', 1, 20, '兩人在咖啡廳原本約下午兩點，結果聊到打烊還捨不得走！'],
        [2, '去日本自由行時，琮岱在京都做出哪件讓美雅笑到流淚的事？', '把抹茶粉當芥末', '搭錯新幹線去到岡山', '對著小鹿鞠躬被追了三條街', '行李箱密碼忘記在車站開鎖', 2, 20, '原本想紳士地跟小鹿打招呼，結果口袋裡的鹿仙貝直接暴露！'],
        [3, '兩人吵架時，通常是誰先開口破冰求和？', '琮岱端出微糖微冰珍奶', '美雅傳超可愛貓咪貼圖', '剪刀石頭布決定', '通常五分鐘就忘記在吵什麼', 0, 20, '沒有一杯珍奶解決不了的事，如果有，就再加一份雞排！'],
        [4, '琮岱求婚那天，戒指原本藏在什麼意想不到的地方？', '提拉米蘇蛋糕裡', '相機鏡頭蓋裡面', '露營帳篷的星光燈串裡', '美雅最愛的小說書頁挖空處', 2, 20, '在宜蘭滿天星空的營地裡，一拉開燈串，戒盒就閃閃發亮地垂了下來！']
      ]
    },
    {
      name: SHEETS.QUIZ_STATE,
      headers: ['State', 'CurrentQuestionIndex', 'StartedAtMs', 'UpdatedAt'],
      rows: [
        ['WAITING', 1, 0, new Date().toISOString()]
      ]
    },
    {
      name: SHEETS.QUIZ_ANSWERS,
      headers: ['Timestamp', 'GuestId', 'GuestName', 'QuestionIndex', 'SelectedIndex', 'IsCorrect', 'Score'],
      rows: []
    },
    {
      name: SHEETS.PHOTOS,
      headers: ['PhotoId', 'Timestamp', 'GuestName', 'FrameStyle', 'DriveUrl', 'ThumbUrl'],
      rows: []
    },
    {
      name: SHEETS.TIME_CAPSULES,
      headers: ['CapsuleId', 'Timestamp', 'GuestName', 'Relation', 'Message', 'AnniversaryDate', 'Sent', 'SentTime'],
      rows: [
        ['TC-101', new Date(Date.now() - 800000).toISOString(), '林佳穎', '新娘閨蜜', '一週年快樂！希望你們還像今天一樣，每天睡前都有說不完的廢話和大笑！', anniversaryDate, false, '']
      ]
    }
  ];

  schemas.forEach(function (schema) {
    let sheet = ss.getSheetByName(schema.name);
    if (!sheet) {
      sheet = ss.insertSheet(schema.name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
      sheet.getRange(1, 1, 1, schema.headers.length)
        .setBackground('#3D2E27')
        .setFontColor('#FAF7F2')
        .setFontWeight('bold');
      sheet.setFrozenRows(1);

      if (schema.rows.length > 0) {
        sheet.getRange(2, 1, schema.rows.length, schema.headers.length).setValues(schema.rows);
      }
      sheet.autoResizeColumns(1, schema.headers.length);
    }
  });

  // 自動建立共享雲端相簿資料夾
  setupWeddingPhotoFolder();

  return { ok: true, message: '已完成 12 張婚禮工作表初始化與範例資料建立！' };
}

/**
 * 自動建立並綁定婚禮共享拍貼相簿的 Google Drive 資料夾
 */
function setupWeddingPhotoFolder() {
  const settingsMap = getSettingsMap_();
  let folderId = settingsMap.driveFolderId;

  if (folderId) {
    try {
      const existing = DriveApp.getFolderById(folderId);
      return { ok: true, folderId: existing.getId(), folderUrl: existing.getUrl() };
    } catch (e) {
      // 資料夾不存在則重新建立
    }
  }

  const couple = settingsMap.coupleNames || '婚禮';
  const folderName = '💒 ' + couple + ' 婚禮共享雲端相簿';
  const folder = DriveApp.createFolder(folderName);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  setSettingValue_('driveFolderId', folder.getId());
  setSettingValue_('driveFolderUrl', folder.getUrl());

  return { ok: true, folderId: folder.getId(), folderUrl: folder.getUrl() };
}

/**
 * 建立每日執行的時光膠囊自動寄信排程（早上 09:00 台北時間檢查）
 */
function setupTimeCapsuleTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'sendScheduledTimeCapsules') {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('sendScheduledTimeCapsules')
    .timeBased()
    .everyDays(1)
    .atHour(9)
    .create();

  return { ok: true, message: '已啟用每日 09:00 自動檢查並寄出一週年時光膠囊信件！' };
}

// ============================================================================
// 公開設定與系統初始化 API
// ============================================================================
function getPublicSettings() {
  const map = getSettingsMap_();
  return {
    coupleNames: map.coupleNames || '張琮岱 & 廖美雅',
    coupleMonogram: map.coupleMonogram || '岱♥雅',
    groomName: map.groomName || '張琮岱',
    brideName: map.brideName || '廖美雅',
    weddingDate: map.weddingDate || '',
    anniversaryDate: map.anniversaryDate || '',
    venueName: map.venueName || '幸福花苑宴會廳',
    targetGiftAmount: Number(map.targetGiftAmount || 680000),
    driveFolderUrl: map.driveFolderUrl || '',
    webAppUrl: getWebAppUrl_()
  };
}

function getInitialBundle(guestId) {
  const settingsMap = getSettingsMap_();
  const settings = getPublicSettings();
  const tables = readTableObjects_(SHEETS.TABLES);
  const guests = readTableObjects_(SHEETS.GUESTS);
  const quests = readTableObjects_(SHEETS.QUESTS);
  const questLogs = readTableObjects_(SHEETS.QUEST_LOGS);
  const messages = readTableObjects_(SHEETS.MESSAGES).filter(function (m) {
    return m.Approved !== false && String(m.Approved).toLowerCase() !== 'false';
  });
  const photos = readTableObjects_(SHEETS.PHOTOS);
  const quiz = getQuizStatus(guestId || '');

  let currentGuest = null;
  if (guestId) {
    currentGuest = guests.find(function (g) { return g.GuestId === guestId; }) || null;
  }

  return {
    settings: settings,
    tables: tables,
    guests: guests.map(sanitizeGuestPublic_),
    currentGuest: currentGuest ? sanitizeGuestPublic_(currentGuest) : null,
    quests: quests,
    questLogs: questLogs,
    messages: messages.slice(-60).reverse(),
    photos: photos.slice(-30).reverse(),
    leaderboard: buildLeaderboard_(guests),
    teamBattle: buildTeamBattle_(guests, settingsMap),
    quiz: quiz,
    timeCapsuleCount: readTableObjects_(SHEETS.TIME_CAPSULES).length
  };
}

// ============================================================================
// 模組一：禮金即時確認與安心儀表板
// ============================================================================
function verifyRolePassword(role, password) {
  const map = getSettingsMap_();
  const keyByRole = {
    bride: 'bridePassword',
    reception: 'receptionPassword',
    admin: 'adminPassword'
  };
  const key = keyByRole[role];
  if (!key) return { ok: false, message: '無效的權限角色' };

  const expected = String(map[key] || '').trim();
  const actual = String(password || '').trim();
  // 新娘或收禮桌登入成功時回傳 OK（admin 密碼也可通行）
  if (actual === expected || actual === String(map.adminPassword || '').trim()) {
    return { ok: true };
  }
  return { ok: false, message: '密碼不正確，請重新輸入' };
}

function getBrideDashboardData(password) {
  const auth = verifyRolePassword('bride', password);
  if (!auth.ok) throw new Error(auth.message);

  const settings = getPublicSettings();
  const gifts = readTableObjects_(SHEETS.GIFTS);
  const guests = readTableObjects_(SHEETS.GUESTS);

  let totalAmount = 0;
  let groupGiftCount = 0;
  let needShipCakeCount = 0;
  let cashTotal = 0;
  let transferTotal = 0;

  gifts.forEach(function (g) {
    const amt = Number(g.Amount || 0);
    totalAmount += amt;
    if (toBool_(g.IsGroupGift)) groupGiftCount++;
    if (toBool_(g.NeedShipCake)) needShipCakeCount++;
    if (String(g.Method) === '轉帳') {
      transferTotal += amt;
    } else {
      cashTotal += amt;
    }
  });

  const target = Number(settings.targetGiftAmount || 680000);
  const progressPct = target > 0 ? Math.min(100, Math.round((totalAmount / target) * 1000) / 10) : 0;
  const remaining = Math.max(0, target - totalAmount);
  const checkedInCount = guests.filter(function (g) { return toBool_(g.CheckedIn); }).length;

  return {
    totalAmount: totalAmount,
    targetAmount: target,
    progressPct: progressPct,
    remainingAmount: remaining,
    reachedTarget: totalAmount >= target,
    giftCount: gifts.length,
    averageGift: gifts.length > 0 ? Math.round(totalAmount / gifts.length) : 0,
    groupGiftCount: groupGiftCount,
    needShipCakeCount: needShipCakeCount,
    cashTotal: cashTotal,
    transferTotal: transferTotal,
    checkedInCount: checkedInCount,
    totalGuestCount: guests.length,
    recentGifts: gifts.slice(-25).reverse(),
    updatedAt: new Date().toISOString()
  };
}

function getReceptionData(password) {
  const auth = verifyRolePassword('reception', password);
  if (!auth.ok) throw new Error(auth.message);

  const guests = readTableObjects_(SHEETS.GUESTS);
  const tables = readTableObjects_(SHEETS.TABLES);
  const gifts = readTableObjects_(SHEETS.GIFTS);

  const tableNameMap = {};
  tables.forEach(function (t) { tableNameMap[t.TableId] = t.TableName; });

  const giftedGuestIds = {};
  gifts.forEach(function (gf) {
    if (gf.GuestId) giftedGuestIds[gf.GuestId] = Number(gf.Amount || 0);
  });

  const enrichedGuests = guests.map(function (g) {
    return {
      GuestId: g.GuestId,
      Name: g.Name,
      PhoneLast3: String(g.PhoneLast3 || ''),
      TableId: g.TableId,
      TableName: tableNameMap[g.TableId] || g.TableId,
      CheckedIn: toBool_(g.CheckedIn),
      Note: g.Note || '',
      RecordedGiftAmount: giftedGuestIds[g.GuestId] || 0
    };
  });

  const totalAmount = gifts.reduce(function (acc, g) { return acc + Number(g.Amount || 0); }, 0);

  return {
    guests: enrichedGuests,
    tables: tables,
    recentGifts: gifts.slice(-20).reverse(),
    totalAmount: totalAmount,
    giftCount: gifts.length
  };
}

function recordGift(payload) {
  const auth = verifyRolePassword('reception', payload.password);
  if (!auth.ok) throw new Error(auth.message);

  const amount = Number(payload.amount || 0);
  const guestName = String(payload.guestName || '').trim();
  if (!guestName) throw new Error('請輸入賓客姓名');
  if (!amount || amount <= 0) throw new Error('請輸入正確的禮金金額');

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.GIFTS);
    const giftId = 'GF-' + (1000 + sheet.getLastRow());
    const nowIso = new Date().toISOString();

    sheet.appendRow([
      giftId,
      nowIso,
      payload.guestId || 'WALKIN',
      guestName,
      amount,
      payload.method || '現金',
      Boolean(payload.isGroupGift),
      String(payload.groupMembers || '').trim(),
      Boolean(payload.needShipCake),
      Boolean(payload.cakeTaken),
      String(payload.staffName || '收禮人員').trim(),
      String(payload.note || '').trim()
    ]);

    return {
      ok: true,
      giftId: giftId,
      timestamp: nowIso,
      reception: getReceptionData(payload.password)
    };
  });
}

// ============================================================================
// 模組二：專屬迎賓與即時報到系統
// ============================================================================
function checkInGuest(payload) {
  const guestId = String(payload.guestId || '').trim();
  const guestName = String(payload.guestName || '').trim();
  const title = String(payload.title || '婚禮貴賓').trim();
  const avatar = String(payload.avatar || 'shiba|crown|sparkle|bowtie|rose').trim();
  const side = String(payload.side || 'groom').trim() === 'bride' ? 'bride' : 'groom';

  if (!guestId && !guestName) {
    throw new Error('請選擇您的姓名或輸入賓客名稱');
  }

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.GUESTS);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const col = indexMap_(headers);

    let targetRowIdx = -1;
    for (let i = 1; i < data.length; i++) {
      if (guestId && String(data[i][col.GuestId]) === guestId) {
        targetRowIdx = i;
        break;
      }
      if (!guestId && guestName && String(data[i][col.Name]).trim() === guestName) {
        targetRowIdx = i;
        break;
      }
    }

    const nowIso = new Date().toISOString();
    let finalGuestId = guestId;

    if (targetRowIdx === -1) {
      // 現場臨時報到賓客，自動建立資料（依表頭順序組裝以相容舊表）
      finalGuestId = 'G' + String(data.length + 100).slice(-3);
      const defaultTable = payload.tableId || 'T6';
      const newObj = {
        GuestId: finalGuestId,
        Name: guestName,
        PhoneLast3: String(payload.phoneLast3 || ''),
        TableId: defaultTable,
        Side: side,
        Title: title,
        Avatar: avatar,
        CheckedIn: true,
        CheckInTime: nowIso,
        Points: 50,
        Badges: '初來乍到',
        Note: '現場報到'
      };
      const newRow = headers.map(function (h) { return newObj[h] !== undefined ? newObj[h] : ''; });
      sheet.appendRow(newRow);
    } else {
      const rowNum = targetRowIdx + 1;
      const alreadyCheckedIn = toBool_(data[targetRowIdx][col.CheckedIn]);
      const currentPoints = Number(data[targetRowIdx][col.Points] || 0);
      const currentBadges = String(data[targetRowIdx][col.Badges] || '');
      const updatedPoints = alreadyCheckedIn ? currentPoints : currentPoints + 50;
      const updatedBadges = addBadge_(currentBadges, '初來乍到');

      const updatedRow = data[targetRowIdx].slice();
      if (col.Side !== undefined) updatedRow[col.Side] = side;
      updatedRow[col.Title] = title;
      updatedRow[col.Avatar] = avatar;
      updatedRow[col.CheckedIn] = true;
      updatedRow[col.CheckInTime] = nowIso;
      updatedRow[col.Points] = updatedPoints;
      updatedRow[col.Badges] = updatedBadges;
      sheet.getRange(rowNum, 1, 1, updatedRow.length).setValues([updatedRow]);
      finalGuestId = String(data[targetRowIdx][col.GuestId]);
    }

    return getInitialBundle(finalGuestId);
  });
}

/**
 * 男女方親友聲勢大比拚：集氣應援 (+10 陣營聲勢)
 */
function cheerForTeam(payload) {
  const side = String(payload.side || 'groom') === 'bride' ? 'bride' : 'groom';
  const amount = Math.min(50, Math.max(5, Number(payload.amount || 10)));
  const guestId = String(payload.guestId || '').trim();

  return withLock_(function () {
    const key = side === 'bride' ? 'brideCheers' : 'groomCheers';
    const map = getSettingsMap_();
    const nextVal = Number(map[key] || 0) + amount;
    setSettingValue_(key, String(nextVal));

    if (guestId) {
      addPointsAndBadgeToGuest_(guestId, 5, side === 'bride' ? '女方應援團' : '男方應援團');
    }

    const guests = readTableObjects_(SHEETS.GUESTS);
    const updatedMap = getSettingsMap_();
    return {
      ok: true,
      side: side,
      added: amount,
      teamBattle: buildTeamBattle_(guests, updatedMap)
    };
  });
}

/**
 * 供紅毯大螢幕輪詢的即時資料流（報到歡迎動畫 + 彈幕祝福牆 + 排行榜 + 男女方聲勢大比拚 + 快問快答）
 */
function getBigScreenFeed() {
  const settingsMap = getSettingsMap_();
  const settings = getPublicSettings();
  const guests = readTableObjects_(SHEETS.GUESTS);
  const tables = readTableObjects_(SHEETS.TABLES);
  const messages = readTableObjects_(SHEETS.MESSAGES).filter(function (m) {
    return m.Approved !== false && String(m.Approved).toLowerCase() !== 'false';
  });
  const photos = readTableObjects_(SHEETS.PHOTOS);

  const tableNameMap = {};
  tables.forEach(function (t) { tableNameMap[t.TableId] = t.TableName; });

  const recentCheckIns = guests
    .filter(function (g) { return toBool_(g.CheckedIn) && g.CheckInTime; })
    .map(function (g) {
      return {
        GuestId: g.GuestId,
        Name: g.Name,
        Side: String(g.Side || 'groom') === 'bride' ? 'bride' : 'groom',
        Title: g.Title || '婚禮貴賓',
        Avatar: g.Avatar || 'shiba|crown|sparkle|bowtie|rose',
        TableId: g.TableId,
        TableName: tableNameMap[g.TableId] || g.TableId,
        CheckInTime: String(g.CheckInTime)
      };
    })
    .sort(function (a, b) {
      return new Date(b.CheckInTime).getTime() - new Date(a.CheckInTime).getTime();
    })
    .slice(0, 15);

  return {
    settings: settings,
    checkedInCount: guests.filter(function (g) { return toBool_(g.CheckedIn); }).length,
    totalGuestCount: guests.length,
    recentCheckIns: recentCheckIns,
    messages: messages.slice(-40).reverse(),
    leaderboard: buildLeaderboard_(guests).slice(0, 10),
    teamBattle: buildTeamBattle_(guests, settingsMap),
    photos: photos.slice(-16).reverse(),
    quiz: getQuizStatus(''),
    serverTimeMs: Date.now()
  };
}

// ============================================================================
// 模組三：婚禮任務與點數闖關、祝福牆、快問快答
// ============================================================================
function completeQuest(payload) {
  const guestId = String(payload.guestId || '').trim();
  const questId = String(payload.questId || '').trim();
  if (!guestId || !questId) throw new Error('缺少賓客或任務資訊');

  return withLock_(function () {
    const quests = readTableObjects_(SHEETS.QUESTS);
    const quest = quests.find(function (q) { return q.QuestId === questId; });
    if (!quest) throw new Error('找不到指定任務');

    // 檢查通關密語（若有設定）
    if (quest.SecretCode && String(quest.SecretCode).trim() !== '') {
      const inputCode = String(payload.secretCode || '').trim().toUpperCase();
      if (inputCode !== String(quest.SecretCode).trim().toUpperCase()) {
        throw new Error('通關密語不正確，再向神秘招待確認看看喔！');
      }
    }

    // 檢查是否已完成
    const logs = readTableObjects_(SHEETS.QUEST_LOGS);
    const dup = logs.find(function (l) {
      return l.GuestId === guestId && l.QuestId === questId;
    });
    if (dup) {
      throw new Error('這個任務您已經完成過囉！');
    }

    // 若有附照片則存到 Google Drive 婚禮相簿
    let photoUrl = '';
    if (payload.photoBase64) {
      const saved = saveBase64ToDrive_(
        payload.photoBase64,
        'Quest_' + questId + '_' + guestId + '_' + Date.now() + '.jpg'
      );
      photoUrl = saved.thumbUrl;
    }

    // 更新賓客積分與徽章
    const guestInfo = addPointsAndBadgeToGuest_(guestId, Number(quest.Points || 100), quest.BadgeName || '');

    const logSheet = getSheet_(SHEETS.QUEST_LOGS);
    logSheet.appendRow([
      'QL-' + (100 + logSheet.getLastRow()),
      new Date().toISOString(),
      guestId,
      guestInfo.name,
      questId,
      quest.Title,
      Number(quest.Points || 100),
      photoUrl,
      String(payload.note || '').trim()
    ]);

    return {
      ok: true,
      earnedPoints: Number(quest.Points || 100),
      badgeUnlocked: quest.BadgeName || '',
      bundle: getInitialBundle(guestId)
    };
  });
}

function postWallMessage(payload) {
  const guestId = String(payload.guestId || 'GUEST').trim();
  const guestName = String(payload.guestName || '婚禮貴賓').trim();
  const tableName = String(payload.tableName || '').trim();
  const content = String(payload.content || '').trim();

  if (!content) throw new Error('請先寫下對新人的祝福話語！');
  if (content.length > 160) throw new Error('祝福留言請控制在 160 字以內');

  return withLock_(function () {
    let photoUrl = '';
    if (payload.photoBase64) {
      const saved = saveBase64ToDrive_(
        payload.photoBase64,
        'Wall_' + guestId + '_' + Date.now() + '.jpg'
      );
      photoUrl = saved.thumbUrl;
    }

    const sheet = getSheet_(SHEETS.MESSAGES);
    const msgId = 'M-' + (100 + sheet.getLastRow());
    sheet.appendRow([
      msgId,
      new Date().toISOString(),
      guestId,
      guestName,
      tableName,
      content,
      photoUrl,
      true
    ]);

    // 若尚未完成「留下祝福彈幕」任務 (Q05)，自動加分！
    tryAutoCompleteQuest_(guestId, 'Q05', '系統自動記錄（祝福牆）');

    return {
      ok: true,
      msgId: msgId,
      bundle: getInitialBundle(guestId)
    };
  });
}

// --- 新人故事快問快答 ---
function getQuizStatus(guestId) {
  const questions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
  const stateRows = readTableObjects_(SHEETS.QUIZ_STATE);
  const answers = readTableObjects_(SHEETS.QUIZ_ANSWERS);

  const stateObj = stateRows[0] || { State: 'WAITING', CurrentQuestionIndex: 1, StartedAtMs: 0 };
  const currentIndex = Number(stateObj.CurrentQuestionIndex || 1);
  const currentQ = questions.find(function (q) { return Number(q.QuestionIndex) === currentIndex; }) || questions[0] || null;

  // 統計當題作答分布
  const qAnswers = answers.filter(function (a) { return Number(a.QuestionIndex) === currentIndex; });
  const optionCounts = [0, 0, 0, 0];
  qAnswers.forEach(function (a) {
    const idx = Number(a.SelectedIndex);
    if (idx >= 0 && idx < 4) optionCounts[idx]++;
  });

  // 檢查此賓客是否已作答本題
  let myAnswer = null;
  if (guestId) {
    myAnswer = qAnswers.find(function (a) { return a.GuestId === guestId; }) || null;
  }

  // 計算「最懂新人的朋友」快問快答專屬榜單
  const scoreMap = {};
  answers.forEach(function (a) {
    if (!scoreMap[a.GuestId]) {
      scoreMap[a.GuestId] = { GuestId: a.GuestId, GuestName: a.GuestName, QuizScore: 0, CorrectCount: 0 };
    }
    scoreMap[a.GuestId].QuizScore += Number(a.Score || 0);
    if (toBool_(a.IsCorrect)) scoreMap[a.GuestId].CorrectCount += 1;
  });
  const quizLeaderboard = Object.keys(scoreMap)
    .map(function (k) { return scoreMap[k]; })
    .sort(function (a, b) { return b.QuizScore - a.QuizScore; })
    .slice(0, 10);

  const showAnswer = stateObj.State === 'REVEAL' || stateObj.State === 'FINISHED';

  return {
    state: stateObj.State || 'WAITING',
    currentQuestionIndex: currentIndex,
    totalQuestions: questions.length,
    startedAtMs: Number(stateObj.StartedAtMs || 0),
    serverTimeMs: Date.now(),
    question: currentQ
      ? {
          QuestionIndex: Number(currentQ.QuestionIndex),
          Question: currentQ.Question,
          Options: [currentQ.OptionA, currentQ.OptionB, currentQ.OptionC, currentQ.OptionD],
          TimeLimitSec: Number(currentQ.TimeLimitSec || 20),
          CorrectIndex: showAnswer ? Number(currentQ.CorrectIndex) : -1,
          Story: showAnswer ? currentQ.Story : ''
        }
      : null,
    optionCounts: optionCounts,
    answeredCount: qAnswers.length,
    myAnswer: myAnswer
      ? {
          SelectedIndex: Number(myAnswer.SelectedIndex),
          IsCorrect: toBool_(myAnswer.IsCorrect),
          Score: Number(myAnswer.Score || 0)
        }
      : null,
    quizLeaderboard: quizLeaderboard
  };
}

function submitQuizAnswer(payload) {
  const guestId = String(payload.guestId || '').trim();
  const guestName = String(payload.guestName || '婚禮貴賓').trim();
  const selectedIndex = Number(payload.selectedIndex);

  if (!guestId) throw new Error('請先完成報到再參加搶答！');
  if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
    throw new Error('選項格式錯誤');
  }

  return withLock_(function () {
    const stateRows = readTableObjects_(SHEETS.QUIZ_STATE);
    const stateObj = stateRows[0];
    if (!stateObj || stateObj.State !== 'ACTIVE') {
      throw new Error('目前尚未開放作答或本題時間已結束！');
    }

    const qIndex = Number(stateObj.CurrentQuestionIndex || 1);
    const questions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
    const q = questions.find(function (item) { return Number(item.QuestionIndex) === qIndex; });
    if (!q) throw new Error('找不到題目');

    const answers = readTableObjects_(SHEETS.QUIZ_ANSWERS);
    const existing = answers.find(function (a) {
      return a.GuestId === guestId && Number(a.QuestionIndex) === qIndex;
    });
    if (existing) {
      throw new Error('這一題您已經送出答案囉！');
    }

    const timeLimitMs = Number(q.TimeLimitSec || 20) * 1000;
    const elapsedMs = Math.max(0, Date.now() - Number(stateObj.StartedAtMs || Date.now()));
    const isCorrect = selectedIndex === Number(q.CorrectIndex);

    // 速度加權計分：答對基礎 500 分 + 剩餘時間最高 500 分
    let score = 0;
    if (isCorrect) {
      const ratio = Math.max(0, 1 - elapsedMs / timeLimitMs);
      score = Math.round(500 + 500 * ratio);
    }

    const ansSheet = getSheet_(SHEETS.QUIZ_ANSWERS);
    ansSheet.appendRow([
      new Date().toISOString(),
      guestId,
      guestName,
      qIndex,
      selectedIndex,
      isCorrect,
      score
    ]);

    // 同步將快問快答的 20% 積分計入全場總積分
    if (score > 0) {
      addPointsAndBadgeToGuest_(guestId, Math.round(score * 0.2), '懂新人達人');
    }

    return {
      ok: true,
      isCorrect: isCorrect,
      score: score,
      quiz: getQuizStatus(guestId)
    };
  });
}

function hostControlQuiz(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.QUIZ_STATE);
    const questions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
    const action = payload.action;

    let currentIdx = Number(sheet.getRange(2, 2).getValue() || 1);
    let nextState = 'WAITING';
    let startedAt = Number(sheet.getRange(2, 3).getValue() || 0);

    if (action === 'START_QUESTION') {
      currentIdx = Number(payload.questionIndex || currentIdx);
      nextState = 'ACTIVE';
      startedAt = Date.now();
    } else if (action === 'REVEAL') {
      nextState = 'REVEAL';
    } else if (action === 'NEXT') {
      if (currentIdx < questions.length) {
        currentIdx += 1;
        nextState = 'ACTIVE';
        startedAt = Date.now();
      } else {
        nextState = 'FINISHED';
      }
    } else if (action === 'FINISH') {
      nextState = 'FINISHED';
    } else if (action === 'RESET') {
      currentIdx = 1;
      nextState = 'WAITING';
      startedAt = 0;
      const ansSheet = getSheet_(SHEETS.QUIZ_ANSWERS);
      if (ansSheet.getLastRow() > 1) {
        ansSheet.deleteRows(2, ansSheet.getLastRow() - 1);
      }
    }

    sheet.getRange(2, 1, 1, 4).setValues([[nextState, currentIdx, startedAt, new Date().toISOString()]]);

    return {
      ok: true,
      quiz: getQuizStatus('')
    };
  });
}

// ============================================================================
// 模組四：專屬拍貼機濾鏡（上傳共享雲端相簿）與一週年時光膠囊
// ============================================================================
function uploadPhotoBoothImage(payload) {
  const guestName = String(payload.guestName || '婚禮貴賓').trim();
  const guestId = String(payload.guestId || '').trim();
  const frameStyle = String(payload.frameStyle || 'champagne').trim();
  const base64Data = String(payload.imageBase64 || '');

  if (!base64Data) throw new Error('尚未取得照片資料');

  return withLock_(function () {
    const fileName = 'PhotoBooth_' + guestName + '_' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'HHmmss') + '.jpg';
    const saved = saveBase64ToDrive_(base64Data, fileName);

    const sheet = getSheet_(SHEETS.PHOTOS);
    const photoId = 'PH-' + (100 + sheet.getLastRow());
    sheet.appendRow([
      photoId,
      new Date().toISOString(),
      guestName,
      frameStyle,
      saved.viewUrl,
      saved.thumbUrl
    ]);

    if (guestId) {
      addPointsAndBadgeToGuest_(guestId, 80, '拍貼達人');
    }

    return {
      ok: true,
      photoId: photoId,
      driveUrl: saved.viewUrl,
      thumbUrl: saved.thumbUrl,
      photos: readTableObjects_(SHEETS.PHOTOS).slice(-30).reverse()
    };
  });
}

function submitTimeCapsule(payload) {
  const guestId = String(payload.guestId || '').trim();
  const guestName = String(payload.guestName || '').trim();
  const relation = String(payload.relation || '婚禮貴賓').trim();
  const message = String(payload.message || '').trim();

  if (!guestName) throw new Error('請填寫您的署名');
  if (!message) throw new Error('請寫下給一年後新人的祝福');

  return withLock_(function () {
    const settings = getPublicSettings();
    const sheet = getSheet_(SHEETS.TIME_CAPSULES);
    const capsuleId = 'TC-' + (100 + sheet.getLastRow());

    sheet.appendRow([
      capsuleId,
      new Date().toISOString(),
      guestName,
      relation,
      message,
      settings.anniversaryDate,
      false,
      ''
    ]);

    if (guestId) {
      tryAutoCompleteQuest_(guestId, 'Q06', '已封存一週年時光膠囊');
    }

    return {
      ok: true,
      capsuleId: capsuleId,
      anniversaryDate: settings.anniversaryDate,
      totalCapsules: sheet.getLastRow() - 1
    };
  });
}

/**
 * 排程任務：於一週年紀念日自動將所有未寄出的時光膠囊彙整成精美 Email 寄給新人
 */
function sendScheduledTimeCapsules() {
  const settingsMap = getSettingsMap_();
  const todayStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  const coupleNames = settingsMap.coupleNames || '親愛的新人';
  const coupleEmail = settingsMap.coupleEmail;

  if (!coupleEmail) return { ok: false, message: '尚未於 Settings 設定 coupleEmail' };

  const sheet = getSheet_(SHEETS.TIME_CAPSULES);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return { ok: true, sentCount: 0 };

  const col = indexMap_(data[0]);
  const dueRows = [];

  for (let i = 1; i < data.length; i++) {
    const isSent = toBool_(data[i][col.Sent]);
    const targetDate = formatDateCell_(data[i][col.AnniversaryDate]);
    if (!isSent && targetDate && targetDate <= todayStr) {
      dueRows.push({
        rowNum: i + 1,
        guestName: data[i][col.GuestName],
        relation: data[i][col.Relation],
        message: data[i][col.Message]
      });
    }
  }

  if (dueRows.length === 0) {
    return { ok: true, sentCount: 0, message: '今日尚無到期的時光膠囊' };
  }

  const cardsHtml = dueRows.map(function (item) {
    return (
      '<div style="background:#FFFFFF;border:1px solid #E8DDD0;border-radius:12px;padding:18px 20px;margin-bottom:14px;">' +
      '<div style="font-size:15px;font-weight:bold;color:#3D2E27;margin-bottom:6px;">' +
      escapeHtml_(item.guestName) +
      ' <span style="font-size:12px;font-weight:normal;color:#9B7B56;">(' + escapeHtml_(item.relation) + ')</span></div>' +
      '<div style="font-size:15px;line-height:1.7;color:#4A403A;white-space:pre-wrap;">' + escapeHtml_(item.message) + '</div>' +
      '</div>'
    );
  }).join('');

  const htmlBody =
    '<div style="background:#FAF7F2;padding:32px 20px;font-family:\'Noto Sans TC\',sans-serif;">' +
    '<div style="max-width:600px;margin:0 auto;">' +
    '<h1 style="color:#3D2E27;font-size:24px;text-align:center;margin-bottom:8px;">💌 一週年結婚紀念日快樂！</h1>' +
    '<p style="color:#7A6A5E;text-align:center;font-size:14px;margin-bottom:28px;">' +
    '一年前在 ' + escapeHtml_(coupleNames) + ' 的婚禮現場，共有 ' + dueRows.length + ' 位親友為你們封存了這份時光膠囊：' +
    '</p>' +
    cardsHtml +
    '<p style="color:#9B8C80;font-size:12px;text-align:center;margin-top:24px;">由婚禮互動系統・時光膠囊自動寄出</p>' +
    '</div></div>';

  MailApp.sendEmail({
    to: coupleEmail,
    subject: '💌 來自一年前婚禮的驚喜：' + coupleNames + ' 一週年時光膠囊已開啟！',
    htmlBody: htmlBody
  });

  const nowIso = new Date().toISOString();
  dueRows.forEach(function (item) {
    sheet.getRange(item.rowNum, col.Sent + 1).setValue(true);
    sheet.getRange(item.rowNum, col.SentTime + 1).setValue(nowIso);
  });

  return { ok: true, sentCount: dueRows.length };
}

// ============================================================================
// 管理員全功能後台 CRUD API
// ============================================================================
function updateWeddingSettings(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);

  return withLock_(function () {
    const allowedKeys = [
      'coupleNames', 'coupleMonogram', 'groomName', 'brideName',
      'weddingDate', 'anniversaryDate', 'venueName', 'targetGiftAmount',
      'coupleEmail', 'bridePassword', 'receptionPassword', 'adminPassword',
      'groomCheers', 'brideCheers'
    ];
    allowedKeys.forEach(function (k) {
      if (payload.updates && payload.updates[k] !== undefined && String(payload.updates[k]).trim() !== '') {
        setSettingValue_(k, String(payload.updates[k]).trim());
      }
    });
    if (payload.resetCheers) {
      setSettingValue_('groomCheers', '0');
      setSettingValue_('brideCheers', '0');
    }
    return { ok: true, settings: getPublicSettings(), overview: adminGetOverview(payload.updates && payload.updates.adminPassword ? payload.updates.adminPassword : payload.password) };
  });
}

function adminGetOverview(password) {
  const auth = verifyRolePassword('admin', password);
  if (!auth.ok) throw new Error(auth.message);

  const settingsMap = getSettingsMap_();
  const publicSettings = getPublicSettings();
  const tables = readTableObjects_(SHEETS.TABLES);
  const guests = readTableObjects_(SHEETS.GUESTS);
  const gifts = readTableObjects_(SHEETS.GIFTS);
  const quests = readTableObjects_(SHEETS.QUESTS);
  const messages = readTableObjects_(SHEETS.MESSAGES);
  const quizQuestions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
  const photos = readTableObjects_(SHEETS.PHOTOS);
  const timeCapsules = readTableObjects_(SHEETS.TIME_CAPSULES);

  const giftTotal = gifts.reduce(function (s, g) { return s + Number(g.Amount || 0); }, 0);
  const target = Number(publicSettings.targetGiftAmount || 680000);

  return {
    settings: Object.assign({}, publicSettings, {
      coupleEmail: settingsMap.coupleEmail || '',
      bridePassword: settingsMap.bridePassword || '5201314',
      receptionPassword: settingsMap.receptionPassword || '8888',
      adminPassword: settingsMap.adminPassword || 'admin2026',
      groomCheers: Number(settingsMap.groomCheers || 0),
      brideCheers: Number(settingsMap.brideCheers || 0)
    }),
    summary: {
      totalGuests: guests.length,
      checkedInGuests: guests.filter(function (g) { return toBool_(g.CheckedIn); }).length,
      totalTables: tables.length,
      giftTotal: giftTotal,
      giftCount: gifts.length,
      giftTarget: target,
      giftPct: target > 0 ? Math.min(100, Math.round((giftTotal / target) * 1000) / 10) : 0,
      needShipCakeCount: gifts.filter(function (g) { return toBool_(g.NeedShipCake); }).length,
      messageCount: messages.length,
      photoCount: photos.length,
      timeCapsuleCount: timeCapsules.length
    },
    tables: tables,
    guests: guests.map(function (g) {
      return Object.assign(sanitizeGuestPublic_(g), { Note: g.Note || '' });
    }),
    gifts: gifts.slice().reverse(),
    quests: quests,
    messages: messages.slice().reverse(),
    quizQuestions: quizQuestions,
    quiz: getQuizStatus(''),
    photos: photos.slice().reverse(),
    timeCapsules: timeCapsules.slice().reverse(),
    teamBattle: buildTeamBattle_(guests, settingsMap)
  };
}

function adminSaveGuest(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  const g = payload.guest || {};
  const name = String(g.Name || '').trim();
  if (!name) throw new Error('請輸入賓客姓名');

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.GUESTS);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const col = indexMap_(headers);

    let rowIdx = -1;
    if (g.GuestId) {
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][col.GuestId]) === String(g.GuestId)) { rowIdx = i; break; }
      }
    }

    const side = String(g.Side || 'groom') === 'bride' ? 'bride' : 'groom';
    if (rowIdx === -1) {
      const newId = String(g.GuestId || '').trim() || ('G' + String(100 + data.length).slice(-3));
      const rowObj = {
        GuestId: newId,
        Name: name,
        PhoneLast3: String(g.PhoneLast3 || '').trim(),
        TableId: String(g.TableId || 'T1').trim(),
        Side: side,
        Title: String(g.Title || '婚禮貴賓').trim(),
        Avatar: String(g.Avatar || 'shiba|crown|sparkle|bowtie|rose'),
        CheckedIn: Boolean(g.CheckedIn),
        CheckInTime: g.CheckedIn ? new Date().toISOString() : '',
        Points: Number(g.Points || 0),
        Badges: String(g.Badges || ''),
        Note: String(g.Note || '').trim()
      };
      sheet.appendRow(headers.map(function (h) { return rowObj[h] !== undefined ? rowObj[h] : ''; }));
    } else {
      const r = rowIdx + 1;
      const updatedRow = data[rowIdx].slice();
      updatedRow[col.Name] = name;
      if (col.PhoneLast3 !== undefined) updatedRow[col.PhoneLast3] = String(g.PhoneLast3 || '').trim();
      if (col.TableId !== undefined) updatedRow[col.TableId] = String(g.TableId || 'T1').trim();
      if (col.Side !== undefined) updatedRow[col.Side] = side;
      if (col.Title !== undefined) updatedRow[col.Title] = String(g.Title || '婚禮貴賓').trim();
      if (col.CheckedIn !== undefined && g.CheckedIn !== undefined) {
        updatedRow[col.CheckedIn] = Boolean(g.CheckedIn);
        if (Boolean(g.CheckedIn) && !data[rowIdx][col.CheckInTime]) {
          updatedRow[col.CheckInTime] = new Date().toISOString();
        }
      }
      if (col.Points !== undefined && g.Points !== undefined) updatedRow[col.Points] = Number(g.Points || 0);
      if (col.Note !== undefined) updatedRow[col.Note] = String(g.Note || '').trim();
      sheet.getRange(r, 1, 1, updatedRow.length).setValues([updatedRow]);
    }
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminDeleteGuest(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    deleteRowById_(SHEETS.GUESTS, 'GuestId', payload.guestId);
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminBulkImportGuests(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  const items = payload.guests || [];
  if (!items.length) throw new Error('沒有可匯入的賓客資料');

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.GUESTS);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    let seq = data.length + 100;
    const rowsToAppend = [];

    items.forEach(function (g) {
      const name = String(g.Name || '').trim();
      if (!name) return;
      seq++;
      const rowObj = {
        GuestId: 'G' + String(seq).slice(-3),
        Name: name,
        PhoneLast3: String(g.PhoneLast3 || '').trim(),
        TableId: String(g.TableId || 'T1').trim(),
        Side: String(g.Side || 'groom') === 'bride' ? 'bride' : 'groom',
        Title: String(g.Title || '婚禮貴賓').trim(),
        Avatar: 'shiba|crown|sparkle|bowtie|rose',
        CheckedIn: false,
        CheckInTime: '',
        Points: 0,
        Badges: '',
        Note: String(g.Note || '').trim()
      };
      rowsToAppend.push(headers.map(function (h) { return rowObj[h] !== undefined ? rowObj[h] : ''; }));
    });

    if (rowsToAppend.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, headers.length).setValues(rowsToAppend);
    }
    return { ok: true, importedCount: rowsToAppend.length, overview: adminGetOverview(payload.password) };
  });
}

function adminSaveTable(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  const t = payload.table || {};
  const tableId = String(t.TableId || '').trim();
  const tableName = String(t.TableName || '').trim();
  if (!tableId || !tableName) throw new Error('請輸入桌號與桌名');

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.TABLES);
    const data = sheet.getDataRange().getValues();
    const col = indexMap_(data[0]);
    let rowIdx = -1;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][col.TableId]) === tableId) { rowIdx = i; break; }
    }
    const vals = [tableId, tableName, String(t.Zone || '宴會區'), Number(t.PosX || 50), Number(t.PosY || 50), Number(t.Seats || 10), String(t.WelcomeMessage || '')];
    if (rowIdx === -1) sheet.appendRow(vals);
    else sheet.getRange(rowIdx + 1, 1, 1, vals.length).setValues([vals]);

    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminDeleteTable(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    deleteRowById_(SHEETS.TABLES, 'TableId', payload.tableId);
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminSaveQuest(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  const q = payload.quest || {};
  const title = String(q.Title || '').trim();
  if (!title) throw new Error('請輸入任務標題');

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.QUESTS);
    const data = sheet.getDataRange().getValues();
    const col = indexMap_(data[0]);
    const qid = String(q.QuestId || '').trim() || ('Q' + String(10 + data.length).slice(-2));
    let rowIdx = -1;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][col.QuestId]) === qid) { rowIdx = i; break; }
    }
    const vals = [qid, title, String(q.Description || ''), Number(q.Points || 100), String(q.BadgeName || '任務達人'), Boolean(q.RequirePhoto), String(q.SecretCode || '').trim()];
    if (rowIdx === -1) sheet.appendRow(vals);
    else sheet.getRange(rowIdx + 1, 1, 1, vals.length).setValues([vals]);
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminDeleteQuest(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    deleteRowById_(SHEETS.QUESTS, 'QuestId', payload.questId);
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminSaveQuizQuestion(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  const q = payload.question || {};
  if (!String(q.Question || '').trim()) throw new Error('請輸入題目內容');

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.QUIZ_QUESTIONS);
    const data = sheet.getDataRange().getValues();
    const qIdx = Number(q.QuestionIndex || data.length);
    let rowIdx = -1;
    for (let i = 1; i < data.length; i++) {
      if (Number(data[i][0]) === qIdx) { rowIdx = i; break; }
    }
    const vals = [
      qIdx,
      String(q.Question || '').trim(),
      String(q.OptionA || '').trim(),
      String(q.OptionB || '').trim(),
      String(q.OptionC || '').trim(),
      String(q.OptionD || '').trim(),
      Number(q.CorrectIndex || 0),
      Number(q.TimeLimitSec || 20),
      String(q.Story || '').trim()
    ];
    if (rowIdx === -1) sheet.appendRow(vals);
    else sheet.getRange(rowIdx + 1, 1, 1, vals.length).setValues([vals]);
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminDeleteQuizQuestion(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    deleteRowById_(SHEETS.QUIZ_QUESTIONS, 'QuestionIndex', payload.questionIndex);
    // 重新連續編號
    const sheet = getSheet_(SHEETS.QUIZ_QUESTIONS);
    const last = sheet.getLastRow();
    for (let r = 2; r <= last; r++) {
      sheet.getRange(r, 1).setValue(r - 1);
    }
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminModerateMessage(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    if (payload.mode === 'delete') {
      deleteRowById_(SHEETS.MESSAGES, 'MsgId', payload.msgId);
    } else {
      const sheet = getSheet_(SHEETS.MESSAGES);
      const data = sheet.getDataRange().getValues();
      const col = indexMap_(data[0]);
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][col.MsgId]) === String(payload.msgId)) {
          sheet.getRange(i + 1, col.Approved + 1).setValue(!toBool_(data[i][col.Approved]));
          break;
        }
      }
    }
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminManageGift(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    if (payload.mode === 'delete') {
      deleteRowById_(SHEETS.GIFTS, 'GiftId', payload.giftId);
    } else if (payload.mode === 'toggleCake') {
      const sheet = getSheet_(SHEETS.GIFTS);
      const data = sheet.getDataRange().getValues();
      const col = indexMap_(data[0]);
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][col.GiftId]) === String(payload.giftId)) {
          sheet.getRange(i + 1, col.NeedShipCake + 1).setValue(!toBool_(data[i][col.NeedShipCake]));
          break;
        }
      }
    }
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function adminDeletePhoto(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  return withLock_(function () {
    deleteRowById_(SHEETS.PHOTOS, 'PhotoId', payload.photoId);
    return { ok: true, overview: adminGetOverview(payload.password) };
  });
}

function deleteRowById_(sheetName, idColName, targetId) {
  const sheet = getSheet_(sheetName);
  const data = sheet.getDataRange().getValues();
  const col = indexMap_(data[0]);
  const cIdx = col[idColName];
  if (cIdx === undefined) return;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][cIdx]) === String(targetId)) {
      sheet.deleteRow(i + 1);
      return;
    }
  }
}

// ============================================================================
// 內部工具函式（含 CacheService 高速記憶體快取 + 單次請求去重複讀取）
// ============================================================================
let _reqSS_ = null;
let _reqTables_ = {};
let _bypassCache_ = false;
const SHEET_CACHE_PREFIX_ = 'wtbl_v1_';
const SHEET_CACHE_TTL_SEC_ = 20;

function getActiveSS_() {
  if (!_reqSS_) _reqSS_ = SpreadsheetApp.getActiveSpreadsheet();
  return _reqSS_;
}

function invalidateAllSheetCache_() {
  _reqTables_ = {};
  try {
    const cache = CacheService.getScriptCache();
    const keys = Object.keys(SHEETS).map(function (k) { return SHEET_CACHE_PREFIX_ + SHEETS[k]; });
    cache.removeAll(keys);
  } catch (e) {}
}

function getSheet_(name) {
  const ss = getActiveSS_();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    setupWeddingWorkbook();
    sheet = ss.getSheetByName(name);
  }
  return sheet;
}

function readTableObjects_(sheetName) {
  if (!_bypassCache_) {
    if (_reqTables_[sheetName]) return _reqTables_[sheetName];
    try {
      const cached = CacheService.getScriptCache().get(SHEET_CACHE_PREFIX_ + sheetName);
      if (cached) {
        const parsed = JSON.parse(cached);
        _reqTables_[sheetName] = parsed;
        return parsed;
      }
    } catch (e) {}
  }

  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  const rows = [];
  if (values.length > 1) {
    const headers = values[0];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      if (row.join('').trim() === '') continue;
      const obj = {};
      for (let j = 0; j < headers.length; j++) {
        let val = row[j];
        if (val instanceof Date) {
          val = val.toISOString();
        }
        obj[headers[j]] = val;
      }
      rows.push(obj);
    }
  }

  if (!_bypassCache_) {
    _reqTables_[sheetName] = rows;
    try {
      const raw = JSON.stringify(rows);
      if (raw.length < 95000) {
        CacheService.getScriptCache().put(SHEET_CACHE_PREFIX_ + sheetName, raw, SHEET_CACHE_TTL_SEC_);
      }
    } catch (e) {}
  }
  return rows;
}

function getSettingsMap_() {
  const rows = readTableObjects_(SHEETS.SETTINGS);
  const map = {};
  rows.forEach(function (r) {
    if (r.Key) map[String(r.Key)] = r.Value;
  });
  return map;
}

function setSettingValue_(key, value) {
  const sheet = getSheet_(SHEETS.SETTINGS);
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sheet.appendRow([key, value, '']);
}

function indexMap_(headers) {
  const map = {};
  headers.forEach(function (h, i) { map[String(h)] = i; });
  return map;
}

function toBool_(val) {
  return val === true || String(val).toLowerCase() === 'true' || val === 1;
}

function addBadge_(existingStr, badge) {
  if (!badge) return existingStr || '';
  const list = String(existingStr || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (list.indexOf(badge) === -1) list.push(badge);
  return list.join(',');
}

function addPointsAndBadgeToGuest_(guestId, addPoints, badgeName) {
  const sheet = getSheet_(SHEETS.GUESTS);
  const data = sheet.getDataRange().getValues();
  const col = indexMap_(data[0]);

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][col.GuestId]) === guestId) {
      const rowNum = i + 1;
      const newPoints = Number(data[i][col.Points] || 0) + Number(addPoints || 0);
      const newBadges = addBadge_(data[i][col.Badges], badgeName);
      sheet.getRange(rowNum, col.Points + 1).setValue(newPoints);
      sheet.getRange(rowNum, col.Badges + 1).setValue(newBadges);
      return { name: String(data[i][col.Name]), points: newPoints, badges: newBadges };
    }
  }
  return { name: '婚禮貴賓', points: 0, badges: '' };
}

function tryAutoCompleteQuest_(guestId, questId, note) {
  if (!guestId || guestId === 'GUEST') return;
  const logs = readTableObjects_(SHEETS.QUEST_LOGS);
  const exists = logs.some(function (l) { return l.GuestId === guestId && l.QuestId === questId; });
  if (exists) return;

  const quests = readTableObjects_(SHEETS.QUESTS);
  const q = quests.find(function (item) { return item.QuestId === questId; });
  if (!q) return;

  const guestInfo = addPointsAndBadgeToGuest_(guestId, Number(q.Points || 100), q.BadgeName || '');
  const logSheet = getSheet_(SHEETS.QUEST_LOGS);
  logSheet.appendRow([
    'QL-' + (100 + logSheet.getLastRow()),
    new Date().toISOString(),
    guestId,
    guestInfo.name,
    questId,
    q.Title,
    Number(q.Points || 100),
    '',
    note || ''
  ]);
}

function sanitizeGuestPublic_(g) {
  return {
    GuestId: g.GuestId,
    Name: g.Name,
    PhoneLast3: String(g.PhoneLast3 || ''),
    TableId: g.TableId,
    Side: String(g.Side || 'groom') === 'bride' ? 'bride' : 'groom',
    Title: g.Title || '婚禮貴賓',
    Avatar: g.Avatar || 'shiba|crown|sparkle|bowtie|rose',
    CheckedIn: toBool_(g.CheckedIn),
    CheckInTime: g.CheckInTime || '',
    Points: Number(g.Points || 0),
    Badges: String(g.Badges || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean)
  };
}

function buildLeaderboard_(guests) {
  return guests
    .map(sanitizeGuestPublic_)
    .filter(function (g) { return g.Points > 0 || g.CheckedIn; })
    .sort(function (a, b) { return b.Points - a.Points; });
}

function buildTeamBattle_(guests, settingsMap) {
  const pub = guests.map(sanitizeGuestPublic_);
  const groomList = pub.filter(function (g) { return g.Side !== 'bride'; });
  const brideList = pub.filter(function (g) { return g.Side === 'bride'; });

  const sumPoints = function (arr) {
    return arr.reduce(function (s, g) { return s + Number(g.Points || 0); }, 0);
  };
  const checkedCount = function (arr) {
    return arr.filter(function (g) { return g.CheckedIn; }).length;
  };
  const topGuest = function (arr) {
    const sorted = arr.slice().sort(function (a, b) { return b.Points - a.Points; });
    return sorted[0] ? { Name: sorted[0].Name, Avatar: sorted[0].Avatar, Points: sorted[0].Points } : null;
  };

  const groomCheers = Number((settingsMap && settingsMap.groomCheers) || 180);
  const brideCheers = Number((settingsMap && settingsMap.brideCheers) || 160);
  const groomChecked = checkedCount(groomList);
  const brideChecked = checkedCount(brideList);
  const groomQuestPts = sumPoints(groomList);
  const brideQuestPts = sumPoints(brideList);

  const groomTotal = groomQuestPts + groomCheers + groomChecked * 100;
  const brideTotal = brideQuestPts + brideCheers + brideChecked * 100;
  const grandTotal = Math.max(1, groomTotal + brideTotal);
  const groomPct = Math.round((groomTotal / grandTotal) * 100);
  const bridePct = 100 - groomPct;

  return {
    groomName: (settingsMap && settingsMap.groomName) || '張琮岱',
    brideName: (settingsMap && settingsMap.brideName) || '廖美雅',
    leading: groomTotal > brideTotal ? 'groom' : brideTotal > groomTotal ? 'bride' : 'tie',
    groom: {
      totalScore: groomTotal,
      percent: groomPct,
      checkedInCount: groomChecked,
      totalMembers: groomList.length,
      questPoints: groomQuestPts,
      cheerPoints: groomCheers,
      mvp: topGuest(groomList)
    },
    bride: {
      totalScore: brideTotal,
      percent: bridePct,
      checkedInCount: brideChecked,
      totalMembers: brideList.length,
      questPoints: brideQuestPts,
      cheerPoints: brideCheers,
      mvp: topGuest(brideList)
    }
  };
}

function saveBase64ToDrive_(dataUrl, fileName) {
  const folderInfo = setupWeddingPhotoFolder();
  const folder = DriveApp.getFolderById(folderInfo.folderId);
  const cleaned = dataUrl.indexOf(',') > -1 ? dataUrl.split(',')[1] : dataUrl;
  const mimeMatch = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
  const contentType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

  const blob = Utilities.newBlob(Utilities.base64Decode(cleaned), contentType, fileName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const fileId = file.getId();
  return {
    fileId: fileId,
    viewUrl: file.getUrl(),
    thumbUrl: 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1000'
  };
}

function formatDateCell_(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Taipei', 'yyyy-MM-dd');
  }
  return String(val).slice(0, 10);
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  const prevBypass = _bypassCache_;
  _bypassCache_ = true;
  _reqTables_ = {};
  try {
    return fn();
  } finally {
    invalidateAllSheetCache_();
    _bypassCache_ = prevBypass;
    lock.releaseLock();
  }
}
