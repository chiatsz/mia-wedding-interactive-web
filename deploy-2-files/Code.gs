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
      .addItem('4️⃣ 一鍵匯入 0109 蘭克斯特 248 位賓客與 24 桌座位圖', 'importReal0109SeatingData')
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
    case 'adminImportReal0109Data':
      return adminImportReal0109Data(payload || {});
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

  const weddingDate = '2027-01-09';
  const anniversaryDate = '2028-01-09';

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
        ['venueName', '蘭克斯特 Lancaster House（君品 Collection）', '婚宴場地名稱'],
        ['targetGiftAmount', '680000', '尾款目標金額（新台幣）'],
        ['bridePassword', '5201314', '新娘安心儀表板密碼'],
        ['receptionPassword', '8888', '收禮桌人員密碼'],
        ['adminPassword', 'admin2026', '主持人與後台密碼'],
        ['groomCheers', '0', '男方親友（琮岱戰隊）集氣聲勢分數'],
        ['brideCheers', '0', '女方親友（美雅戰隊）集氣聲勢分數'],
        ['coupleEmail', Session.getActiveUser().getEmail() || 'couple@example.com', '一週年時光膠囊收件信箱（多組以逗號分隔）'],
        ['driveFolderId', '', '共享拍貼相簿的 Google Drive 資料夾 ID（留空自動建立）'],
        ['driveFolderUrl', '', '共享拍貼相簿的 Google Drive 公開連結'],
        ['weddingSlides', '', '大螢幕婚紗照輪播雲端網址清單（每行一個圖片或 Google Drive 分享連結）']
      ]
    },
    {
      name: SHEETS.TABLES,
      headers: ['TableId', 'TableName', 'Zone', 'PosX', 'PosY', 'Seats', 'WelcomeMessage'],
      rows: getReal0109TablesRows_()
    },
    {
      name: SHEETS.GUESTS,
      headers: ['GuestId', 'Name', 'PhoneLast3', 'TableId', 'Side', 'Title', 'Avatar', 'CheckedIn', 'CheckInTime', 'Points', 'Badges', 'Note'],
      rows: getReal0109GuestsRows_()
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
    venueName: map.venueName || '蘭克斯特 Lancaster House（君品 Collection）',
    targetGiftAmount: Number(map.targetGiftAmount || 680000),
    driveFolderUrl: map.driveFolderUrl || '',
    weddingSlides: map.weddingSlides || '',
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

// --- 新人故事快問快答（250+ 人高併發無鎖快取 + 批次寫入架構） ---
const QUIZ_LIVE_META_KEY_ = 'quiz_live_meta_v2';
const QUIZ_PUB_STATUS_KEY_ = 'quiz_pub_status_v2';
const QUIZ_ANS_PREFIX_ = 'qans_v2_';

function getQuizLiveMeta_() {
  try {
    const raw = CacheService.getScriptCache().get(QUIZ_LIVE_META_KEY_);
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  const stateRows = readTableObjects_(SHEETS.QUIZ_STATE);
  const questions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
  const stateObj = stateRows[0] || { State: 'WAITING', CurrentQuestionIndex: 1, StartedAtMs: 0 };
  const currentIndex = Number(stateObj.CurrentQuestionIndex || 1);
  const q = questions.find(function (item) { return Number(item.QuestionIndex) === currentIndex; }) || questions[0] || null;

  const meta = {
    state: stateObj.State || 'WAITING',
    currentIndex: currentIndex,
    startedAtMs: Number(stateObj.StartedAtMs || 0),
    timeLimitSec: q ? Number(q.TimeLimitSec || 20) : 20,
    correctIndex: q ? Number(q.CorrectIndex || 0) : 0
  };
  try {
    CacheService.getScriptCache().put(QUIZ_LIVE_META_KEY_, JSON.stringify(meta), 600);
  } catch (e) {}
  return meta;
}

function getCachedAnswersForQuestion_(qIndex, guests) {
  const result = [];
  if (!guests || !guests.length) return result;
  try {
    const cache = CacheService.getScriptCache();
    const keys = guests.map(function (g) { return QUIZ_ANS_PREFIX_ + qIndex + '_' + g.GuestId; });
    // GAS CacheService.getAll 支援大批次讀取，每批 100 筆極速完成 (~15ms)
    for (let i = 0; i < keys.length; i += 100) {
      const batch = keys.slice(i, i + 100);
      const map = cache.getAll(batch);
      Object.keys(map).forEach(function (k) {
        if (!map[k]) return;
        try { result.push(JSON.parse(map[k])); } catch (e) {}
      });
    }
  } catch (e) {}
  return result;
}

function flushQuizAnswersToSheet_(qIndex) {
  const guests = readTableObjects_(SHEETS.GUESTS);
  const cachedList = getCachedAnswersForQuestion_(qIndex, guests);
  if (!cachedList.length) return 0;

  const ansSheet = getSheet_(SHEETS.QUIZ_ANSWERS);
  const existing = readTableObjects_(SHEETS.QUIZ_ANSWERS);
  const seen = {};
  existing.forEach(function (a) {
    if (Number(a.QuestionIndex) === Number(qIndex)) seen[String(a.GuestId)] = true;
  });

  const rowsToAppend = [];
  cachedList.forEach(function (c) {
    if (!c || !c.g || seen[String(c.g)]) return;
    seen[String(c.g)] = true;
    rowsToAppend.push([
      c.t ? new Date(c.t).toISOString() : new Date().toISOString(),
      String(c.g),
      String(c.n || '婚禮貴賓'),
      Number(qIndex),
      Number(c.s),
      Boolean(c.c),
      Number(c.p || 0)
    ]);
  });

  if (rowsToAppend.length > 0) {
    ansSheet.getRange(ansSheet.getLastRow() + 1, 1, rowsToAppend.length, 7).setValues(rowsToAppend);
  }
  return rowsToAppend.length;
}

function awardQuizBonusPointsBatch_() {
  const settingsMap = getSettingsMap_();
  if (String(settingsMap.quizPointsAwarded || '') === 'true') return 0;

  const answers = readTableObjects_(SHEETS.QUIZ_ANSWERS);
  const bonusByGuest = {};
  answers.forEach(function (a) {
    const sc = Number(a.Score || 0);
    if (sc > 0 && a.GuestId) {
      bonusByGuest[String(a.GuestId)] = (bonusByGuest[String(a.GuestId)] || 0) + Math.round(sc * 0.2);
    }
  });
  const guestIds = Object.keys(bonusByGuest);
  if (!guestIds.length) return 0;

  const sheet = getSheet_(SHEETS.GUESTS);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return 0;
  const col = indexMap_(data[0]);
  let changed = 0;

  for (let i = 1; i < data.length; i++) {
    const gid = String(data[i][col.GuestId]);
    if (bonusByGuest[gid]) {
      data[i][col.Points] = Number(data[i][col.Points] || 0) + bonusByGuest[gid];
      data[i][col.Badges] = addBadge_(data[i][col.Badges], '懂新人達人');
      changed++;
    }
  }
  if (changed > 0) {
    sheet.getRange(2, 1, data.length - 1, data[0].length).setValues(data.slice(1));
  }
  setSettingValue_('quizPointsAwarded', 'true');
  return changed;
}

function getQuizStatus(guestId) {
  let pub = null;
  if (!_bypassCache_) {
    try {
      const cachedPub = CacheService.getScriptCache().get(QUIZ_PUB_STATUS_KEY_);
      if (cachedPub) pub = JSON.parse(cachedPub);
    } catch (e) {}
  }

  if (!pub) {
    const questions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
    const stateRows = readTableObjects_(SHEETS.QUIZ_STATE);
    const answers = readTableObjects_(SHEETS.QUIZ_ANSWERS);
    const guests = readTableObjects_(SHEETS.GUESTS);

    const stateObj = stateRows[0] || { State: 'WAITING', CurrentQuestionIndex: 1, StartedAtMs: 0 };
    const currentIndex = Number(stateObj.CurrentQuestionIndex || 1);
    const currentQ = questions.find(function (q) { return Number(q.QuestionIndex) === currentIndex; }) || questions[0] || null;

    // 合併試算表已入庫作答 + 進行中快取作答（250人即時作答不搶鎖）
    const qAnswersMap = {};
    answers.forEach(function (a) {
      if (Number(a.QuestionIndex) === currentIndex) {
        qAnswersMap[String(a.GuestId)] = {
          GuestId: String(a.GuestId),
          GuestName: a.GuestName,
          SelectedIndex: Number(a.SelectedIndex),
          IsCorrect: toBool_(a.IsCorrect),
          Score: Number(a.Score || 0)
        };
      }
    });
    if (stateObj.State === 'ACTIVE') {
      const liveCached = getCachedAnswersForQuestion_(currentIndex, guests);
      liveCached.forEach(function (c) {
        if (c && c.g && !qAnswersMap[String(c.g)]) {
          qAnswersMap[String(c.g)] = {
            GuestId: String(c.g),
            GuestName: String(c.n || '婚禮貴賓'),
            SelectedIndex: Number(c.s),
            IsCorrect: Boolean(c.c),
            Score: Number(c.p || 0)
          };
        }
      });
    }

    const qAnswers = Object.keys(qAnswersMap).map(function (k) { return qAnswersMap[k]; });
    const optionCounts = [0, 0, 0, 0];
    qAnswers.forEach(function (a) {
      if (a.SelectedIndex >= 0 && a.SelectedIndex < 4) optionCounts[a.SelectedIndex]++;
    });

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

    pub = {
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
      quizLeaderboard: quizLeaderboard,
      _flushedByGuest: qAnswersMap
    };

    if (!_bypassCache_) {
      try {
        const pubForCache = Object.assign({}, pub);
        delete pubForCache._flushedByGuest;
        CacheService.getScriptCache().put(QUIZ_PUB_STATUS_KEY_, JSON.stringify(pubForCache), 3);
      } catch (e) {}
    }
  }

  let myAnswer = null;
  if (guestId) {
    try {
      const personalRaw = CacheService.getScriptCache().get(QUIZ_ANS_PREFIX_ + pub.currentQuestionIndex + '_' + guestId);
      if (personalRaw) {
        const c = JSON.parse(personalRaw);
        myAnswer = { SelectedIndex: Number(c.s), IsCorrect: Boolean(c.c), Score: Number(c.p || 0) };
      }
    } catch (e) {}
    if (!myAnswer && pub._flushedByGuest && pub._flushedByGuest[guestId]) {
      const a = pub._flushedByGuest[guestId];
      myAnswer = { SelectedIndex: a.SelectedIndex, IsCorrect: a.IsCorrect, Score: a.Score };
    } else if (!myAnswer && !pub._flushedByGuest) {
      const answers = readTableObjects_(SHEETS.QUIZ_ANSWERS);
      const found = answers.find(function (a) { return a.GuestId === guestId && Number(a.QuestionIndex) === pub.currentQuestionIndex; });
      if (found) myAnswer = { SelectedIndex: Number(found.SelectedIndex), IsCorrect: toBool_(found.IsCorrect), Score: Number(found.Score || 0) };
    }
  }

  return {
    state: pub.state,
    currentQuestionIndex: pub.currentQuestionIndex,
    totalQuestions: pub.totalQuestions,
    startedAtMs: pub.startedAtMs,
    serverTimeMs: Date.now(),
    question: pub.question,
    optionCounts: pub.optionCounts,
    answeredCount: pub.answeredCount,
    myAnswer: myAnswer,
    quizLeaderboard: pub.quizLeaderboard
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

  // 高併發無鎖快速路徑：完全不開試算表、不卡 LockService，單人僅 ~20ms！
  const meta = getQuizLiveMeta_();
  if (!meta || meta.state !== 'ACTIVE') {
    throw new Error('目前尚未開放作答或本題時間已結束！');
  }

  const qIndex = Number(meta.currentIndex || 1);
  const ansKey = QUIZ_ANS_PREFIX_ + qIndex + '_' + guestId;
  const cache = CacheService.getScriptCache();

  if (cache.get(ansKey)) {
    throw new Error('這一題您已經送出答案囉！');
  }

  const timeLimitMs = Number(meta.timeLimitSec || 20) * 1000;
  const elapsedMs = Math.max(0, Date.now() - Number(meta.startedAtMs || Date.now()));
  const isCorrect = selectedIndex === Number(meta.correctIndex);

  let score = 0;
  if (isCorrect) {
    const ratio = Math.max(0, 1 - elapsedMs / timeLimitMs);
    score = Math.round(500 + 500 * ratio);
  }

  const entry = {
    g: guestId,
    n: guestName,
    s: selectedIndex,
    c: isCorrect,
    p: score,
    t: Date.now()
  };
  cache.put(ansKey, JSON.stringify(entry), 7200);

  return {
    ok: true,
    questionIndex: qIndex,
    selectedIndex: selectedIndex,
    isCorrect: isCorrect,
    score: score,
    myAnswer: { SelectedIndex: selectedIndex, IsCorrect: isCorrect, Score: score }
  };
}

function hostControlQuiz(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);

  return withLock_(function () {
    const sheet = getSheet_(SHEETS.QUIZ_STATE);
    const questions = readTableObjects_(SHEETS.QUIZ_QUESTIONS);
    const action = payload.action;
    const cache = CacheService.getScriptCache();

    let currentIdx = Number(sheet.getRange(2, 2).getValue() || 1);
    let nextState = 'WAITING';
    let startedAt = Number(sheet.getRange(2, 3).getValue() || 0);

    // 切題／揭曉／結束前，先將快取中所有賓客作答一次批次寫入 QuizAnswers 工作表！
    if (action === 'REVEAL' || action === 'NEXT' || action === 'FINISH') {
      flushQuizAnswersToSheet_(currentIdx);
    }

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
      setSettingValue_('quizPointsAwarded', 'false');
      // 清除所有題目在 ScriptCache 中的賓客作答暫存
      const guests = readTableObjects_(SHEETS.GUESTS);
      for (let qn = 1; qn <= Math.max(questions.length, 15); qn++) {
        const keys = guests.map(function (g) { return QUIZ_ANS_PREFIX_ + qn + '_' + g.GuestId; });
        for (let i = 0; i < keys.length; i += 100) {
          try { cache.removeAll(keys.slice(i, i + 100)); } catch (e) {}
        }
      }
    }

    sheet.getRange(2, 1, 1, 4).setValues([[nextState, currentIdx, startedAt, new Date().toISOString()]]);

    // 結束公布總榜時，一次批次把快答 20% 積分與「懂新人達人」徽章發放給全場得獎賓客
    if (nextState === 'FINISHED') {
      awardQuizBonusPointsBatch_();
    }

    // 立即更新高速快取 metadata，讓 250 台賓客手機秒速收到最新題目狀態
    const activeQ = questions.find(function (item) { return Number(item.QuestionIndex) === currentIdx; }) || questions[0] || null;
    try {
      cache.put(QUIZ_LIVE_META_KEY_, JSON.stringify({
        state: nextState,
        currentIndex: currentIdx,
        startedAtMs: startedAt,
        timeLimitSec: activeQ ? Number(activeQ.TimeLimitSec || 20) : 20,
        correctIndex: activeQ ? Number(activeQ.CorrectIndex || 0) : 0
      }), 600);
      cache.remove(QUIZ_PUB_STATUS_KEY_);
    } catch (e) {}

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
    if (payload.updates && payload.updates.weddingSlides !== undefined) {
      setSettingValue_('weddingSlides', String(payload.updates.weddingSlides).trim());
    }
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

// === BEGIN_REAL_0109_DATA ===
/**
 * 一鍵匯入 2027/01/09 蘭克斯特 24 桌與 248 位真實賓客名單
 * （僅更新 Tables、Guests 及場地/日期設定，完整保留既有的禮金、題庫、密碼與雲端相簿！）
 */
function importReal0109SeatingData() {
  return withLock_(function () {
    const tablesHeaders = ['TableId', 'TableName', 'Zone', 'PosX', 'PosY', 'Seats', 'WelcomeMessage'];
    const tablesRows = getReal0109TablesRows_();
    const tSheet = getSheet_(SHEETS.TABLES);
    tSheet.clearContents();
    tSheet.getRange(1, 1, 1, tablesHeaders.length).setValues([tablesHeaders]);
    tSheet.getRange(2, 1, tablesRows.length, tablesHeaders.length).setValues(tablesRows);

    const guestsHeaders = ['GuestId', 'Name', 'PhoneLast3', 'TableId', 'Side', 'Title', 'Avatar', 'CheckedIn', 'CheckInTime', 'Points', 'Badges', 'Note'];
    const guestsRows = getReal0109GuestsRows_();
    const gSheet = getSheet_(SHEETS.GUESTS);
    gSheet.clearContents();
    gSheet.getRange(1, 1, 1, guestsHeaders.length).setValues([guestsHeaders]);
    gSheet.getRange(2, 1, guestsRows.length, guestsHeaders.length).setValues(guestsRows);

    setSettingValue_('venueName', "蘭克斯特 Lancaster House（君品 Collection）");
    setSettingValue_('weddingDate', "2027-01-09");
    setSettingValue_('anniversaryDate', "2028-01-09");

    return {
      ok: true,
      tableCount: tablesRows.length,
      guestCount: guestsRows.length,
      message: '已成功匯入蘭克斯特 ' + tablesRows.length + ' 桌座位圖與 ' + guestsRows.length + ' 位賓客名單！'
    };
  });
}

function adminImportReal0109Data(payload) {
  const auth = verifyRolePassword('admin', payload.password);
  if (!auth.ok) throw new Error(auth.message);
  const res = importReal0109SeatingData();
  res.overview = adminGetOverview(payload.password);
  return res;
}

function getReal0109TablesRows_() {
  return [["T0","主桌","中央前方",50,22,12,"最親愛的雙方家人們，謝謝您們一路以來的栽培、疼愛與祝福，今天有您們在主桌見證琮岱與美雅的幸福，是我們最珍貴的禮物！"],["T1","新郎親友1","左側前排",14,18,10,"親愛的新郎親友們，謝謝您們專程來見證琮岱與美雅的人生大事！請盡情享用美酒佳餚，記得幫男方戰隊衝聲勢喔！"],["T2","新郎親友2","左側中前",14,34,10,"感謝一路看著琮岱長大的至親長輩與親友們，今天大家歡聚一堂，敬祝闔家平安喜樂，等等敬酒見！"],["T3","新郎親友3","左側中排",14,51,10,"親愛的男方家族親友們，謝謝您們遠道而來送上滿滿祝福，快掃描體驗拍貼機跟祝福彈幕，留下最棒的回憶！"],["T5","護國神山1","左側中後",14,68,10,"最強的護國神山神隊友們！今天不用 on-call、不用開會，安心大口吃美食、玩快問快答，幫男方戰隊把聲勢衝到最高！"],["T7","新郎家人","左中前排",27,25,10,"最親愛的新郎家人與摯友們，謝謝您們一直以來的支持與照顧，今天一起熱鬧歡聚，把最棒的笑容留在蘭克斯特！"],["T8","追夢大寶貝1","紅毯左前",40,38,11,"最可愛的追夢大寶貝們！謝謝你們一路相伴與應援，今天我們在紅毯旁搖滾區相見，快用祝福彈幕洗版大螢幕！"],["T9","追夢大寶貝2","左中中後",27,60,10,"追夢大寶貝二軍報到！謝謝你們滿滿的愛與義氣相挺，記得去拍貼機留下最浮誇的合照，並幫女方戰隊狂按集氣！"],["T10","護國神山2","左中後排",27,75,11,"護國神山戰友們齊聚一堂！今天把專案先放一邊，全場尋寶闖關跟快問快答就靠你們奪冠了！"],["T11","護國神山3","左中底排",27,90,10,"護國神山三軍出動！感謝各位平時在職場上的罩著與陪伴，今天盡情吃喝乾杯，祝福大家都能抱走排行榜大獎！"],["T12","追夢大寶貝3","紅毯左後",40,68,11,"追夢大寶貝三軍集結！謝謝你們讓籌備婚禮的每一刻都充滿笑聲，今天大家一起美美拍照、玩翻全場！"],["T13","護國神山4你","紅毯左底",40,84,10,"護國神山就是你！感謝這群最罩的戰友們來喝喜酒，快拿起手機幫張琮岱戰隊衝聲勢，別讓女方親友專美於前！"],["T14","彰師英語系1","紅毯右前",60,38,10,"彰師英語系的寶貝同學們！從青春大學時代一路走到今天，謝謝你們見證美雅披上婚紗，快幫女方戰隊集氣！"],["T15","彰師英語系2","紅毯右後",60,68,11,"彰師英語系全員集合！好久沒這樣熱鬧大聚會了，今天拍貼機、祝福牆、快問快答一個都不能少，等下敬酒乾杯！"],["T16","彰師機電系","紅毯右底",60,84,11,"彰師機電系熱血兄弟們！從大學時期一起熬夜到今天來喝琮岱喜酒，快問快答「最懂新人的朋友」冠軍就看你們了！"],["T17","新娘VVIP","右中前排",73,25,9,"最尊榮的新娘 VVIP 摯愛家人們！謝謝您們從小到大滿滿的疼愛與守護，有您們在身邊祝福是美雅最大的幸福！"],["T18","教育同樂會","右中中後",73,60,11,"最棒的教育同樂會好夥伴們！平常辛苦培育下一代，今天徹底放鬆享受美食與遊戲，記得寫封時光膠囊給一年後的我們喔！"],["T19","童年守護桌1","右中後排",73,75,10,"陪著我們一路長大的童年守護者們！謝謝您們見證每一個成長瞬間，今天請盡情享用午宴，一起分享這份喜悅！"],["T20","童年守護桌2","右中底排",73,90,9,"親愛的童年守護好友與家人們，感謝您們溫暖的陪伴與祝福，快掃描拍張專屬拍貼留念，留下最甜的笑容！"],["T21","新娘VIP1","右側前排",86,18,11,"新娘 VIP 一號貴賓席！謝謝最親愛的家人與長輩們蒞臨祝福，今天請安心享受蘭克斯特的美好午後與佳餚！"],["T22","新娘VIP2","右側中前",86,34,11,"新娘 VIP 二號貴賓席！感謝各位至親好久不見的大團圓，歡迎傳送祝福上大螢幕，讓全場一起感受大家的熱情！"],["T23","新娘VIP3","右側中排",86,51,11,"新娘 VIP 三號貴賓席！謝謝各位親朋好友盛裝出席，祝大家今天吃得開心、玩得盡興，也幫女方親友戰隊加油！"],["T24","新娘親友團","右側中後",86,68,10,"最熱情的新娘親友團！謝謝叔叔阿姨與各位親友一路相挺，今天歡聚蘭克斯特，敬祝大家平安順心、萬事如意！"],["T25","日興宮福德祠","右側後排",86,84,10,"感謝日興宮福德祠的各位長輩與貴賓撥冗蒞臨賜福！有您們的到來讓今天的婚宴倍增光彩，敬祝闔家安康、福星高照！"]];
}

function getReal0109GuestsRows_() {
  return [["G001","琮岱","","T0","groom","主桌至親","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G002","琮岱媽","","T0","groom","主桌至親","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G003","琮岱爸","","T0","groom","主桌至親","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G004","琮岱舅舅","","T0","groom","主桌至親","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G005","琮岱大阿姨","","T0","groom","主桌至親","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G006","琮岱阿嬤","","T0","groom","主桌至親","penguin|crown|glasses|bowtie|sky",false,"",0,"",""],["G007","美雅","","T0","bride","主桌至親","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G008","美雅爸","","T0","bride","主桌至親","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G009","美雅媽","","T0","bride","主桌至親","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G010","美雅大舅舅","","T0","bride","主桌至親","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","私下拿中西式餅"],["G011","美雅阿伯","","T0","bride","主桌至親","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G012","美雅伯母","","T0","bride","主桌至親","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G013","大姨丈","","T1","groom","新郎親友1","shiba|crown|sparkle|bowtie|sky",false,"",0,"","私下拿中西式餅"],["G014","表姊","","T1","groom","新郎親友1","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","私下拿中西式餅"],["G015","紀毓娟1","","T1","groom","新郎親友1","bear|beret|glasses|bowtie|gold",false,"",0,"","私下拿中西式餅"],["G016","紀毓娟2","","T1","groom","新郎親友1","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G017","紀毓娟3","","T1","groom","新郎親友1","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G018","紀毓娟4","","T1","groom","新郎親友1","penguin|crown|glasses|bowtie|sky",false,"",0,"",""],["G019","陳郁婷","","T1","groom","新郎親友1","shiba|crown|sparkle|bowtie|sky",false,"",0,"","私下拿中西式餅"],["G020","舅媽","","T1","groom","新郎親友1","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G021","二阿姨3","","T1","groom","新郎親友1","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G022","二阿姨4","","T1","groom","新郎親友1","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G023","二阿姨5","","T2","groom","新郎親友2","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G024","二阿姨6","","T2","groom","新郎親友2","penguin|crown|glasses|bowtie|sky",false,"",0,"",""],["G025","二阿姨7","","T2","groom","新郎親友2","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G026","二阿姨8","","T2","groom","新郎親友2","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G027","二阿姨9","","T2","groom","新郎親友2","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G028","二阿姨10","","T2","groom","新郎親友2","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G029","二阿姨11","","T2","groom","新郎親友2","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G030","二阿姨12","","T2","groom","新郎親友2","penguin|crown|glasses|bowtie|sky",false,"",0,"",""],["G031","二阿姨13","","T2","groom","新郎親友2","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G032","胡凱翔1","","T3","groom","新郎親友3","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","私下拿中西式餅"],["G033","胡凱翔2","","T3","groom","新郎親友3","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G034","小阿姨1","","T3","groom","新郎親友3","shiba|beret|smile|champagne|sky",false,"",0,"","私下拿中西式餅"],["G035","小阿姨2","","T3","groom","新郎親友3","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G036","二阿姨","","T3","groom","新郎親友3","penguin|crown|glasses|bowtie|sky",false,"",0,"","私下拿中西式餅"],["G037","二姨丈","","T3","groom","新郎親友3","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G038","何文正1","","T3","groom","新郎親友3","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G039","何文正2","","T3","groom","新郎親友3","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G040","林俊逸1","","T3","groom","新郎親友3","shiba|beret|smile|champagne|sky",false,"",0,"","中式餅"],["G041","林俊逸2","","T3","groom","新郎親友3","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G042","羅世辰","","T5","groom","護國神山1","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G043","尤聖源1","","T5","groom","護國神山1","shiba|crown|sparkle|bowtie|sky",false,"",0,"","中式餅"],["G044","尤聖源2","","T5","groom","護國神山1","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G045","尤聖源3","","T5","groom","護國神山1","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G046","吳闓任1","","T5","groom","護國神山1","shiba|beret|smile|champagne|sky",false,"",0,"","中式餅"],["G047","吳闓任2","","T5","groom","護國神山1","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G048","辛文傑1","","T5","groom","護國神山1","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G049","辛文傑2","","T5","groom","護國神山1","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G050","辛文傑3","","T5","groom","護國神山1","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G051","辛文傑4","","T5","groom","護國神山1","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G052","廖顯橙1","","T25","bride","日興宮福德祠","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G053","廖顯橙2","","T25","bride","日興宮福德祠","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G054","廖富銘1","","T25","bride","日興宮福德祠","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G055","廖富銘2","","T25","bride","日興宮福德祠","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G056","正煌","","T25","bride","日興宮福德祠","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G057","建利","","T25","bride","日興宮福德祠","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G058","婉儀","","T25","bride","日興宮福德祠","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G059","小英","","T25","bride","日興宮福德祠","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G060","柱","","T25","bride","日興宮福德祠","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G061","如","","T25","bride","日興宮福德祠","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G062","二姑姑","","T7","groom","新郎家人","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G063","二叔叔","","T7","groom","新郎家人","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G064","大姑姑","","T7","groom","新郎家人","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G065","大姑丈","","T7","groom","新郎家人","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G066","姊姊","","T7","groom","新郎家人","penguin|crown|glasses|bowtie|sky",false,"",0,"",""],["G067","姊夫","","T7","groom","新郎家人","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G068","叡叡","","T7","groom","新郎家人","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G069","柚子","","T7","groom","新郎家人","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G070","琮岱爸朋友1","","T7","groom","新郎家人","shiba|beret|smile|champagne|sky",false,"",0,"","中式餅"],["G071","琮岱爸朋友2","","T7","groom","新郎家人","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G072","黃敏芳","","T8","bride","追夢大寶貝1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G073","邱瀞儀","","T8","bride","追夢大寶貝1","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G074","康晋瑋","","T8","bride","追夢大寶貝1","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G075","鄒宜芳1","","T8","bride","追夢大寶貝1","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G076","鄒宜芳2","","T8","bride","追夢大寶貝1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G077","郭乃華","","T8","bride","追夢大寶貝1","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G078","林翊","","T8","bride","追夢大寶貝1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G079","劉至塏","","T8","bride","追夢大寶貝1","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G080","俞姿廷","","T8","bride","追夢大寶貝1","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G081","簡志宇","","T8","bride","追夢大寶貝1","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G082","莊元瑀","","T8","bride","追夢大寶貝1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G083","詹仁傑1","","T9","bride","追夢大寶貝2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G084","詹仁傑2","","T9","bride","追夢大寶貝2","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G085","詹仁傑3","","T9","bride","追夢大寶貝2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G086","詹仁傑4","","T9","bride","追夢大寶貝2","bunny|heartBand|smile|bouquet|peach",false,"",0,"","兒童椅"],["G087","黃顯茜1","","T9","bride","追夢大寶貝2","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G088","黃顯茜2","","T9","bride","追夢大寶貝2","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G089","黃顯茜3","","T9","bride","追夢大寶貝2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","兒童椅"],["G090","黃顯茜4","","T9","bride","追夢大寶貝2","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","兒童椅"],["G091","蔡松熹1","","T9","bride","追夢大寶貝2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G092","蔡松熹2","","T9","bride","追夢大寶貝2","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G093","朱祐廷1","","T10","groom","護國神山2","bear|beret|glasses|bowtie|gold",false,"",0,"","中式餅"],["G094","朱祐廷2","","T10","groom","護國神山2","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G095","朱祐廷3","","T10","groom","護國神山2","bear|crown|sparkle|bowtie|mint",false,"",0,"","兒童椅"],["G096","孫大澤1","","T10","groom","護國神山2","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G097","孫大澤2","","T10","groom","護國神山2","shiba|crown|sparkle|bowtie|sky",false,"",0,"",""],["G098","唐郡謙","","T10","groom","護國神山2","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G099","張信昌1","","T10","groom","護國神山2","bear|beret|glasses|bowtie|gold",false,"",0,"","中式餅"],["G100","張信昌2","","T10","groom","護國神山2","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G101","張振濠","","T10","groom","護國神山2","bear|crown|sparkle|bowtie|mint",false,"",0,"","中式餅"],["G102","林育樞","","T10","groom","護國神山2","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅、素食"],["G103","黃宇駿","","T10","groom","護國神山2","shiba|crown|sparkle|bowtie|sky",false,"",0,"","中式餅"],["G104","賴彥哲1","","T11","groom","護國神山3","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G105","賴彥哲2","","T11","groom","護國神山3","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G106","賴彥哲3","","T11","groom","護國神山3","shiba|beret|smile|champagne|sky",false,"",0,"","兒童椅"],["G107","盧彥齊","","T11","groom","護國神山3","bear|crown|sparkle|bowtie|mint",false,"",0,"","中式餅"],["G108","劉凌瑛","","T11","groom","護國神山3","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G109","陳政新","","T11","groom","護國神山3","shiba|crown|sparkle|bowtie|sky",false,"",0,"","中式餅"],["G110","鄒永緯","","T11","groom","護國神山3","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G111","吳毓暐1","","T11","groom","護國神山3","bear|beret|glasses|bowtie|gold",false,"",0,"","中式餅"],["G112","吳毓暐2","","T11","groom","護國神山3","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G113","林奕安","","T11","groom","護國神山3","bear|crown|sparkle|bowtie|mint",false,"",0,"","中式餅"],["G114","陳欣羽1","","T12","bride","追夢大寶貝3","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G115","陳欣羽2","","T12","bride","追夢大寶貝3","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G116","陳欣羽3","","T12","bride","追夢大寶貝3","bunny|heartBand|smile|bouquet|peach",false,"",0,"","兒童椅"],["G117","陳欣羽4","","T12","bride","追夢大寶貝3","fox|crown|sparkle|pearl|rose",false,"",0,"","兒童椅"],["G118","張家豪1","","T12","bride","追夢大寶貝3","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G119","張家豪2","","T12","bride","追夢大寶貝3","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G120","張家豪3","","T12","bride","追夢大寶貝3","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G121","陳煒益","","T12","bride","追夢大寶貝3","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G122","劉展毓","","T12","bride","追夢大寶貝3","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G123","黃莉方","","T12","bride","追夢大寶貝3","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G124","林心怡","","T12","bride","追夢大寶貝3","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G125","孫將逞1","","T13","groom","護國神山4你","bear|crown|sparkle|bowtie|mint",false,"",0,"","中式餅"],["G126","孫將逞2","","T13","groom","護國神山4你","penguin|crown|glasses|bowtie|sky",false,"",0,"",""],["G127","孫將逞3","","T13","groom","護國神山4你","shiba|crown|sparkle|bowtie|sky",false,"",0,"","兒童椅"],["G128","劉郁明","","T13","groom","護國神山4你","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G129","唐威1","","T13","groom","護國神山4你","bear|beret|glasses|bowtie|gold",false,"",0,"","中式餅"],["G130","唐威2","","T13","groom","護國神山4你","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G131","唐威3","","T13","groom","護國神山4你","bear|crown|sparkle|bowtie|mint",false,"",0,"","兒童椅"],["G132","洪英愷","","T13","groom","護國神山4你","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G133","廖家賢1","","T13","groom","護國神山4你","shiba|crown|sparkle|bowtie|sky",false,"",0,"","中式餅"],["G134","廖家賢2","","T13","groom","護國神山4你","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"",""],["G135","陳沛瑄","","T14","bride","彰師英語系1","fox|crown|sparkle|pearl|rose",false,"",0,"","私下拿中西式餅"],["G136","張家慈","","T14","bride","彰師英語系1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","私下拿中西式餅"],["G137","阿詹(張家慈男友)","","T14","bride","彰師英語系1","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G138","蔡思齊","","T14","bride","彰師英語系1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G139","黃資容","","T14","bride","彰師英語系1","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G140","陳韋汝","","T14","bride","彰師英語系1","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G141","曾景愉","","T14","bride","彰師英語系1","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G142","邱孟竹","","T14","bride","彰師英語系1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G143","李璨萌","","T14","bride","彰師英語系1","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G144","姚宇謙","","T14","bride","彰師英語系1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G145","呂采凌","","T15","bride","彰師英語系2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G146","歐鵬(呂采凌男友)","","T15","bride","彰師英語系2","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G147","呂家儀","","T15","bride","彰師英語系2","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G148","林育璇Tess","","T15","bride","彰師英語系2","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G149","傅筱懿","","T15","bride","彰師英語系2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G150","呂育瑩","","T15","bride","彰師英語系2","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G151","邵子芹","","T15","bride","彰師英語系2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G152","施伊","","T15","bride","彰師英語系2","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G153","張愷容","","T15","bride","彰師英語系2","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G154","楊紫婷","","T15","bride","彰師英語系2","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G155","陳怡臻","","T15","bride","彰師英語系2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G156","張益睿","","T16","groom","彰師機電系","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G157","楊傑丞","","T16","groom","彰師機電系","shiba|crown|sparkle|bowtie|sky",false,"",0,"","中式餅"],["G158","謝元融","","T16","groom","彰師機電系","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G159","丁銘建1","","T16","groom","彰師機電系","bear|beret|glasses|bowtie|gold",false,"",0,"","中式餅"],["G160","丁銘建2","","T16","groom","彰師機電系","shiba|beret|smile|champagne|sky",false,"",0,"",""],["G161","丁銘建3","","T16","groom","彰師機電系","bear|crown|sparkle|bowtie|mint",false,"",0,"",""],["G162","洪進丁","","T16","groom","彰師機電系","penguin|crown|glasses|bowtie|sky",false,"",0,"","中式餅"],["G163","郭再欽","","T16","groom","彰師機電系","shiba|crown|sparkle|bowtie|sky",false,"",0,"","中式餅"],["G164","余俊樂1","","T16","groom","彰師機電系","penguin|partyHat|sunglasses|champagne|mint",false,"",0,"","中式餅"],["G165","余俊樂2","","T16","groom","彰師機電系","bear|beret|glasses|bowtie|gold",false,"",0,"",""],["G166","林柏軒","","T16","groom","彰師機電系","shiba|beret|smile|champagne|sky",false,"",0,"","私下拿中西式餅"],["G167","大姑姑","","T17","bride","新娘VVIP","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G168","文郁哥哥","","T17","bride","新娘VVIP","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G169","文郁哥哥2","","T17","bride","新娘VVIP","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G170","文郁哥哥3","","T17","bride","新娘VVIP","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G171","碧霜1","","T17","bride","新娘VVIP","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G172","碧霜2","","T17","bride","新娘VVIP","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G173","碧霜3","","T17","bride","新娘VVIP","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G174","碧霜4","","T17","bride","新娘VVIP","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G175","碧霜5","","T17","bride","新娘VVIP","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G176","閻立恩","","T18","bride","教育同樂會","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G177","江柏穎1","","T18","bride","教育同樂會","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G178","江柏穎2","","T18","bride","教育同樂會","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G179","林冠妤","","T18","bride","教育同樂會","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G180","林宜臻","","T18","bride","教育同樂會","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G181","陳佳慧","","T18","bride","教育同樂會","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G182","李宛庭","","T18","bride","教育同樂會","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅、素食"],["G183","蘇鈺琪1","","T18","bride","教育同樂會","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G184","蘇鈺琪2","","T18","bride","教育同樂會","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G185","劉佳柔","","T18","bride","教育同樂會","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G186","賴姿廷","","T18","bride","教育同樂會","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G187","徐蕙雯","","T19","bride","童年守護桌1","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G188","姚雅芳","","T19","bride","童年守護桌1","bunny|heartBand|smile|bouquet|peach",false,"",0,"","西式喜餅"],["G189","曾怡芳1","","T19","bride","童年守護桌1","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G190","曾怡芳2","","T19","bride","童年守護桌1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G191","曾怡芳3","","T19","bride","童年守護桌1","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G192","鍾承翰","","T19","bride","童年守護桌1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G193","小舅舅1","","T19","bride","童年守護桌1","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","私下拿中西式餅"],["G194","小舅舅2","","T19","bride","童年守護桌1","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G195","小舅舅3","","T19","bride","童年守護桌1","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G196","小舅舅4","","T19","bride","童年守護桌1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G197","陳寶英1","","T20","bride","童年守護桌2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅、素食"],["G198","陳寶英2","","T20","bride","童年守護桌2","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G199","陳寶英3","","T20","bride","童年守護桌2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G200","陳寶英4","","T20","bride","童年守護桌2","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G201","曾郁純1","","T20","bride","童年守護桌2","fox|crown|sparkle|pearl|rose",false,"",0,"","西式喜餅"],["G202","曾郁純2","","T20","bride","童年守護桌2","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G203","曾郁純3","","T20","bride","童年守護桌2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G204","陳怡華1","","T20","bride","童年守護桌2","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","西式喜餅"],["G205","陳怡華2","","T20","bride","童年守護桌2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G206","婉如1","","T21","bride","新娘VIP1","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G207","婉如2","","T21","bride","新娘VIP1","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G208","婉如3","","T21","bride","新娘VIP1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G209","婉如4","","T21","bride","新娘VIP1","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G210","二姑姑","","T21","bride","新娘VIP1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G211","二姑丈","","T21","bride","新娘VIP1","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G212","逸恬1","","T21","bride","新娘VIP1","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G213","逸恬2","","T21","bride","新娘VIP1","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G214","嘟嘟1","","T21","bride","新娘VIP1","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G215","嘟嘟2","","T21","bride","新娘VIP1","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G216","嘟嘟3","","T21","bride","新娘VIP1","fox|flowerCrown|smile|bouquet|gold",false,"",0,"","兒童椅"],["G217","妞妞1","","T22","bride","新娘VIP2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G218","妞妞2","","T22","bride","新娘VIP2","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G219","妞妞3","","T22","bride","新娘VIP2","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G220","老郭1","","T22","bride","新娘VIP2","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G221","老郭2","","T22","bride","新娘VIP2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G222","小姑姑1","","T22","bride","新娘VIP2","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G223","小姑姑2","","T22","bride","新娘VIP2","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G224","小姑姑3","","T22","bride","新娘VIP2","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G225","小姑姑4","","T22","bride","新娘VIP2","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G226","小姑姑5","","T22","bride","新娘VIP2","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G227","小姑姑6","","T22","bride","新娘VIP2","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"","兒童椅"],["G228","小慧姐姐1","","T23","bride","新娘VIP3","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G229","小慧姐姐2","","T23","bride","新娘VIP3","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G230","小慧姐姐3","","T23","bride","新娘VIP3","bunny|heartBand|smile|bouquet|peach",false,"",0,"","兒童椅"],["G231","大伯母","","T23","bride","新娘VIP3","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G232","凡懿","","T23","bride","新娘VIP3","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G233","明姝","","T23","bride","新娘VIP3","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G234","禹鈞","","T23","bride","新娘VIP3","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G235","黃揚程","","T23","bride","新娘VIP3","cat|flowerCrown|hearts|pearl|rose",false,"",0,"","西式喜餅"],["G236","弟弟","","T23","bride","新娘VIP3","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G237","育雞","","T23","bride","新娘VIP3","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G238","U楨","","T23","bride","新娘VIP3","cat|heartBand|sparkle|bouquet|peach",false,"",0,"","西式喜餅"],["G239","阿興叔叔1","","T24","bride","新娘親友團","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G240","阿興叔叔2","","T24","bride","新娘親友團","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G241","阿庸阿伯1","","T24","bride","新娘親友團","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G242","阿庸阿伯2","","T24","bride","新娘親友團","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""],["G243","阿達叔公1","","T24","bride","新娘親友團","fox|crown|sparkle|pearl|rose",false,"",0,"",""],["G244","小黑阿伯1","","T24","bride","新娘親友團","cat|heartBand|sparkle|bouquet|peach",false,"",0,"",""],["G245","小黑阿伯2","","T24","bride","新娘親友團","bunny|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G246","謝董1","","T24","bride","新娘親友團","fox|flowerCrown|smile|bouquet|gold",false,"",0,"",""],["G247","謝董2","","T24","bride","新娘親友團","cat|flowerCrown|hearts|pearl|rose",false,"",0,"",""],["G248","廖述湖","","T24","bride","新娘親友團","bunny|heartBand|smile|bouquet|peach",false,"",0,"",""]];
}
// === END_REAL_0109_DATA ===
