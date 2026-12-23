(function () {
  'use strict';

  // ==========================================================================
  // 1. 內嵌向量角色頭像 (無外部圖片依賴)
  // ==========================================================================
  const AVATARS = {
    shiba: {
      label: '紳士柴犬',
      svg: '<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#F5E4CA"/><polygon points="15,24 20,10 28,20" fill="#D49553"/><polygon points="49,24 44,10 36,20" fill="#D49553"/><circle cx="32" cy="34" r="18" fill="#E3A864"/><ellipse cx="32" cy="40" rx="13" ry="10" fill="#FFF7EB"/><circle cx="25" cy="31" r="2.4" fill="#2D2420"/><circle cx="39" cy="31" r="2.4" fill="#2D2420"/><ellipse cx="32" cy="37" rx="3.2" ry="2.2" fill="#2D2420"/><path d="M29 41 Q32 44 35 41" stroke="#2D2420" stroke-width="2" fill="none" stroke-linecap="round"/><polygon points="26,52 32,49 38,52 32,56" fill="#C4746D"/></svg>'
    },
    cat: {
      label: '花冠貓咪',
      svg: '<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#F8E7E4"/><polygon points="16,26 19,12 29,21" fill="#E8D8CC"/><polygon points="48,26 45,12 35,21" fill="#E8D8CC"/><circle cx="32" cy="35" r="17" fill="#F4EAE1"/><circle cx="26" cy="33" r="2.3" fill="#2D2420"/><circle cx="38" cy="33" r="2.3" fill="#2D2420"/><polygon points="30,37 34,37 32,39.5" fill="#D98B84"/><circle cx="24" cy="18" r="3.5" fill="#E3978F"/><circle cx="32" cy="16" r="4" fill="#E4C392"/><circle cx="40" cy="18" r="3.5" fill="#88A994"/></svg>'
    },
    bunny: {
      label: '香檳兔兔',
      svg: '<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#EFE7F0"/><ellipse cx="25" cy="19" rx="4.5" ry="12" fill="#FFFDF9" stroke="#DEC9BE" stroke-width="1.5"/><ellipse cx="39" cy="19" rx="4.5" ry="12" fill="#FFFDF9" stroke="#DEC9BE" stroke-width="1.5"/><circle cx="32" cy="38" r="16" fill="#FFFDF9"/><circle cx="26" cy="36" r="2.2" fill="#2D2420"/><circle cx="38" cy="36" r="2.2" fill="#2D2420"/><circle cx="22" cy="40" r="2.8" fill="#F3C1BC"/><circle cx="42" cy="40" r="2.8" fill="#F3C1BC"/><path d="M29 41 Q32 44 35 41" stroke="#C4746D" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
    },
    bear: {
      label: '禮服小熊',
      svg: '<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#EAE2D6"/><circle cx="19" cy="21" r="6.5" fill="#9E7353"/><circle cx="45" cy="21" r="6.5" fill="#9E7353"/><circle cx="32" cy="35" r="17" fill="#B38663"/><ellipse cx="32" cy="40" rx="8" ry="6" fill="#E8D2BC"/><circle cx="25" cy="32" r="2.3" fill="#2D2420"/><circle cx="39" cy="32" r="2.3" fill="#2D2420"/><ellipse cx="32" cy="38" rx="3" ry="2" fill="#2D2420"/><rect x="27" y="51" width="10" height="5" rx="2" fill="#2D2420"/></svg>'
    },
    penguin: {
      label: '領結企鵝',
      svg: '<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#E2ECEE"/><circle cx="32" cy="34" r="18" fill="#3B424A"/><ellipse cx="32" cy="39" rx="13" ry="12" fill="#FFFFFF"/><circle cx="26" cy="31" r="2.4" fill="#2D2420"/><circle cx="38" cy="31" r="2.4" fill="#2D2420"/><polygon points="28,36 36,36 32,41" fill="#E2A44D"/><polygon points="25,51 32,48 39,51 32,55" fill="#B88B58"/></svg>'
    },
    fox: {
      label: '皇冠狐狸',
      svg: '<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#F3E9DD"/><polygon points="15,27 19,12 29,22" fill="#D27A4B"/><polygon points="49,27 45,12 35,22" fill="#D27A4B"/><ellipse cx="32" cy="36" rx="18" ry="15" fill="#DF8857"/><path d="M16 38 Q32 54 48 38 L32 50 Z" fill="#FFF7EE"/><circle cx="25" cy="34" r="2.2" fill="#2D2420"/><circle cx="39" cy="34" r="2.2" fill="#2D2420"/><circle cx="32" cy="40" r="2.4" fill="#2D2420"/><polygon points="26,18 29,12 32,16 35,12 38,18" fill="#E4C392"/></svg>'
    }
  };

  function getAvatarSvg(key) {
    return (AVATARS[key] || AVATARS.shiba).svg;
  }

  // ==========================================================================
  // 2. 偵測環境：Google Apps Script 真實後端 vs 本地彩排模擬後端
  // ==========================================================================
  const IS_GAS = (typeof google !== 'undefined' && google.script && google.script.run);
  const DEMO_KEY = 'wedding_gas_demo_store_v1';
  const syncChannel = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('wedding_gas_sync_v1') : null;

  function createDefaultDemoDb() {
    const now = Date.now();
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return {
      settings: {
        coupleNames: '林子軒 & 陳語彤',
        coupleMonogram: 'Z&Y',
        weddingDate: `${y}-${m}-${d}`,
        anniversaryDate: `${y + 1}-${m}-${d}`,
        venueName: '台北君悅酒店・凱悅廳',
        targetGiftAmount: 680000,
        bridePassword: '5201314',
        receptionPassword: '8888',
        adminPassword: 'admin2026',
        coupleEmail: 'couple@example.com',
        driveFolderUrl: ''
      },
      tables: [
        { TableId: 'T0', TableName: '主桌', Zone: '中央前方', PosX: 50, PosY: 22, Seats: 12, WelcomeMessage: '最親愛的家人們，謝謝您們一路以來的栽培與祝福，今天有您們在身邊是我們最大的幸福！' },
        { TableId: 'T1', TableName: '摯友青春桌', Zone: '左側前排', PosX: 22, PosY: 42, Seats: 10, WelcomeMessage: '大學同窗們！從宿舍宵夜吃到今天喝喜酒，今晚不醉不歸，記得多拍幾張拍貼留念！' },
        { TableId: 'T2', TableName: '新娘閨蜜桌', Zone: '右側前排', PosX: 78, PosY: 42, Seats: 10, WelcomeMessage: '我最愛的姊妹們，謝謝妳們陪我挑婚紗、聽我碎念，今天妳們都是全場最美！' },
        { TableId: 'T3', TableName: '設計研發戰友桌', Zone: '左側中排', PosX: 22, PosY: 63, Seats: 10, WelcomeMessage: '感謝各位神隊友在籌備婚禮期間罩著進度，今天完全不用開會，安心享受大餐！' },
        { TableId: 'T4', TableName: '新郎球友熱血桌', Zone: '右側中排', PosX: 78, PosY: 63, Seats: 10, WelcomeMessage: '週六早上七點的球場兄弟們，今天不用跑快攻，但快問快答一定要拿第一名！' },
        { TableId: 'T5', TableName: '旅行同好桌', Zone: '左側後排', PosX: 22, PosY: 84, Seats: 10, WelcomeMessage: '一起看過極光、追過櫻花的旅伴們，我們人生的新旅程今天正式啟航，謝謝你們見證！' },
        { TableId: 'T6', TableName: '家族歡聚桌', Zone: '右側後排', PosX: 78, PosY: 84, Seats: 10, WelcomeMessage: '親愛的叔叔阿姨與表兄弟姊妹們，好久不見！歡迎盡情享用佳餚，等下敬酒見！' }
      ],
      guests: [
        { GuestId: 'G001', Name: '張志明', PhoneLast3: '318', TableId: 'T1', Title: '新郎大學室友', Avatar: 'shiba', CheckedIn: false, CheckInTime: '', Points: 150, Badges: ['初來乍到'], Note: '吃素' },
        { GuestId: 'G002', Name: '林佳穎', PhoneLast3: '902', TableId: 'T2', Title: '新娘頭號閨蜜', Avatar: 'cat', CheckedIn: true, CheckInTime: new Date(now - 900000).toISOString(), Points: 420, Badges: ['初來乍到', '祝福大使'], Note: '' },
        { GuestId: 'G003', Name: '王大衛', PhoneLast3: '455', TableId: 'T3', Title: '神隊友工程師', Avatar: 'penguin', CheckedIn: true, CheckInTime: new Date(now - 700000).toISOString(), Points: 310, Badges: ['初來乍到'], Note: '' },
        { GuestId: 'G004', Name: '陳雅婷', PhoneLast3: '771', TableId: 'T2', Title: '伴娘團軍師', Avatar: 'bunny', CheckedIn: true, CheckInTime: new Date(now - 500000).toISOString(), Points: 530, Badges: ['初來乍到', '鷹眼偵探'], Note: '' },
        { GuestId: 'G005', Name: '黃柏翰', PhoneLast3: '209', TableId: 'T4', Title: '三分球神射手', Avatar: 'bear', CheckedIn: false, CheckInTime: '', Points: 0, Badges: [], Note: '攜伴1位' },
        { GuestId: 'G006', Name: '吳佩珊', PhoneLast3: '614', TableId: 'T1', Title: '社團學姊', Avatar: 'fox', CheckedIn: true, CheckInTime: new Date(now - 350000).toISOString(), Points: 260, Badges: ['初來乍到'], Note: '需兒童椅' },
        { GuestId: 'G007', Name: '周子豪', PhoneLast3: '883', TableId: 'T5', Title: '冰島旅伴攝影師', Avatar: 'shiba', CheckedIn: false, CheckInTime: '', Points: 0, Badges: [], Note: '' },
        { GuestId: 'G008', Name: '蔡宜蓁', PhoneLast3: '126', TableId: 'T3', Title: '設計總監', Avatar: 'cat', CheckedIn: false, CheckInTime: '', Points: 0, Badges: [], Note: '' }
      ],
      gifts: [
        { GiftId: 'GF-1001', Timestamp: new Date(now - 2400000).toISOString(), GuestId: 'G002', GuestName: '林佳穎', Amount: 6600, Method: '現金', IsGroupGift: false, GroupMembers: '', NeedShipCake: false, CakeTaken: true, StaffName: '招待小芸', Note: '' },
        { GiftId: 'GF-1002', Timestamp: new Date(now - 1800000).toISOString(), GuestId: 'G003', GuestName: '王大衛', Amount: 3600, Method: '現金', IsGroupGift: false, GroupMembers: '', NeedShipCake: false, CakeTaken: true, StaffName: '招待小芸', Note: '' },
        { GiftId: 'GF-1003', Timestamp: new Date(now - 1200000).toISOString(), GuestId: 'G004', GuestName: '陳雅婷', Amount: 12000, Method: '現金', IsGroupGift: true, GroupMembers: '陳雅婷、李小美、周琪琪', NeedShipCake: true, CakeTaken: false, StaffName: '招待阿哲', Note: '寄至新竹市光復路' },
        { GiftId: 'GF-1004', Timestamp: new Date(now - 600000).toISOString(), GuestId: 'G006', GuestName: '吳佩珊', Amount: 6000, Method: '轉帳', IsGroupGift: false, GroupMembers: '', NeedShipCake: false, CakeTaken: true, StaffName: '招待阿哲', Note: '' },
        { GiftId: 'GF-1005', Timestamp: new Date(now - 420000).toISOString(), GuestId: 'WALKIN', GuestName: '林伯父全家', Amount: 168000, Method: '轉帳', IsGroupGift: true, GroupMembers: '林伯父、林伯母、堂哥一家', NeedShipCake: false, CakeTaken: true, StaffName: '總招待', Note: '長輩祝福' },
        { GiftId: 'GF-1006', Timestamp: new Date(now - 240000).toISOString(), GuestId: 'WALKIN', GuestName: '陳董事長伉儷', Amount: 260000, Method: '現金', IsGroupGift: false, GroupMembers: '', NeedShipCake: true, CakeTaken: false, StaffName: '總招待', Note: '週一專人補寄喜餅' }
      ],
      quests: [
        { QuestId: 'Q01', Title: '與新娘爸爸合照', Description: '找到今日最帥氣的岳父大人合照留念，上傳照片即完成！', Points: 200, BadgeName: '岳父認證', RequirePhoto: true, SecretCode: '' },
        { QuestId: 'Q02', Title: '上傳一道最愛的菜色', Description: '拍下今天婚宴你最驚豔的一道料理並分享給大家！', Points: 120, BadgeName: '婚宴美食家', RequirePhoto: true, SecretCode: '' },
        { QuestId: 'Q03', Title: '找到戴貝雷帽的招待', Description: '全場尋找戴著貝雷帽的神秘招待，向他索取今日通關密語！', Points: 250, BadgeName: '鷹眼偵探', RequirePhoto: false, SecretCode: 'LOVE2026' },
        { QuestId: 'Q04', Title: '同桌乾杯大合照', Description: '與同桌親友舉杯合影，記錄最歡樂的瞬間！', Points: 180, BadgeName: '氣氛擔當', RequirePhoto: true, SecretCode: '' },
        { QuestId: 'Q05', Title: '留下你的祝福彈幕', Description: '前往祝福留言牆發送一則祝福登上大螢幕（自動解鎖）。', Points: 100, BadgeName: '祝福大使', RequirePhoto: false, SecretCode: '' },
        { QuestId: 'Q06', Title: '封存一週年時光膠囊', Description: '寫下給一年後新人的一句話，送出未來的驚喜（自動解鎖）。', Points: 150, BadgeName: '時光旅人', RequirePhoto: false, SecretCode: '' }
      ],
      questLogs: [
        { LogId: 'QL-101', Timestamp: new Date(now - 1500000).toISOString(), GuestId: 'G002', GuestName: '林佳穎', QuestId: 'Q05', QuestTitle: '留下你的祝福彈幕', Points: 100, PhotoUrl: '', Note: '' },
        { LogId: 'QL-102', Timestamp: new Date(now - 900000).toISOString(), GuestId: 'G004', GuestName: '陳雅婷', QuestId: 'Q03', QuestTitle: '找到戴貝雷帽的招待', Points: 250, PhotoUrl: '', Note: '' }
      ],
      messages: [
        { MsgId: 'M-101', Timestamp: new Date(now - 1600000).toISOString(), GuestId: 'G002', GuestName: '林佳穎', TableName: '新娘閨蜜桌', Content: '語彤今天美到發光！子軒要一輩子寵愛她喔！💕', PhotoUrl: '', Approved: true },
        { MsgId: 'M-102', Timestamp: new Date(now - 1100000).toISOString(), GuestId: 'G003', GuestName: '王大衛', TableName: '設計研發戰友桌', Content: '恭喜兩位正式部署人生 2.0，永無 Bug！🥂', PhotoUrl: '', Approved: true },
        { MsgId: 'M-103', Timestamp: new Date(now - 500000).toISOString(), GuestId: 'G004', GuestName: '陳雅婷', TableName: '新娘閨蜜桌', Content: '從伴娘席看你們交換誓詞真的太感動了，百年好合！✨', PhotoUrl: '', Approved: true }
      ],
      quizQuestions: [
        { QuestionIndex: 1, Question: '子軒和語彤第一次單獨約會是在哪裡？', OptionA: '陽明山看夜景', OptionB: '信義區獨立書店咖啡廳', OptionC: '淡水老街吃阿給', OptionD: '台南牛肉湯排隊現場', CorrectIndex: 1, TimeLimitSec: 20, Story: '兩人在咖啡廳原本約下午兩點，結果聊到打烊還捨不得走！' },
        { QuestionIndex: 2, Question: '去日本自由行時，子軒在京都做出哪件讓語彤笑到流淚的事？', OptionA: '把抹茶粉當芥末', OptionB: '搭錯新幹線去到岡山', OptionC: '對著小鹿鞠躬被追了三條街', OptionD: '忘記行李箱密碼在車站解鎖', CorrectIndex: 2, TimeLimitSec: 20, Story: '原本想紳士地跟小鹿打招呼，結果口袋裡的鹿仙貝直接暴露！' },
        { QuestionIndex: 3, Question: '兩人吵架時，通常是誰先開口破冰求和？', OptionA: '子軒端出微糖微冰珍奶', OptionB: '語彤傳超可愛貓咪貼圖', OptionC: '剪刀石頭布決定', OptionD: '五分鐘後就忘記在吵什麼', CorrectIndex: 0, TimeLimitSec: 20, Story: '沒有一杯珍奶解決不了的事，如果有，就再加一份雞排！' },
        { QuestionIndex: 4, Question: '子軒求婚那天，戒指原本藏在什麼意想不到的地方？', OptionA: '提拉米蘇蛋糕裡', OptionB: '相機鏡頭蓋裡面', OptionC: '露營帳篷的星光燈串裡', OptionD: '小說書頁挖空處', CorrectIndex: 2, TimeLimitSec: 20, Story: '在宜蘭滿天星空的營地裡，一拉開燈串，戒盒就閃閃發亮地垂了下來！' }
      ],
      quizState: { State: 'WAITING', CurrentQuestionIndex: 1, StartedAtMs: 0 },
      quizAnswers: [],
      photos: [],
      timeCapsules: [
        { CapsuleId: 'TC-101', Timestamp: new Date(now - 800000).toISOString(), GuestName: '林佳穎', Relation: '新娘閨蜜', Message: '一週年快樂！希望你們還像今天一樣，每天睡前都有說不完的廢話和大笑！', AnniversaryDate: `${y + 1}-${m}-${d}`, Sent: false }
      ]
    };
  }

  function loadDemoDb() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const fresh = createDefaultDemoDb();
    saveDemoDb(fresh);
    return fresh;
  }

  function saveDemoDb(db) {
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(db));
      if (syncChannel) syncChannel.postMessage({ type: 'DB_UPDATED', at: Date.now() });
    } catch (e) {}
  }

  const DemoServer = {
    _publicSettings(db) {
      return {
        coupleNames: db.settings.coupleNames,
        coupleMonogram: db.settings.coupleMonogram,
        weddingDate: db.settings.weddingDate,
        anniversaryDate: db.settings.anniversaryDate,
        venueName: db.settings.venueName,
        targetGiftAmount: Number(db.settings.targetGiftAmount),
        driveFolderUrl: db.settings.driveFolderUrl || '',
        webAppUrl: window.location.href.split('?')[0]
      };
    },
    _leaderboard(db) {
      return db.guests
        .filter(g => g.Points > 0 || g.CheckedIn)
        .slice()
        .sort((a, b) => b.Points - a.Points);
    },
    _quizStatus(db, guestId) {
      const st = db.quizState;
      const q = db.quizQuestions.find(x => x.QuestionIndex === st.CurrentQuestionIndex) || db.quizQuestions[0];
      const qAns = db.quizAnswers.filter(a => a.QuestionIndex === st.CurrentQuestionIndex);
      const optionCounts = [0, 0, 0, 0];
      qAns.forEach(a => { if (a.SelectedIndex >= 0 && a.SelectedIndex < 4) optionCounts[a.SelectedIndex]++; });
      const myAnswer = guestId ? qAns.find(a => a.GuestId === guestId) || null : null;

      const scoreMap = {};
      db.quizAnswers.forEach(a => {
        if (!scoreMap[a.GuestId]) scoreMap[a.GuestId] = { GuestId: a.GuestId, GuestName: a.GuestName, QuizScore: 0, CorrectCount: 0 };
        scoreMap[a.GuestId].QuizScore += a.Score;
        if (a.IsCorrect) scoreMap[a.GuestId].CorrectCount++;
      });
      const quizLeaderboard = Object.values(scoreMap).sort((a, b) => b.QuizScore - a.QuizScore).slice(0, 10);
      const reveal = st.State === 'REVEAL' || st.State === 'FINISHED';

      return {
        state: st.State,
        currentQuestionIndex: st.CurrentQuestionIndex,
        totalQuestions: db.quizQuestions.length,
        startedAtMs: st.StartedAtMs,
        serverTimeMs: Date.now(),
        question: q ? {
          QuestionIndex: q.QuestionIndex,
          Question: q.Question,
          Options: [q.OptionA, q.OptionB, q.OptionC, q.OptionD],
          TimeLimitSec: q.TimeLimitSec,
          CorrectIndex: reveal ? q.CorrectIndex : -1,
          Story: reveal ? q.Story : ''
        } : null,
        optionCounts,
        answeredCount: qAns.length,
        myAnswer: myAnswer ? { SelectedIndex: myAnswer.SelectedIndex, IsCorrect: myAnswer.IsCorrect, Score: myAnswer.Score } : null,
        quizLeaderboard
      };
    },
    _addPoints(db, guestId, pts, badge) {
      const g = db.guests.find(x => x.GuestId === guestId);
      if (!g) return;
      g.Points = Number(g.Points || 0) + Number(pts || 0);
      if (badge && !g.Badges.includes(badge)) g.Badges.push(badge);
    },
    _autoQuest(db, guestId, questId) {
      if (!guestId) return;
      if (db.questLogs.some(l => l.GuestId === guestId && l.QuestId === questId)) return;
      const q = db.quests.find(x => x.QuestId === questId);
      const g = db.guests.find(x => x.GuestId === guestId);
      if (!q || !g) return;
      this._addPoints(db, guestId, q.Points, q.BadgeName);
      db.questLogs.push({ LogId: 'QL-' + Date.now(), Timestamp: new Date().toISOString(), GuestId: guestId, GuestName: g.Name, QuestId: questId, QuestTitle: q.Title, Points: q.Points, PhotoUrl: '', Note: '自動記錄' });
    },
    getInitialBundle(guestId) {
      const db = loadDemoDb();
      return {
        settings: this._publicSettings(db),
        tables: db.tables,
        guests: db.guests,
        currentGuest: guestId ? db.guests.find(g => g.GuestId === guestId) || null : null,
        quests: db.quests,
        questLogs: db.questLogs,
        messages: db.messages.slice().reverse(),
        photos: db.photos.slice().reverse(),
        leaderboard: this._leaderboard(db),
        quiz: this._quizStatus(db, guestId),
        timeCapsuleCount: db.timeCapsules.length
      };
    },
    verifyRolePassword(role, password) {
      const db = loadDemoDb();
      const map = { bride: db.settings.bridePassword, reception: db.settings.receptionPassword, admin: db.settings.adminPassword };
      if (String(password).trim() === String(map[role]) || String(password).trim() === String(db.settings.adminPassword)) {
        return { ok: true };
      }
      return { ok: false, message: '密碼不正確，請重新輸入' };
    },
    getBrideDashboardData(password) {
      const auth = this.verifyRolePassword('bride', password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const totalAmount = db.gifts.reduce((s, g) => s + Number(g.Amount), 0);
      const target = Number(db.settings.targetGiftAmount);
      const cashTotal = db.gifts.filter(g => g.Method !== '轉帳').reduce((s, g) => s + Number(g.Amount), 0);
      const transferTotal = db.gifts.filter(g => g.Method === '轉帳').reduce((s, g) => s + Number(g.Amount), 0);
      return {
        totalAmount,
        targetAmount: target,
        progressPct: target > 0 ? Math.min(100, Math.round((totalAmount / target) * 1000) / 10) : 0,
        remainingAmount: Math.max(0, target - totalAmount),
        reachedTarget: totalAmount >= target,
        giftCount: db.gifts.length,
        averageGift: db.gifts.length ? Math.round(totalAmount / db.gifts.length) : 0,
        groupGiftCount: db.gifts.filter(g => g.IsGroupGift).length,
        needShipCakeCount: db.gifts.filter(g => g.NeedShipCake).length,
        cashTotal,
        transferTotal,
        checkedInCount: db.guests.filter(g => g.CheckedIn).length,
        totalGuestCount: db.guests.length,
        recentGifts: db.gifts.slice().reverse(),
        updatedAt: new Date().toISOString()
      };
    },
    getReceptionData(password) {
      const auth = this.verifyRolePassword('reception', password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const tMap = Object.fromEntries(db.tables.map(t => [t.TableId, t.TableName]));
      const gMap = {};
      db.gifts.forEach(gf => { if (gf.GuestId && gf.GuestId !== 'WALKIN') gMap[gf.GuestId] = gf.Amount; });
      return {
        guests: db.guests.map(g => ({ ...g, TableName: tMap[g.TableId] || g.TableId, RecordedGiftAmount: gMap[g.GuestId] || 0 })),
        tables: db.tables,
        recentGifts: db.gifts.slice().reverse(),
        totalAmount: db.gifts.reduce((s, g) => s + Number(g.Amount), 0),
        giftCount: db.gifts.length
      };
    },
    recordGift(payload) {
      const auth = this.verifyRolePassword('reception', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const giftId = 'GF-' + (1001 + db.gifts.length);
      db.gifts.push({
        GiftId: giftId,
        Timestamp: new Date().toISOString(),
        GuestId: payload.guestId || 'WALKIN',
        GuestName: payload.guestName,
        Amount: Number(payload.amount),
        Method: payload.method || '現金',
        IsGroupGift: Boolean(payload.isGroupGift),
        GroupMembers: payload.groupMembers || '',
        NeedShipCake: Boolean(payload.needShipCake),
        CakeTaken: Boolean(payload.cakeTaken),
        StaffName: payload.staffName || '收禮人員',
        Note: payload.note || ''
      });
      saveDemoDb(db);
      return { ok: true, giftId, reception: this.getReceptionData(payload.password) };
    },
    checkInGuest(payload) {
      const db = loadDemoDb();
      let g = payload.guestId ? db.guests.find(x => x.GuestId === payload.guestId) : db.guests.find(x => x.Name === payload.guestName);
      const nowIso = new Date().toISOString();
      if (!g) {
        g = {
          GuestId: 'G' + String(100 + db.guests.length + 1).slice(-3),
          Name: payload.guestName,
          PhoneLast3: payload.phoneLast3 || '',
          TableId: payload.tableId || 'T6',
          Title: payload.title || '婚禮貴賓',
          Avatar: payload.avatar || 'shiba',
          CheckedIn: true,
          CheckInTime: nowIso,
          Points: 50,
          Badges: ['初來乍到'],
          Note: '現場報到'
        };
        db.guests.push(g);
      } else {
        if (!g.CheckedIn) g.Points = Number(g.Points || 0) + 50;
        g.Title = payload.title || g.Title;
        g.Avatar = payload.avatar || g.Avatar;
        g.CheckedIn = true;
        g.CheckInTime = nowIso;
        if (!g.Badges.includes('初來乍到')) g.Badges.push('初來乍到');
      }
      saveDemoDb(db);
      return this.getInitialBundle(g.GuestId);
    },
    getBigScreenFeed() {
      const db = loadDemoDb();
      const tMap = Object.fromEntries(db.tables.map(t => [t.TableId, t.TableName]));
      const recentCheckIns = db.guests
        .filter(g => g.CheckedIn && g.CheckInTime)
        .map(g => ({ GuestId: g.GuestId, Name: g.Name, Title: g.Title, Avatar: g.Avatar, TableId: g.TableId, TableName: tMap[g.TableId] || g.TableId, CheckInTime: g.CheckInTime }))
        .sort((a, b) => new Date(b.CheckInTime) - new Date(a.CheckInTime));
      return {
        settings: this._publicSettings(db),
        checkedInCount: db.guests.filter(g => g.CheckedIn).length,
        totalGuestCount: db.guests.length,
        recentCheckIns,
        messages: db.messages.slice().reverse(),
        leaderboard: this._leaderboard(db).slice(0, 10),
        photos: db.photos.slice().reverse(),
        quiz: this._quizStatus(db, ''),
        serverTimeMs: Date.now()
      };
    },
    completeQuest(payload) {
      const db = loadDemoDb();
      const q = db.quests.find(x => x.QuestId === payload.questId);
      if (!q) throw new Error('找不到任務');
      if (q.SecretCode && String(payload.secretCode || '').trim().toUpperCase() !== q.SecretCode.toUpperCase()) {
        throw new Error('通關密語不正確（彩排提示：請輸入 LOVE2026）');
      }
      if (db.questLogs.some(l => l.GuestId === payload.guestId && l.QuestId === payload.questId)) {
        throw new Error('這個任務您已經完成過囉！');
      }
      const g = db.guests.find(x => x.GuestId === payload.guestId);
      this._addPoints(db, payload.guestId, q.Points, q.BadgeName);
      db.questLogs.push({
        LogId: 'QL-' + Date.now(),
        Timestamp: new Date().toISOString(),
        GuestId: payload.guestId,
        GuestName: g ? g.Name : '貴賓',
        QuestId: q.QuestId,
        QuestTitle: q.Title,
        Points: q.Points,
        PhotoUrl: payload.photoBase64 || '',
        Note: payload.note || ''
      });
      saveDemoDb(db);
      return { ok: true, earnedPoints: q.Points, badgeUnlocked: q.BadgeName, bundle: this.getInitialBundle(payload.guestId) };
    },
    postWallMessage(payload) {
      const db = loadDemoDb();
      if (!payload.content || !payload.content.trim()) throw new Error('請寫下祝福內容');
      db.messages.push({
        MsgId: 'M-' + (101 + db.messages.length),
        Timestamp: new Date().toISOString(),
        GuestId: payload.guestId || 'GUEST',
        GuestName: payload.guestName || '婚禮貴賓',
        TableName: payload.tableName || '',
        Content: payload.content.trim(),
        PhotoUrl: payload.photoBase64 || '',
        Approved: true
      });
      this._autoQuest(db, payload.guestId, 'Q05');
      saveDemoDb(db);
      return { ok: true, bundle: this.getInitialBundle(payload.guestId) };
    },
    getQuizStatus(guestId) {
      return this._quizStatus(loadDemoDb(), guestId);
    },
    submitQuizAnswer(payload) {
      const db = loadDemoDb();
      if (db.quizState.State !== 'ACTIVE') throw new Error('目前尚未開放搶答');
      const qIdx = db.quizState.CurrentQuestionIndex;
      if (db.quizAnswers.some(a => a.GuestId === payload.guestId && a.QuestionIndex === qIdx)) {
        throw new Error('本題已送出答案');
      }
      const q = db.quizQuestions.find(x => x.QuestionIndex === qIdx);
      const isCorrect = Number(payload.selectedIndex) === Number(q.CorrectIndex);
      const elapsed = Math.max(0, Date.now() - db.quizState.StartedAtMs);
      const ratio = Math.max(0, 1 - elapsed / (q.TimeLimitSec * 1000));
      const score = isCorrect ? Math.round(500 + 500 * ratio) : 0;
      db.quizAnswers.push({
        Timestamp: new Date().toISOString(),
        GuestId: payload.guestId,
        GuestName: payload.guestName,
        QuestionIndex: qIdx,
        SelectedIndex: Number(payload.selectedIndex),
        IsCorrect: isCorrect,
        Score: score
      });
      if (score > 0) this._addPoints(db, payload.guestId, Math.round(score * 0.2), '懂新人達人');
      saveDemoDb(db);
      return { ok: true, isCorrect, score, quiz: this._quizStatus(db, payload.guestId) };
    },
    hostControlQuiz(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const st = db.quizState;
      if (payload.action === 'START_QUESTION') {
        st.CurrentQuestionIndex = Number(payload.questionIndex || st.CurrentQuestionIndex);
        st.State = 'ACTIVE';
        st.StartedAtMs = Date.now();
      } else if (payload.action === 'REVEAL') {
        st.State = 'REVEAL';
      } else if (payload.action === 'NEXT') {
        if (st.CurrentQuestionIndex < db.quizQuestions.length) {
          st.CurrentQuestionIndex += 1;
          st.State = 'ACTIVE';
          st.StartedAtMs = Date.now();
        } else {
          st.State = 'FINISHED';
        }
      } else if (payload.action === 'FINISH') {
        st.State = 'FINISHED';
      } else if (payload.action === 'RESET') {
        st.CurrentQuestionIndex = 1;
        st.State = 'WAITING';
        st.StartedAtMs = 0;
        db.quizAnswers = [];
      }
      saveDemoDb(db);
      return { ok: true, quiz: this._quizStatus(db, '') };
    },
    uploadPhotoBoothImage(payload) {
      const db = loadDemoDb();
      const photo = {
        PhotoId: 'PH-' + (101 + db.photos.length),
        Timestamp: new Date().toISOString(),
        GuestName: payload.guestName || '婚禮貴賓',
        FrameStyle: payload.frameStyle || 'champagne',
        DriveUrl: '#',
        ThumbUrl: payload.imageBase64
      };
      db.photos.push(photo);
      if (payload.guestId) this._addPoints(db, payload.guestId, 80, '拍貼達人');
      saveDemoDb(db);
      return { ok: true, photoId: photo.PhotoId, photos: db.photos.slice().reverse() };
    },
    submitTimeCapsule(payload) {
      const db = loadDemoDb();
      if (!payload.guestName || !payload.message) throw new Error('請填寫署名與祝福內容');
      db.timeCapsules.push({
        CapsuleId: 'TC-' + (101 + db.timeCapsules.length),
        Timestamp: new Date().toISOString(),
        GuestName: payload.guestName,
        Relation: payload.relation || '婚禮貴賓',
        Message: payload.message,
        AnniversaryDate: db.settings.anniversaryDate,
        Sent: false
      });
      if (payload.guestId) this._autoQuest(db, payload.guestId, 'Q06');
      saveDemoDb(db);
      return { ok: true, anniversaryDate: db.settings.anniversaryDate, totalCapsules: db.timeCapsules.length };
    },
    updateWeddingSettings(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      Object.assign(db.settings, payload.updates || {});
      saveDemoDb(db);
      return { ok: true, settings: this._publicSettings(db) };
    }
  };

  function getGasApiUrl() {
    try {
      const urlApi = new URLSearchParams(window.location.search).get('api');
      if (urlApi && urlApi.startsWith('https://')) {
        localStorage.setItem('wedding_gas_api_url', urlApi);
        return urlApi;
      }
      const cfgUrl = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.GAS_API_URL) ? String(window.WEDDING_CONFIG.GAS_API_URL).trim() : '';
      if (cfgUrl) return cfgUrl;
      return localStorage.getItem('wedding_gas_api_url') || '';
    } catch (e) {
      return (window.WEDDING_CONFIG && window.WEDDING_CONFIG.GAS_API_URL) || '';
    }
  }

  function isLiveBackend() {
    return IS_GAS || Boolean(getGasApiUrl());
  }

  function callApi(method, arg) {
    if (IS_GAS) {
      return new Promise((resolve, reject) => {
        const runner = google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(err => reject(new Error(err && err.message ? err.message : String(err))));
        if (arg === undefined) runner[method]();
        else runner[method](arg);
      });
    }

    const apiUrl = getGasApiUrl();
    if (apiUrl) {
      return fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: method, payload: arg }),
        redirect: 'follow'
      })
        .then(res => {
          if (!res.ok) throw new Error('GAS API 回應錯誤 (' + res.status + ')');
          return res.json();
        })
        .then(json => {
          if (!json || json.ok === false) {
            throw new Error((json && json.error) || 'GAS API 執行失敗');
          }
          return json.data;
        });
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(DemoServer[method](arg));
        } catch (err) {
          reject(err);
        }
      }, 90);
    });
  }

  // ==========================================================================
  // 3. 全域狀態管理
  // ==========================================================================
  const state = {
    view: 'guest',
    guestTab: 'seat',
    guestId: localStorage.getItem('wedding_current_guest_id') || '',
    bundle: null,

    // 新娘 / 收禮桌 / 管理員登入狀態
    passwords: { bride: '', reception: '', admin: '' },
    brideData: null,
    brideShowList: false,
    receptionData: null,
    receptionForm: {
      search: '',
      selectedGuestId: '',
      guestName: '',
      amount: '',
      method: '現金',
      isGroupGift: false,
      groupMembers: '',
      needShipCake: false,
      cakeTaken: true,
      staffName: '招待人員',
      note: ''
    },

    // 報到表單狀態
    checkInForm: {
      selectedGuestId: '',
      customName: '',
      tableId: 'T1',
      title: '新郎大學室友',
      avatar: 'shiba',
      isWalkIn: false
    },

    // 大螢幕狀態
    screenMode: 'welcome',
    screenFeed: null,
    seenCheckInTimes: new Set(),
    danmakuTimer: null,
    pollTimer: null,
    spotlightTimer: null,

    // 拍貼機狀態
    boothFrame: 'champagne',
    boothCaption: 'Forever Begins Today',
    boothSourceImg: null,
    boothStream: null,
    boothCameraOn: false,

    // 座位圖選中預覽桌
    inspectedTableId: ''
  };

  // 工具函式
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtMoney(n) {
    return 'NT$ ' + Number(n || 0).toLocaleString('zh-TW');
  }

  function fmtTime(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) {
      return '';
    }
  }

  function getLevelInfo(points) {
    const p = Number(points || 0);
    if (p >= 600) return { level: 4, name: '婚禮傳說', next: 1000, pct: 100 };
    if (p >= 350) return { level: 3, name: '尋寶達人', next: 600, pct: Math.round(((p - 350) / 250) * 100) };
    if (p >= 150) return { level: 2, name: '氣氛擔當', next: 350, pct: Math.round(((p - 150) / 200) * 100) };
    return { level: 1, name: '婚禮萌新', next: 150, pct: Math.round((p / 150) * 100) };
  }

  function showToast(msg, isError) {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 250); }, 3200);
  }

  function openModal(html) {
    document.getElementById('modalBox').innerHTML = html;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
  }

  function compressImageFile(file, maxDim) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width, h = img.height;
          if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
          else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ==========================================================================
  // 4. 啟動與視角切換
  // ==========================================================================
  function stopBackgroundTimers() {
    if (state.pollTimer) { clearInterval(state.pollTimer); state.pollTimer = null; }
    if (state.danmakuTimer) { clearInterval(state.danmakuTimer); state.danmakuTimer = null; }
    stopBoothCamera();
  }

  async function initApp() {
    const badge = document.getElementById('envBadge');
    badge.textContent = IS_GAS ? 'GAS 內嵌連線' : getGasApiUrl() ? 'GAS API 即時連線' : '彩排互動預覽';

    // 解析 URL 參數與 GAS 注入參數
    const urlParams = new URLSearchParams(window.location.search);
    const boot = window.__WEDDING_BOOT__ || {};
    const bootView = (boot.initialView && !boot.initialView.includes('<?')) ? boot.initialView : '';
    const bootGuest = (boot.initialGuestId && !boot.initialGuestId.includes('<?')) ? boot.initialGuestId : '';

    state.view = urlParams.get('view') || bootView || 'guest';
    if (urlParams.get('guest') || bootGuest) {
      state.guestId = urlParams.get('guest') || bootGuest;
    }

    // 綁定頂部導覽與底部導覽事件
    document.querySelectorAll('.role-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('.guest-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        stopBoothCamera();
        state.guestTab = btn.dataset.tab;
        updateGuestBottomNav();
        render();
      });
    });
    document.getElementById('modalBackdrop').addEventListener('click', e => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });

    if (syncChannel) {
      syncChannel.onmessage = () => {
        if (state.view === 'screen') refreshBigScreen();
        else if (state.view === 'bride' && state.passwords.bride) refreshBrideDashboard();
        else if (state.view === 'guest') refreshGuestBundle(true);
      };
    }

    await refreshGuestBundle(false);
    switchView(state.view);
  }

  async function refreshGuestBundle(silent) {
    try {
      state.bundle = await callApi('getInitialBundle', state.guestId);
      const s = state.bundle.settings;
      document.getElementById('brandCouple').textContent = s.coupleNames;
      document.getElementById('brandMonogram').textContent = s.coupleMonogram;
      document.getElementById('brandVenue').textContent = s.venueName + (s.weddingDate ? '・' + s.weddingDate : '');
      if (state.bundle.currentGuest) {
        state.guestId = state.bundle.currentGuest.GuestId;
        localStorage.setItem('wedding_current_guest_id', state.guestId);
      }
      if (!silent) render();
      else if (state.view === 'guest') render();
    } catch (err) {
      showToast('載入資料失敗：' + err.message, true);
    }
  }

  function switchView(nextView) {
    stopBackgroundTimers();
    state.view = nextView;

    document.body.classList.toggle('mode-screen', nextView === 'screen');
    document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('active', b.dataset.view === nextView));

    const root = document.getElementById('appRoot');
    root.className = 'main-wrap' + (nextView === 'guest' ? ' narrow' : nextView === 'screen' ? ' wide-stage' : '');

    updateGuestBottomNav();
    render();

    if (nextView === 'screen') {
      refreshBigScreen(true);
      state.pollTimer = setInterval(() => refreshBigScreen(false), 3000);
    } else if (nextView === 'guest') {
      state.pollTimer = setInterval(() => {
        if (state.guestTab === 'quiz' || state.guestTab === 'wall') refreshGuestBundle(true);
      }, 3000);
    } else if (nextView === 'bride' && state.passwords.bride) {
      refreshBrideDashboard();
      state.pollTimer = setInterval(refreshBrideDashboard, 5000);
    } else if (nextView === 'reception' && state.passwords.reception) {
      refreshReception();
    }
  }

  function updateGuestBottomNav() {
    const nav = document.getElementById('guestBottomNav');
    const show = state.view === 'guest' && state.bundle && state.bundle.currentGuest && state.bundle.currentGuest.CheckedIn;
    nav.classList.toggle('hidden', !show);
    nav.querySelectorAll('.guest-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === state.guestTab));
  }

  function render() {
    if (!state.bundle) {
      document.getElementById('appRoot').innerHTML = '<div class="card" style="text-align:center;padding:48px;">正在為您準備婚禮互動空間…</div>';
      return;
    }
    updateGuestBottomNav();

    if (state.view === 'guest') renderGuestView();
    else if (state.view === 'screen') renderBigScreenView();
    else if (state.view === 'reception') renderReceptionView();
    else if (state.view === 'bride') renderBrideView();
    else if (state.view === 'admin') renderAdminView();
  }

  // ==========================================================================
  // 5. 賓客端介面（報到 + 數位座位 + 闖關排行 + 留言牆 + 快問快答 + 拍貼 + 時光膠囊）
  // ==========================================================================
  function renderGuestView() {
    const root = document.getElementById('appRoot');
    const guest = state.bundle.currentGuest;

    if (!guest || !guest.CheckedIn) {
      renderGuestCheckIn(root);
      return;
    }

    if (state.guestTab === 'seat') renderGuestSeatTab(root, guest);
    else if (state.guestTab === 'quests') renderGuestQuestsTab(root, guest);
    else if (state.guestTab === 'wall') renderGuestWallTab(root, guest);
    else if (state.guestTab === 'quiz') renderGuestQuizTab(root, guest);
    else if (state.guestTab === 'booth') renderGuestBoothTab(root, guest);
    else if (state.guestTab === 'capsule') renderGuestCapsuleTab(root, guest);
  }

  function renderGuestCheckIn(root) {
    const s = state.bundle.settings;
    const guests = state.bundle.guests;
    const tables = state.bundle.tables;
    const f = state.checkInForm;

    if (!f.selectedGuestId && guests.length > 0 && !f.isWalkIn) {
      const firstUnchecked = guests.find(g => !g.CheckedIn) || guests[0];
      f.selectedGuestId = firstUnchecked.GuestId;
      f.title = firstUnchecked.Title || '婚禮貴賓';
      f.avatar = firstUnchecked.Avatar || 'shiba';
    }

    root.innerHTML = `
      <div class="stack-lg">
        <section class="guest-hero">
          <div class="guest-hero-meta">WEDDING CHECK-IN・${esc(s.weddingDate)}</div>
          <h1>歡迎蒞臨 ${esc(s.coupleNames)} 的婚禮</h1>
          <p class="section-desc" style="margin-top:8px;">完成 10 秒鐘專屬報到，紅毯大螢幕將立即為您獻上迎賓動畫，並解鎖您的專屬桌次地圖與同桌親友名單。</p>
        </section>

        <section class="card stack-md">
          <div class="row-between">
            <h2 class="section-title">選擇您的身分與角色</h2>
            <button class="btn btn-outline btn-sm" id="toggleWalkInBtn">${f.isWalkIn ? '改從賓客名單選擇' : '名單找不到我？現場新增'}</button>
          </div>

          ${f.isWalkIn ? `
            <div class="grid-2">
              <div class="field">
                <label>您的姓名</label>
                <input id="ciCustomName" class="input" placeholder="請輸入姓名" value="${esc(f.customName)}">
              </div>
              <div class="field">
                <label>預計入座桌次</label>
                <select id="ciTableSelect" class="select">
                  ${tables.map(t => `<option value="${esc(t.TableId)}" ${t.TableId === f.tableId ? 'selected' : ''}>${esc(t.TableId)}・${esc(t.TableName)}</option>`).join('')}
                </select>
              </div>
            </div>
          ` : `
            <div class="field">
              <label>選擇您的姓名（支援 QR Code 掃碼自動帶入）</label>
              <select id="ciGuestSelect" class="select">
                ${guests.map(g => `<option value="${esc(g.GuestId)}" ${g.GuestId === f.selectedGuestId ? 'selected' : ''}>${esc(g.Name)}（手機末三碼 ${esc(g.PhoneLast3 || '---')}）${g.CheckedIn ? ' ✓ 已報到' : ''}</option>`).join('')}
              </select>
            </div>
          `}

          <div class="field">
            <label>大螢幕專屬稱號（將顯示於紅毯迎賓動畫）</label>
            <input id="ciTitleInput" class="input" maxlength="20" placeholder="例如：新娘頭號閨蜜、新郎大學室友、神祕金主" value="${esc(f.title)}">
          </div>

          <div class="field">
            <label>挑選您的專屬虛擬角色</label>
            <div class="avatar-grid">
              ${Object.entries(AVATARS).map(([key, av]) => `
                <button type="button" class="avatar-choice ${f.avatar === key ? 'selected' : ''}" data-avatar="${key}">
                  ${av.svg}
                  <span>${av.label}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <button id="submitCheckInBtn" class="btn btn-primary btn-block" style="padding:14px 20px;font-size:16px;">
            ✨ 完成報到，登上紅毯大螢幕
          </button>
        </section>
      </div>
    `;

    document.getElementById('toggleWalkInBtn').onclick = () => {
      f.isWalkIn = !f.isWalkIn;
      renderGuestCheckIn(root);
    };
    const sel = document.getElementById('ciGuestSelect');
    if (sel) {
      sel.onchange = () => {
        f.selectedGuestId = sel.value;
        const found = guests.find(g => g.GuestId === sel.value);
        if (found) {
          f.title = found.Title || '婚禮貴賓';
          f.avatar = found.Avatar || 'shiba';
        }
        renderGuestCheckIn(root);
      };
    }
    const nameInput = document.getElementById('ciCustomName');
    if (nameInput) nameInput.oninput = () => { f.customName = nameInput.value; };
    const tableSel = document.getElementById('ciTableSelect');
    if (tableSel) tableSel.onchange = () => { f.tableId = tableSel.value; };
    document.getElementById('ciTitleInput').oninput = e => { f.title = e.target.value; };
    root.querySelectorAll('.avatar-choice').forEach(btn => {
      btn.onclick = () => {
        f.avatar = btn.dataset.avatar;
        renderGuestCheckIn(root);
      };
    });

    document.getElementById('submitCheckInBtn').onclick = async () => {
      const btn = document.getElementById('submitCheckInBtn');
      btn.disabled = true;
      btn.textContent = '報到中，正在連線大螢幕…';
      try {
        const payload = f.isWalkIn
          ? { guestName: f.customName, tableId: f.tableId, title: f.title, avatar: f.avatar }
          : { guestId: f.selectedGuestId, title: f.title, avatar: f.avatar };
        const bundle = await callApi('checkInGuest', payload);
        state.bundle = bundle;
        state.guestId = bundle.currentGuest.GuestId;
        localStorage.setItem('wedding_current_guest_id', state.guestId);
        state.guestTab = 'seat';
        showToast('報到成功！紅毯大螢幕已為您播放專屬迎賓動畫 ✨');
        render();
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '✨ 完成報到，登上紅毯大螢幕';
      }
    };
  }

  // --- 賓客分頁 1：數位座位導航 ---
  function renderGuestSeatTab(root, guest) {
    const tables = state.bundle.tables;
    const myTable = tables.find(t => t.TableId === guest.TableId) || tables[0];
    const inspected = tables.find(t => t.TableId === (state.inspectedTableId || myTable.TableId)) || myTable;
    const tablemates = state.bundle.guests.filter(g => g.TableId === inspected.TableId);
    const lv = getLevelInfo(guest.Points);

    root.innerHTML = `
      <div class="stack-md">
        <section class="card" style="background:linear-gradient(145deg,#FFFDF9,#F6EDE0);">
          <div class="row-between">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:58px;height:58px;">${getAvatarSvg(guest.Avatar)}</div>
              <div>
                <div class="row-wrap" style="gap:6px;">
                  <span class="tag">${esc(guest.Title)}</span>
                  <span class="tag tag-sage">✓ 已報到</span>
                </div>
                <h1 class="section-title" style="margin-top:4px;">${esc(guest.Name)}，歡迎入席！</h1>
                <div style="font-size:13px;color:var(--ink-secondary);margin-top:2px;">
                  專屬桌次：<strong>${esc(myTable.TableId)}・${esc(myTable.TableName)}</strong>（${esc(myTable.Zone)}）｜Lv.${lv.level}・${guest.Points} pts
                </div>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" id="switchGuestBtn">切換賓客</button>
          </div>
        </section>

        <!-- 新人給該桌的專屬歡迎詞 -->
        <section class="welcome-letter">
          <div style="font-size:12px;font-weight:700;color:var(--gold-deep);letter-spacing:0.08em;margin-bottom:6px;">
            新人給「${esc(myTable.TableName)}」的悄悄話
          </div>
          <p>${esc(myTable.WelcomeMessage)}</p>
        </section>

        <!-- 互動式宴會廳數位平面圖 -->
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <h2 class="section-title">數位座位平面圖</h2>
              <p class="section-desc">金色光圈即為您的位置，點擊任一桌次可查看同桌賓客</p>
            </div>
            <span class="tag">${esc(inspected.TableId)} ${esc(inspected.TableName)}</span>
          </div>

          <div class="floorplan-box">
            <svg viewBox="0 0 400 330" class="floorplan-svg" aria-label="婚宴桌次平面圖">
              <!-- 主舞台 -->
              <rect x="95" y="10" width="210" height="32" rx="10" fill="#2D2420"/>
              <text x="200" y="31" text-anchor="middle" fill="#E4C392" font-size="13" font-weight="700">主舞台 MAIN STAGE</text>
              <!-- 紅毯大道 -->
              <rect x="182" y="42" width="36" height="276" fill="#F2DDD9" opacity="0.72"/>
              <line x1="200" y1="44" x2="200" y2="316" stroke="#C4746D" stroke-width="1.5" stroke-dasharray="5 5"/>
              <text x="200" y="310" text-anchor="middle" fill="#A6554E" font-size="11" font-weight="600">紅毯入口</text>

              ${tables.map(t => {
                const cx = Math.round((Number(t.PosX) / 100) * 360 + 20);
                const cy = Math.round((Number(t.PosY) / 100) * 280 + 25);
                const isMine = t.TableId === myTable.TableId;
                const isSel = t.TableId === inspected.TableId;
                return `
                  <g class="fp-table" data-table="${esc(t.TableId)}" style="cursor:pointer;">
                    ${isMine ? `<circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#B88B58" stroke-width="3" class="table-pulse"/>` : ''}
                    <circle cx="${cx}" cy="${cy}" r="${t.TableId === 'T0' ? 27 : 23}"
                      fill="${isMine ? '#B88B58' : isSel ? '#3D2E27' : '#FFFFFF'}"
                      stroke="${isMine ? '#8C6336' : isSel ? '#2D2420' : '#D4C2AE'}" stroke-width="2"/>
                    <text x="${cx}" y="${cy - 1}" text-anchor="middle" font-size="12" font-weight="700"
                      fill="${isMine || isSel ? '#FFFDF9' : '#2D2420'}">${esc(t.TableId)}</text>
                    <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="9.5"
                      fill="${isMine || isSel ? '#F6E6CF' : '#7B6D62'}">${esc(t.TableName.slice(0, 4))}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
        </section>

        <!-- 同桌親友名單 -->
        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="section-title">${esc(inspected.TableName)}・同桌親友（${tablemates.length} 位）</h2>
            <span class="tag tag-neutral">${esc(inspected.Zone)}</span>
          </div>
          <div class="grid-2">
            ${tablemates.map(m => `
              <div class="card-subtle" style="display:flex;align-items:center;gap:12px;">
                <div style="width:42px;height:42px;flex-shrink:0;">${getAvatarSvg(m.Avatar)}</div>
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:15px;">${esc(m.Name)} ${m.GuestId === guest.GuestId ? '<span class="tag" style="margin-left:4px;">您</span>' : ''}</div>
                  <div style="font-size:12.5px;color:var(--ink-secondary);">${esc(m.Title)}</div>
                </div>
                <span class="tag ${m.CheckedIn ? 'tag-sage' : 'tag-neutral'}">${m.CheckedIn ? '已入座' : '途中'}</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('switchGuestBtn').onclick = () => {
      state.guestId = '';
      state.bundle.currentGuest = null;
      localStorage.removeItem('wedding_current_guest_id');
      render();
    };
    root.querySelectorAll('.fp-table').forEach(el => {
      el.onclick = () => {
        state.inspectedTableId = el.dataset.table;
        renderGuestSeatTab(root, guest);
      };
    });
  }

  // --- 賓客分頁 2：破冰尋寶任務 & 即時排行榜 ---
  function renderGuestQuestsTab(root, guest) {
    const quests = state.bundle.quests;
    const completedSet = new Set(
      state.bundle.questLogs.filter(l => l.GuestId === guest.GuestId).map(l => l.QuestId)
    );
    const lv = getLevelInfo(guest.Points);
    const lb = state.bundle.leaderboard;

    root.innerHTML = `
      <div class="stack-md">
        <section class="level-banner">
          <div class="row-between">
            <div>
              <div style="font-size:12px;color:#DFC39D;letter-spacing:0.1em;">WEDDING QUEST LEVEL</div>
              <div style="font-family:var(--font-serif);font-size:24px;font-weight:700;margin-top:2px;">Lv.${lv.level} ${lv.name}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-family:var(--font-serif);font-size:30px;font-weight:700;color:#F3D9B1;line-height:1;">${guest.Points}</div>
              <div style="font-size:12px;color:#C8B9AB;">累積總積分</div>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${lv.pct}%"></div></div>
          <div class="row-wrap">
            ${(guest.Badges || []).length ? guest.Badges.map(b => `<span class="tag" style="background:rgba(243,217,177,0.18);color:#F6DFBE;">🏅 ${esc(b)}</span>`).join('') : '<span style="font-size:12.5px;color:#C8B9AB;">完成下方任務即可解鎖專屬成就徽章！</span>'}
          </div>
        </section>

        <section class="card stack-sm">
          <h2 class="section-title">破冰尋寶任務</h2>
          <p class="section-desc">完成任務累積點數與徽章，二次進場將從積分排行榜前幾名抽出特別大獎！</p>
          <div class="stack-sm" style="margin-top:6px;">
            ${quests.map(q => {
              const done = completedSet.has(q.QuestId);
              return `
                <div class="quest-card ${done ? 'completed' : ''}">
                  <div class="row-between">
                    <div style="font-weight:700;font-size:16px;">${done ? '✅ ' : '🎯 '}${esc(q.Title)}</div>
                    <span class="tag ${done ? 'tag-sage' : ''}">+${q.Points} pts</span>
                  </div>
                  <div style="font-size:13.5px;color:var(--ink-secondary);">${esc(q.Description)}</div>
                  <div class="row-between" style="margin-top:4px;">
                    <span class="tag tag-neutral">解鎖徽章：🏅 ${esc(q.BadgeName)}</span>
                    ${done
                      ? '<span style="font-size:13px;font-weight:700;color:var(--sage-main);">已完成</span>'
                      : `<button class="btn btn-primary btn-sm complete-quest-btn" data-qid="${esc(q.QuestId)}">回報完成</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="section-title">🏆 即時積分排行榜</h2>
            <span class="tag">Top ${Math.min(10, lb.length)}</span>
          </div>
          <div class="stack-sm">
            ${lb.slice(0, 10).map((g, i) => `
              <div class="rank-row ${i === 0 ? 'top-1' : i === 1 ? 'top-2' : i === 2 ? 'top-3' : ''}">
                <div class="rank-num">${i + 1}</div>
                <div style="width:36px;height:36px;flex-shrink:0;">${getAvatarSvg(g.Avatar)}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:700;">${esc(g.Name)} ${g.GuestId === guest.GuestId ? '<span class="tag" style="margin-left:4px;">您</span>' : ''}</div>
                  <div style="font-size:12px;color:var(--ink-muted);">${esc(g.Title)}・${(g.Badges || []).length} 枚徽章</div>
                </div>
                <div style="font-family:var(--font-serif);font-weight:700;font-size:18px;color:var(--gold-deep);">${g.Points} <span style="font-size:11px;">pts</span></div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    root.querySelectorAll('.complete-quest-btn').forEach(btn => {
      btn.onclick = () => {
        const q = quests.find(item => item.QuestId === btn.dataset.qid);
        openQuestSubmitModal(q, guest);
      };
    });
  }

  function openQuestSubmitModal(quest, guest) {
    let uploadedBase64 = '';
    openModal(`
      <div class="stack-md">
        <div>
          <span class="tag">+${quest.Points} pts・🏅 ${esc(quest.BadgeName)}</span>
          <h3 class="section-title" style="margin-top:8px;">${esc(quest.Title)}</h3>
          <p class="section-desc">${esc(quest.Description)}</p>
        </div>

        ${quest.SecretCode ? `
          <div class="field">
            <label>輸入通關密語</label>
            <input id="questSecretInput" class="input" placeholder="請向現場神秘招待索取密語（測試可輸入 LOVE2026）">
          </div>
        ` : ''}

        ${quest.RequirePhoto ? `
          <div class="field">
            <label>上傳任務照片（將同步珍藏至婚禮雲端）</label>
            <input id="questPhotoInput" type="file" accept="image/*" class="input" style="padding:8px;">
            <img id="questPhotoPreview" class="hidden" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;margin-top:10px;">
          </div>
        ` : ''}

        <div class="field">
          <label>任務心得（選填）</label>
          <input id="questNoteInput" class="input" placeholder="寫一句有趣的小紀錄…">
        </div>

        <div class="row-between">
          <button class="btn btn-outline" id="cancelQuestBtn">先等等</button>
          <button class="btn btn-primary" id="confirmQuestBtn">確認提交領取點數</button>
        </div>
      </div>
    `);

    document.getElementById('cancelQuestBtn').onclick = closeModal;
    const fileInput = document.getElementById('questPhotoInput');
    if (fileInput) {
      fileInput.onchange = async () => {
        if (!fileInput.files[0]) return;
        uploadedBase64 = await compressImageFile(fileInput.files[0], 720);
        const img = document.getElementById('questPhotoPreview');
        img.src = uploadedBase64;
        img.classList.remove('hidden');
      };
    }

    document.getElementById('confirmQuestBtn').onclick = async () => {
      const btn = document.getElementById('confirmQuestBtn');
      btn.disabled = true;
      btn.textContent = '驗證提交中…';
      try {
        const res = await callApi('completeQuest', {
          guestId: guest.GuestId,
          questId: quest.QuestId,
          secretCode: document.getElementById('questSecretInput') ? document.getElementById('questSecretInput').value : '',
          photoBase64: uploadedBase64,
          note: document.getElementById('questNoteInput').value
        });
        state.bundle = res.bundle;
        closeModal();
        showToast(`任務完成！獲得 +${res.earnedPoints} 分，解鎖「${res.badgeUnlocked}」徽章！`);
        render();
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '確認提交領取點數';
      }
    };
  }

  // --- 賓客分頁 3：雙向祝福留言牆 ---
  function renderGuestWallTab(root, guest) {
    const myTable = state.bundle.tables.find(t => t.TableId === guest.TableId);
    const msgs = state.bundle.messages || [];
    let wallPhotoBase64 = '';

    root.innerHTML = `
      <div class="stack-md">
        <section class="card stack-sm">
          <h2 class="section-title">💬 雙向祝福留言牆</h2>
          <p class="section-desc">送出文字祝福或現場自拍，內容將化作彈幕與卡片即時登上婚禮大螢幕！</p>
          <div class="field" style="margin-top:6px;">
            <textarea id="wallContentInput" class="textarea" maxlength="160" placeholder="寫下對 ${esc(state.bundle.settings.coupleNames)} 的祝福（最多 160 字）…"></textarea>
          </div>
          <div class="row-between" style="flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm" style="cursor:pointer;">
              📷 附上現場自拍
              <input id="wallPhotoFile" type="file" accept="image/*" style="display:none;">
            </label>
            <button id="sendWallBtn" class="btn btn-primary">送出祝福上大螢幕</button>
          </div>
          <img id="wallPhotoPreview" class="hidden" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;">
        </section>

        <section class="stack-sm">
          <div class="row-between">
            <h3 class="section-title" style="font-size:18px;">現場即時祝福（${msgs.length}）</h3>
            <button class="btn btn-outline btn-sm" id="refreshWallBtn">重新整理</button>
          </div>
          ${msgs.map(m => `
            <article class="card" style="padding:16px;">
              <div class="row-between" style="margin-bottom:6px;">
                <div>
                  <strong>${esc(m.GuestName)}</strong>
                  ${m.TableName ? `<span class="tag tag-neutral" style="margin-left:6px;">${esc(m.TableName)}</span>` : ''}
                </div>
                <span style="font-size:12px;color:var(--ink-muted);">${fmtTime(m.Timestamp)}</span>
              </div>
              <div style="font-size:15px;line-height:1.65;">${esc(m.Content)}</div>
              ${m.PhotoUrl ? `<img src="${esc(m.PhotoUrl)}" style="width:100%;max-height:260px;object-fit:cover;border-radius:12px;margin-top:10px;">` : ''}
            </article>
          `).join('')}
        </section>
      </div>
    `;

    document.getElementById('wallPhotoFile').onchange = async e => {
      if (!e.target.files[0]) return;
      wallPhotoBase64 = await compressImageFile(e.target.files[0], 720);
      const preview = document.getElementById('wallPhotoPreview');
      preview.src = wallPhotoBase64;
      preview.classList.remove('hidden');
    };
    document.getElementById('refreshWallBtn').onclick = () => refreshGuestBundle(false);
    document.getElementById('sendWallBtn').onclick = async () => {
      const content = document.getElementById('wallContentInput').value.trim();
      if (!content) return showToast('請先輸入祝福內容！', true);
      const btn = document.getElementById('sendWallBtn');
      btn.disabled = true;
      btn.textContent = '發送中…';
      try {
        const res = await callApi('postWallMessage', {
          guestId: guest.GuestId,
          guestName: guest.Name,
          tableName: myTable ? myTable.TableName : '',
          content,
          photoBase64: wallPhotoBase64
        });
        state.bundle = res.bundle;
        showToast('祝福已送出並推送至大螢幕！✨');
        render();
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '送出祝福上大螢幕';
      }
    };
  }

  // --- 賓客分頁 4：新人故事快問快答 ---
  function renderGuestQuizTab(root, guest) {
    const qz = state.bundle.quiz;
    const q = qz.question;
    const letters = ['A', 'B', 'C', 'D'];

    let contentHtml = '';
    if (qz.state === 'WAITING') {
      contentHtml = `
        <div class="card" style="text-align:center;padding:34px 20px;">
          <div style="font-size:44px;margin-bottom:8px;">⚡</div>
          <h2 class="section-title">新人故事快問快答・準備中</h2>
          <p class="section-desc" style="max-width:420px;margin:8px auto 16px;">
            共 ${qz.totalQuestions} 題關於 ${esc(state.bundle.settings.coupleNames)} 的獨家故事！免下載 App，主持人開題後手機將自動同步跳出搶答畫面，答對越快分數越高！
          </p>
          <div class="row-wrap" style="justify-content:center;">
            <button class="btn btn-outline btn-sm" id="syncQuizBtn">手動同步題目狀態</button>
            ${!isLiveBackend() ? '<button class="btn btn-primary btn-sm" id="quickDemoStartQuizBtn">▶ 彩排試玩：立即開始第 1 題</button>' : ''}
          </div>
        </div>
      `;
    } else if (qz.state === 'FINISHED') {
      contentHtml = `
        <div class="card stack-md" style="text-align:center;">
          <div>
            <div style="font-size:42px;">🏆</div>
            <h2 class="section-title" style="margin-top:6px;">最懂新人的朋友・最終榜單</h2>
            <p class="section-desc">感謝全場熱情參與！分數已自動加權計入總排行榜。</p>
          </div>
          <div class="stack-sm" style="text-align:left;">
            ${(qz.quizLeaderboard || []).length ? qz.quizLeaderboard.map((r, i) => `
              <div class="rank-row ${i === 0 ? 'top-1' : i === 1 ? 'top-2' : i === 2 ? 'top-3' : ''}">
                <div class="rank-num">${i + 1}</div>
                <div style="flex:1;font-weight:700;">${esc(r.GuestName)} <span style="font-size:12px;color:var(--ink-muted);font-weight:400;">答對 ${r.CorrectCount} 題</span></div>
                <div style="font-family:var(--font-serif);font-weight:700;color:var(--gold-deep);">${r.QuizScore} 分</div>
              </div>
            `).join('') : '<div style="text-align:center;color:var(--ink-muted);">本場尚無作答紀錄</div>'}
          </div>
        </div>
      `;
    } else if (q) {
      const answered = Boolean(qz.myAnswer);
      const isReveal = qz.state === 'REVEAL';
      const elapsedSec = Math.max(0, Math.floor((Date.now() - qz.startedAtMs) / 1000));
      const remainSec = Math.max(0, q.TimeLimitSec - elapsedSec);

      contentHtml = `
        <div class="card stack-md">
          <div class="row-between">
            <span class="tag">第 ${q.QuestionIndex} / ${qz.totalQuestions} 題</span>
            <span class="tag ${isReveal ? 'tag-sage' : 'tag-rose'}">${isReveal ? '答案揭曉' : '作答倒數 ' + remainSec + ' 秒'}</span>
          </div>
          <h2 class="section-title" style="font-size:22px;line-height:1.4;">${esc(q.Question)}</h2>

          <div class="quiz-options-grid">
            ${q.Options.map((opt, idx) => {
              let cls = `quiz-opt-btn quiz-opt-${idx}`;
              if (answered && qz.myAnswer.SelectedIndex === idx) cls += ' selected';
              if (isReveal) {
                if (idx === q.CorrectIndex) cls += ' correct';
                else cls += ' wrong';
              }
              return `
                <button class="${cls}" data-opt="${idx}" ${answered || isReveal ? 'disabled' : ''}>
                  <span class="quiz-letter">${letters[idx]}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${answered ? `
            <div class="card-subtle" style="text-align:center;">
              ${isReveal
                ? (qz.myAnswer.IsCorrect
                  ? `<strong style="color:var(--sage-main);font-size:16px;">🎉 答對了！獲得 +${qz.myAnswer.Score} 搶答積分</strong>`
                  : `<strong style="color:var(--rose-main);font-size:16px;">可惜差一點！正確答案是 ${letters[q.CorrectIndex]}</strong>`)
                : `<strong>已送出答案（選項 ${letters[qz.myAnswer.SelectedIndex]}），請看大螢幕等待揭曉！</strong>`}
            </div>
          ` : ''}

          ${isReveal && q.Story ? `
            <div class="welcome-letter">
              <div style="font-size:12px;font-weight:700;color:var(--gold-deep);margin-bottom:4px;">新人小故事揭秘</div>
              <p>${esc(q.Story)}</p>
            </div>
          ` : ''}
        </div>
      `;
    }

    root.innerHTML = `<div class="stack-md">${contentHtml}</div>`;

    const syncBtn = document.getElementById('syncQuizBtn');
    if (syncBtn) syncBtn.onclick = () => refreshGuestBundle(false);

    const demoStart = document.getElementById('quickDemoStartQuizBtn');
    if (demoStart) {
      demoStart.onclick = async () => {
        await callApi('hostControlQuiz', { password: state.bundle.settings.adminPassword || 'admin2026', action: 'START_QUESTION', questionIndex: 1 });
        refreshGuestBundle(false);
      };
    }

    root.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.onclick = async () => {
        const optIdx = Number(btn.dataset.opt);
        try {
          const res = await callApi('submitQuizAnswer', {
            guestId: guest.GuestId,
            guestName: guest.Name,
            selectedIndex: optIdx
          });
          state.bundle.quiz = res.quiz;
          showToast('答案已鎖定！請看大螢幕等待揭曉 ⚡');
          renderGuestQuizTab(root, guest);
        } catch (err) {
          showToast(err.message, true);
        }
      };
    });
  }

  // --- 賓客分頁 5：專屬拍貼機濾鏡 ---
  function renderGuestBoothTab(root, guest) {
    const photos = state.bundle.photos || [];
    const frames = [
      { id: 'champagne', name: '香檳雜誌' },
      { id: 'polaroid', name: '浪漫拍立得' },
      { id: 'film', name: '復古底片' },
      { id: 'floral', name: '花藝喜帖' }
    ];

    root.innerHTML = `
      <div class="stack-md">
        <section class="card stack-md">
          <div>
            <h2 class="section-title">📸 專屬婚禮拍貼機</h2>
            <p class="section-desc">選擇喜愛的婚禮相框拍照或套用照片，可立即下載保存並一鍵上傳共享雲端相簿（+80 分）！</p>
          </div>

          <div class="booth-stage">
            <div class="booth-canvas-wrap">
              <video id="boothVideo" autoplay playsinline muted></video>
              <canvas id="boothCanvas" width="720" height="960"></canvas>
            </div>

            <div class="frame-selector">
              ${frames.map(f => `
                <button class="frame-chip ${state.boothFrame === f.id ? 'active' : ''}" data-frame="${f.id}">${f.name}</button>
              `).join('')}
            </div>

            <div class="field" style="width:100%;margin-bottom:0;">
              <label>相框紀念文字</label>
              <input id="boothCaptionInput" class="input" maxlength="32" value="${esc(state.boothCaption)}" placeholder="寫上專屬紀念標語…">
            </div>

            <div class="row-wrap" style="justify-content:center;width:100%;">
              <button class="btn btn-outline btn-sm" id="boothCameraBtn">${state.boothCameraOn ? '📸 立即快門拍照' : '🎥 開啟自拍鏡頭'}</button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                🖼️ 挑選相簿照片
                <input id="boothFileInput" type="file" accept="image/*" style="display:none;">
              </label>
              <button class="btn btn-outline btn-sm" id="boothDemoSceneBtn">✨ 套用示範合影</button>
            </div>

            <div class="grid-2" style="width:100%;">
              <button class="btn btn-dark" id="boothDownloadBtn">⬇️ 下載拍貼保存</button>
              <button class="btn btn-primary" id="boothUploadBtn">☁️ 上傳共享雲端相簿</button>
            </div>
          </div>
        </section>

        <section class="card stack-sm">
          <div class="row-between">
            <h3 class="section-title" style="font-size:18px;">婚禮共享雲端相簿（${photos.length}）</h3>
            ${state.bundle.settings.driveFolderUrl ? `<a class="btn btn-outline btn-sm" target="_blank" href="${esc(state.bundle.settings.driveFolderUrl)}">開啟 Google Drive</a>` : ''}
          </div>
          ${photos.length ? `
            <div class="album-grid">
              ${photos.map(p => `
                <div class="album-item">
                  <img src="${esc(p.ThumbUrl)}" alt="婚禮拍貼">
                  <div class="album-caption">${esc(p.GuestName)}・${fmtTime(p.Timestamp)}</div>
                </div>
              `).join('')}
            </div>
          ` : '<div style="text-align:center;color:var(--ink-muted);padding:18px;">搶先成為第一位上傳側拍美照的賓客吧！</div>'}
        </section>
      </div>
    `;

    root.querySelectorAll('.frame-chip').forEach(btn => {
      btn.onclick = () => {
        state.boothFrame = btn.dataset.frame;
        root.querySelectorAll('.frame-chip').forEach(b => b.classList.toggle('active', b.dataset.frame === state.boothFrame));
        drawPhotoBoothCanvas();
      };
    });

    document.getElementById('boothCaptionInput').oninput = e => {
      state.boothCaption = e.target.value;
      drawPhotoBoothCanvas();
    };

    document.getElementById('boothFileInput').onchange = e => {
      if (!e.target.files[0]) return;
      stopBoothCamera();
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => { state.boothSourceImg = img; drawPhotoBoothCanvas(); };
        img.src = reader.result;
      };
      reader.readAsDataURL(e.target.files[0]);
    };

    document.getElementById('boothDemoSceneBtn').onclick = () => {
      stopBoothCamera();
      state.boothSourceImg = null;
      drawPhotoBoothCanvas();
      showToast('已切換浪漫婚宴示範合影，可任意試換 4 款濾鏡相框！');
    };

    document.getElementById('boothCameraBtn').onclick = async () => {
      const video = document.getElementById('boothVideo');
      if (state.boothCameraOn) {
        // 擷取目前鏡頭畫面
        const snap = document.createElement('canvas');
        snap.width = video.videoWidth || 720;
        snap.height = video.videoHeight || 960;
        snap.getContext('2d').drawImage(video, 0, 0, snap.width, snap.height);
        const img = new Image();
        img.onload = () => {
          state.boothSourceImg = img;
          stopBoothCamera();
          document.getElementById('boothCameraBtn').textContent = '🎥 重新開啟鏡頭';
          drawPhotoBoothCanvas();
          showToast('咔嚓！拍貼已套用婚禮相框 ✨');
        };
        img.src = snap.toDataURL('image/jpeg', 0.9);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        state.boothStream = stream;
        state.boothCameraOn = true;
        video.srcObject = stream;
        await video.play();
        document.getElementById('boothCameraBtn').textContent = '📸 立即快門拍照';
        const loop = () => {
          if (!state.boothCameraOn) return;
          drawPhotoBoothCanvas(video);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      } catch (err) {
        showToast('無法開啟鏡頭，請改點「挑選相簿照片」或「套用示範合影」', true);
      }
    };

    document.getElementById('boothDownloadBtn').onclick = () => {
      const canvas = document.getElementById('boothCanvas');
      const a = document.createElement('a');
      a.download = `Wedding_PhotoBooth_${state.boothFrame}_${Date.now()}.jpg`;
      a.href = canvas.toDataURL('image/jpeg', 0.92);
      a.click();
      showToast('已下載高畫質拍貼照片！');
    };

    document.getElementById('boothUploadBtn').onclick = async () => {
      const btn = document.getElementById('boothUploadBtn');
      btn.disabled = true;
      btn.textContent = '上傳雲端相簿中…';
      try {
        const canvas = document.getElementById('boothCanvas');
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const res = await callApi('uploadPhotoBoothImage', {
          guestId: guest.GuestId,
          guestName: guest.Name,
          frameStyle: state.boothFrame,
          imageBase64: dataUrl
        });
        state.bundle.photos = res.photos;
        showToast('已上傳至婚禮共享雲端相簿！獲得 +80 積分 ☁️');
        renderGuestBoothTab(root, guest);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '☁️ 上傳共享雲端相簿';
      }
    };

    drawPhotoBoothCanvas();
  }

  function stopBoothCamera() {
    state.boothCameraOn = false;
    if (state.boothStream) {
      state.boothStream.getTracks().forEach(t => t.stop());
      state.boothStream = null;
    }
  }

  function drawCoverMedia(ctx, media, x, y, w, h) {
    const mw = media.videoWidth || media.width;
    const mh = media.videoHeight || media.height;
    if (!mw || !mh) return;
    const scale = Math.max(w / mw, h / mh);
    const sw = w / scale, sh = h / scale;
    const sx = (mw - sw) / 2, sy = (mh - sh) / 2;
    ctx.drawImage(media, sx, sy, sw, sh, x, y, w, h);
  }

  function drawRomanticPlaceholderScene(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#3C2D26');
    grad.addColorStop(0.55, '#6B4E3D');
    grad.addColorStop(1, '#B3845B');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // 柔和散景光點
    const lights = [[0.18, 0.22, 46], [0.82, 0.18, 62], [0.74, 0.36, 32], [0.28, 0.42, 36], [0.5, 0.16, 40]];
    lights.forEach(([lx, ly, r]) => {
      const rg = ctx.createRadialGradient(x + w * lx, y + h * ly, 2, x + w * lx, y + h * ly, r);
      rg.addColorStop(0, 'rgba(255, 236, 204, 0.52)');
      rg.addColorStop(1, 'rgba(255, 236, 204, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x + w * lx, y + h * ly, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 優雅雙杯香檳與賓客剪影意象
    ctx.save();
    ctx.translate(x + w / 2, y + h * 0.56);
    ctx.strokeStyle = 'rgba(255, 245, 230, 0.88)';
    ctx.lineWidth = 4;
    // 左杯
    ctx.beginPath();
    ctx.moveTo(-66, -70); ctx.lineTo(-42, 10); ctx.lineTo(-18, -70); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-42, 10); ctx.lineTo(-42, 74); ctx.moveTo(-62, 74); ctx.lineTo(-22, 74); ctx.stroke();
    // 右杯
    ctx.beginPath();
    ctx.moveTo(18, -70); ctx.lineTo(42, 10); ctx.lineTo(66, -70); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, 10); ctx.lineTo(42, 74); ctx.moveTo(22, 74); ctx.lineTo(62, 74); ctx.stroke();
    // 氣泡星芒
    ctx.fillStyle = '#F6DFB7';
    [[-10, -96, 5], [8, -112, 4], [0, -80, 3], [22, -92, 3.5]].forEach(([bx, by, br]) => {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255, 248, 238, 0.88)';
    ctx.font = '600 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHEERS TO LOVE', 0, 125);
    ctx.restore();
  }

  function drawPhotoBoothCanvas(liveVideo) {
    const canvas = document.getElementById('boothCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const s = state.bundle.settings;
    const media = liveVideo || state.boothSourceImg;
    const frame = state.boothFrame;

    ctx.clearRect(0, 0, W, H);

    if (frame === 'champagne') {
      ctx.fillStyle = '#1E1815';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath(); ctx.rect(36, 128, W - 72, H - 256); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 36, 128, W - 72, H - 256);
      else drawRomanticPlaceholderScene(ctx, 36, 128, W - 72, H - 256);
      ctx.restore();

      ctx.strokeStyle = '#DFC39D';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.fillStyle = '#E8CCA2';
      ctx.textAlign = 'center';
      ctx.font = '700 42px Georgia, serif';
      ctx.fillText('THE WEDDING ISSUE', W / 2, 86);
      ctx.font = '600 28px "Noto Serif TC", Georgia, serif';
      ctx.fillStyle = '#FAF3E8';
      ctx.fillText(s.coupleNames, W / 2, H - 72);
      ctx.font = '400 20px "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#D2B792';
      ctx.fillText(`${s.weddingDate}  •  ${state.boothCaption}`, W / 2, H - 40);
    } else if (frame === 'polaroid') {
      ctx.fillStyle = '#FCF9F3';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath(); ctx.rect(46, 54, W - 92, H - 250); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 46, 54, W - 92, H - 250);
      else drawRomanticPlaceholderScene(ctx, 46, 54, W - 92, H - 250);
      ctx.restore();

      ctx.strokeStyle = '#E5DACB';
      ctx.lineWidth = 2;
      ctx.strokeRect(46, 54, W - 92, H - 250);

      ctx.fillStyle = '#2D2420';
      ctx.textAlign = 'center';
      ctx.font = '700 32px "Noto Serif TC", Georgia, serif';
      ctx.fillText(state.boothCaption || s.coupleNames, W / 2, H - 116);
      ctx.font = '500 20px "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#9C7A54';
      ctx.fillText(`${s.coupleNames}  ｜  ${s.weddingDate}`, W / 2, H - 68);
    } else if (frame === 'film') {
      ctx.fillStyle = '#141110';
      ctx.fillRect(0, 0, W, H);
      // 35mm 齒孔
      ctx.fillStyle = '#2A231F';
      for (let py = 30; py < H - 30; py += 58) {
        ctx.fillRect(16, py, 24, 34);
        ctx.fillRect(W - 40, py, 24, 34);
      }
      ctx.save();
      ctx.beginPath(); ctx.rect(62, 64, W - 124, H - 178); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 62, 64, W - 124, H - 178);
      else drawRomanticPlaceholderScene(ctx, 62, 64, W - 124, H - 178);
      // 暖色底片柔光
      ctx.fillStyle = 'rgba(218, 155, 92, 0.14)';
      ctx.fillRect(62, 64, W - 124, H - 178);
      ctx.restore();

      // 底片橘黃日期印記
      ctx.fillStyle = '#F29F4B';
      ctx.font = '700 26px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(s.weddingDate.replace(/-/g, ' . '), W - 78, H - 134);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E5D5C3';
      ctx.font = '600 24px "Noto Serif TC", serif';
      ctx.fillText(`${s.coupleNames} — ${state.boothCaption}`, W / 2, H - 52);
    } else {
      // 花藝喜帖框
      ctx.fillStyle = '#F7EFE5';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath(); ctx.rect(54, 110, W - 108, H - 250); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 54, 110, W - 108, H - 250);
      else drawRomanticPlaceholderScene(ctx, 54, 110, W - 108, H - 250);
      ctx.restore();

      ctx.strokeStyle = '#B88B58';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(32, 32, W - 64, H - 64);
      ctx.strokeStyle = '#C97B73';
      ctx.lineWidth = 1;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      // 頂部新人徽章圓章
      ctx.fillStyle = '#B88B58';
      ctx.beginPath(); ctx.arc(W / 2, 74, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFDF9';
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.coupleMonogram, W / 2, 81);

      ctx.fillStyle = '#3A2C25';
      ctx.font = '700 30px "Noto Serif TC", serif';
      ctx.fillText(s.coupleNames, W / 2, H - 82);
      ctx.fillStyle = '#6E8575';
      ctx.font = '500 19px "Noto Sans TC", sans-serif';
      ctx.fillText(state.boothCaption + ' • ' + s.weddingDate, W / 2, H - 48);
    }
  }

  // --- 賓客分頁 6：一週年時光膠囊 ---
  function renderGuestCapsuleTab(root, guest) {
    const s = state.bundle.settings;

    root.innerHTML = `
      <div class="stack-md">
        <section class="capsule-envelope stack-md">
          <div class="row-between">
            <div>
              <div class="tag tag-rose">預定開啟日：${esc(s.anniversaryDate)}</div>
              <h2 class="section-title" style="margin-top:8px;">💌 一週年時光膠囊</h2>
              <p class="section-desc">寫下「給一年後新人的一句話」，系統會妥善封存於試算表資料庫，並在明年結婚一週年紀念日自動寄出這份驚喜 Email！</p>
            </div>
            <div class="wax-seal">${esc(s.coupleMonogram)}</div>
          </div>

          <div class="grid-2">
            <div class="field" style="margin-bottom:0;">
              <label>您的署名</label>
              <input id="capName" class="input" value="${esc(guest.Name)}">
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>與新人的關係</label>
              <input id="capRel" class="input" value="${esc(guest.Title)}" placeholder="例如：大學摯友、表姊">
            </div>
          </div>

          <div class="field" style="margin-bottom:0;">
            <label>給一年後的 ${esc(s.coupleNames)}</label>
            <textarea id="capMsg" class="textarea" rows="5" placeholder="親愛的你們，一年後的今天過得好嗎？希望你們…"></textarea>
          </div>

          <div class="row-between" style="flex-wrap:wrap;">
            <span style="font-size:13px;color:var(--ink-secondary);">目前全場已封存 <strong>${state.bundle.timeCapsuleCount}</strong> 封時光信件</span>
            <button id="sealCapsuleBtn" class="btn btn-rose">🔒 蓋上火漆印封存膠囊</button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('sealCapsuleBtn').onclick = async () => {
      const btn = document.getElementById('sealCapsuleBtn');
      const guestName = document.getElementById('capName').value.trim();
      const relation = document.getElementById('capRel').value.trim();
      const message = document.getElementById('capMsg').value.trim();
      if (!message) return showToast('請先寫下給一年後新人的祝福喔！', true);

      btn.disabled = true;
      btn.textContent = '封存火漆印中…';
      try {
        const res = await callApi('submitTimeCapsule', {
          guestId: guest.GuestId,
          guestName,
          relation,
          message
        });
        state.bundle.timeCapsuleCount = res.totalCapsules;
        showToast(`時光膠囊已封存！將於 ${res.anniversaryDate} 自動寄送給新人 💌`);
        await refreshGuestBundle(false);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '🔒 蓋上火漆印封存膠囊';
      }
    };
  }

  // ==========================================================================
  // 6. 紅毯大螢幕連動 (Big Screen View)
  // ==========================================================================
  async function refreshBigScreen(isFirst) {
    try {
      const feed = await callApi('getBigScreenFeed');
      const prevEmpty = state.seenCheckInTimes.size === 0;
      state.screenFeed = feed;

      if (isFirst || prevEmpty) {
        feed.recentCheckIns.forEach(c => state.seenCheckInTimes.add(c.GuestId + '@' + c.CheckInTime));
      } else {
        // 偵測到新報到賓客 -> 立即播放全螢幕紅毯迎賓動畫！
        const newlyArrived = feed.recentCheckIns.find(c => !state.seenCheckInTimes.has(c.GuestId + '@' + c.CheckInTime));
        feed.recentCheckIns.forEach(c => state.seenCheckInTimes.add(c.GuestId + '@' + c.CheckInTime));
        if (newlyArrived) triggerWelcomeSpotlight(newlyArrived);
      }

      if (state.view === 'screen') renderBigScreenView();
    } catch (err) {
      // 背景輪詢靜默忽略暫時錯誤
    }
  }

  function triggerWelcomeSpotlight(guestObj) {
    const el = document.getElementById('welcomeSpotlight');
    el.innerHTML = `
      <div class="welcome-spotlight-card">
        <div style="font-size:13px;letter-spacing:0.22em;color:var(--stage-gold);margin-bottom:14px;">RED CARPET WELCOME</div>
        <div style="width:110px;height:110px;margin:0 auto 16px;">${getAvatarSvg(guestObj.Avatar)}</div>
        <div class="tag" style="background:rgba(228,195,146,0.2);color:#F7DFBA;font-size:15px;padding:6px 18px;">✨ ${esc(guestObj.Title)} ✨</div>
        <div style="font-family:var(--font-serif);font-size:clamp(36px,6vw,54px);font-weight:700;color:#FFFDF9;margin:12px 0 8px;">歡迎 ${esc(guestObj.Name)} 蒞臨！</div>
        <div style="font-size:18px;color:#D8C6B4;">專屬席次：${esc(guestObj.TableId)}・${esc(guestObj.TableName)}</div>
      </div>
    `;
    el.classList.remove('hidden');
    if (state.spotlightTimer) clearTimeout(state.spotlightTimer);
    state.spotlightTimer = setTimeout(() => el.classList.add('hidden'), 4800);
    el.onclick = () => el.classList.add('hidden');
  }

  function renderBigScreenView() {
    const root = document.getElementById('appRoot');
    const feed = state.screenFeed || {
      settings: state.bundle.settings,
      checkedInCount: state.bundle.guests.filter(g => g.CheckedIn).length,
      totalGuestCount: state.bundle.guests.length,
      recentCheckIns: state.bundle.guests.filter(g => g.CheckedIn),
      messages: state.bundle.messages,
      leaderboard: state.bundle.leaderboard,
      photos: state.bundle.photos,
      quiz: state.bundle.quiz
    };

    const mode = state.screenMode;
    let bodyHtml = '';

    if (mode === 'welcome') {
      bodyHtml = `
        <div class="danmaku-stage" id="danmakuStage">
          <div style="position:absolute;top:14px;left:18px;font-size:12px;letter-spacing:0.12em;color:var(--stage-gold);opacity:0.85;">LIVE BLESSING DANMAKU・即時祝福彈幕</div>
          <div style="position:absolute;bottom:14px;right:18px;font-size:12.5px;color:#BAA999;">已報到賓客 ${feed.checkedInCount} / ${feed.totalGuestCount} 位</div>
        </div>

        <div class="grid-2" style="grid-template-columns: 2fr 1fr;">
          <div class="stage-card">
            <h3 style="margin:0 0 14px;color:var(--stage-gold);font-size:19px;">💬 賓客祝福瀑布流</h3>
            <div class="waterfall-grid">
              ${(feed.messages || []).slice(0, 8).map(m => `
                <div class="stage-msg-card">
                  <div class="row-between">
                    <strong style="color:#FAF3EA;">${esc(m.GuestName)}</strong>
                    <span style="font-size:11.5px;color:#A89687;">${esc(m.TableName || fmtTime(m.Timestamp))}</span>
                  </div>
                  <div style="font-size:15px;color:#EFE5DA;line-height:1.6;">${esc(m.Content)}</div>
                  ${m.PhotoUrl ? `<img src="${esc(m.PhotoUrl)}" alt="賓客自拍">` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="stage-card">
            <h3 style="margin:0 0 14px;color:var(--stage-gold);font-size:19px;">✨ 最新紅毯報到</h3>
            <div class="stack-sm">
              ${(feed.recentCheckIns || []).slice(0, 6).map(c => `
                <div style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid var(--stage-border);">
                  <div style="width:42px;height:42px;flex-shrink:0;">${getAvatarSvg(c.Avatar)}</div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;color:#FFF9F0;">${esc(c.Name)}</div>
                    <div style="font-size:12px;color:var(--stage-gold);">${esc(c.Title)}・${esc(c.TableName || c.TableId)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (mode === 'leaderboard') {
      const top = feed.leaderboard || [];
      bodyHtml = `
        <div class="stage-card stack-md">
          <div class="row-between">
            <div>
              <div style="font-size:12px;letter-spacing:0.16em;color:var(--stage-gold);">LIVE QUEST LEADERBOARD</div>
              <h2 style="margin:4px 0 0;font-size:30px;color:#FFFDF9;">🏆 全場婚禮闖關即時排行榜</h2>
            </div>
            <div style="font-size:14px;color:#CBBAA9;">二次進場將從前幾名頒發新人特別大獎！</div>
          </div>
          <div class="grid-2">
            ${top.slice(0, 10).map((g, i) => `
              <div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;background:${i < 3 ? 'rgba(228,195,146,0.14)' : 'rgba(255,255,255,0.04)'};border:1px solid ${i < 3 ? 'rgba(228,195,146,0.5)' : 'var(--stage-border)'};">
                <div style="width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:16px;background:${i === 0 ? '#E4C392' : i === 1 ? '#B8B3AD' : i === 2 ? '#C48A62' : '#352B25'};color:${i < 3 ? '#1A1411' : '#DFD2C5'};">${i + 1}</div>
                <div style="width:46px;height:46px;">${getAvatarSvg(g.Avatar)}</div>
                <div style="flex:1;">
                  <div style="font-size:18px;font-weight:700;color:#FFFDF9;">${esc(g.Name)}</div>
                  <div style="font-size:12.5px;color:#C8B6A6;">${esc(g.Title)}・${(g.Badges || []).length} 枚徽章</div>
                </div>
                <div style="font-family:var(--font-serif);font-size:28px;font-weight:700;color:var(--stage-gold);">${g.Points}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (mode === 'quiz') {
      const qz = feed.quiz;
      const q = qz.question;
      const letters = ['A', 'B', 'C', 'D'];
      const totalVotes = Math.max(1, (qz.optionCounts || []).reduce((a, b) => a + b, 0));

      bodyHtml = `
        <div class="stage-card stack-lg" style="padding:32px;">
          ${qz.state === 'WAITING' ? `
            <div style="text-align:center;padding:40px 10px;">
              <div style="font-size:52px;margin-bottom:10px;">⚡</div>
              <h2 style="font-size:36px;color:#FFFDF9;margin:0;">新人故事快問快答</h2>
              <p style="font-size:18px;color:#CBBAA9;margin-top:10px;">請賓客拿出手機切換至「快答」分頁，準備角逐「最懂新人的朋友」！</p>
            </div>
          ` : qz.state === 'FINISHED' ? `
            <div style="text-align:center;">
              <div style="font-size:48px;">👑</div>
              <h2 style="font-size:36px;color:var(--stage-gold);margin:8px 0 22px;">最懂新人的朋友・榮耀榜</h2>
              <div class="grid-3">
                ${(qz.quizLeaderboard || []).slice(0, 3).map((r, i) => `
                  <div style="padding:26px 18px;border-radius:20px;background:rgba(228,195,146,0.12);border:1px solid var(--stage-gold);">
                    <div style="font-size:32px;">${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</div>
                    <div style="font-family:var(--font-serif);font-size:26px;font-weight:700;color:#FFFDF9;margin-top:8px;">${esc(r.GuestName)}</div>
                    <div style="font-size:22px;color:var(--stage-gold);margin-top:6px;">${r.QuizScore} 分</div>
                    <div style="font-size:13px;color:#C7B8A8;">答對 ${r.CorrectCount} 題</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : q ? `
            <div class="row-between">
              <span class="tag" style="background:rgba(228,195,146,0.2);color:var(--stage-gold);font-size:14px;">第 ${q.QuestionIndex} / ${qz.totalQuestions} 題</span>
              <span style="font-size:16px;color:#DFC39D;">目前已有 <strong>${qz.answeredCount}</strong> 位賓客作答</span>
            </div>
            <h2 style="font-size:clamp(26px,3.8vw,40px);color:#FFFDF9;margin:0;line-height:1.35;">${esc(q.Question)}</h2>
            <div class="grid-2">
              ${q.Options.map((opt, idx) => {
                const count = (qz.optionCounts && qz.optionCounts[idx]) || 0;
                const pct = Math.round((count / totalVotes) * 100);
                const isCorrect = qz.state === 'REVEAL' && idx === q.CorrectIndex;
                return `
                  <div style="padding:20px;border-radius:16px;background:${isCorrect ? 'rgba(94,123,104,0.42)' : 'rgba(255,255,255,0.05)'};border:2px solid ${isCorrect ? '#8BC3A0' : 'var(--stage-border)'};">
                    <div class="row-between" style="font-size:20px;font-weight:700;color:#FFFDF9;">
                      <span>${letters[idx]}. ${esc(opt)}</span>
                      ${qz.state === 'REVEAL' ? `<span style="color:var(--stage-gold);">${count} 人 (${pct}%)</span>` : ''}
                    </div>
                    ${qz.state === 'REVEAL' ? `<div class="progress-track" style="margin-top:12px;"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
            ${qz.state === 'REVEAL' && q.Story ? `
              <div style="padding:18px 22px;border-radius:16px;background:rgba(228,195,146,0.12);border:1px solid rgba(228,195,146,0.4);font-size:18px;color:#FAF1E4;">
                💡 <strong>新人小故事：</strong>${esc(q.Story)}
              </div>
            ` : ''}
          ` : ''}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="stage-card">
          <h2 style="margin:0 0 16px;color:var(--stage-gold);">📸 共享雲端拍貼相簿牆（${(feed.photos || []).length} 張）</h2>
          ${(feed.photos || []).length ? `
            <div class="album-grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;">
              ${feed.photos.map(p => `
                <div style="border-radius:14px;overflow:hidden;border:1px solid var(--stage-border);background:#1C1714;">
                  <img src="${esc(p.ThumbUrl)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;display:block;">
                  <div style="padding:8px 10px;font-size:12.5px;color:#D6C4B2;">${esc(p.GuestName)}</div>
                </div>
              `).join('')}
            </div>
          ` : '<div style="text-align:center;color:#9C8C7E;padding:40px;">等待賓客使用手機拍貼機上傳第一張側拍美照…</div>'}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="stage-header">
        <div>
          <div style="font-size:12px;letter-spacing:0.2em;color:var(--stage-gold);">MAIN STAGE DISPLAY</div>
          <h1 style="margin:2px 0 0;font-size:28px;color:#FFFDF9;">${esc(feed.settings.coupleNames)}・婚禮現場大螢幕</h1>
        </div>
        <div class="stage-mode-tabs">
          <button class="stage-tab ${mode === 'welcome' ? 'active' : ''}" data-smode="welcome">迎賓＋彈幕牆</button>
          <button class="stage-tab ${mode === 'leaderboard' ? 'active' : ''}" data-smode="leaderboard">積分排行榜</button>
          <button class="stage-tab ${mode === 'quiz' ? 'active' : ''}" data-smode="quiz">快問快答</button>
          <button class="stage-tab ${mode === 'photos' ? 'active' : ''}" data-smode="photos">拍貼相簿牆</button>
          <button class="stage-tab" id="testSpotlightBtn">🎬 預覽迎賓動畫</button>
        </div>
      </div>
      ${bodyHtml}
    `;

    root.querySelectorAll('[data-smode]').forEach(btn => {
      btn.onclick = () => {
        state.screenMode = btn.dataset.smode;
        renderBigScreenView();
      };
    });
    document.getElementById('testSpotlightBtn').onclick = () => {
      const sample = (feed.recentCheckIns && feed.recentCheckIns[0]) || { Name: '張志明', Title: '新郎大學室友', Avatar: 'shiba', TableId: 'T1', TableName: '摯友青春桌' };
      triggerWelcomeSpotlight(sample);
    };

    if (mode === 'welcome') startDanmakuLoop(feed.messages || []);
  }

  function startDanmakuLoop(messages) {
    if (state.danmakuTimer) clearInterval(state.danmakuTimer);
    if (!messages.length) return;
    let cursor = 0;

    const spawn = () => {
      const stage = document.getElementById('danmakuStage');
      if (!stage) return;
      const m = messages[cursor % messages.length];
      cursor++;
      const pill = document.createElement('div');
      pill.className = 'danmaku-pill';
      const lane = (cursor % 4);
      pill.style.top = (42 + lane * 38) + 'px';
      pill.style.animationDuration = (9 + (cursor % 4) * 1.4) + 's';
      pill.innerHTML = `<span style="color:var(--stage-gold);font-weight:700;">${esc(m.GuestName)}</span><span>${esc(m.Content)}</span>`;
      stage.appendChild(pill);
      setTimeout(() => pill.remove(), 14000);
    };

    spawn();
    state.danmakuTimer = setInterval(spawn, 2200);
  }

  // ==========================================================================
  // 7. 模組一：收禮桌防呆輸入介面
  // ==========================================================================
  async function refreshReception() {
    try {
      state.receptionData = await callApi('getReceptionData', state.passwords.reception);
      if (state.view === 'reception') renderReceptionView();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function renderReceptionView() {
    const root = document.getElementById('appRoot');
    if (!state.passwords.reception) {
      renderRoleLogin(root, 'reception', '收禮桌防呆輸入系統', '供現場收禮招待人員透過平板或手機快速登錄禮金與喜餅發放。', '8888');
      return;
    }

    const data = state.receptionData;
    if (!data) {
      root.innerHTML = '<div class="card" style="text-align:center;padding:40px;">正在載入收禮桌名單…</div>';
      refreshReception();
      return;
    }

    const f = state.receptionForm;
    const kw = f.search.trim().toLowerCase();
    const filtered = data.guests.filter(g =>
      !kw ||
      g.Name.toLowerCase().includes(kw) ||
      String(g.PhoneLast3).includes(kw) ||
      String(g.TableName).toLowerCase().includes(kw)
    );
    const presets = [1200, 1600, 2000, 2200, 2600, 3200, 3600, 6000, 6600, 8800, 12000];

    root.innerHTML = `
      <div class="stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h1 class="section-title" style="font-size:25px;">🧾 收禮桌防呆登錄介面</h1>
            <p class="section-desc">輸入關鍵字快速帶出賓客，送出前必經大字體防呆確認窗，杜絕手誤記錯帳。</p>
          </div>
          <div class="row-wrap">
            <span class="tag" style="font-size:14px;padding:6px 14px;">已登錄 ${data.giftCount} 筆｜累計 ${fmtMoney(data.totalAmount)}</span>
            <button class="btn btn-outline btn-sm" id="recRefreshBtn">同步試算表</button>
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <!-- 左側：賓客快速搜尋 -->
          <section class="card stack-sm">
            <h2 class="section-title" style="font-size:18px;">1. 搜尋賓客（姓名 / 手機末三碼 / 桌名）</h2>
            <input id="recSearchInput" class="input" placeholder="例如輸入：張、318、閨蜜…" value="${esc(f.search)}">
            <div class="search-results">
              ${filtered.map(g => `
                <button type="button" class="search-item ${f.selectedGuestId === g.GuestId ? 'selected' : ''}" data-gid="${esc(g.GuestId)}">
                  <div>
                    <div style="font-weight:700;">${esc(g.Name)} <span style="font-size:12px;color:var(--ink-muted);">(${esc(g.PhoneLast3 || '---')})</span></div>
                    <div style="font-size:12px;color:var(--ink-secondary);">${esc(g.TableId)} ${esc(g.TableName)} ${g.Note ? '・' + esc(g.Note) : ''}</div>
                  </div>
                  ${g.RecordedGiftAmount ? `<span class="tag tag-sage">已收 ${fmtMoney(g.RecordedGiftAmount)}</span>` : '<span class="tag tag-neutral">帶入資料</span>'}
                </button>
              `).join('') || '<div style="padding:16px;text-align:center;color:var(--ink-muted);">查無名單，可直接於右側手動輸入賓客姓名</div>'}
            </div>
          </section>

          <!-- 右側：金額與特殊標籤防呆表單 -->
          <section class="card stack-sm">
            <h2 class="section-title" style="font-size:18px;">2. 登錄禮金與標註</h2>

            <div class="grid-2">
              <div class="field" style="margin-bottom:0;">
                <label>賓客姓名（支援手動輸入臨時賓客）</label>
                <input id="recGuestName" class="input" placeholder="點左側帶入或直接輸入" value="${esc(f.guestName)}">
              </div>
              <div class="field" style="margin-bottom:0;">
                <label>收禮金額（新台幣）</label>
                <input id="recAmount" type="number" min="0" step="100" class="input" style="font-weight:700;font-size:18px;" placeholder="例如 3600" value="${esc(f.amount)}">
              </div>
            </div>

            <div class="amount-chips">
              ${presets.map(amt => `<button type="button" class="amount-chip ${Number(f.amount) === amt ? 'active' : ''}" data-amt="${amt}">$${amt.toLocaleString()}</button>`).join('')}
            </div>

            <div class="divider"></div>

            <div class="field" style="margin-bottom:0;">
              <label>一鍵標註特殊狀況（方便後續對帳與補寄）</label>
              <div class="row-wrap">
                <button type="button" class="toggle-tag-btn ${f.isGroupGift ? 'active' : ''}" id="tagGroupBtn">👥 多人合包</button>
                <button type="button" class="toggle-tag-btn ${f.needShipCake ? 'active' : ''}" id="tagShipCakeBtn">🍪 需補寄喜餅</button>
                <button type="button" class="toggle-tag-btn ${f.cakeTaken ? 'active-sage' : ''}" id="tagCakeTakenBtn">🎁 喜餅已領取</button>
                <button type="button" class="toggle-tag-btn ${f.method === '轉帳' ? 'active-sage' : ''}" id="tagMethodBtn">${f.method === '轉帳' ? '🏦 銀行轉帳' : '💵 現金紅包'}</button>
              </div>
            </div>

            ${f.isGroupGift ? `
              <div class="field" style="margin-bottom:0;">
                <label>合包親友名單（方便新人回禮紀錄）</label>
                <input id="recGroupMembers" class="input" placeholder="例如：張三、李四、王五" value="${esc(f.groupMembers)}">
              </div>
            ` : ''}

            <div class="grid-2">
              <div class="field" style="margin-bottom:0;">
                <label>經手收禮人員</label>
                <input id="recStaff" class="input" value="${esc(f.staffName)}">
              </div>
              <div class="field" style="margin-bottom:0;">
                <label>備註（寄送地址等）</label>
                <input id="recNote" class="input" placeholder="選填" value="${esc(f.note)}">
              </div>
            </div>

            <button id="openGiftConfirmBtn" class="btn btn-primary btn-block" style="padding:14px;font-size:16px;margin-top:6px;">
              進入防呆確認視窗 →
            </button>
          </section>
        </div>

        <!-- 最近收禮對帳紀錄 -->
        <section class="card stack-sm">
          <h3 class="section-title" style="font-size:18px;">最近登錄明細（即時同步至 Google Sheets）</h3>
          <div class="stack-sm">
            ${(data.recentGifts || []).slice(0, 12).map(g => `
              <div class="card-subtle row-between" style="flex-wrap:wrap;">
                <div>
                  <strong>${esc(g.GuestName)}</strong>
                  <span style="font-family:var(--font-serif);font-weight:700;color:var(--gold-deep);margin-left:10px;font-size:17px;">${fmtMoney(g.Amount)}</span>
                  <span class="tag tag-neutral" style="margin-left:6px;">${esc(g.Method)}</span>
                  ${g.IsGroupGift ? '<span class="tag tag-amber">👥 多人合包</span>' : ''}
                  ${g.NeedShipCake ? '<span class="tag tag-rose">🍪 需補寄喜餅</span>' : ''}
                  ${g.GroupMembers ? `<div style="font-size:12px;color:var(--ink-secondary);margin-top:3px;">合包名單：${esc(g.GroupMembers)}</div>` : ''}
                  ${g.Note ? `<div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">備註：${esc(g.Note)}</div>` : ''}
                </div>
                <div style="font-size:12px;color:var(--ink-muted);text-align:right;">
                  ${esc(g.GiftId)}・${fmtTime(g.Timestamp)}<br>經手：${esc(g.StaffName)}
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('recRefreshBtn').onclick = refreshReception;
    document.getElementById('recSearchInput').oninput = e => {
      f.search = e.target.value;
      renderReceptionView();
      const inp = document.getElementById('recSearchInput');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };

    root.querySelectorAll('.search-item').forEach(btn => {
      btn.onclick = () => {
        const g = data.guests.find(x => x.GuestId === btn.dataset.gid);
        if (!g) return;
        f.selectedGuestId = g.GuestId;
        f.guestName = g.Name;
        renderReceptionView();
      };
    });

    document.getElementById('recGuestName').oninput = e => { f.guestName = e.target.value; f.selectedGuestId = ''; };
    document.getElementById('recAmount').oninput = e => { f.amount = e.target.value; };
    root.querySelectorAll('.amount-chip').forEach(btn => {
      btn.onclick = () => { f.amount = btn.dataset.amt; renderReceptionView(); };
    });

    document.getElementById('tagGroupBtn').onclick = () => { f.isGroupGift = !f.isGroupGift; renderReceptionView(); };
    document.getElementById('tagShipCakeBtn').onclick = () => {
      f.needShipCake = !f.needShipCake;
      if (f.needShipCake) f.cakeTaken = false;
      renderReceptionView();
    };
    document.getElementById('tagCakeTakenBtn').onclick = () => {
      f.cakeTaken = !f.cakeTaken;
      if (f.cakeTaken) f.needShipCake = false;
      renderReceptionView();
    };
    document.getElementById('tagMethodBtn').onclick = () => {
      f.method = f.method === '現金' ? '轉帳' : '現金';
      renderReceptionView();
    };

    const grpInp = document.getElementById('recGroupMembers');
    if (grpInp) grpInp.oninput = e => { f.groupMembers = e.target.value; };
    document.getElementById('recStaff').oninput = e => { f.staffName = e.target.value; };
    document.getElementById('recNote').oninput = e => { f.note = e.target.value; };

    document.getElementById('openGiftConfirmBtn').onclick = () => {
      const name = f.guestName.trim();
      const amt = Number(f.amount);
      if (!name) return showToast('請先選擇或輸入賓客姓名！', true);
      if (!amt || amt <= 0) return showToast('請輸入正確的禮金金額！', true);

      const tags = [
        `<span class="tag tag-neutral">${esc(f.method)}</span>`,
        f.isGroupGift ? '<span class="tag tag-amber">👥 多人合包</span>' : '',
        f.needShipCake ? '<span class="tag tag-rose">🍪 需補寄喜餅</span>' : '',
        f.cakeTaken ? '<span class="tag tag-sage">🎁 喜餅已領取</span>' : ''
      ].filter(Boolean).join('');

      openModal(`
        <div class="stack-md" style="text-align:center;">
          <div style="font-size:13px;font-weight:700;letter-spacing:0.12em;color:var(--rose-main);">⚠️ 收禮防呆最後確認</div>
          <div style="font-family:var(--font-serif);font-size:28px;font-weight:700;">${esc(name)}</div>
          <div style="font-family:var(--font-serif);font-size:44px;font-weight:700;color:var(--gold-deep);line-height:1.1;">${fmtMoney(amt)}</div>
          <div style="font-size:17px;font-weight:600;color:var(--ink-primary);">確認款項點收無誤並寫入帳冊？</div>
          <div class="row-wrap" style="justify-content:center;">${tags}</div>
          ${f.isGroupGift && f.groupMembers ? `<div style="font-size:13px;color:var(--ink-secondary);">合包名單：${esc(f.groupMembers)}</div>` : ''}
          <div class="grid-2" style="margin-top:6px;">
            <button class="btn btn-outline" id="cancelGiftModal">返回修改</button>
            <button class="btn btn-primary" id="finalSaveGiftBtn">✓ 確認收妥寫入</button>
          </div>
        </div>
      `);

      document.getElementById('cancelGiftModal').onclick = closeModal;
      document.getElementById('finalSaveGiftBtn').onclick = async () => {
        const btn = document.getElementById('finalSaveGiftBtn');
        btn.disabled = true;
        btn.textContent = '寫入試算表中…';
        try {
          const res = await callApi('recordGift', {
            password: state.passwords.reception,
            guestId: f.selectedGuestId,
            guestName: name,
            amount: amt,
            method: f.method,
            isGroupGift: f.isGroupGift,
            groupMembers: f.groupMembers,
            needShipCake: f.needShipCake,
            cakeTaken: f.cakeTaken,
            staffName: f.staffName,
            note: f.note
          });
          state.receptionData = res.reception;
          // 重置表單以迎接下一位賓客
          Object.assign(f, {
            search: '', selectedGuestId: '', guestName: '', amount: '',
            isGroupGift: false, groupMembers: '', needShipCake: false, cakeTaken: true, note: ''
          });
          closeModal();
          showToast(`已成功入帳：${name} ${fmtMoney(amt)}（編號 ${res.giftId}）`);
          renderReceptionView();
        } catch (err) {
          showToast(err.message, true);
          btn.disabled = false;
          btn.textContent = '✓ 確認收妥寫入';
        }
      };
    };
  }

  // ==========================================================================
  // 8. 模組一：新娘專屬安心儀表板
  // ==========================================================================
  async function refreshBrideDashboard() {
    if (!state.passwords.bride) return;
    try {
      state.brideData = await callApi('getBrideDashboardData', state.passwords.bride);
      if (state.view === 'bride') renderBrideView();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function renderBrideView() {
    const root = document.getElementById('appRoot');
    if (!state.passwords.bride) {
      renderRoleLogin(root, 'bride', '新娘專屬安心儀表板', '具備密碼保護的私密進度頁面，讓您在新娘房隨時掌握尾款達標狀態，安心享受婚禮。', '5201314');
      return;
    }

    const d = state.brideData;
    if (!d) {
      root.innerHTML = '<div class="card" style="text-align:center;padding:44px;">正在更新即時禮金進度…</div>';
      refreshBrideDashboard();
      return;
    }

    root.innerHTML = `
      <div class="stack-lg">
        <section class="bride-hero">
          <div style="font-size:13px;letter-spacing:0.18em;color:var(--gold-deep);font-weight:700;">BRIDE PEACE-OF-MIND DASHBOARD</div>
          <div style="font-size:15px;color:var(--ink-secondary);margin-top:6px;">目前禮金總額（即時同步收禮桌）</div>
          <div class="bride-amount">${fmtMoney(d.totalAmount)}</div>

          <div class="bride-progress-track">
            <div class="bride-progress-fill ${d.reachedTarget ? 'reached' : ''}" style="width:${d.progressPct}%"></div>
          </div>

          <div style="font-size:18px;font-weight:700;color:${d.reachedTarget ? 'var(--sage-main)' : 'var(--ink-primary)'};">
            ${d.reachedTarget
              ? '✨ 恭喜！尾款目標已 100% 達標，請安心享受屬於你們的夢幻婚禮！'
              : `尾款達標進度 ${d.progressPct}%・距離目標 ${fmtMoney(d.targetAmount)} 還差 ${fmtMoney(d.remainingAmount)}`}
          </div>

          <div class="row-wrap" style="justify-content:center;margin-top:16px;">
            <span class="tag tag-neutral">每 5 秒自動同步・最後更新 ${fmtTime(d.updatedAt)}</span>
            <button class="btn btn-outline btn-sm" id="brideManualRefresh">立即重整</button>
          </div>
        </section>

        <section class="grid-4">
          <div class="stat-card">
            <div class="stat-label">已收禮金筆數</div>
            <div class="stat-value">${d.giftCount} 筆</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">平均每包金額</div>
            <div class="stat-value">${fmtMoney(d.averageGift)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">現金 / 轉帳</div>
            <div class="stat-value" style="font-size:17px;">${fmtMoney(d.cashTotal)}<br><span style="color:var(--ink-muted);font-size:13px;">轉帳 ${fmtMoney(d.transferTotal)}</span></div>
          </div>
          <div class="stat-card">
            <div class="stat-label">後續待辦提醒</div>
            <div class="stat-value" style="font-size:17px;">合包 ${d.groupGiftCount} 筆<br><span style="color:var(--rose-main);font-size:13px;">需補寄喜餅 ${d.needShipCakeCount} 筆</span></div>
          </div>
        </section>

        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <h2 class="section-title" style="font-size:18px;">賓客報到率：${d.checkedInCount} / ${d.totalGuestCount} 位</h2>
              <p class="section-desc">若不想分心看個別金額，可保持收合明細，專心補妝準備進場即可。</p>
            </div>
            <button class="btn btn-outline btn-sm" id="toggleBrideListBtn">${state.brideShowList ? '收合禮金明細' : '展開最新明細'}</button>
          </div>

          ${state.brideShowList ? `
            <div class="stack-sm" style="margin-top:8px;">
              ${(d.recentGifts || []).map(g => `
                <div class="card-subtle row-between">
                  <div>
                    <strong>${esc(g.GuestName)}</strong>
                    ${g.IsGroupGift ? '<span class="tag tag-amber" style="margin-left:6px;">合包</span>' : ''}
                    ${g.NeedShipCake ? '<span class="tag tag-rose" style="margin-left:4px;">補寄喜餅</span>' : ''}
                  </div>
                  <div style="font-family:var(--font-serif);font-weight:700;font-size:18px;color:var(--gold-deep);">${fmtMoney(g.Amount)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </section>
      </div>
    `;

    document.getElementById('brideManualRefresh').onclick = refreshBrideDashboard;
    document.getElementById('toggleBrideListBtn').onclick = () => {
      state.brideShowList = !state.brideShowList;
      renderBrideView();
    };
  }

  // ==========================================================================
  // 9. 主持人與系統後台 (Quiz 遙控 + 彩排模擬 + 婚禮設定 + QR 入口連結)
  // ==========================================================================
  function renderAdminView() {
    const root = document.getElementById('appRoot');
    if (!state.passwords.admin) {
      renderRoleLogin(root, 'admin', '主持人與婚禮後台控制', '控制新人快問快答進度、測試大螢幕迎賓動畫、調整婚禮設定與取得各端網址。', 'admin2026');
      return;
    }

    const s = state.bundle.settings;
    const qz = state.bundle.quiz;
    const baseUrl = s.webAppUrl || window.location.href.split('?')[0];

    root.innerHTML = `
      <div class="stack-lg">
        <!-- 快問快答主持人遙控器 -->
        <section class="card stack-md">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <h2 class="section-title">⚡ 新人故事快問快答・主持人遙控台</h2>
              <p class="section-desc">目前狀態：<strong>${esc(qz.state)}</strong>｜題目：第 ${qz.currentQuestionIndex} / ${qz.totalQuestions} 題｜本題作答人數：${qz.answeredCount} 人</p>
            </div>
            <button class="btn btn-outline btn-sm" id="adminSyncQuizBtn">同步狀態</button>
          </div>

          <div class="row-wrap">
            <button class="btn btn-primary" data-qact="START_QUESTION" data-qidx="1">▶ 開始第 1 題</button>
            <button class="btn btn-dark" data-qact="REVEAL">💡 揭曉本題答案與小故事</button>
            <button class="btn btn-sage" data-qact="NEXT">⏭ 進入下一題</button>
            <button class="btn btn-rose" data-qact="FINISH">🏆 公布最懂新人最終榜</button>
            <button class="btn btn-outline" data-qact="RESET">↺ 重置所有作答</button>
          </div>
        </section>

        <!-- 婚禮前彩排快捷鍵 -->
        <section class="card stack-sm">
          <h2 class="section-title" style="font-size:19px;">🎬 現場彩排測試工具</h2>
          <p class="section-desc">婚禮彩排時可一鍵模擬賓客報到或發送彈幕，確認現場大螢幕投影效果。</p>
          <div class="row-wrap">
            <button class="btn btn-outline" id="simCheckInBtn">模擬新賓客報到（觸發大螢幕動畫）</button>
            <button class="btn btn-outline" id="simDanmakuBtn">模擬發送一則祝福彈幕</button>
            ${!isLiveBackend() ? '<button class="btn btn-outline" id="resetDemoBtn">重置本地彩排範例資料</button>' : ''}
          </div>
        </section>

        <!-- 婚禮基本設定 -->
        <section class="card stack-md">
          <h2 class="section-title" style="font-size:19px;">⚙️ 婚禮基本設定（寫入 Settings 工作表）</h2>
          <div class="grid-2">
            <div class="field"><label>新人姓名</label><input id="setCouple" class="input" value="${esc(s.coupleNames)}"></div>
            <div class="field"><label>婚宴場地</label><input id="setVenue" class="input" value="${esc(s.venueName)}"></div>
            <div class="field"><label>婚禮日期</label><input id="setDate" type="date" class="input" value="${esc(s.weddingDate)}"></div>
            <div class="field"><label>一週年時光膠囊寄信日</label><input id="setAnni" type="date" class="input" value="${esc(s.anniversaryDate)}"></div>
            <div class="field"><label>尾款目標金額（新台幣）</label><input id="setTarget" type="number" class="input" value="${esc(s.targetGiftAmount)}"></div>
          </div>
          <div>
            <button class="btn btn-primary" id="saveSettingsBtn">儲存婚禮設定</button>
          </div>
        </section>

        <!-- 各終端入口連結（方便製作成桌卡 QR Code） -->
        <section class="card stack-sm">
          <h2 class="section-title" style="font-size:19px;">🔗 各裝置專屬網址（可貼入 QR Code 產生器印製桌卡）</h2>
          <div class="stack-sm">
            ${[
              ['賓客手機互動與報到頁（印在邀請函／迎賓立牌）', baseUrl + '?view=guest'],
              ['紅毯大螢幕投影頁（接現場投影機全螢幕）', baseUrl + '?view=screen'],
              ['收禮桌平板輸入頁（給收禮招待人員）', baseUrl + '?view=reception'],
              ['新娘專屬安心儀表板（給新娘本人）', baseUrl + '?view=bride'],
              ['主持人遙控後台（給主持人／總招待）', baseUrl + '?view=admin']
            ].map(([label, url]) => `
              <div class="card-subtle row-between" style="flex-wrap:wrap;">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:14px;">${label}</div>
                  <div style="font-size:12px;color:var(--ink-muted);word-break:break-all;">${esc(url)}</div>
                </div>
                <button class="btn btn-outline btn-sm copy-url-btn" data-url="${esc(url)}">複製網址</button>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('adminSyncQuizBtn').onclick = () => refreshGuestBundle(false);
    root.querySelectorAll('[data-qact]').forEach(btn => {
      btn.onclick = async () => {
        try {
          const res = await callApi('hostControlQuiz', {
            password: state.passwords.admin,
            action: btn.dataset.qact,
            questionIndex: btn.dataset.qidx ? Number(btn.dataset.qidx) : undefined
          });
          state.bundle.quiz = res.quiz;
          showToast('快問快答狀態已更新：' + res.quiz.state);
          renderAdminView();
        } catch (err) {
          showToast(err.message, true);
        }
      };
    });

    document.getElementById('simCheckInBtn').onclick = async () => {
      const names = ['蘇怡君', '劉承翰', '曾柏宇', '謝心怡'];
      const pick = names[Math.floor(Math.random() * names.length)];
      await callApi('checkInGuest', { guestName: pick, tableId: 'T3', title: '神祕驚喜嘉賓', avatar: 'fox' });
      showToast(`已模擬「${pick}」報到！切到「紅毯大螢幕」即可看到即時資料`);
      refreshGuestBundle(false);
    };

    document.getElementById('simDanmakuBtn').onclick = async () => {
      await callApi('postWallMessage', {
        guestId: 'G002',
        guestName: '彩排小幫手',
        tableName: '主舞台測試',
        content: '祝新人永浴愛河，今天現場氣氛太棒啦！🎉🥂'
      });
      showToast('已發送測試彈幕至大螢幕！');
      refreshGuestBundle(false);
    };

    const resetBtn = document.getElementById('resetDemoBtn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        localStorage.removeItem(DEMO_KEY);
        localStorage.removeItem('wedding_current_guest_id');
        state.guestId = '';
        showToast('已重置彩排範例資料！');
        refreshGuestBundle(false);
      };
    }

    document.getElementById('saveSettingsBtn').onclick = async () => {
      try {
        const res = await callApi('updateWeddingSettings', {
          password: state.passwords.admin,
          updates: {
            coupleNames: document.getElementById('setCouple').value.trim(),
            venueName: document.getElementById('setVenue').value.trim(),
            weddingDate: document.getElementById('setDate').value,
            anniversaryDate: document.getElementById('setAnni').value,
            targetGiftAmount: Number(document.getElementById('setTarget').value || 680000)
          }
        });
        state.bundle.settings = res.settings;
        document.getElementById('brandCouple').textContent = res.settings.coupleNames;
        showToast('婚禮設定已更新並同步至 Google Sheets！');
      } catch (err) {
        showToast(err.message, true);
      }
    };

    root.querySelectorAll('.copy-url-btn').forEach(btn => {
      btn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.url);
          showToast('已複製網址到剪貼簿！');
        } catch (e) {
          showToast('請手動複製該網址', true);
        }
      };
    });
  }

  // 共用角色密碼登入頁
  function renderRoleLogin(root, role, title, desc, demoHint) {
    root.innerHTML = `
      <div class="card stack-md" style="max-width:440px;margin:32px auto;text-align:center;">
        <div style="font-size:38px;">🔐</div>
        <div>
          <h1 class="section-title">${title}</h1>
          <p class="section-desc" style="margin-top:6px;">${desc}</p>
        </div>
        <div class="field" style="text-align:left;">
          <label>請輸入專屬通行密碼</label>
          <input id="rolePwdInput" type="password" class="input" placeholder="請輸入密碼" autocomplete="off">
          ${!isLiveBackend() ? `<div style="font-size:12px;color:var(--gold-deep);margin-top:6px;">彩排預覽預設密碼：<strong>${demoHint}</strong>（正式版可在 Google Sheet Settings 分頁修改）</div>` : ''}
        </div>
        <button id="roleLoginBtn" class="btn btn-primary btn-block">驗證進入</button>
      </div>
    `;

    const doLogin = async () => {
      const pwd = document.getElementById('rolePwdInput').value;
      const btn = document.getElementById('roleLoginBtn');
      btn.disabled = true;
      try {
        if (role === 'bride') {
          state.brideData = await callApi('getBrideDashboardData', pwd);
          state.passwords.bride = pwd;
          state.pollTimer = setInterval(refreshBrideDashboard, 5000);
        } else if (role === 'reception') {
          state.receptionData = await callApi('getReceptionData', pwd);
          state.passwords.reception = pwd;
        } else if (role === 'admin') {
          // 透過更新空物件驗證管理員密碼
          await callApi('updateWeddingSettings', { password: pwd, updates: {} });
          state.passwords.admin = pwd;
        }
        showToast('驗證成功！');
        render();
      } catch (err) {
        showToast(err.message || '密碼不正確', true);
        btn.disabled = false;
      }
    };

    document.getElementById('roleLoginBtn').onclick = doLogin;
    document.getElementById('rolePwdInput').onkeydown = e => { if (e.key === 'Enter') doLogin(); };
  }

  // 修正 verifyRolePassword 呼叫（兩參數版僅供 GAS 內部；前端統一走單物件/單參數安全呼叫）
  window.addEventListener('DOMContentLoaded', initApp);
})();
