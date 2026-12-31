(function () {
  'use strict';

  // ==========================================================================
  // 1. 手繪花卉裝飾 + 慶祝彩帶 + 漂浮婚禮花瓣
  // ==========================================================================
  const FLORAL_SVG = `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 108 C22 72, 46 38, 106 14" stroke="#90ABA1" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="38" cy="64" rx="14" ry="6.8" transform="rotate(-38 38 64)" fill="#A7C0B6" opacity="0.82"/>
    <ellipse cx="66" cy="36" rx="13" ry="6.2" transform="rotate(-18 66 36)" fill="#B6C9DA" opacity="0.85"/>
    <ellipse cx="22" cy="86" rx="11" ry="5.8" transform="rotate(-55 22 86)" fill="#B7CCC3" opacity="0.82"/>
    <circle cx="30" cy="34" r="14" fill="#E9CBD3"/>
    <circle cx="30" cy="34" r="8" fill="#C993A0"/>
    <circle cx="30" cy="34" r="3" fill="#F2E2CC"/>
    <circle cx="58" cy="22" r="10.5" fill="#CFE0EE"/>
    <circle cx="58" cy="22" r="5.2" fill="#89A7C2"/>
    <circle cx="20" cy="60" r="9" fill="#DCE7F1"/>
    <circle cx="20" cy="60" r="4.5" fill="#9BB6CE"/>
    <circle cx="84" cy="18" r="5" fill="#E5D4BE"/>
    <circle cx="48" cy="48" r="4.2" fill="#DFB8C2"/>
  </svg>`;

  function initWeddingPetals() {
    const host = document.getElementById('weddingPetals');
    if (!host || host.childElementCount > 0) return;
    const icons = ['🌸', '🩵', '✿', '✨', '🤍', '🫧'];
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      el.className = 'petal';
      el.textContent = icons[i % icons.length];
      el.style.left = (Math.random() * 96) + '%';
      el.style.fontSize = (13 + Math.random() * 10) + 'px';
      el.style.animationDuration = (11 + Math.random() * 11) + 's';
      el.style.animationDelay = (-Math.random() * 16) + 's';
      host.appendChild(el);
    }
  }

  function launchConfetti(count) {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#C993A0', '#89A7C2', '#E4BEC7', '#BFD4E6', '#C8AD8D', '#9BBBAE'];
    const parts = Array.from({ length: count || 42 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.36,
      vx: (Math.random() - 0.5) * 14,
      vy: -5 - Math.random() * 10,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));
    let frames = 0;
    const step = () => {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      parts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.34;
        p.rot += p.vrot;
        p.life -= 0.016;
        if (p.life > 0 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      });
      if (alive && frames < 95) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(step);
  }

  // ==========================================================================
  // 2. 多層客製化萌角色工坊 (動物 × 頭飾 × 表情眼鏡 × 配件 × 背景色)
  //    編碼格式：base|hat|eyes|acc|bg（完全相容舊版單一字串如 "shiba"）
  // ==========================================================================
  const AVATAR_OPTS = {
    base: [
      { id: 'shiba', label: '柴犬' },
      { id: 'cat', label: '貓咪' },
      { id: 'bunny', label: '兔兔' },
      { id: 'bear', label: '小熊' },
      { id: 'penguin', label: '企鵝' },
      { id: 'fox', label: '狐狸' }
    ],
    hat: [
      { id: 'none', label: '無頭飾' },
      { id: 'flowerCrown', label: '🌸 花冠' },
      { id: 'crown', label: '👑 小皇冠' },
      { id: 'beret', label: '🎨 貝雷帽' },
      { id: 'partyHat', label: '🎉 派對帽' },
      { id: 'heartBand', label: '💗 愛心箍' }
    ],
    eyes: [
      { id: 'smile', label: '可愛微笑' },
      { id: 'sparkle', label: '✨ 星星眼' },
      { id: 'hearts', label: '😍 愛心眼' },
      { id: 'glasses', label: '👓 圓眼鏡' },
      { id: 'sunglasses', label: '🕶️ 酷墨鏡' }
    ],
    acc: [
      { id: 'none', label: '無配件' },
      { id: 'bowtie', label: '🎀 紅領結' },
      { id: 'pearl', label: '🤍 珍珠鍊' },
      { id: 'champagne', label: '🥂 香檳杯' },
      { id: 'bouquet', label: '💐 玫瑰捧花' }
    ],
    bg: [
      { id: 'rose', label: '櫻花粉', hex: '#FFDCE5' },
      { id: 'gold', label: '香檳金', hex: '#FCE8C2' },
      { id: 'sky', label: '晴空藍', hex: '#D6EBFF' },
      { id: 'mint', label: '薄荷綠', hex: '#D8F5E7' },
      { id: 'peach', label: '蜜桃橘', hex: '#FFE2D1' }
    ]
  };

  function parseAvatar(str) {
    const parts = String(str || 'shiba|crown|sparkle|bowtie|rose').split('|');
    return {
      base: parts[0] || 'shiba',
      hat: parts[1] || 'none',
      eyes: parts[2] || 'smile',
      acc: parts[3] || 'bowtie',
      bg: parts[4] || 'rose'
    };
  }

  function serializeAvatar(obj) {
    return [obj.base || 'shiba', obj.hat || 'none', obj.eyes || 'smile', obj.acc || 'none', obj.bg || 'rose'].join('|');
  }

  function randomAvatarString() {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)].id;
    return serializeAvatar({
      base: pick(AVATAR_OPTS.base),
      hat: pick(AVATAR_OPTS.hat),
      eyes: pick(AVATAR_OPTS.eyes),
      acc: pick(AVATAR_OPTS.acc),
      bg: pick(AVATAR_OPTS.bg)
    });
  }

  function getAvatarSvg(specStr) {
    const a = parseAvatar(specStr);
    const bgObj = AVATAR_OPTS.bg.find(x => x.id === a.bg) || AVATAR_OPTS.bg[0];

    let bodySvg = '';
    if (a.base === 'shiba') {
      bodySvg = `
        <polygon points="15,27 20,12 29,22" fill="#D4924F"/><polygon points="49,27 44,12 35,22" fill="#D4924F"/>
        <circle cx="32" cy="36" r="18" fill="#E6A962"/>
        <ellipse cx="32" cy="42" rx="13" ry="10" fill="#FFF8EE"/>
        <ellipse cx="32" cy="39" rx="3" ry="2" fill="#3D232A"/>
        <path d="M29 43 Q32 46 35 43" stroke="#3D232A" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else if (a.base === 'cat') {
      bodySvg = `
        <polygon points="16,28 19,13 29,23" fill="#F2DDD0"/><polygon points="48,28 45,13 35,23" fill="#F2DDD0"/>
        <polygon points="18,26 20,16 26,23" fill="#F9B5C4"/><polygon points="46,26 44,16 38,23" fill="#F9B5C4"/>
        <circle cx="32" cy="37" r="17" fill="#FFF4EC"/>
        <polygon points="30,39 34,39 32,41.5" fill="#E25A74"/>
        <path d="M28 43 Q32 46 36 43" stroke="#3D232A" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M16 38 L22 39 M16 42 L22 41 M48 38 L42 39 M48 42 L42 41" stroke="#C8A99D" stroke-width="1.4" stroke-linecap="round"/>`;
    } else if (a.base === 'bunny') {
      bodySvg = `
        <ellipse cx="24" cy="19" rx="4.6" ry="12" fill="#FFFDFD" stroke="#EBC9D2" stroke-width="1.5"/>
        <ellipse cx="40" cy="19" rx="4.6" ry="12" fill="#FFFDFD" stroke="#EBC9D2" stroke-width="1.5"/>
        <ellipse cx="24" cy="20" rx="2.3" ry="8" fill="#FFC3D2"/>
        <ellipse cx="40" cy="20" rx="2.3" ry="8" fill="#FFC3D2"/>
        <circle cx="32" cy="39" r="16" fill="#FFFDFD"/>
        <path d="M29 42 Q32 45 35 42" stroke="#E25A74" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else if (a.base === 'bear') {
      bodySvg = `
        <circle cx="19" cy="23" r="6.5" fill="#A0704E"/><circle cx="45" cy="23" r="6.5" fill="#A0704E"/>
        <circle cx="19" cy="23" r="3.5" fill="#DFB695"/><circle cx="45" cy="23" r="3.5" fill="#DFB695"/>
        <circle cx="32" cy="37" r="17" fill="#B98560"/>
        <ellipse cx="32" cy="42" rx="8.5" ry="6" fill="#F2D7BE"/>
        <ellipse cx="32" cy="40" rx="3" ry="2" fill="#3D232A"/>
        <path d="M29 44 Q32 46.5 35 44" stroke="#3D232A" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    } else if (a.base === 'penguin') {
      bodySvg = `
        <circle cx="32" cy="36" r="18" fill="#3C4654"/>
        <ellipse cx="32" cy="41" rx="13" ry="12" fill="#FFFFFF"/>
        <polygon points="28,39 36,39 32,44" fill="#F2A74B"/>`;
    } else {
      bodySvg = `
        <polygon points="15,29 19,13 29,23" fill="#D97343"/><polygon points="49,29 45,13 35,23" fill="#D97343"/>
        <ellipse cx="32" cy="38" rx="18" ry="15" fill="#EA8552"/>
        <path d="M16 40 Q32 55 48 40 L32 51 Z" fill="#FFF7F0"/>
        <circle cx="32" cy="42" r="2.4" fill="#3D232A"/>`;
    }

    // 可愛腮紅
    const blushSvg = `<circle cx="21" cy="39" r="3.2" fill="#FF9BB0" opacity="0.65"/><circle cx="43" cy="39" r="3.2" fill="#FF9BB0" opacity="0.65"/>`;

    // 表情與眼鏡
    let eyesSvg = `<circle cx="25" cy="34" r="2.5" fill="#3D232A"/><circle cx="39" cy="34" r="2.5" fill="#3D232A"/>`;
    if (a.eyes === 'sparkle') {
      eyesSvg = `
        <circle cx="25" cy="34" r="3.2" fill="#3D232A"/><circle cx="24" cy="32.8" r="1.2" fill="#FFF"/>
        <circle cx="39" cy="34" r="3.2" fill="#3D232A"/><circle cx="38" cy="32.8" r="1.2" fill="#FFF"/>
        <text x="16" y="30" font-size="7" fill="#E8A43C">✦</text><text x="43" y="30" font-size="7" fill="#E8A43C">✦</text>`;
    } else if (a.eyes === 'hearts') {
      eyesSvg = `<text x="25" y="37" text-anchor="middle" font-size="9" fill="#E25A74">♥</text><text x="39" y="37" text-anchor="middle" font-size="9" fill="#E25A74">♥</text>`;
    } else if (a.eyes === 'glasses') {
      eyesSvg = `
        <circle cx="25" cy="34" r="2.2" fill="#3D232A"/><circle cx="39" cy="34" r="2.2" fill="#3D232A"/>
        <circle cx="25" cy="34" r="5.5" fill="rgba(255,255,255,0.28)" stroke="#6B4A3E" stroke-width="1.6"/>
        <circle cx="39" cy="34" r="5.5" fill="rgba(255,255,255,0.28)" stroke="#6B4A3E" stroke-width="1.6"/>
        <line x1="30.5" y1="34" x2="33.5" y2="34" stroke="#6B4A3E" stroke-width="1.6"/>`;
    } else if (a.eyes === 'sunglasses') {
      eyesSvg = `
        <rect x="18" y="30" width="12" height="7.5" rx="3" fill="#2A1C22"/>
        <rect x="34" y="30" width="12" height="7.5" rx="3" fill="#2A1C22"/>
        <line x1="30" y1="33" x2="34" y2="33" stroke="#2A1C22" stroke-width="2"/>
        <line x1="20" y1="32" x2="24" y2="32" stroke="#FFF" stroke-width="1.2" opacity="0.6"/>
        <line x1="36" y1="32" x2="40" y2="32" stroke="#FFF" stroke-width="1.2" opacity="0.6"/>`;
    }

    // 頭飾
    let hatSvg = '';
    if (a.hat === 'flowerCrown') {
      hatSvg = `
        <path d="M18 22 Q32 15 46 22" stroke="#6FA384" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="22" cy="20" r="4" fill="#FF9BB0"/><circle cx="32" cy="17" r="4.6" fill="#FFE29A"/><circle cx="42" cy="20" r="4" fill="#E25A74"/>`;
    } else if (a.hat === 'crown') {
      hatSvg = `<polygon points="22,22 25,11 32,16 39,11 42,22" fill="#F5C35A" stroke="#C98A28" stroke-width="1.3"/><circle cx="32" cy="18" r="1.8" fill="#E25A74"/>`;
    } else if (a.hat === 'beret') {
      hatSvg = `<ellipse cx="33" cy="18" rx="14" ry="6.5" transform="rotate(-8 33 18)" fill="#C94561"/><line x1="33" y1="11" x2="34" y2="8" stroke="#9B2D45" stroke-width="2" stroke-linecap="round"/>`;
    } else if (a.hat === 'partyHat') {
      hatSvg = `<polygon points="24,22 32,6 40,22" fill="#5EA2F5" stroke="#2F6EC0" stroke-width="1.2"/><circle cx="32" cy="6" r="2.6" fill="#FFD66B"/>`;
    } else if (a.hat === 'heartBand') {
      hatSvg = `<path d="M19 23 Q32 12 45 23" stroke="#E25A74" stroke-width="2.2" fill="none"/><text x="32" y="16" text-anchor="middle" font-size="11" fill="#E25A74">♥</text>`;
    }

    // 飾品配件
    let accSvg = '';
    if (a.acc === 'bowtie') {
      accSvg = `<polygon points="24,52 32,49 40,52 32,57" fill="#E25A74"/><circle cx="32" cy="52.5" r="2.2" fill="#FFD685"/>`;
    } else if (a.acc === 'pearl') {
      accSvg = `<circle cx="23" cy="51" r="2.3" fill="#FFFDFD" stroke="#E8C9D2"/><circle cx="29" cy="53" r="2.5" fill="#FFFDFD" stroke="#E8C9D2"/><circle cx="35" cy="53" r="2.5" fill="#FFFDFD" stroke="#E8C9D2"/><circle cx="41" cy="51" r="2.3" fill="#FFFDFD" stroke="#E8C9D2"/>`;
    } else if (a.acc === 'champagne') {
      accSvg = `<polygon points="48,37 55,37 51.5,47" fill="#FFE699" stroke="#C98A28" stroke-width="1.2"/><line x1="51.5" y1="47" x2="51.5" y2="55" stroke="#C98A28" stroke-width="1.5"/><line x1="48.5" y1="55" x2="54.5" y2="55" stroke="#C98A28" stroke-width="1.5"/>`;
    } else if (a.acc === 'bouquet') {
      accSvg = `<polygon points="45,48 55,48 50,58" fill="#F8E2D4"/><circle cx="47" cy="46" r="3.4" fill="#E25A74"/><circle cx="53" cy="46" r="3.4" fill="#FF9BB0"/><circle cx="50" cy="43" r="3.4" fill="#FFE08A"/>`;
    }

    return `<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="${bgObj.hex}"/><circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.5"/>${bodySvg}${blushSvg}${eyesSvg}${hatSvg}${accSvg}</svg>`;
  }

  // ==========================================================================
  // 3. 偵測環境：GAS 內嵌 / GitHub Pages + GAS API / 離線彩排模擬
  // ==========================================================================
  const IS_GAS = (typeof google !== 'undefined' && google.script && google.script.run);
  const DEMO_KEY = 'wedding_gas_demo_store_v3_0109';
  // === BEGIN_REAL_0109_APP_DATA ===
  const REAL_0109_META = {
    venueName: "蘭克斯特 Lancaster House（君品 Collection）",
    weddingDate: "2027-01-09",
    anniversaryDate: "2028-01-09"
  };
  const REAL_0109_TABLES = [{"TableId":"T0","TableName":"主桌","Zone":"中央前方","PosX":50,"PosY":22,"Seats":12,"WelcomeMessage":"最親愛的雙方家人們，謝謝您們一路以來的栽培、疼愛與祝福，今天有您們在主桌見證琮岱與美雅的幸福，是我們最珍貴的禮物！"},{"TableId":"T1","TableName":"新郎親友1","Zone":"左側前排","PosX":14,"PosY":18,"Seats":10,"WelcomeMessage":"親愛的新郎親友們，謝謝您們專程來見證琮岱與美雅的人生大事！請盡情享用美酒佳餚，記得幫男方戰隊衝聲勢喔！"},{"TableId":"T2","TableName":"新郎親友2","Zone":"左側中前","PosX":14,"PosY":34,"Seats":10,"WelcomeMessage":"感謝一路看著琮岱長大的至親長輩與親友們，今天大家歡聚一堂，敬祝闔家平安喜樂，等等敬酒見！"},{"TableId":"T3","TableName":"新郎親友3","Zone":"左側中排","PosX":14,"PosY":51,"Seats":10,"WelcomeMessage":"親愛的男方家族親友們，謝謝您們遠道而來送上滿滿祝福，快掃描體驗拍貼機跟祝福彈幕，留下最棒的回憶！"},{"TableId":"T5","TableName":"護國神山1","Zone":"左側中後","PosX":14,"PosY":68,"Seats":10,"WelcomeMessage":"最強的護國神山神隊友們！今天不用 on-call、不用開會，安心大口吃美食、玩快問快答，幫男方戰隊把聲勢衝到最高！"},{"TableId":"T7","TableName":"新郎家人","Zone":"左中前排","PosX":27,"PosY":25,"Seats":10,"WelcomeMessage":"最親愛的新郎家人與摯友們，謝謝您們一直以來的支持與照顧，今天一起熱鬧歡聚，把最棒的笑容留在蘭克斯特！"},{"TableId":"T8","TableName":"追夢大寶貝1","Zone":"紅毯左前","PosX":40,"PosY":38,"Seats":11,"WelcomeMessage":"最可愛的追夢大寶貝們！謝謝你們一路相伴與應援，今天我們在紅毯旁搖滾區相見，快用祝福彈幕洗版大螢幕！"},{"TableId":"T9","TableName":"追夢大寶貝2","Zone":"左中中後","PosX":27,"PosY":60,"Seats":10,"WelcomeMessage":"追夢大寶貝二軍報到！謝謝你們滿滿的愛與義氣相挺，記得去拍貼機留下最浮誇的合照，並幫女方戰隊狂按集氣！"},{"TableId":"T10","TableName":"護國神山2","Zone":"左中後排","PosX":27,"PosY":75,"Seats":11,"WelcomeMessage":"護國神山戰友們齊聚一堂！今天把專案先放一邊，全場尋寶闖關跟快問快答就靠你們奪冠了！"},{"TableId":"T11","TableName":"護國神山3","Zone":"左中底排","PosX":27,"PosY":90,"Seats":10,"WelcomeMessage":"護國神山三軍出動！感謝各位平時在職場上的罩著與陪伴，今天盡情吃喝乾杯，祝福大家都能抱走排行榜大獎！"},{"TableId":"T12","TableName":"追夢大寶貝3","Zone":"紅毯左後","PosX":40,"PosY":68,"Seats":11,"WelcomeMessage":"追夢大寶貝三軍集結！謝謝你們讓籌備婚禮的每一刻都充滿笑聲，今天大家一起美美拍照、玩翻全場！"},{"TableId":"T13","TableName":"護國神山4你","Zone":"紅毯左底","PosX":40,"PosY":84,"Seats":10,"WelcomeMessage":"護國神山就是你！感謝這群最罩的戰友們來喝喜酒，快拿起手機幫張琮岱戰隊衝聲勢，別讓女方親友專美於前！"},{"TableId":"T14","TableName":"彰師英語系1","Zone":"紅毯右前","PosX":60,"PosY":38,"Seats":10,"WelcomeMessage":"彰師英語系的寶貝同學們！從青春大學時代一路走到今天，謝謝你們見證美雅披上婚紗，快幫女方戰隊集氣！"},{"TableId":"T15","TableName":"彰師英語系2","Zone":"紅毯右後","PosX":60,"PosY":68,"Seats":11,"WelcomeMessage":"彰師英語系全員集合！好久沒這樣熱鬧大聚會了，今天拍貼機、祝福牆、快問快答一個都不能少，等下敬酒乾杯！"},{"TableId":"T16","TableName":"彰師機電系","Zone":"紅毯右底","PosX":60,"PosY":84,"Seats":11,"WelcomeMessage":"彰師機電系熱血兄弟們！從大學時期一起熬夜到今天來喝琮岱喜酒，快問快答「最懂新人的朋友」冠軍就看你們了！"},{"TableId":"T17","TableName":"新娘VVIP","Zone":"右中前排","PosX":73,"PosY":25,"Seats":9,"WelcomeMessage":"最尊榮的新娘 VVIP 摯愛家人們！謝謝您們從小到大滿滿的疼愛與守護，有您們在身邊祝福是美雅最大的幸福！"},{"TableId":"T18","TableName":"教育同樂會","Zone":"右中中後","PosX":73,"PosY":60,"Seats":11,"WelcomeMessage":"最棒的教育同樂會好夥伴們！平常辛苦培育下一代，今天徹底放鬆享受美食與遊戲，記得寫封時光膠囊給一年後的我們喔！"},{"TableId":"T19","TableName":"童年守護桌1","Zone":"右中後排","PosX":73,"PosY":75,"Seats":10,"WelcomeMessage":"陪著我們一路長大的童年守護者們！謝謝您們見證每一個成長瞬間，今天請盡情享用午宴，一起分享這份喜悅！"},{"TableId":"T20","TableName":"童年守護桌2","Zone":"右中底排","PosX":73,"PosY":90,"Seats":9,"WelcomeMessage":"親愛的童年守護好友與家人們，感謝您們溫暖的陪伴與祝福，快掃描拍張專屬拍貼留念，留下最甜的笑容！"},{"TableId":"T21","TableName":"新娘VIP1","Zone":"右側前排","PosX":86,"PosY":18,"Seats":11,"WelcomeMessage":"新娘 VIP 一號貴賓席！謝謝最親愛的家人與長輩們蒞臨祝福，今天請安心享受蘭克斯特的美好午後與佳餚！"},{"TableId":"T22","TableName":"新娘VIP2","Zone":"右側中前","PosX":86,"PosY":34,"Seats":11,"WelcomeMessage":"新娘 VIP 二號貴賓席！感謝各位至親好久不見的大團圓，歡迎傳送祝福上大螢幕，讓全場一起感受大家的熱情！"},{"TableId":"T23","TableName":"新娘VIP3","Zone":"右側中排","PosX":86,"PosY":51,"Seats":11,"WelcomeMessage":"新娘 VIP 三號貴賓席！謝謝各位親朋好友盛裝出席，祝大家今天吃得開心、玩得盡興，也幫女方親友戰隊加油！"},{"TableId":"T24","TableName":"新娘親友團","Zone":"右側中後","PosX":86,"PosY":68,"Seats":10,"WelcomeMessage":"最熱情的新娘親友團！謝謝叔叔阿姨與各位親友一路相挺，今天歡聚蘭克斯特，敬祝大家平安順心、萬事如意！"},{"TableId":"T25","TableName":"日興宮福德祠","Zone":"右側後排","PosX":86,"PosY":84,"Seats":10,"WelcomeMessage":"感謝日興宮福德祠的各位長輩與貴賓撥冗蒞臨賜福！有您們的到來讓今天的婚宴倍增光彩，敬祝闔家安康、福星高照！"}];
  const REAL_0109_GUESTS = [{"GuestId":"G001","Name":"琮岱","PhoneLast3":"","TableId":"T0","Side":"groom","Title":"主桌至親","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G002","Name":"琮岱媽","PhoneLast3":"","TableId":"T0","Side":"groom","Title":"主桌至親","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G003","Name":"琮岱爸","PhoneLast3":"","TableId":"T0","Side":"groom","Title":"主桌至親","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G004","Name":"琮岱舅舅","PhoneLast3":"","TableId":"T0","Side":"groom","Title":"主桌至親","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G005","Name":"琮岱大阿姨","PhoneLast3":"","TableId":"T0","Side":"groom","Title":"主桌至親","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G006","Name":"琮岱阿嬤","PhoneLast3":"","TableId":"T0","Side":"groom","Title":"主桌至親","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G007","Name":"美雅","PhoneLast3":"","TableId":"T0","Side":"bride","Title":"主桌至親","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G008","Name":"美雅爸","PhoneLast3":"","TableId":"T0","Side":"bride","Title":"主桌至親","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G009","Name":"美雅媽","PhoneLast3":"","TableId":"T0","Side":"bride","Title":"主桌至親","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G010","Name":"美雅大舅舅","PhoneLast3":"","TableId":"T0","Side":"bride","Title":"主桌至親","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G011","Name":"美雅阿伯","PhoneLast3":"","TableId":"T0","Side":"bride","Title":"主桌至親","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G012","Name":"美雅伯母","PhoneLast3":"","TableId":"T0","Side":"bride","Title":"主桌至親","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G013","Name":"大姨丈","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G014","Name":"表姊","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G015","Name":"紀毓娟1","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G016","Name":"紀毓娟2","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G017","Name":"紀毓娟3","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G018","Name":"紀毓娟4","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G019","Name":"陳郁婷","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G020","Name":"舅媽","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G021","Name":"二阿姨3","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G022","Name":"二阿姨4","PhoneLast3":"","TableId":"T1","Side":"groom","Title":"新郎親友1","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G023","Name":"二阿姨5","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G024","Name":"二阿姨6","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G025","Name":"二阿姨7","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G026","Name":"二阿姨8","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G027","Name":"二阿姨9","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G028","Name":"二阿姨10","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G029","Name":"二阿姨11","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G030","Name":"二阿姨12","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G031","Name":"二阿姨13","PhoneLast3":"","TableId":"T2","Side":"groom","Title":"新郎親友2","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G032","Name":"胡凱翔1","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G033","Name":"胡凱翔2","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G034","Name":"小阿姨1","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G035","Name":"小阿姨2","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G036","Name":"二阿姨","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G037","Name":"二姨丈","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G038","Name":"何文正1","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G039","Name":"何文正2","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G040","Name":"林俊逸1","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G041","Name":"林俊逸2","PhoneLast3":"","TableId":"T3","Side":"groom","Title":"新郎親友3","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G042","Name":"羅世辰","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G043","Name":"尤聖源1","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G044","Name":"尤聖源2","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G045","Name":"尤聖源3","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G046","Name":"吳闓任1","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G047","Name":"吳闓任2","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G048","Name":"辛文傑1","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G049","Name":"辛文傑2","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G050","Name":"辛文傑3","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G051","Name":"辛文傑4","PhoneLast3":"","TableId":"T5","Side":"groom","Title":"護國神山1","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G052","Name":"廖顯橙1","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G053","Name":"廖顯橙2","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G054","Name":"廖富銘1","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G055","Name":"廖富銘2","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G056","Name":"正煌","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G057","Name":"建利","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G058","Name":"婉儀","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G059","Name":"小英","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G060","Name":"柱","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G061","Name":"如","PhoneLast3":"","TableId":"T25","Side":"bride","Title":"日興宮福德祠","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G062","Name":"二姑姑","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G063","Name":"二叔叔","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G064","Name":"大姑姑","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G065","Name":"大姑丈","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G066","Name":"姊姊","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G067","Name":"姊夫","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G068","Name":"叡叡","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G069","Name":"柚子","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G070","Name":"琮岱爸朋友1","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G071","Name":"琮岱爸朋友2","PhoneLast3":"","TableId":"T7","Side":"groom","Title":"新郎家人","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G072","Name":"黃敏芳","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G073","Name":"邱瀞儀","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G074","Name":"康晋瑋","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G075","Name":"鄒宜芳1","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G076","Name":"鄒宜芳2","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G077","Name":"郭乃華","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G078","Name":"林翊","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G079","Name":"劉至塏","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G080","Name":"俞姿廷","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G081","Name":"簡志宇","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G082","Name":"莊元瑀","PhoneLast3":"","TableId":"T8","Side":"bride","Title":"追夢大寶貝1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G083","Name":"詹仁傑1","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G084","Name":"詹仁傑2","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G085","Name":"詹仁傑3","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G086","Name":"詹仁傑4","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G087","Name":"黃顯茜1","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G088","Name":"黃顯茜2","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G089","Name":"黃顯茜3","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G090","Name":"黃顯茜4","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G091","Name":"蔡松熹1","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G092","Name":"蔡松熹2","PhoneLast3":"","TableId":"T9","Side":"bride","Title":"追夢大寶貝2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G093","Name":"朱祐廷1","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G094","Name":"朱祐廷2","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G095","Name":"朱祐廷3","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G096","Name":"孫大澤1","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G097","Name":"孫大澤2","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G098","Name":"唐郡謙","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G099","Name":"張信昌1","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G100","Name":"張信昌2","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G101","Name":"張振濠","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G102","Name":"林育樞","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅、素食"},{"GuestId":"G103","Name":"黃宇駿","PhoneLast3":"","TableId":"T10","Side":"groom","Title":"護國神山2","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G104","Name":"賴彥哲1","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G105","Name":"賴彥哲2","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G106","Name":"賴彥哲3","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G107","Name":"盧彥齊","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G108","Name":"劉凌瑛","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G109","Name":"陳政新","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G110","Name":"鄒永緯","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G111","Name":"吳毓暐1","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G112","Name":"吳毓暐2","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G113","Name":"林奕安","PhoneLast3":"","TableId":"T11","Side":"groom","Title":"護國神山3","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G114","Name":"陳欣羽1","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G115","Name":"陳欣羽2","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G116","Name":"陳欣羽3","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G117","Name":"陳欣羽4","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G118","Name":"張家豪1","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G119","Name":"張家豪2","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G120","Name":"張家豪3","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G121","Name":"陳煒益","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G122","Name":"劉展毓","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G123","Name":"黃莉方","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G124","Name":"林心怡","PhoneLast3":"","TableId":"T12","Side":"bride","Title":"追夢大寶貝3","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G125","Name":"孫將逞1","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G126","Name":"孫將逞2","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G127","Name":"孫將逞3","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G128","Name":"劉郁明","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G129","Name":"唐威1","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G130","Name":"唐威2","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G131","Name":"唐威3","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G132","Name":"洪英愷","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G133","Name":"廖家賢1","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G134","Name":"廖家賢2","PhoneLast3":"","TableId":"T13","Side":"groom","Title":"護國神山4你","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G135","Name":"陳沛瑄","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G136","Name":"張家慈","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G137","Name":"阿詹(張家慈男友)","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G138","Name":"蔡思齊","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G139","Name":"黃資容","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G140","Name":"陳韋汝","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G141","Name":"曾景愉","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G142","Name":"邱孟竹","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G143","Name":"李璨萌","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G144","Name":"姚宇謙","PhoneLast3":"","TableId":"T14","Side":"bride","Title":"彰師英語系1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G145","Name":"呂采凌","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G146","Name":"歐鵬(呂采凌男友)","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G147","Name":"呂家儀","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G148","Name":"林育璇Tess","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G149","Name":"傅筱懿","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G150","Name":"呂育瑩","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G151","Name":"邵子芹","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G152","Name":"施伊","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G153","Name":"張愷容","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G154","Name":"楊紫婷","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G155","Name":"陳怡臻","PhoneLast3":"","TableId":"T15","Side":"bride","Title":"彰師英語系2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G156","Name":"張益睿","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G157","Name":"楊傑丞","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G158","Name":"謝元融","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G159","Name":"丁銘建1","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G160","Name":"丁銘建2","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G161","Name":"丁銘建3","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"bear|crown|sparkle|bowtie|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G162","Name":"洪進丁","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"penguin|crown|glasses|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G163","Name":"郭再欽","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"shiba|crown|sparkle|bowtie|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G164","Name":"余俊樂1","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"penguin|partyHat|sunglasses|champagne|mint","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"中式餅"},{"GuestId":"G165","Name":"余俊樂2","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"bear|beret|glasses|bowtie|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G166","Name":"林柏軒","PhoneLast3":"","TableId":"T16","Side":"groom","Title":"彰師機電系","Avatar":"shiba|beret|smile|champagne|sky","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G167","Name":"大姑姑","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G168","Name":"文郁哥哥","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G169","Name":"文郁哥哥2","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G170","Name":"文郁哥哥3","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G171","Name":"碧霜1","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G172","Name":"碧霜2","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G173","Name":"碧霜3","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G174","Name":"碧霜4","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G175","Name":"碧霜5","PhoneLast3":"","TableId":"T17","Side":"bride","Title":"新娘VVIP","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G176","Name":"閻立恩","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G177","Name":"江柏穎1","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G178","Name":"江柏穎2","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G179","Name":"林冠妤","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G180","Name":"林宜臻","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G181","Name":"陳佳慧","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G182","Name":"李宛庭","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅、素食"},{"GuestId":"G183","Name":"蘇鈺琪1","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G184","Name":"蘇鈺琪2","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G185","Name":"劉佳柔","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G186","Name":"賴姿廷","PhoneLast3":"","TableId":"T18","Side":"bride","Title":"教育同樂會","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G187","Name":"徐蕙雯","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G188","Name":"姚雅芳","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G189","Name":"曾怡芳1","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G190","Name":"曾怡芳2","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G191","Name":"曾怡芳3","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G192","Name":"鍾承翰","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G193","Name":"小舅舅1","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"私下拿中西式餅"},{"GuestId":"G194","Name":"小舅舅2","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G195","Name":"小舅舅3","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G196","Name":"小舅舅4","PhoneLast3":"","TableId":"T19","Side":"bride","Title":"童年守護桌1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G197","Name":"陳寶英1","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅、素食"},{"GuestId":"G198","Name":"陳寶英2","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G199","Name":"陳寶英3","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G200","Name":"陳寶英4","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G201","Name":"曾郁純1","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G202","Name":"曾郁純2","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G203","Name":"曾郁純3","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G204","Name":"陳怡華1","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G205","Name":"陳怡華2","PhoneLast3":"","TableId":"T20","Side":"bride","Title":"童年守護桌2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G206","Name":"婉如1","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G207","Name":"婉如2","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G208","Name":"婉如3","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G209","Name":"婉如4","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G210","Name":"二姑姑","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G211","Name":"二姑丈","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G212","Name":"逸恬1","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G213","Name":"逸恬2","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G214","Name":"嘟嘟1","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G215","Name":"嘟嘟2","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G216","Name":"嘟嘟3","PhoneLast3":"","TableId":"T21","Side":"bride","Title":"新娘VIP1","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G217","Name":"妞妞1","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G218","Name":"妞妞2","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G219","Name":"妞妞3","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G220","Name":"老郭1","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G221","Name":"老郭2","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G222","Name":"小姑姑1","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G223","Name":"小姑姑2","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G224","Name":"小姑姑3","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G225","Name":"小姑姑4","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G226","Name":"小姑姑5","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G227","Name":"小姑姑6","PhoneLast3":"","TableId":"T22","Side":"bride","Title":"新娘VIP2","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G228","Name":"小慧姐姐1","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G229","Name":"小慧姐姐2","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G230","Name":"小慧姐姐3","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"兒童椅"},{"GuestId":"G231","Name":"大伯母","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G232","Name":"凡懿","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G233","Name":"明姝","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G234","Name":"禹鈞","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G235","Name":"黃揚程","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G236","Name":"弟弟","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G237","Name":"育雞","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G238","Name":"U楨","PhoneLast3":"","TableId":"T23","Side":"bride","Title":"新娘VIP3","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":"西式喜餅"},{"GuestId":"G239","Name":"阿興叔叔1","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G240","Name":"阿興叔叔2","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G241","Name":"阿庸阿伯1","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G242","Name":"阿庸阿伯2","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G243","Name":"阿達叔公1","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"fox|crown|sparkle|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G244","Name":"小黑阿伯1","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"cat|heartBand|sparkle|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G245","Name":"小黑阿伯2","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"bunny|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G246","Name":"謝董1","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"fox|flowerCrown|smile|bouquet|gold","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G247","Name":"謝董2","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"cat|flowerCrown|hearts|pearl|rose","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""},{"GuestId":"G248","Name":"廖述湖","PhoneLast3":"","TableId":"T24","Side":"bride","Title":"新娘親友團","Avatar":"bunny|heartBand|smile|bouquet|peach","CheckedIn":false,"CheckInTime":"","Points":0,"Badges":[],"Note":""}];
  // === END_REAL_0109_APP_DATA ===
  const syncChannel = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('wedding_gas_sync_v2') : null;

  function createDefaultDemoDb() {
    const now = Date.now();
    return {
      settings: {
        coupleNames: '張琮岱 & 廖美雅',
        coupleMonogram: '岱♥雅',
        groomName: '張琮岱',
        brideName: '廖美雅',
        weddingDate: REAL_0109_META.weddingDate,
        anniversaryDate: REAL_0109_META.anniversaryDate,
        venueName: REAL_0109_META.venueName,
        targetGiftAmount: 680000,
        bridePassword: '5201314',
        receptionPassword: '8888',
        adminPassword: 'admin2026',
        groomCheers: 180,
        brideCheers: 160,
        coupleEmail: 'couple@example.com',
        driveFolderUrl: '',
        weddingSlides: ''
      },
      tables: JSON.parse(JSON.stringify(REAL_0109_TABLES)),
      guests: JSON.parse(JSON.stringify(REAL_0109_GUESTS)).map((g, idx) => {
        if (idx === 1 || idx === 6 || idx === 72 || idx === 115) {
          return Object.assign({}, g, { CheckedIn: true, CheckInTime: new Date(now - (idx + 1) * 60000).toISOString(), Points: 180 + (idx % 4) * 90, Badges: ['初來乍到'] });
        }
        return g;
      }),
      gifts: [
        { GiftId: 'GF-1001', Timestamp: new Date(now - 2400000).toISOString(), GuestId: 'G002', GuestName: '林佳穎', Amount: 6600, Method: '現金', IsGroupGift: false, GroupMembers: '', NeedShipCake: false, CakeTaken: true, StaffName: '招待小芸', Note: '' },
        { GiftId: 'GF-1002', Timestamp: new Date(now - 1800000).toISOString(), GuestId: 'G003', GuestName: '王大衛', Amount: 3600, Method: '現金', IsGroupGift: false, GroupMembers: '', NeedShipCake: false, CakeTaken: true, StaffName: '招待小芸', Note: '' },
        { GiftId: 'GF-1003', Timestamp: new Date(now - 1200000).toISOString(), GuestId: 'G004', GuestName: '陳雅婷', Amount: 12000, Method: '現金', IsGroupGift: true, GroupMembers: '陳雅婷、李小美、周琪琪', NeedShipCake: true, CakeTaken: false, StaffName: '招待阿哲', Note: '寄至新竹市光復路' },
        { GiftId: 'GF-1004', Timestamp: new Date(now - 600000).toISOString(), GuestId: 'G006', GuestName: '吳佩珊', Amount: 6000, Method: '轉帳', IsGroupGift: false, GroupMembers: '', NeedShipCake: false, CakeTaken: true, StaffName: '招待阿哲', Note: '' },
        { GiftId: 'GF-1005', Timestamp: new Date(now - 420000).toISOString(), GuestId: 'WALKIN', GuestName: '張伯父全家', Amount: 168000, Method: '轉帳', IsGroupGift: true, GroupMembers: '張伯父、張伯母、堂哥一家', NeedShipCake: false, CakeTaken: true, StaffName: '總招待', Note: '長輩祝福' },
        { GiftId: 'GF-1006', Timestamp: new Date(now - 240000).toISOString(), GuestId: 'WALKIN', GuestName: '廖舅舅伉儷', Amount: 260000, Method: '現金', IsGroupGift: false, GroupMembers: '', NeedShipCake: true, CakeTaken: false, StaffName: '總招待', Note: '週一專人補寄喜餅' }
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
        { MsgId: 'M-101', Timestamp: new Date(now - 1600000).toISOString(), GuestId: 'G002', GuestName: '林佳穎', TableName: '美雅閨蜜桌', Content: '美雅今天美到發光！琮岱要一輩子寵愛她喔！💕', PhotoUrl: '', Approved: true },
        { MsgId: 'M-102', Timestamp: new Date(now - 1100000).toISOString(), GuestId: 'G003', GuestName: '王大衛', TableName: '設計研發戰友桌', Content: '恭喜琮岱跟美雅正式部署人生 2.0，幸福永無 Bug！🥂', PhotoUrl: '', Approved: true },
        { MsgId: 'M-103', Timestamp: new Date(now - 500000).toISOString(), GuestId: 'G004', GuestName: '陳雅婷', TableName: '美雅閨蜜桌', Content: '從伴娘席看你們交換誓詞真的太感動了，百年好合！✨', PhotoUrl: '', Approved: true }
      ],
      quizQuestions: [
        { QuestionIndex: 1, Question: '張琮岱和廖美雅第一次單獨約會是在哪裡？', OptionA: '陽明山看夜景', OptionB: '信義區獨立書店咖啡廳', OptionC: '淡水老街吃阿給', OptionD: '台南牛肉湯排隊現場', CorrectIndex: 1, TimeLimitSec: 20, Story: '兩人在咖啡廳原本約下午兩點，結果聊到打烊還捨不得走！' },
        { QuestionIndex: 2, Question: '去日本自由行時，琮岱在京都做出哪件讓美雅笑到流淚的事？', OptionA: '把抹茶粉當芥末', OptionB: '搭錯新幹線去到岡山', OptionC: '對著小鹿鞠躬被追了三條街', OptionD: '忘記行李箱密碼在車站解鎖', CorrectIndex: 2, TimeLimitSec: 20, Story: '原本想紳士地跟小鹿打招呼，結果口袋裡的鹿仙貝直接暴露！' },
        { QuestionIndex: 3, Question: '兩人吵架時，通常是誰先開口破冰求和？', OptionA: '琮岱端出微糖微冰珍奶', OptionB: '美雅傳超可愛貓咪貼圖', OptionC: '剪刀石頭布決定', OptionD: '五分鐘後就忘記在吵什麼', CorrectIndex: 0, TimeLimitSec: 20, Story: '沒有一杯珍奶解決不了的事，如果有，就再加一份雞排！' },
        { QuestionIndex: 4, Question: '琮岱求婚那天，戒指原本藏在什麼意想不到的地方？', OptionA: '提拉米蘇蛋糕裡', OptionB: '相機鏡頭蓋裡面', OptionC: '露營帳篷的星光燈串裡', OptionD: '美雅最愛的小說書頁挖空處', CorrectIndex: 2, TimeLimitSec: 20, Story: '在宜蘭滿天星空的營地裡，一拉開燈串，戒盒就閃閃發亮地垂了下來！' }
      ],
      quizState: { State: 'WAITING', CurrentQuestionIndex: 1, StartedAtMs: 0 },
      quizAnswers: [],
      photos: [],
      timeCapsules: [
        { CapsuleId: 'TC-101', Timestamp: new Date(now - 800000).toISOString(), GuestName: '陳沛瑄', Relation: '彰師英語系好友', Message: '一週年快樂！希望琮岱和美雅還像今天一樣，每天睡前都有說不完的廢話和大笑！', AnniversaryDate: REAL_0109_META.anniversaryDate, Sent: false }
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
        groomName: db.settings.groomName || '張琮岱',
        brideName: db.settings.brideName || '廖美雅',
        weddingDate: db.settings.weddingDate,
        anniversaryDate: db.settings.anniversaryDate,
        venueName: db.settings.venueName,
        targetGiftAmount: Number(db.settings.targetGiftAmount),
        driveFolderUrl: db.settings.driveFolderUrl || '',
        weddingSlides: db.settings.weddingSlides || '',
        webAppUrl: window.location.href.split('?')[0]
      };
    },
    _leaderboard(db) {
      return db.guests.filter(g => g.Points > 0 || g.CheckedIn).slice().sort((a, b) => b.Points - a.Points);
    },
    _teamBattle(db) {
      const groomList = db.guests.filter(g => g.Side !== 'bride');
      const brideList = db.guests.filter(g => g.Side === 'bride');
      const sumPts = arr => arr.reduce((s, g) => s + Number(g.Points || 0), 0);
      const chkCnt = arr => arr.filter(g => g.CheckedIn).length;
      const topG = arr => {
        const s = arr.slice().sort((a, b) => b.Points - a.Points);
        return s[0] ? { Name: s[0].Name, Avatar: s[0].Avatar, Points: s[0].Points } : null;
      };
      const gc = Number(db.settings.groomCheers || 180);
      const bc = Number(db.settings.brideCheers || 160);
      const gChk = chkCnt(groomList), bChk = chkCnt(brideList);
      const gPts = sumPts(groomList), bPts = sumPts(brideList);
      const gTotal = gPts + gc + gChk * 100;
      const bTotal = bPts + bc + bChk * 100;
      const sum = Math.max(1, gTotal + bTotal);
      const gPct = Math.round((gTotal / sum) * 100);
      return {
        groomName: db.settings.groomName || '張琮岱',
        brideName: db.settings.brideName || '廖美雅',
        leading: gTotal > bTotal ? 'groom' : bTotal > gTotal ? 'bride' : 'tie',
        groom: { totalScore: gTotal, percent: gPct, checkedInCount: gChk, totalMembers: groomList.length, questPoints: gPts, cheerPoints: gc, mvp: topG(groomList) },
        bride: { totalScore: bTotal, percent: 100 - gPct, checkedInCount: bChk, totalMembers: brideList.length, questPoints: bPts, cheerPoints: bc, mvp: topG(brideList) }
      };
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
        question: q ? { QuestionIndex: q.QuestionIndex, Question: q.Question, Options: [q.OptionA, q.OptionB, q.OptionC, q.OptionD], TimeLimitSec: q.TimeLimitSec, CorrectIndex: reveal ? q.CorrectIndex : -1, Story: reveal ? q.Story : '' } : null,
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
        messages: db.messages.filter(m => m.Approved !== false).reverse(),
        photos: db.photos.slice().reverse(),
        leaderboard: this._leaderboard(db),
        teamBattle: this._teamBattle(db),
        quiz: this._quizStatus(db, guestId),
        timeCapsuleCount: db.timeCapsules.length
      };
    },
    verifyRolePassword(role, password) {
      const db = loadDemoDb();
      const map = { bride: db.settings.bridePassword, reception: db.settings.receptionPassword, admin: db.settings.adminPassword };
      if (String(password).trim() === String(map[role]) || String(password).trim() === String(db.settings.adminPassword)) return { ok: true };
      return { ok: false, message: '密碼不正確，請重新輸入' };
    },
    getBrideDashboardData(password) {
      const auth = this.verifyRolePassword('bride', password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const totalAmount = db.gifts.reduce((s, g) => s + Number(g.Amount), 0);
      const target = Number(db.settings.targetGiftAmount);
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
        cashTotal: db.gifts.filter(g => g.Method !== '轉帳').reduce((s, g) => s + Number(g.Amount), 0),
        transferTotal: db.gifts.filter(g => g.Method === '轉帳').reduce((s, g) => s + Number(g.Amount), 0),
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
      db.gifts.push({ GiftId: giftId, Timestamp: new Date().toISOString(), GuestId: payload.guestId || 'WALKIN', GuestName: payload.guestName, Amount: Number(payload.amount), Method: payload.method || '現金', IsGroupGift: Boolean(payload.isGroupGift), GroupMembers: payload.groupMembers || '', NeedShipCake: Boolean(payload.needShipCake), CakeTaken: Boolean(payload.cakeTaken), StaffName: payload.staffName || '收禮人員', Note: payload.note || '' });
      saveDemoDb(db);
      return { ok: true, giftId, reception: this.getReceptionData(payload.password) };
    },
    checkInGuest(payload) {
      const db = loadDemoDb();
      const side = payload.side === 'bride' ? 'bride' : 'groom';
      let g = payload.guestId ? db.guests.find(x => x.GuestId === payload.guestId) : db.guests.find(x => x.Name === payload.guestName);
      const nowIso = new Date().toISOString();
      if (!g) {
        g = { GuestId: 'G' + String(100 + db.guests.length + 1).slice(-3), Name: payload.guestName, PhoneLast3: payload.phoneLast3 || '', TableId: payload.tableId || 'T6', Side: side, Title: payload.title || '婚禮貴賓', Avatar: payload.avatar || 'shiba|crown|sparkle|bowtie|rose', CheckedIn: true, CheckInTime: nowIso, Points: 50, Badges: ['初來乍到'], Note: '現場報到' };
        db.guests.push(g);
      } else {
        if (!g.CheckedIn) g.Points = Number(g.Points || 0) + 50;
        g.Side = side;
        g.Title = payload.title || g.Title;
        g.Avatar = payload.avatar || g.Avatar;
        g.CheckedIn = true;
        g.CheckInTime = nowIso;
        if (!g.Badges.includes('初來乍到')) g.Badges.push('初來乍到');
      }
      saveDemoDb(db);
      return this.getInitialBundle(g.GuestId);
    },
    cheerForTeam(payload) {
      const db = loadDemoDb();
      const side = payload.side === 'bride' ? 'bride' : 'groom';
      const amt = Math.min(50, Math.max(5, Number(payload.amount || 10)));
      if (side === 'bride') db.settings.brideCheers = Number(db.settings.brideCheers || 0) + amt;
      else db.settings.groomCheers = Number(db.settings.groomCheers || 0) + amt;
      if (payload.guestId) this._addPoints(db, payload.guestId, 5, side === 'bride' ? '女方應援團' : '男方應援團');
      saveDemoDb(db);
      return { ok: true, side, added: amt, teamBattle: this._teamBattle(db), bundle: this.getInitialBundle(payload.guestId || '') };
    },
    getBigScreenFeed() {
      const db = loadDemoDb();
      const tMap = Object.fromEntries(db.tables.map(t => [t.TableId, t.TableName]));
      const recentCheckIns = db.guests.filter(g => g.CheckedIn && g.CheckInTime).map(g => ({ GuestId: g.GuestId, Name: g.Name, Side: g.Side || 'groom', Title: g.Title, Avatar: g.Avatar, TableId: g.TableId, TableName: tMap[g.TableId] || g.TableId, CheckInTime: g.CheckInTime })).sort((a, b) => new Date(b.CheckInTime) - new Date(a.CheckInTime));
      return {
        settings: this._publicSettings(db),
        checkedInCount: db.guests.filter(g => g.CheckedIn).length,
        totalGuestCount: db.guests.length,
        recentCheckIns,
        messages: db.messages.filter(m => m.Approved !== false).reverse(),
        leaderboard: this._leaderboard(db).slice(0, 10),
        teamBattle: this._teamBattle(db),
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
      if (db.questLogs.some(l => l.GuestId === payload.guestId && l.QuestId === payload.questId)) throw new Error('這個任務您已經完成過囉！');
      const g = db.guests.find(x => x.GuestId === payload.guestId);
      this._addPoints(db, payload.guestId, q.Points, q.BadgeName);
      db.questLogs.push({ LogId: 'QL-' + Date.now(), Timestamp: new Date().toISOString(), GuestId: payload.guestId, GuestName: g ? g.Name : '貴賓', QuestId: q.QuestId, QuestTitle: q.Title, Points: q.Points, PhotoUrl: payload.photoBase64 || '', Note: payload.note || '' });
      saveDemoDb(db);
      return { ok: true, earnedPoints: q.Points, badgeUnlocked: q.BadgeName, bundle: this.getInitialBundle(payload.guestId) };
    },
    postWallMessage(payload) {
      const db = loadDemoDb();
      if (!payload.content || !payload.content.trim()) throw new Error('請寫下祝福內容');
      db.messages.push({ MsgId: 'M-' + (101 + db.messages.length), Timestamp: new Date().toISOString(), GuestId: payload.guestId || 'GUEST', GuestName: payload.guestName || '婚禮貴賓', TableName: payload.tableName || '', Content: payload.content.trim(), PhotoUrl: payload.photoBase64 || '', Approved: true });
      this._autoQuest(db, payload.guestId, 'Q05');
      saveDemoDb(db);
      return { ok: true, bundle: this.getInitialBundle(payload.guestId) };
    },
    getQuizStatus(guestId) { return this._quizStatus(loadDemoDb(), guestId); },
    submitQuizAnswer(payload) {
      const db = loadDemoDb();
      if (db.quizState.State !== 'ACTIVE') throw new Error('目前尚未開放搶答');
      const qIdx = db.quizState.CurrentQuestionIndex;
      if (db.quizAnswers.some(a => a.GuestId === payload.guestId && a.QuestionIndex === qIdx)) throw new Error('本題已送出答案');
      const q = db.quizQuestions.find(x => x.QuestionIndex === qIdx);
      const isCorrect = Number(payload.selectedIndex) === Number(q.CorrectIndex);
      const elapsed = Math.max(0, Date.now() - db.quizState.StartedAtMs);
      const score = isCorrect ? Math.round(500 + 500 * Math.max(0, 1 - elapsed / (q.TimeLimitSec * 1000))) : 0;
      db.quizAnswers.push({ Timestamp: new Date().toISOString(), GuestId: payload.guestId, GuestName: payload.guestName, QuestionIndex: qIdx, SelectedIndex: Number(payload.selectedIndex), IsCorrect: isCorrect, Score: score });
      if (score > 0) this._addPoints(db, payload.guestId, Math.round(score * 0.2), '懂新人達人');
      saveDemoDb(db);
      return { ok: true, isCorrect, score, quiz: this._quizStatus(db, payload.guestId) };
    },
    hostControlQuiz(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const st = db.quizState;
      if (payload.action === 'START_QUESTION') { st.CurrentQuestionIndex = Number(payload.questionIndex || st.CurrentQuestionIndex); st.State = 'ACTIVE'; st.StartedAtMs = Date.now(); }
      else if (payload.action === 'REVEAL') st.State = 'REVEAL';
      else if (payload.action === 'NEXT') {
        if (st.CurrentQuestionIndex < db.quizQuestions.length) { st.CurrentQuestionIndex += 1; st.State = 'ACTIVE'; st.StartedAtMs = Date.now(); }
        else st.State = 'FINISHED';
      } else if (payload.action === 'FINISH') st.State = 'FINISHED';
      else if (payload.action === 'RESET') { st.CurrentQuestionIndex = 1; st.State = 'WAITING'; st.StartedAtMs = 0; db.quizAnswers = []; }
      saveDemoDb(db);
      return { ok: true, quiz: this._quizStatus(db, '') };
    },
    uploadPhotoBoothImage(payload) {
      const db = loadDemoDb();
      const photo = { PhotoId: 'PH-' + (101 + db.photos.length), Timestamp: new Date().toISOString(), GuestName: payload.guestName || '婚禮貴賓', FrameStyle: payload.frameStyle || 'champagne', DriveUrl: '#', ThumbUrl: payload.imageBase64 };
      db.photos.push(photo);
      if (payload.guestId) this._addPoints(db, payload.guestId, 80, '拍貼達人');
      saveDemoDb(db);
      return { ok: true, photoId: photo.PhotoId, photos: db.photos.slice().reverse() };
    },
    submitTimeCapsule(payload) {
      const db = loadDemoDb();
      if (!payload.guestName || !payload.message) throw new Error('請填寫署名與祝福內容');
      db.timeCapsules.push({ CapsuleId: 'TC-' + (101 + db.timeCapsules.length), Timestamp: new Date().toISOString(), GuestName: payload.guestName, Relation: payload.relation || '婚禮貴賓', Message: payload.message, AnniversaryDate: db.settings.anniversaryDate, Sent: false });
      if (payload.guestId) this._autoQuest(db, payload.guestId, 'Q06');
      saveDemoDb(db);
      return { ok: true, anniversaryDate: db.settings.anniversaryDate, totalCapsules: db.timeCapsules.length };
    },
    updateWeddingSettings(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      if (payload.updates) {
        Object.keys(payload.updates).forEach(k => {
          if (k === 'weddingSlides' && payload.updates[k] !== undefined) {
            db.settings[k] = String(payload.updates[k]).trim();
          } else if (payload.updates[k] !== undefined && String(payload.updates[k]).trim() !== '') {
            db.settings[k] = k === 'targetGiftAmount' ? Number(payload.updates[k]) : String(payload.updates[k]).trim();
          }
        });
      }
      if (payload.resetCheers) { db.settings.groomCheers = 0; db.settings.brideCheers = 0; }
      saveDemoDb(db);
      const nextPwd = (payload.updates && payload.updates.adminPassword) || payload.password;
      return { ok: true, settings: this._publicSettings(db), overview: this.adminGetOverview(nextPwd) };
    },
    adminGetOverview(password) {
      const auth = this.verifyRolePassword('admin', password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const giftTotal = db.gifts.reduce((s, g) => s + Number(g.Amount || 0), 0);
      const target = Number(db.settings.targetGiftAmount || 680000);
      return {
        settings: {
          ...this._publicSettings(db),
          coupleEmail: db.settings.coupleEmail || '',
          bridePassword: db.settings.bridePassword || '5201314',
          receptionPassword: db.settings.receptionPassword || '8888',
          adminPassword: db.settings.adminPassword || 'admin2026',
          groomCheers: Number(db.settings.groomCheers || 0),
          brideCheers: Number(db.settings.brideCheers || 0)
        },
        summary: {
          totalGuests: db.guests.length,
          checkedInGuests: db.guests.filter(g => g.CheckedIn).length,
          totalTables: db.tables.length,
          giftTotal,
          giftCount: db.gifts.length,
          giftTarget: target,
          giftPct: target > 0 ? Math.min(100, Math.round((giftTotal / target) * 1000) / 10) : 0,
          needShipCakeCount: db.gifts.filter(g => g.NeedShipCake).length,
          messageCount: db.messages.length,
          photoCount: db.photos.length,
          timeCapsuleCount: db.timeCapsules.length
        },
        tables: db.tables,
        guests: db.guests,
        gifts: db.gifts.slice().reverse(),
        quests: db.quests,
        messages: db.messages.slice().reverse(),
        quizQuestions: db.quizQuestions,
        quiz: this._quizStatus(db, ''),
        photos: db.photos.slice().reverse(),
        timeCapsules: db.timeCapsules.slice().reverse(),
        teamBattle: this._teamBattle(db)
      };
    },
    adminSaveGuest(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const g = payload.guest || {};
      if (!String(g.Name || '').trim()) throw new Error('請輸入賓客姓名');
      const side = g.Side === 'bride' ? 'bride' : 'groom';
      const idx = g.GuestId ? db.guests.findIndex(x => x.GuestId === g.GuestId) : -1;
      if (idx === -1) {
        const newId = String(g.GuestId || '').trim() || ('G' + String(100 + db.guests.length + 1).slice(-3));
        db.guests.push({
          GuestId: newId, Name: String(g.Name).trim(), PhoneLast3: String(g.PhoneLast3 || '').trim(),
          TableId: String(g.TableId || 'T1'), Side: side, Title: String(g.Title || '婚禮貴賓').trim(),
          Avatar: g.Avatar || 'shiba|crown|sparkle|bowtie|rose', CheckedIn: Boolean(g.CheckedIn),
          CheckInTime: g.CheckedIn ? new Date().toISOString() : '', Points: Number(g.Points || 0),
          Badges: g.CheckedIn ? ['初來乍到'] : [], Note: String(g.Note || '').trim()
        });
      } else {
        Object.assign(db.guests[idx], {
          Name: String(g.Name).trim(), PhoneLast3: String(g.PhoneLast3 || '').trim(),
          TableId: String(g.TableId || 'T1'), Side: side, Title: String(g.Title || '婚禮貴賓').trim(),
          CheckedIn: Boolean(g.CheckedIn),
          CheckInTime: Boolean(g.CheckedIn) ? (db.guests[idx].CheckInTime || new Date().toISOString()) : '',
          Points: Number(g.Points != null ? g.Points : db.guests[idx].Points),
          Note: String(g.Note || '').trim()
        });
      }
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminDeleteGuest(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      db.guests = db.guests.filter(x => x.GuestId !== payload.guestId);
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminBulkImportGuests(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const items = payload.guests || [];
      let count = 0;
      items.forEach(g => {
        const name = String(g.Name || '').trim();
        if (!name) return;
        count++;
        db.guests.push({
          GuestId: 'G' + String(100 + db.guests.length + 1).slice(-3),
          Name: name, PhoneLast3: String(g.PhoneLast3 || '').trim(),
          TableId: String(g.TableId || 'T1').trim(), Side: g.Side === 'bride' ? 'bride' : 'groom',
          Title: String(g.Title || '婚禮貴賓').trim(), Avatar: randomAvatarString(),
          CheckedIn: false, CheckInTime: '', Points: 0, Badges: [], Note: String(g.Note || '').trim()
        });
      });
      saveDemoDb(db);
      return { ok: true, importedCount: count, overview: this.adminGetOverview(payload.password) };
    },
    adminSaveTable(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const t = payload.table || {};
      if (!String(t.TableId || '').trim() || !String(t.TableName || '').trim()) throw new Error('請輸入桌號與桌名');
      const idx = db.tables.findIndex(x => x.TableId === String(t.TableId).trim());
      const entry = {
        TableId: String(t.TableId).trim(), TableName: String(t.TableName).trim(),
        Zone: String(t.Zone || '宴會區').trim(), PosX: Number(t.PosX || 50), PosY: Number(t.PosY || 50),
        Seats: Number(t.Seats || 10), WelcomeMessage: String(t.WelcomeMessage || '').trim()
      };
      if (idx === -1) db.tables.push(entry); else db.tables[idx] = entry;
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminDeleteTable(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      db.tables = db.tables.filter(x => x.TableId !== payload.tableId);
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminSaveQuest(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const q = payload.quest || {};
      if (!String(q.Title || '').trim()) throw new Error('請輸入任務標題');
      const qid = String(q.QuestId || '').trim() || ('Q' + String(10 + db.quests.length + 1).slice(-2));
      const idx = db.quests.findIndex(x => x.QuestId === qid);
      const entry = {
        QuestId: qid, Title: String(q.Title).trim(), Description: String(q.Description || '').trim(),
        Points: Number(q.Points || 100), BadgeName: String(q.BadgeName || '任務達人').trim(),
        RequirePhoto: Boolean(q.RequirePhoto), SecretCode: String(q.SecretCode || '').trim()
      };
      if (idx === -1) db.quests.push(entry); else db.quests[idx] = entry;
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminDeleteQuest(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      db.quests = db.quests.filter(x => x.QuestId !== payload.questId);
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminSaveQuizQuestion(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      const q = payload.question || {};
      if (!String(q.Question || '').trim()) throw new Error('請輸入題目內容');
      const qIdx = Number(q.QuestionIndex || (db.quizQuestions.length + 1));
      const idx = db.quizQuestions.findIndex(x => Number(x.QuestionIndex) === qIdx);
      const entry = {
        QuestionIndex: qIdx, Question: String(q.Question).trim(),
        OptionA: String(q.OptionA || '').trim(), OptionB: String(q.OptionB || '').trim(),
        OptionC: String(q.OptionC || '').trim(), OptionD: String(q.OptionD || '').trim(),
        CorrectIndex: Number(q.CorrectIndex || 0), TimeLimitSec: Number(q.TimeLimitSec || 20),
        Story: String(q.Story || '').trim()
      };
      if (idx === -1) db.quizQuestions.push(entry); else db.quizQuestions[idx] = entry;
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminDeleteQuizQuestion(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      db.quizQuestions = db.quizQuestions
        .filter(x => Number(x.QuestionIndex) !== Number(payload.questionIndex))
        .map((x, i) => ({ ...x, QuestionIndex: i + 1 }));
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminModerateMessage(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      if (payload.mode === 'delete') {
        db.messages = db.messages.filter(m => m.MsgId !== payload.msgId);
      } else {
        const m = db.messages.find(x => x.MsgId === payload.msgId);
        if (m) m.Approved = m.Approved === false ? true : false;
      }
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminManageGift(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      if (payload.mode === 'delete') {
        db.gifts = db.gifts.filter(g => g.GiftId !== payload.giftId);
      } else if (payload.mode === 'toggleCake') {
        const g = db.gifts.find(x => x.GiftId === payload.giftId);
        if (g) g.NeedShipCake = !g.NeedShipCake;
      }
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminDeletePhoto(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      db.photos = db.photos.filter(p => p.PhotoId !== payload.photoId);
      saveDemoDb(db);
      return { ok: true, overview: this.adminGetOverview(payload.password) };
    },
    adminImportReal0109Data(payload) {
      const auth = this.verifyRolePassword('admin', payload.password);
      if (!auth.ok) throw new Error(auth.message);
      const db = loadDemoDb();
      db.tables = JSON.parse(JSON.stringify(REAL_0109_TABLES));
      db.guests = JSON.parse(JSON.stringify(REAL_0109_GUESTS));
      db.settings.venueName = REAL_0109_META.venueName;
      db.settings.weddingDate = REAL_0109_META.weddingDate;
      db.settings.anniversaryDate = REAL_0109_META.anniversaryDate;
      saveDemoDb(db);
      return { ok: true, tableCount: db.tables.length, guestCount: db.guests.length, overview: this.adminGetOverview(payload.password) };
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

  function isLiveBackend() { return IS_GAS || Boolean(getGasApiUrl()); }

  function callApi(method, arg) {
    if (IS_GAS) {
      return new Promise((resolve, reject) => {
        const runner = google.script.run.withSuccessHandler(resolve).withFailureHandler(err => reject(new Error(err && err.message ? err.message : String(err))));
        if (arg === undefined) runner[method](); else runner[method](arg);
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
        .then(res => { if (!res.ok) throw new Error('GAS API 回應錯誤 (' + res.status + ')'); return res.json(); })
        .then(json => { if (!json || json.ok === false) throw new Error((json && json.error) || 'GAS API 執行失敗'); return json.data; });
    }
    return new Promise((resolve, reject) => {
      setTimeout(() => { try { resolve(DemoServer[method](arg)); } catch (err) { reject(err); } }, 80);
    });
  }

  // ==========================================================================
  // 4. 全域狀態與共用工具
  // ==========================================================================
  const ADMIN_PAGE_FILES = {
    overview: 'admin.html',
    guests: 'admin-guests.html',
    tables: 'admin-tables.html',
    quests: 'admin-quests.html',
    quiz: 'admin-quiz.html',
    messages: 'admin-messages.html',
    gifts: 'admin-gifts.html',
    settings: 'admin-settings.html'
  };

  const CONSOLE_PAGE_FILES = {
    guest: 'index.html',
    reception: 'reception.html',
    bride: 'bride.html',
    screen: 'screen.html',
    admin: 'admin.html',
    portal: 'portal.html',
    preview: 'preview.html'
  };

  function getSavedRolePwd(role) {
    try { return sessionStorage.getItem('wedding_pwd_' + role + '_v2') || ''; } catch (e) { return ''; }
  }
  function setSavedRolePwd(role, pwd) {
    try {
      if (pwd) sessionStorage.setItem('wedding_pwd_' + role + '_v2', pwd);
      else sessionStorage.removeItem('wedding_pwd_' + role + '_v2');
    } catch (e) {}
  }

  function getDirectoryBaseUrl() {
    const clean = window.location.href.split('#')[0].split('?')[0];
    if (IS_GAS) return clean;
    if (clean.endsWith('/')) return clean;
    return clean.replace(/[^/]*$/, '');
  }

  function getConsoleUrl(target, queryStr) {
    const base = getDirectoryBaseUrl();
    if (IS_GAS) {
      if (ADMIN_PAGE_FILES[target]) {
        return base + '?view=admin&tab=' + target + (queryStr ? '&' + queryStr : '');
      }
      const viewName = target === 'portal' ? 'admin' : target;
      return base + '?view=' + viewName + (queryStr ? '&' + queryStr : '');
    }
    const file = CONSOLE_PAGE_FILES[target] || ADMIN_PAGE_FILES[target] || 'index.html';
    return base + file + (queryStr ? '?' + queryStr : '');
  }

  function getCacheScope() {
    return IS_GAS ? 'gas' : (getGasApiUrl() || 'demo');
  }
  function getSwrStorage(isSensitive) {
    return isSensitive ? sessionStorage : localStorage;
  }
  function readSwrEntry(name, isSensitive) {
    try {
      const raw = getSwrStorage(isSensitive).getItem('wedding_swr_' + name + '_v3');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.scope !== getCacheScope()) return null;
      if (Date.now() - Number(parsed.ts || 0) > 15 * 60 * 1000) return null;
      return parsed;
    } catch (e) { return null; }
  }
  function writeSwr(name, data, isSensitive) {
    try {
      const store = getSwrStorage(isSensitive);
      const payload = { scope: getCacheScope(), ts: Date.now(), data };
      try {
        store.setItem('wedding_swr_' + name + '_v3', JSON.stringify(payload));
      } catch (quotaErr) {
        // 若內含大量本機 base64 縮圖超出容量，僅快取精簡版本避免影響效能
        const slim = JSON.parse(JSON.stringify(data));
        if (slim && Array.isArray(slim.photos)) {
          slim.photos = slim.photos.slice(0, 12).map(p => (p && typeof p.ThumbUrl === 'string' && p.ThumbUrl.startsWith('data:') && p.ThumbUrl.length > 20000) ? Object.assign({}, p, { ThumbUrl: '' }) : p);
        }
        store.setItem('wedding_swr_' + name + '_v3', JSON.stringify({ scope: getCacheScope(), ts: Date.now(), data: slim }));
      }
    } catch (e) {}
  }
  function clearSwr(name, isSensitive) {
    try { getSwrStorage(isSensitive).removeItem('wedding_swr_' + name + '_v3'); } catch (e) {}
  }
  function clearAllSwr() {
    ['bundle', 'screenFeed', 'brandSettings'].forEach(k => clearSwr(k, false));
    ['adminData', 'receptionData', 'brideData'].forEach(k => clearSwr(k, true));
  }
  function applyBrandHeader(s) {
    if (!s) return;
    const c = document.getElementById('brandCouple');
    const m = document.getElementById('brandMonogram');
    const v = document.getElementById('brandVenue');
    if (c && s.coupleNames) c.textContent = s.coupleNames;
    if (m && s.coupleMonogram) m.textContent = s.coupleMonogram;
    if (v && s.venueName) v.textContent = s.venueName + (s.weddingDate ? '・' + s.weddingDate : '');
    writeSwr('brandSettings', { coupleNames: s.coupleNames, coupleMonogram: s.coupleMonogram, venueName: s.venueName, weddingDate: s.weddingDate }, false);
  }

  const state = {
    view: 'guest',
    locked: false,
    adminMultiPage: false,
    guestTab: 'seat',
    guestId: localStorage.getItem('wedding_current_guest_id_v2') || '',
    bundle: null,
    passwords: {
      bride: getSavedRolePwd('bride'),
      reception: getSavedRolePwd('reception'),
      admin: getSavedRolePwd('admin')
    },
    brideData: null,
    brideShowList: false,
    receptionData: null,
    adminData: null,
    adminTab: 'overview',
    adminGuestSearch: '',
    adminGuestFilter: 'all',
    adminShowCapsules: false,
    receptionForm: { search: '', selectedGuestId: '', guestName: '', amount: '', method: '現金', isGroupGift: false, groupMembers: '', needShipCake: false, cakeTaken: true, staffName: '招待人員', note: '' },
    checkInSearch: '',
    checkInForm: { selectedGuestId: '', customName: '', tableId: 'T1', side: 'groom', title: '新郎親友1', avatar: 'shiba|crown|sparkle|bowtie|sky', isWalkIn: false },
    screenMode: 'slideshow',
    screenFeed: null,
    seenCheckInTimes: new Set(),
    danmakuTimer: null,
    pollTimer: null,
    spotlightTimer: null,
    slideshow: { localUrls: [], index: 0, playing: true, intervalSec: 7, showDanmaku: true, theaterMode: false, timer: null, domMounted: false },
    inFlight: {},
    boothFrame: 'champagne',
    boothCaption: 'Forever Begins Today',
    boothSourceImg: null,
    boothStream: null,
    boothCameraOn: false,
    inspectedTableId: ''
  };

  function esc(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtMoney(n) { return 'NT$ ' + Number(n || 0).toLocaleString('zh-TW'); }
  function fmtTime(iso) { try { return new Date(iso).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }); } catch (e) { return ''; } }
  function sideLabel(side) { return side === 'bride' ? '👰 女方親友（美雅隊）' : '🤵 男方親友（琮岱隊）'; }
  function sideBadgeHtml(side) {
    return side === 'bride'
      ? '<span class="tag tag-bride">👰 女方親友</span>'
      : '<span class="tag tag-groom">🤵 男方親友</span>';
  }
  function getLevelInfo(points) {
    const p = Number(points || 0);
    if (p >= 600) return { level: 4, name: '婚禮傳說', pct: 100 };
    if (p >= 350) return { level: 3, name: '尋寶達人', pct: Math.round(((p - 350) / 250) * 100) };
    if (p >= 150) return { level: 2, name: '氣氛擔當', pct: Math.round(((p - 150) / 200) * 100) };
    return { level: 1, name: '婚禮萌新', pct: Math.round((p / 150) * 100) };
  }
  function showToast(msg, isError) {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 250); }, 3200);
  }
  function openModal(html) { document.getElementById('modalBox').innerHTML = html; document.getElementById('modalBackdrop').classList.remove('hidden'); }
  function closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }

  function compressImageFile(file, maxDim) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          let w = img.width, h = img.height;
          if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
          else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ==========================================================================
  // 5. 啟動與視角切換
  // ==========================================================================
  function stopBackgroundTimers() {
    if (state.pollTimer) { clearInterval(state.pollTimer); state.pollTimer = null; }
    if (state.danmakuTimer) { clearInterval(state.danmakuTimer); state.danmakuTimer = null; }
    if (state.slideshow && state.slideshow.timer) { clearInterval(state.slideshow.timer); state.slideshow.timer = null; }
    stopBoothCamera();
  }

  async function initApp() {
    initWeddingPetals();
    document.getElementById('envBadge').textContent = IS_GAS ? 'GAS 內嵌連線' : getGasApiUrl() ? 'GAS API 即時連線' : '彩排互動預覽';

    const cachedBrand = readSwrEntry('brandSettings', false);
    if (cachedBrand && cachedBrand.data) applyBrandHeader(cachedBrand.data);

    const urlParams = new URLSearchParams(window.location.search);
    const boot = window.__WEDDING_BOOT__ || {};
    const bootView = (boot.initialView && !boot.initialView.includes('<?')) ? boot.initialView : '';
    const bootGuest = (boot.initialGuestId && !boot.initialGuestId.includes('<?')) ? boot.initialGuestId : '';
    const bootTab = (boot.initialTab && !boot.initialTab.includes('<?')) ? boot.initialTab : '';

    state.locked = Boolean(boot.locked);
    state.adminMultiPage = Boolean(boot.adminMultiPage);
    state.view = state.locked ? (bootView || 'guest') : (urlParams.get('view') || bootView || 'guest');
    if (urlParams.get('guest') || bootGuest) state.guestId = urlParams.get('guest') || bootGuest;

    const requestedTab = bootTab || urlParams.get('tab') || '';
    const validAdminTabs = Object.keys(ADMIN_PAGE_FILES);
    const validGuestTabs = ['seat', 'quests', 'wall', 'quiz', 'booth', 'capsule'];
    if (state.view === 'admin' && validAdminTabs.includes(requestedTab)) {
      state.adminTab = requestedTab;
    } else if (state.view === 'guest' && validGuestTabs.includes(requestedTab)) {
      state.guestTab = requestedTab;
    }

    if (state.locked) {
      document.querySelectorAll('.role-btn[data-view]').forEach(btn => btn.classList.add('hidden'));
    } else {
      document.querySelectorAll('.role-btn[data-view]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    }
    document.querySelectorAll('.guest-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => { stopBoothCamera(); state.guestTab = btn.dataset.tab; updateGuestBottomNav(); render(); });
    });
    document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeModal(); });

    if (syncChannel) {
      syncChannel.onmessage = () => {
        if (state.view === 'screen') refreshBigScreen(false);
        else if (state.view === 'bride' && state.passwords.bride) refreshBrideDashboard();
        else if (state.view === 'guest') refreshGuestBundle(true);
      };
    }

    // 預先從 SWR 快取瞬間還原目前控台資料，不等 GAS 回應就立刻繪製畫面！
    hydrateViewFromCache(state.view);
    switchView(state.view);
  }

  function hydrateViewFromCache(viewName) {
    if (viewName === 'guest' && !state.bundle) {
      const c = readSwrEntry('bundle', false);
      if (c && c.data) {
        const sameGuest = !state.guestId || !c.data.currentGuest || c.data.currentGuest.GuestId === state.guestId;
        if (sameGuest) state.bundle = c.data;
      }
    } else if (viewName === 'screen' && !state.screenFeed) {
      const c = readSwrEntry('screenFeed', false);
      if (c && c.data) state.screenFeed = c.data;
    } else if (viewName === 'reception' && state.passwords.reception && !state.receptionData) {
      const c = readSwrEntry('receptionData', true);
      if (c && c.data) state.receptionData = c.data;
    } else if (viewName === 'bride' && state.passwords.bride && !state.brideData) {
      const c = readSwrEntry('brideData', true);
      if (c && c.data) state.brideData = c.data;
    } else if (viewName === 'admin' && state.passwords.admin && !state.adminData) {
      const c = readSwrEntry('adminData', true);
      if (c && c.data) state.adminData = c.data;
    }
  }

  async function refreshGuestBundle(silent) {
    if (state.inFlight.bundle) return;
    state.inFlight.bundle = true;
    try {
      const bundle = await callApi('getInitialBundle', state.guestId);
      state.bundle = bundle;
      writeSwr('bundle', bundle, false);
      applyBrandHeader(bundle.settings);
      if (bundle.currentGuest) {
        state.guestId = bundle.currentGuest.GuestId;
        localStorage.setItem('wedding_current_guest_id_v2', state.guestId);
      }
      if (!silent || state.view === 'guest') render();
    } catch (err) {
      if (!silent || !state.bundle) showToast('載入資料失敗：' + err.message, true);
    } finally {
      state.inFlight.bundle = false;
    }
  }

  async function refreshGuestQuizOnly() {
    if (state.inFlight.quiz || !state.bundle) return;
    state.inFlight.quiz = true;
    try {
      const quiz = await callApi('getQuizStatus', state.guestId || '');
      if (state.bundle && quiz) {
        state.bundle.quiz = quiz;
        writeSwr('bundle', state.bundle, false);
        if (state.view === 'guest' && state.guestTab === 'quiz') render();
      }
    } catch (err) {
    } finally {
      state.inFlight.quiz = false;
    }
  }

  function switchView(nextView) {
    stopBackgroundTimers();
    state.view = nextView;
    hydrateViewFromCache(nextView);
    document.body.classList.toggle('mode-screen', nextView === 'screen');
    document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('active', b.dataset.view === nextView));
    const root = document.getElementById('appRoot');
    root.className = 'main-wrap' + (nextView === 'guest' ? ' narrow' : nextView === 'screen' ? ' wide-stage' : '');
    updateGuestBottomNav();
    render();

    if (nextView === 'screen') {
      refreshBigScreen(true);
      state.pollTimer = setInterval(() => { if (!document.hidden) refreshBigScreen(false); }, 4500);
    } else if (nextView === 'guest') {
      refreshGuestBundle(Boolean(state.bundle));
      let tick = 0;
      const jitterInterval = 4500 + Math.floor(Math.random() * 3000);
      state.pollTimer = setInterval(() => {
        if (document.hidden) return;
        tick++;
        if (state.guestTab === 'quiz') refreshGuestQuizOnly();
        else if ((state.guestTab === 'wall' || state.guestTab === 'quests') && tick % 3 === 0) refreshGuestBundle(true);
      }, jitterInterval);
    } else if (nextView === 'bride' && state.passwords.bride) {
      const cached = readSwrEntry('brideData', true);
      if (!cached || Date.now() - cached.ts > 4000) refreshBrideDashboard();
      state.pollTimer = setInterval(() => { if (!document.hidden) refreshBrideDashboard(); }, 8000);
    } else if (nextView === 'reception' && state.passwords.reception) {
      const cached = readSwrEntry('receptionData', true);
      if (!cached || Date.now() - cached.ts > 4000) refreshReception();
    } else if (nextView === 'admin' && state.passwords.admin) {
      const cached = readSwrEntry('adminData', true);
      if (!cached || Date.now() - cached.ts > 10000) refreshAdminOverview(true);
    }
  }

  function updateGuestBottomNav() {
    const nav = document.getElementById('guestBottomNav');
    const show = state.view === 'guest' && state.bundle && state.bundle.currentGuest && state.bundle.currentGuest.CheckedIn;
    nav.classList.toggle('hidden', !show);
    nav.querySelectorAll('.guest-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === state.guestTab));
  }

  function render() {
    if (state.view === 'guest' && !state.bundle) {
      document.getElementById('appRoot').innerHTML = '<div class="card" style="text-align:center;padding:48px;">正在佈置張琮岱 ♥ 廖美雅的婚禮互動空間…</div>';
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
  // 6. 共用元件：客製化萌角色工坊 + 男女方親友聲勢大比拚卡片
  // ==========================================================================
  function renderAvatarStudioHtml(avatarStr) {
    const a = parseAvatar(avatarStr);
    return `
      <div class="avatar-studio">
        <div class="avatar-preview-stage">
          <div class="avatar-preview-frame" id="studioPreviewSvg">${getAvatarSvg(avatarStr)}</div>
          <button type="button" class="btn btn-outline btn-sm" id="randomAvatarBtn">🎲 隨機萌搭角色</button>
        </div>

        <div class="customizer-group-label">1. 可愛角色</div>
        <div class="customizer-pills">
          ${AVATAR_OPTS.base.map(o => `<button type="button" class="cust-pill ${a.base === o.id ? 'selected' : ''}" data-part="base" data-val="${o.id}">${o.label}</button>`).join('')}
        </div>

        <div class="customizer-group-label">2. 頭飾造型</div>
        <div class="customizer-pills">
          ${AVATAR_OPTS.hat.map(o => `<button type="button" class="cust-pill ${a.hat === o.id ? 'selected' : ''}" data-part="hat" data-val="${o.id}">${o.label}</button>`).join('')}
        </div>

        <div class="customizer-group-label">3. 表情與眼鏡</div>
        <div class="customizer-pills">
          ${AVATAR_OPTS.eyes.map(o => `<button type="button" class="cust-pill ${a.eyes === o.id ? 'selected' : ''}" data-part="eyes" data-val="${o.id}">${o.label}</button>`).join('')}
        </div>

        <div class="customizer-group-label">4. 婚禮配件</div>
        <div class="customizer-pills">
          ${AVATAR_OPTS.acc.map(o => `<button type="button" class="cust-pill ${a.acc === o.id ? 'selected' : ''}" data-part="acc" data-val="${o.id}">${o.label}</button>`).join('')}
        </div>

        <div class="customizer-group-label">5. 背景光環色</div>
        <div class="row-wrap">
          ${AVATAR_OPTS.bg.map(o => `<button type="button" class="color-swatch-btn ${a.bg === o.id ? 'selected' : ''}" style="background:${o.hex};" title="${o.label}" data-part="bg" data-val="${o.id}"></button>`).join('')}
        </div>
      </div>
    `;
  }

  function bindAvatarStudioEvents(container, getCurrentStr, onChange) {
    container.querySelectorAll('[data-part]').forEach(btn => {
      btn.onclick = () => {
        const obj = parseAvatar(getCurrentStr());
        obj[btn.dataset.part] = btn.dataset.val;
        onChange(serializeAvatar(obj));
      };
    });
    const rnd = container.querySelector('#randomAvatarBtn');
    if (rnd) rnd.onclick = () => onChange(randomAvatarString());
  }

  function renderTeamBattleCardHtml(tb, currentGuest) {
    if (!tb) return '';
    const leadText = tb.leading === 'groom'
      ? `👑 目前領先：男方親友（${esc(tb.groomName)}隊）`
      : tb.leading === 'bride'
      ? `👑 目前領先：女方親友（${esc(tb.brideName)}隊）`
      : '🔥 雙方勢均力敵・平手激戰中！';

    const mySide = currentGuest ? currentGuest.Side : 'groom';

    return `
      <section class="battle-card stack-sm">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <div class="font-script" style="font-size:20px;color:var(--rose-main);line-height:1;">Team Groom vs Team Bride</div>
            <h2 class="section-title" style="font-size:21px;">🔥 男女方親友聲勢大比拚</h2>
          </div>
          <span class="tag ${tb.leading === 'bride' ? 'tag-bride' : 'tag-groom'}">${leadText}</span>
        </div>

        <div class="battle-tug-track">
          <div class="battle-tug-groom" style="width:${Math.max(18, Math.min(82, tb.groom.percent))}%">🤵 ${tb.groom.percent}%</div>
          <div class="battle-tug-bride" style="width:${Math.max(18, Math.min(82, tb.bride.percent))}%">${tb.bride.percent}% 👰</div>
          <div class="battle-vs-badge">VS</div>
        </div>

        <div class="grid-2">
          <div class="battle-team-box groom">
            <div style="font-weight:700;color:var(--groom-deep);font-size:15px;">🤵 男方親友（${esc(tb.groomName)}隊）</div>
            <div style="font-family:var(--font-serif);font-size:28px;font-weight:700;color:var(--groom-main);margin:2px 0;">${tb.groom.totalScore.toLocaleString()}</div>
            <div style="font-size:12px;color:var(--ink-secondary);">報到 ${tb.groom.checkedInCount} 人・任務 ${tb.groom.questPoints}・集氣 ${tb.groom.cheerPoints}</div>
          </div>
          <div class="battle-team-box bride">
            <div style="font-weight:700;color:var(--bride-deep);font-size:15px;">👰 女方親友（${esc(tb.brideName)}隊）</div>
            <div style="font-family:var(--font-serif);font-size:28px;font-weight:700;color:var(--bride-main);margin:2px 0;">${tb.bride.totalScore.toLocaleString()}</div>
            <div style="font-size:12px;color:var(--ink-secondary);">報到 ${tb.bride.checkedInCount} 人・任務 ${tb.bride.questPoints}・集氣 ${tb.bride.cheerPoints}</div>
          </div>
        </div>

        ${currentGuest ? `
          <div class="row-between" style="flex-wrap:wrap;margin-top:4px;">
            <span style="font-size:12.5px;color:var(--ink-secondary);">您代表：${sideBadgeHtml(mySide)}（報到、闖關、應援皆加分！）</span>
            <button id="cheerTeamBtn" class="btn ${mySide === 'bride' ? 'btn-bride' : 'btn-groom'} btn-sm">
              📣 為${mySide === 'bride' ? '女方（美雅隊）' : '男方（琮岱隊）'}集氣應援 +10！
            </button>
          </div>
        ` : ''}
      </section>
    `;
  }

  function bindCheerButton(root, guest) {
    const btn = root.querySelector('#cheerTeamBtn');
    if (!btn || !guest) return;
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = '✨ 集氣傳送中…';
      try {
        const res = await callApi('cheerForTeam', { side: guest.Side, guestId: guest.GuestId, amount: 10 });
        if (res.bundle) state.bundle = res.bundle;
        else state.bundle.teamBattle = res.teamBattle;
        launchConfetti(26);
        showToast(`應援成功！已為${guest.Side === 'bride' ? '女方（美雅隊）' : '男方（琮岱隊）'}灌注 +10 聲勢能量 🔥`);
        render();
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
      }
    };
  }

  // ==========================================================================
  // 7. 賓客端介面
  // ==========================================================================
  function renderGuestView() {
    const root = document.getElementById('appRoot');
    const guest = state.bundle.currentGuest;
    if (!guest || !guest.CheckedIn) { renderGuestCheckIn(root); return; }

    if (state.guestTab === 'seat') renderGuestSeatTab(root, guest);
    else if (state.guestTab === 'quests') renderGuestQuestsTab(root, guest);
    else if (state.guestTab === 'wall') renderGuestWallTab(root, guest);
    else if (state.guestTab === 'quiz') renderGuestQuizTab(root, guest);
    else if (state.guestTab === 'booth') renderGuestBoothTab(root, guest);
    else if (state.guestTab === 'capsule') renderGuestCapsuleTab(root, guest);
  }

  function renderLancasterFloorplanSvg(tables, opts) {
    const o = opts || {};
    const myTableId = o.myTableId || '';
    const inspectedId = o.inspectedId || '';
    const isAdmin = Boolean(o.isAdmin);
    const coupleNames = o.coupleNames || '張琮岱 ♥ 廖美雅';
    const groomTables = new Set(['T1', 'T2', 'T3', 'T5', 'T7', 'T10', 'T11', 'T13', 'T16']);
    return `
      <svg viewBox="0 0 460 440" class="floorplan-svg" aria-label="蘭克斯特婚宴桌次平面圖">
        <!-- 戶外後花園 -->
        <rect x="24" y="8" width="412" height="30" rx="10" fill="#EDF4F1" stroke="#BFD5CB" stroke-width="1.4" stroke-dasharray="4 3"/>
        <text x="230" y="27" text-anchor="middle" fill="#638779" font-size="11.5" font-weight="700">🌿 蘭克斯特 Lancaster House・戶外後花園 🌿</text>

        <!-- 宴會廳外框 -->
        <rect x="24" y="44" width="412" height="378" rx="16" fill="#FCF9FB" stroke="#DFD0D8" stroke-width="1.5"/>

        <!-- 主舞台 -->
        <rect x="148" y="50" width="164" height="30" rx="11" fill="#5D6B7E"/>
        <text x="230" y="69" text-anchor="middle" fill="#F7ECEF" font-size="12" font-weight="700">✨ ${esc(coupleNames)} 舞台 ✨</text>

        <!-- 中央紅毯與進場箭頭 -->
        <rect x="210" y="82" width="40" height="338" fill="#F1DFE6" opacity="0.68"/>
        <line x1="230" y1="90" x2="230" y2="404" stroke="#C993A0" stroke-width="1.4" stroke-dasharray="5 5"/>
        <path d="M230 398 L230 416 M224 405 L230 397 L236 405" stroke="#A46E7B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="230" y="434" text-anchor="middle" fill="#A46E7B" font-size="10.5" font-weight="700">↑ 紅毯賓客進場入口</text>

        <!-- 蘭克斯特宴會廳左右兩根實景方柱（對照 368678.jpg） -->
        <rect x="176" y="236" width="16" height="16" rx="3" fill="#E6DCE1" stroke="#B9AAB3" stroke-width="1.2"/>
        <text x="184" y="247" text-anchor="middle" font-size="8" fill="#7D6F78" font-weight="700">柱</text>
        <rect x="268" y="236" width="16" height="16" rx="3" fill="#E6DCE1" stroke="#B9AAB3" stroke-width="1.2"/>
        <text x="276" y="247" text-anchor="middle" font-size="8" fill="#7D6F78" font-weight="700">柱</text>

        ${tables.map(t => {
          const cx = Math.round((Number(t.PosX) / 100) * 392 + 34);
          const cy = Math.round((Number(t.PosY) / 100) * 324 + 62);
          const isMain = t.TableId === 'T0';
          const isMine = !isAdmin && t.TableId === myTableId;
          const isSel = !isAdmin && t.TableId === inspectedId;
          const isGroom = groomTables.has(t.TableId);
          const r = isMain ? 23 : 17.5;
          const fill = isMine ? '#C993A0'
            : isSel ? '#6E90B0'
            : isAdmin ? (isMain ? '#C993A0' : isGroom ? '#7E9FBD' : '#CA92A0')
            : (isMain ? '#F7ECEF' : isGroom ? '#F1F6FB' : '#FCF3F6');
          const stroke = isMine ? '#9F6574'
            : isSel ? '#4E6F8D'
            : isAdmin ? '#FFFFFF'
            : (isMain ? '#C993A0' : isGroom ? '#9BB6CE' : '#DDB6C1');
          const txtPrimary = (isMine || isSel || isAdmin) ? '#FFFDFD' : '#4A434B';
          const txtSub = (isMine || isSel || isAdmin) ? '#FAF0F3' : '#756C78';
          const numLabel = isMain ? '主桌' : t.TableId.replace(/^T/, '');
          const shortName = isMain ? 'T0' : String(t.TableName || '').slice(0, 3);
          return `
            <g class="${isAdmin ? 'edit-table-btn' : 'fp-table'}" data-table="${esc(t.TableId)}" data-tid="${esc(t.TableId)}" style="cursor:pointer;">
              ${isMine ? `<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="#C993A0" stroke-width="3" class="table-pulse"/>` : ''}
              <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isMine || isSel ? 2.4 : 1.6}"/>
              <text x="${cx}" y="${cy - 1}" text-anchor="middle" font-size="${isMain ? 11.5 : 11}" font-weight="700" fill="${txtPrimary}">${esc(numLabel)}</text>
              <text x="${cx}" y="${cy + 9.5}" text-anchor="middle" font-size="7.6" fill="${txtSub}">${esc(shortName)}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  function openVenueFloorplanModal() {
    openModal(`
      <div class="stack-sm" style="text-align:center;">
        <div class="row-between">
          <h3 class="section-title" style="font-size:18px;">🏛️ 蘭克斯特 Lancaster House・場地原圖</h3>
          <button class="btn btn-outline btn-sm" id="closeFloorplanModalBtn">關閉</button>
        </div>
        <img src="./assets/floorplan-lancaster.jpg" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='https://chiatsz.github.io/mia-wedding-interactive-web/assets/floorplan-lancaster.jpg';}" alt="蘭克斯特座位原圖" style="width:100%;max-height:72vh;object-fit:contain;border-radius:14px;border:1.5px solid var(--border-warm);">
      </div>
    `);
    document.getElementById('closeFloorplanModalBtn').onclick = closeModal;
  }

  function renderGuestCheckIn(root) {
    const s = state.bundle.settings;
    const guests = state.bundle.guests;
    const tables = state.bundle.tables;
    const tMap = Object.fromEntries(tables.map(t => [t.TableId, t.TableName]));
    const f = state.checkInForm;
    const kw = (state.checkInSearch || '').trim().toLowerCase();
    const filteredGuests = kw
      ? guests.filter(g => g.Name.toLowerCase().includes(kw) || String(g.TableId).toLowerCase().includes(kw) || String(tMap[g.TableId] || '').toLowerCase().includes(kw) || String(g.Title || '').toLowerCase().includes(kw))
      : guests;

    if (!f.isWalkIn && filteredGuests.length > 0 && (!f.selectedGuestId || !filteredGuests.some(g => g.GuestId === f.selectedGuestId))) {
      const firstPick = filteredGuests.find(g => !g.CheckedIn) || filteredGuests[0];
      f.selectedGuestId = firstPick.GuestId;
      f.side = firstPick.Side || 'groom';
      f.title = firstPick.Title || '婚禮貴賓';
      f.avatar = firstPick.Avatar || 'shiba|crown|sparkle|bowtie|sky';
    }

    root.innerHTML = `
      <div class="stack-lg">
        <section class="guest-hero">
          <div class="floral-corner tl">${FLORAL_SVG}</div>
          <div class="floral-corner tr">${FLORAL_SVG}</div>
          <div class="guest-hero-script">Welcome to Our Wedding</div>
          <h1>${esc(s.groomName || '張琮岱')} <span class="heart-beat" style="color:var(--rose-main);">♥</span> ${esc(s.brideName || '廖美雅')}</h1>
          <div class="wedding-ribbon-bar">💍 ${esc(s.weddingDate)}・${esc(s.venueName)}</div>
          <p class="section-desc" style="margin-top:10px;">打造你的專屬可愛分身、選擇代表陣營，報到瞬間紅毯大螢幕就會為你響起歡呼迎賓動畫！</p>
        </section>

        ${renderTeamBattleCardHtml(state.bundle.teamBattle, null)}

        <section class="card stack-md">
          <div class="row-between" style="flex-wrap:wrap;">
            <h2 class="section-title">🎀 第一步：報到與陣營選擇</h2>
            <button class="btn btn-outline btn-sm" id="toggleWalkInBtn">${f.isWalkIn ? '改從賓客名單選擇' : '名單找不到我？現場新增'}</button>
          </div>

          ${f.isWalkIn ? `
            <div class="grid-2">
              <div class="field" style="margin-bottom:0;"><label>您的姓名</label><input id="ciCustomName" class="input" placeholder="請輸入姓名" value="${esc(f.customName)}"></div>
              <div class="field" style="margin-bottom:0;"><label>預計入座桌次</label>
                <select id="ciTableSelect" class="select">${tables.map(t => `<option value="${esc(t.TableId)}" ${t.TableId === f.tableId ? 'selected' : ''}>${esc(t.TableId)}・${esc(t.TableName)}</option>`).join('')}</select>
              </div>
            </div>
          ` : `
            <div class="stack-sm">
              <div class="field" style="margin-bottom:0;">
                <label>🔎 快速搜尋您的姓名或桌名（共 ${guests.length} 位賓客，輸入 1–2 個字即可篩選）</label>
                <input id="ciGuestSearch" class="input" placeholder="例如輸入：陳沛瑄、護國神山、追夢、T14…" value="${esc(state.checkInSearch)}">
              </div>
              <div class="field" style="margin-bottom:0;">
                <label>選擇您的姓名（符合 ${filteredGuests.length} 位）</label>
                <select id="ciGuestSelect" class="select">
                  ${filteredGuests.map(g => `<option value="${esc(g.GuestId)}" ${g.GuestId === f.selectedGuestId ? 'selected' : ''}>${esc(g.Name)}｜${esc(g.TableId)} ${esc(tMap[g.TableId] || '')}${g.CheckedIn ? ' ✓ 已報到' : ''}</option>`).join('') || '<option value="">查無符合姓名，請點右上角「現場新增」</option>'}
                </select>
              </div>
            </div>
          `}

          <div class="field" style="margin-bottom:0;">
            <label>您是哪一方的親友？（將計入「男女方親友聲勢大比拚」🔥）</label>
            <div class="side-picker">
              <button type="button" class="side-card groom ${f.side === 'groom' ? 'selected' : ''}" data-side="groom">
                <div style="font-size:28px;">🤵‍♂️</div>
                <div style="font-weight:700;color:var(--groom-deep);font-size:16px;">男方親友</div>
                <div style="font-size:12px;color:var(--ink-secondary);">${esc(s.groomName || '張琮岱')} 應援戰隊</div>
              </button>
              <button type="button" class="side-card bride ${f.side === 'bride' ? 'selected' : ''}" data-side="bride">
                <div style="font-size:28px;">👰‍♀️</div>
                <div style="font-weight:700;color:var(--bride-deep);font-size:16px;">女方親友</div>
                <div style="font-size:12px;color:var(--ink-secondary);">${esc(s.brideName || '廖美雅')} 應援戰隊</div>
              </button>
            </div>
          </div>

          <div class="field" style="margin-bottom:0;">
            <label>大螢幕專屬稱號</label>
            <input id="ciTitleInput" class="input" maxlength="20" placeholder="例如：美雅頭號閨蜜、琮岱大學室友" value="${esc(f.title)}">
          </div>

          <div>
            <h3 class="section-title" style="font-size:18px;margin-bottom:8px;">🎨 第二步：打造你的專屬萌角色</h3>
            <div id="ciAvatarStudio">${renderAvatarStudioHtml(f.avatar)}</div>
          </div>

          <button id="submitCheckInBtn" class="btn btn-primary btn-block" style="padding:15px 20px;font-size:17px;">
            ✨ 完成報到，為${f.side === 'bride' ? '女方（美雅隊）' : '男方（琮岱隊）'}衝聲勢！
          </button>
        </section>
      </div>
    `;

    document.getElementById('toggleWalkInBtn').onclick = () => { f.isWalkIn = !f.isWalkIn; renderGuestCheckIn(root); };
    const srch = document.getElementById('ciGuestSearch');
    if (srch) {
      srch.oninput = e => {
        state.checkInSearch = e.target.value;
        renderGuestCheckIn(root);
        const el = document.getElementById('ciGuestSearch');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }
    const sel = document.getElementById('ciGuestSelect');
    if (sel) {
      sel.onchange = () => {
        f.selectedGuestId = sel.value;
        const found = guests.find(g => g.GuestId === sel.value);
        if (found) { f.side = found.Side || 'groom'; f.title = found.Title || '婚禮貴賓'; f.avatar = found.Avatar || f.avatar; }
        renderGuestCheckIn(root);
      };
    }
    const nameInput = document.getElementById('ciCustomName');
    if (nameInput) nameInput.oninput = () => { f.customName = nameInput.value; };
    const tableSel = document.getElementById('ciTableSelect');
    if (tableSel) tableSel.onchange = () => { f.tableId = tableSel.value; };
    document.getElementById('ciTitleInput').oninput = e => { f.title = e.target.value; };

    root.querySelectorAll('.side-card').forEach(btn => {
      btn.onclick = () => { f.side = btn.dataset.side; renderGuestCheckIn(root); };
    });

    const onCheckInAvatarChange = nextAv => {
      f.avatar = nextAv;
      const studioEl = document.getElementById('ciAvatarStudio');
      if (!studioEl) return;
      studioEl.innerHTML = renderAvatarStudioHtml(f.avatar);
      bindAvatarStudioEvents(studioEl, () => f.avatar, onCheckInAvatarChange);
    };
    bindAvatarStudioEvents(document.getElementById('ciAvatarStudio'), () => f.avatar, onCheckInAvatarChange);

    document.getElementById('submitCheckInBtn').onclick = async () => {
      const btn = document.getElementById('submitCheckInBtn');
      btn.disabled = true;
      btn.textContent = '報到中，正在點亮紅毯大螢幕…';
      try {
        const payload = f.isWalkIn
          ? { guestName: f.customName, tableId: f.tableId, side: f.side, title: f.title, avatar: f.avatar }
          : { guestId: f.selectedGuestId, side: f.side, title: f.title, avatar: f.avatar };
        const bundle = await callApi('checkInGuest', payload);
        state.bundle = bundle;
        writeSwr('bundle', bundle, false);
        state.guestId = bundle.currentGuest.GuestId;
        localStorage.setItem('wedding_current_guest_id_v2', state.guestId);
        state.guestTab = 'seat';
        launchConfetti(55);
        showToast('報到成功！紅毯大螢幕已為您播放專屬迎賓動畫 🌸');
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
        <section class="card" style="background:linear-gradient(135deg,#FCF9FA,#F6E9ED 52%,#EBF2F8);">
          <div class="row-between" style="flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:66px;height:66px;flex-shrink:0;" class="float-gentle">${getAvatarSvg(guest.Avatar)}</div>
              <div>
                <div class="row-wrap" style="gap:6px;">
                  ${sideBadgeHtml(guest.Side)}
                  <span class="tag">${esc(guest.Title)}</span>
                </div>
                <h1 class="section-title" style="margin-top:4px;">${esc(guest.Name)}，歡迎入席！</h1>
                <div style="font-size:13px;color:var(--ink-secondary);margin-top:2px;">
                  專屬桌次：<strong>${esc(myTable.TableId)}・${esc(myTable.TableName)}</strong>（${esc(myTable.Zone)}）｜Lv.${lv.level}・${guest.Points} pts
                </div>
              </div>
            </div>
            <div class="row-wrap">
              <button class="btn btn-outline btn-sm" id="editAvatarBtn">🎨 改造角色</button>
              <button class="btn btn-outline btn-sm" id="switchGuestBtn">切換賓客</button>
            </div>
          </div>
        </section>

        <!-- 新人給該桌的專屬歡迎詞 -->
        <section class="welcome-letter">
          <div style="font-size:12.5px;font-weight:700;color:var(--rose-deep);letter-spacing:0.06em;margin-bottom:6px;">
            💌 張琮岱 ♥ 廖美雅 給「${esc(myTable.TableName)}」的悄悄話
          </div>
          <p>${esc(myTable.WelcomeMessage)}</p>
        </section>

        <!-- 即時男女方親友聲勢比拚卡 -->
        ${renderTeamBattleCardHtml(state.bundle.teamBattle, guest)}

        <!-- 互動式蘭克斯特數位平面圖 -->
        <section class="card stack-sm">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <h2 class="section-title">🗺️ 蘭克斯特・數位座位平面圖（24 桌）</h2>
              <p class="section-desc">粉紅脈衝光圈就是您的桌次，點擊任意桌次可查看同桌親友名單</p>
            </div>
            <div class="row-wrap">
              <span class="tag tag-rose">${esc(inspected.TableId)} ${esc(inspected.TableName)}</span>
              <button class="btn btn-outline btn-sm" id="viewVenueMapImgBtn">🖼️ 場地原圖</button>
            </div>
          </div>

          <div class="floorplan-box">
            ${renderLancasterFloorplanSvg(tables, { myTableId: myTable.TableId, inspectedId: inspected.TableId, coupleNames: state.bundle.settings.coupleNames })}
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
                <div style="width:46px;height:46px;flex-shrink:0;">${getAvatarSvg(m.Avatar)}</div>
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:15px;">${esc(m.Name)} ${m.GuestId === guest.GuestId ? '<span class="tag tag-rose">您</span>' : ''}</div>
                  <div style="font-size:12px;color:var(--ink-secondary);">${esc(m.Title)}</div>
                </div>
                ${sideBadgeHtml(m.Side)}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    bindCheerButton(root, guest);
    document.getElementById('switchGuestBtn').onclick = () => {
      state.guestId = '';
      state.bundle.currentGuest = null;
      localStorage.removeItem('wedding_current_guest_id_v2');
      render();
    };
    document.getElementById('editAvatarBtn').onclick = () => openCustomizeAvatarModal(guest);
    const mapImgBtn = document.getElementById('viewVenueMapImgBtn');
    if (mapImgBtn) mapImgBtn.onclick = openVenueFloorplanModal;
    root.querySelectorAll('.fp-table').forEach(el => {
      el.onclick = () => { state.inspectedTableId = el.dataset.table; renderGuestSeatTab(root, guest); };
    });
  }

  function openCustomizeAvatarModal(guest) {
    let draftAvatar = guest.Avatar;
    let draftSide = guest.Side || 'groom';
    const renderBody = () => {
      openModal(`
        <div class="stack-md">
          <h3 class="section-title">🎨 改造你的專屬萌角色</h3>
          <div class="side-picker">
            <button type="button" class="side-card groom ${draftSide === 'groom' ? 'selected' : ''}" data-mside="groom" style="padding:10px;">🤵 男方親友（琮岱隊）</button>
            <button type="button" class="side-card bride ${draftSide === 'bride' ? 'selected' : ''}" data-mside="bride" style="padding:10px;">👰 女方親友（美雅隊）</button>
          </div>
          <div id="modalAvatarStudio">${renderAvatarStudioHtml(draftAvatar)}</div>
          <div class="row-between">
            <button class="btn btn-outline" id="cancelAvModal">取消</button>
            <button class="btn btn-primary" id="saveAvModal">✨ 儲存新造型</button>
          </div>
        </div>
      `);
      document.getElementById('cancelAvModal').onclick = closeModal;
      document.querySelectorAll('[data-mside]').forEach(b => { b.onclick = () => { draftSide = b.dataset.mside; renderBody(); }; });
      bindAvatarStudioEvents(document.getElementById('modalAvatarStudio'), () => draftAvatar, next => { draftAvatar = next; renderBody(); });
      document.getElementById('saveAvModal').onclick = async () => {
        const btn = document.getElementById('saveAvModal');
        btn.disabled = true; btn.textContent = '儲存中…';
        try {
          const bundle = await callApi('checkInGuest', { guestId: guest.GuestId, side: draftSide, title: guest.Title, avatar: draftAvatar });
          state.bundle = bundle;
          closeModal();
          launchConfetti(32);
          showToast('角色新造型已更新並同步至大螢幕！✨');
          render();
        } catch (err) {
          showToast(err.message, true);
          btn.disabled = false;
        }
      };
    };
    renderBody();
  }

  // --- 賓客分頁 2：男女方聲勢比拚 + 破冰尋寶 + 即時排行榜 ---
  function renderGuestQuestsTab(root, guest) {
    const quests = state.bundle.quests;
    const completedSet = new Set(state.bundle.questLogs.filter(l => l.GuestId === guest.GuestId).map(l => l.QuestId));
    const lv = getLevelInfo(guest.Points);
    const lb = state.bundle.leaderboard;

    root.innerHTML = `
      <div class="stack-md">
        ${renderTeamBattleCardHtml(state.bundle.teamBattle, guest)}

        <section class="level-banner">
          <div class="row-between">
            <div>
              <div class="font-script" style="font-size:20px;color:#FFE2A8;line-height:1;">Wedding Quest Level</div>
              <div style="font-family:var(--font-serif);font-size:24px;font-weight:700;margin-top:2px;">Lv.${lv.level} ${lv.name}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-family:var(--font-serif);font-size:32px;font-weight:700;color:#FFE4A8;line-height:1;">${guest.Points}</div>
              <div style="font-size:12px;color:#F8D2DC;">個人積分（同時貢獻給所屬陣營！）</div>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${lv.pct}%"></div></div>
          <div class="row-wrap">
            ${(guest.Badges || []).length ? guest.Badges.map(b => `<span class="tag" style="background:rgba(255,228,168,0.2);color:#FFE8B8;">🏅 ${esc(b)}</span>`).join('') : '<span style="font-size:12.5px;color:#F8D2DC;">完成下方任務即可解鎖徽章並幫陣營衝分！</span>'}
          </div>
        </section>

        <section class="card stack-sm">
          <h2 class="section-title">🧭 破冰尋寶任務</h2>
          <p class="section-desc">完成任務累積點數與徽章，二次進場將從積分排行榜前幾名抽出新人特別大獎！</p>
          <div class="stack-sm" style="margin-top:6px;">
            ${quests.map(q => {
              const done = completedSet.has(q.QuestId);
              return `
                <div class="quest-card ${done ? 'completed' : ''}">
                  <div class="row-between">
                    <div style="font-weight:700;font-size:16px;">${done ? '✅ ' : '🎯 '}${esc(q.Title)}</div>
                    <span class="tag ${done ? 'tag-sage' : 'tag-rose'}">+${q.Points} pts</span>
                  </div>
                  <div style="font-size:13.5px;color:var(--ink-secondary);">${esc(q.Description)}</div>
                  <div class="row-between" style="margin-top:4px;">
                    <span class="tag tag-neutral">解鎖徽章：🏅 ${esc(q.BadgeName)}</span>
                    ${done ? '<span style="font-size:13px;font-weight:700;color:var(--sage-main);">已完成</span>' : `<button class="btn btn-primary btn-sm complete-quest-btn" data-qid="${esc(q.QuestId)}">回報完成</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card stack-sm">
          <div class="row-between"><h2 class="section-title">🏆 即時個人積分排行榜</h2><span class="tag">Top ${Math.min(10, lb.length)}</span></div>
          <div class="stack-sm">
            ${lb.slice(0, 10).map((g, i) => `
              <div class="rank-row ${i === 0 ? 'top-1' : i === 1 ? 'top-2' : i === 2 ? 'top-3' : ''}">
                <div class="rank-num">${i + 1}</div>
                <div style="width:40px;height:40px;flex-shrink:0;">${getAvatarSvg(g.Avatar)}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:700;">${esc(g.Name)} ${sideBadgeHtml(g.Side)}</div>
                  <div style="font-size:12px;color:var(--ink-muted);">${esc(g.Title)}・${(g.Badges || []).length} 枚徽章</div>
                </div>
                <div style="font-family:var(--font-serif);font-weight:700;font-size:19px;color:var(--rose-deep);">${g.Points} <span style="font-size:11px;">pts</span></div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    bindCheerButton(root, guest);
    root.querySelectorAll('.complete-quest-btn').forEach(btn => {
      btn.onclick = () => openQuestSubmitModal(quests.find(item => item.QuestId === btn.dataset.qid), guest);
    });
  }

  function openQuestSubmitModal(quest, guest) {
    let uploadedBase64 = '';
    openModal(`
      <div class="stack-md">
        <div>
          <span class="tag tag-rose">+${quest.Points} pts・🏅 ${esc(quest.BadgeName)}</span>
          <h3 class="section-title" style="margin-top:8px;">${esc(quest.Title)}</h3>
          <p class="section-desc">${esc(quest.Description)}</p>
        </div>
        ${quest.SecretCode ? `<div class="field"><label>輸入通關密語</label><input id="questSecretInput" class="input" placeholder="請向現場神秘招待索取密語（測試可輸入 LOVE2026）"></div>` : ''}
        ${quest.RequirePhoto ? `<div class="field"><label>上傳任務照片</label><input id="questPhotoInput" type="file" accept="image/*" class="input" style="padding:8px;"><img id="questPhotoPreview" class="hidden" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;margin-top:10px;"></div>` : ''}
        <div class="field"><label>任務心得（選填）</label><input id="questNoteInput" class="input" placeholder="寫一句有趣的小紀錄…"></div>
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
        img.src = uploadedBase64; img.classList.remove('hidden');
      };
    }
    document.getElementById('confirmQuestBtn').onclick = async () => {
      const btn = document.getElementById('confirmQuestBtn');
      btn.disabled = true; btn.textContent = '驗證提交中…';
      try {
        const res = await callApi('completeQuest', {
          guestId: guest.GuestId, questId: quest.QuestId,
          secretCode: document.getElementById('questSecretInput') ? document.getElementById('questSecretInput').value : '',
          photoBase64: uploadedBase64,
          note: document.getElementById('questNoteInput').value
        });
        state.bundle = res.bundle;
        closeModal();
        launchConfetti(40);
        showToast(`任務完成！獲得 +${res.earnedPoints} 分，解鎖「${res.badgeUnlocked}」徽章！`);
        render();
      } catch (err) { showToast(err.message, true); btn.disabled = false; btn.textContent = '確認提交領取點數'; }
    };
  }

  // --- 賓客分頁 3：祝福留言牆 ---
  function renderGuestWallTab(root, guest) {
    const myTable = state.bundle.tables.find(t => t.TableId === guest.TableId);
    const msgs = state.bundle.messages || [];
    let wallPhotoBase64 = '';

    root.innerHTML = `
      <div class="stack-md">
        <section class="card stack-sm">
          <h2 class="section-title">💌 雙向祝福留言牆</h2>
          <p class="section-desc">送出文字祝福或現場自拍，內容將化作浪漫彈幕即時飛上婚禮大螢幕！</p>
          <div class="field" style="margin-top:6px;">
            <textarea id="wallContentInput" class="textarea" maxlength="160" placeholder="寫下對 ${esc(state.bundle.settings.coupleNames)} 的祝福…"></textarea>
          </div>
          <div class="row-between" style="flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm" style="cursor:pointer;">📷 附上現場自拍<input id="wallPhotoFile" type="file" accept="image/*" style="display:none;"></label>
            <button id="sendWallBtn" class="btn btn-primary">✨ 送出祝福上大螢幕</button>
          </div>
          <img id="wallPhotoPreview" class="hidden" style="width:100%;max-height:220px;object-fit:cover;border-radius:14px;">
        </section>

        <section class="stack-sm">
          <div class="row-between"><h3 class="section-title" style="font-size:18px;">現場即時祝福（${msgs.length}）</h3><button class="btn btn-outline btn-sm" id="refreshWallBtn">重新整理</button></div>
          ${msgs.map(m => `
            <article class="card" style="padding:16px;">
              <div class="row-between" style="margin-bottom:6px;">
                <div><strong>${esc(m.GuestName)}</strong> ${m.TableName ? `<span class="tag tag-rose" style="margin-left:6px;">${esc(m.TableName)}</span>` : ''}</div>
                <span style="font-size:12px;color:var(--ink-muted);">${fmtTime(m.Timestamp)}</span>
              </div>
              <div style="font-size:15.5px;line-height:1.65;">${esc(m.Content)}</div>
              ${m.PhotoUrl ? `<img src="${esc(m.PhotoUrl)}" style="width:100%;max-height:260px;object-fit:cover;border-radius:14px;margin-top:10px;">` : ''}
            </article>
          `).join('')}
        </section>
      </div>
    `;
    document.getElementById('wallPhotoFile').onchange = async e => {
      if (!e.target.files[0]) return;
      wallPhotoBase64 = await compressImageFile(e.target.files[0], 720);
      const p = document.getElementById('wallPhotoPreview'); p.src = wallPhotoBase64; p.classList.remove('hidden');
    };
    document.getElementById('refreshWallBtn').onclick = () => refreshGuestBundle(false);
    document.getElementById('sendWallBtn').onclick = async () => {
      const content = document.getElementById('wallContentInput').value.trim();
      if (!content) return showToast('請先寫下對新人的祝福！', true);
      const btn = document.getElementById('sendWallBtn'); btn.disabled = true; btn.textContent = '發送中…';
      try {
        const res = await callApi('postWallMessage', { guestId: guest.GuestId, guestName: guest.Name, tableName: myTable ? myTable.TableName : '', content, photoBase64: wallPhotoBase64 });
        state.bundle = res.bundle;
        launchConfetti(28);
        showToast('祝福已飛上大螢幕！💕');
        render();
      } catch (err) { showToast(err.message, true); btn.disabled = false; btn.textContent = '✨ 送出祝福上大螢幕'; }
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
          <div style="font-size:46px;margin-bottom:8px;">⚡</div>
          <h2 class="section-title">張琮岱 ♥ 廖美雅・快問快答準備中</h2>
          <p class="section-desc" style="max-width:420px;margin:8px auto 16px;">共 ${qz.totalQuestions} 題新人獨家甜蜜考題！免下載 App，主持人開題後立即搶答，答對越快分數越高！</p>
          <div class="row-wrap" style="justify-content:center;">
            <button class="btn btn-outline btn-sm" id="syncQuizBtn">同步題目狀態</button>
            ${!isLiveBackend() ? '<button class="btn btn-primary btn-sm" id="quickDemoStartQuizBtn">▶ 彩排試玩：開始第 1 題</button>' : ''}
          </div>
        </div>`;
    } else if (qz.state === 'FINISHED') {
      contentHtml = `
        <div class="card stack-md" style="text-align:center;">
          <div><div style="font-size:44px;">🏆</div><h2 class="section-title" style="margin-top:6px;">最懂琮岱與美雅的朋友・榮耀榜</h2></div>
          <div class="stack-sm" style="text-align:left;">
            ${(qz.quizLeaderboard || []).length ? qz.quizLeaderboard.map((r, i) => `
              <div class="rank-row ${i === 0 ? 'top-1' : i === 1 ? 'top-2' : i === 2 ? 'top-3' : ''}">
                <div class="rank-num">${i + 1}</div>
                <div style="flex:1;font-weight:700;">${esc(r.GuestName)} <span style="font-size:12px;color:var(--ink-muted);font-weight:400;">答對 ${r.CorrectCount} 題</span></div>
                <div style="font-family:var(--font-serif);font-weight:700;color:var(--rose-deep);">${r.QuizScore} 分</div>
              </div>
            `).join('') : '<div style="text-align:center;color:var(--ink-muted);">尚無作答紀錄</div>'}
          </div>
        </div>`;
    } else if (q) {
      const answered = Boolean(qz.myAnswer);
      const isReveal = qz.state === 'REVEAL';
      const remainSec = Math.max(0, q.TimeLimitSec - Math.max(0, Math.floor((Date.now() - qz.startedAtMs) / 1000)));
      contentHtml = `
        <div class="card stack-md">
          <div class="row-between">
            <span class="tag">第 ${q.QuestionIndex} / ${qz.totalQuestions} 題</span>
            <span class="tag ${isReveal ? 'tag-sage' : 'tag-rose'}">${isReveal ? '答案揭曉' : '倒數 ' + remainSec + ' 秒'}</span>
          </div>
          <h2 class="section-title" style="font-size:22px;line-height:1.45;">${esc(q.Question)}</h2>
          <div class="quiz-options-grid">
            ${q.Options.map((opt, idx) => {
              let cls = `quiz-opt-btn quiz-opt-${idx}`;
              if (answered && qz.myAnswer.SelectedIndex === idx) cls += ' selected';
              if (isReveal) cls += (idx === q.CorrectIndex ? ' correct' : ' wrong');
              return `<button class="${cls}" data-opt="${idx}" ${answered || isReveal ? 'disabled' : ''}><span class="quiz-letter">${letters[idx]}</span><span>${esc(opt)}</span></button>`;
            }).join('')}
          </div>
          ${answered ? `<div class="card-subtle" style="text-align:center;">${isReveal ? (qz.myAnswer.IsCorrect ? `<strong style="color:var(--sage-main);font-size:16px;">🎉 答對了！獲得 +${qz.myAnswer.Score} 積分</strong>` : `<strong style="color:var(--rose-deep);font-size:16px;">正確答案是 ${letters[q.CorrectIndex]}</strong>`) : `<strong>已鎖定選項 ${letters[qz.myAnswer.SelectedIndex]}，請看大螢幕等待揭曉！</strong>`}</div>` : ''}
          ${isReveal && q.Story ? `<div class="welcome-letter"><div style="font-size:12px;font-weight:700;color:var(--rose-deep);margin-bottom:4px;">💕 新人小故事揭秘</div><p>${esc(q.Story)}</p></div>` : ''}
        </div>`;
    }
    root.innerHTML = `<div class="stack-md">${contentHtml}</div>`;
    const syncBtn = document.getElementById('syncQuizBtn');
    if (syncBtn) syncBtn.onclick = () => refreshGuestBundle(false);
    const demoStart = document.getElementById('quickDemoStartQuizBtn');
    if (demoStart) demoStart.onclick = async () => { await callApi('hostControlQuiz', { password: 'admin2026', action: 'START_QUESTION', questionIndex: 1 }); refreshGuestBundle(false); };
    root.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.onclick = async () => {
        const chosenIdx = Number(btn.dataset.opt);
        const allBtns = root.querySelectorAll('.quiz-opt-btn');
        allBtns.forEach(b => { b.disabled = true; });
        const origHtml = btn.innerHTML;
        btn.innerHTML = `<span class="quiz-letter">${letters[chosenIdx]}</span><span>⚡ 送出答案中…</span>`;
        let lastErr = null;
        for (let attempt = 0; attempt < 4; attempt++) {
          try {
            const res = await callApi('submitQuizAnswer', { guestId: guest.GuestId, guestName: guest.Name, selectedIndex: chosenIdx });
            if (res.quiz) {
              state.bundle.quiz = res.quiz;
            } else {
              state.bundle.quiz.myAnswer = res.myAnswer || { SelectedIndex: chosenIdx, IsCorrect: Boolean(res.isCorrect), Score: Number(res.score || 0) };
              state.bundle.quiz.answeredCount = Number(state.bundle.quiz.answeredCount || 0) + 1;
            }
            writeSwr('bundle', state.bundle, false);
            showToast('答案已鎖定！⚡');
            renderGuestQuizTab(root, guest);
            return;
          } catch (err) {
            lastErr = err;
            const msg = String(err && err.message ? err.message : err);
            if (msg.includes('已經送出') || msg.includes('尚未開放') || msg.includes('請先完成報到')) break;
            await new Promise(r => setTimeout(r, 350 + attempt * 350 + Math.floor(Math.random() * 450)));
          }
        }
        showToast((lastErr && lastErr.message) || '現場同時搶答人數較多，請再點擊一次！', true);
        btn.innerHTML = origHtml;
        allBtns.forEach(b => { b.disabled = false; });
      };
    });
  }

  // --- 賓客分頁 5：專屬拍貼機濾鏡 ---
  function renderGuestBoothTab(root, guest) {
    const photos = state.bundle.photos || [];
    const frames = [{ id: 'champagne', name: '🌹 雜誌封面' }, { id: 'polaroid', name: '🌸 浪漫拍立得' }, { id: 'film', name: '🎞️ 復古底片' }, { id: 'floral', name: '💐 花藝喜帖' }];
    root.innerHTML = `
      <div class="stack-md">
        <section class="card stack-md">
          <div><h2 class="section-title">📸 專屬婚禮拍貼機</h2><p class="section-desc">挑選 4 款張琮岱 ♥ 廖美雅限定相框，拍完可立即下載保存並一鍵上傳共享雲端相簿（+80 積分）！</p></div>
          <div class="booth-stage">
            <div class="booth-canvas-wrap"><video id="boothVideo" autoplay playsinline muted></video><canvas id="boothCanvas" width="720" height="960"></canvas></div>
            <div class="frame-selector">${frames.map(f => `<button class="frame-chip ${state.boothFrame === f.id ? 'active' : ''}" data-frame="${f.id}">${f.name}</button>`).join('')}</div>
            <div class="field" style="width:100%;margin-bottom:0;"><label>相框紀念文字</label><input id="boothCaptionInput" class="input" maxlength="32" value="${esc(state.boothCaption)}"></div>
            <div class="row-wrap" style="justify-content:center;width:100%;">
              <button class="btn btn-outline btn-sm" id="boothCameraBtn">${state.boothCameraOn ? '📸 立即快門拍照' : '🎥 開啟自拍鏡頭'}</button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer;">🖼️ 挑選相簿照片<input id="boothFileInput" type="file" accept="image/*" style="display:none;"></label>
              <button class="btn btn-outline btn-sm" id="boothDemoSceneBtn">✨ 套用示範合影</button>
            </div>
            <div class="grid-2" style="width:100%;">
              <button class="btn btn-dark" id="boothDownloadBtn">⬇️ 下載拍貼保存</button>
              <button class="btn btn-primary" id="boothUploadBtn">☁️ 上傳共享雲端相簿</button>
            </div>
          </div>
        </section>
        <section class="card stack-sm">
          <div class="row-between"><h3 class="section-title" style="font-size:18px;">婚禮共享雲端相簿（${photos.length}）</h3>${state.bundle.settings.driveFolderUrl ? `<a class="btn btn-outline btn-sm" target="_blank" href="${esc(state.bundle.settings.driveFolderUrl)}">開啟 Google Drive</a>` : ''}</div>
          ${photos.length ? `<div class="album-grid">${photos.map(p => `<div class="album-item"><img src="${esc(p.ThumbUrl)}" alt="婚禮拍貼"><div class="album-caption">${esc(p.GuestName)}・${fmtTime(p.Timestamp)}</div></div>`).join('')}</div>` : '<div style="text-align:center;color:var(--ink-muted);padding:18px;">搶先成為第一位上傳側拍美照的賓客吧！</div>'}
        </section>
      </div>
    `;
    root.querySelectorAll('.frame-chip').forEach(btn => {
      btn.onclick = () => { state.boothFrame = btn.dataset.frame; root.querySelectorAll('.frame-chip').forEach(b => b.classList.toggle('active', b.dataset.frame === state.boothFrame)); drawPhotoBoothCanvas(); };
    });
    document.getElementById('boothCaptionInput').oninput = e => { state.boothCaption = e.target.value; drawPhotoBoothCanvas(); };
    document.getElementById('boothFileInput').onchange = e => {
      if (!e.target.files[0]) return;
      stopBoothCamera();
      const reader = new FileReader();
      reader.onload = () => { const img = new Image(); img.onload = () => { state.boothSourceImg = img; drawPhotoBoothCanvas(); }; img.src = reader.result; };
      reader.readAsDataURL(e.target.files[0]);
    };
    document.getElementById('boothDemoSceneBtn').onclick = () => { stopBoothCamera(); state.boothSourceImg = null; drawPhotoBoothCanvas(); };
    document.getElementById('boothCameraBtn').onclick = async () => {
      const video = document.getElementById('boothVideo');
      if (state.boothCameraOn) {
        const snap = document.createElement('canvas'); snap.width = video.videoWidth || 720; snap.height = video.videoHeight || 960;
        snap.getContext('2d').drawImage(video, 0, 0, snap.width, snap.height);
        const img = new Image();
        img.onload = () => { state.boothSourceImg = img; stopBoothCamera(); document.getElementById('boothCameraBtn').textContent = '🎥 重新開啟鏡頭'; drawPhotoBoothCanvas(); showToast('咔嚓！美照已完成 ✨'); };
        img.src = snap.toDataURL('image/jpeg', 0.9);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        state.boothStream = stream; state.boothCameraOn = true; video.srcObject = stream; await video.play();
        document.getElementById('boothCameraBtn').textContent = '📸 立即快門拍照';
        const loop = () => { if (!state.boothCameraOn) return; drawPhotoBoothCanvas(video); requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      } catch (err) { showToast('無法開啟鏡頭，請改點「挑選相簿照片」或「套用示範合影」', true); }
    };
    document.getElementById('boothDownloadBtn').onclick = () => {
      const a = document.createElement('a'); a.download = `Wedding_${state.boothFrame}_${Date.now()}.jpg`;
      a.href = document.getElementById('boothCanvas').toDataURL('image/jpeg', 0.92); a.click();
      showToast('已下載高畫質拍貼照片！');
    };
    document.getElementById('boothUploadBtn').onclick = async () => {
      const btn = document.getElementById('boothUploadBtn'); btn.disabled = true; btn.textContent = '上傳雲端中…';
      try {
        const res = await callApi('uploadPhotoBoothImage', { guestId: guest.GuestId, guestName: guest.Name, frameStyle: state.boothFrame, imageBase64: document.getElementById('boothCanvas').toDataURL('image/jpeg', 0.82) });
        state.bundle.photos = res.photos;
        launchConfetti(36);
        showToast('已上傳至共享雲端相簿！獲得 +80 積分 ☁️');
        renderGuestBoothTab(root, guest);
      } catch (err) { showToast(err.message, true); btn.disabled = false; btn.textContent = '☁️ 上傳共享雲端相簿'; }
    };
    drawPhotoBoothCanvas();
  }

  function stopBoothCamera() {
    state.boothCameraOn = false;
    if (state.boothStream) { state.boothStream.getTracks().forEach(t => t.stop()); state.boothStream = null; }
  }
  function drawCoverMedia(ctx, media, x, y, w, h) {
    const mw = media.videoWidth || media.width, mh = media.videoHeight || media.height;
    if (!mw || !mh) return;
    const scale = Math.max(w / mw, h / mh), sw = w / scale, sh = h / scale;
    ctx.drawImage(media, (mw - sw) / 2, (mh - sh) / 2, sw, sh, x, y, w, h);
  }
  function drawRomanticPlaceholderScene(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#7B93AC'); grad.addColorStop(0.5, '#A996A8'); grad.addColorStop(1, '#CE9FA9');
    ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
    [[0.18, 0.22, 54], [0.82, 0.18, 66], [0.74, 0.38, 38], [0.28, 0.44, 42]].forEach(([lx, ly, r]) => {
      const rg = ctx.createRadialGradient(x + w * lx, y + h * ly, 2, x + w * lx, y + h * ly, r);
      rg.addColorStop(0, 'rgba(255, 250, 252, 0.56)'); rg.addColorStop(1, 'rgba(255, 250, 252, 0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x + w * lx, y + h * ly, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.save(); ctx.translate(x + w / 2, y + h * 0.56);
    ctx.strokeStyle = 'rgba(255,252,253,0.92)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-66, -70); ctx.lineTo(-42, 10); ctx.lineTo(-18, -70); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-42, 10); ctx.lineTo(-42, 74); ctx.moveTo(-62, 74); ctx.lineTo(-22, 74); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -70); ctx.lineTo(42, 10); ctx.lineTo(66, -70); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, 10); ctx.lineTo(42, 74); ctx.moveTo(22, 74); ctx.lineTo(62, 74); ctx.stroke();
    ctx.fillStyle = '#F7EFE6';
    ctx.font = '700 32px "Rounded Mgen+", Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('CHEERS TO LOVE ♥', 0, 128);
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
      ctx.fillStyle = '#2F3645'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(36, 128, W - 72, H - 256); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 36, 128, W - 72, H - 256); else drawRomanticPlaceholderScene(ctx, 36, 128, W - 72, H - 256);
      ctx.restore();
      ctx.strokeStyle = '#E4BEC7'; ctx.lineWidth = 3; ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.fillStyle = '#B7D0E6'; ctx.textAlign = 'center'; ctx.font = '700 38px "Rounded Mgen+", Georgia, serif';
      ctx.fillText('THE WEDDING DAY', W / 2, 86);
      ctx.font = '700 30px "Rounded Mgen+", sans-serif'; ctx.fillStyle = '#F8F4F6';
      ctx.fillText(s.coupleNames, W / 2, H - 72);
      ctx.font = '500 20px "Rounded Mgen+", sans-serif'; ctx.fillStyle = '#E8B8C4';
      ctx.fillText(`${s.weddingDate}  ♥  ${state.boothCaption}`, W / 2, H - 40);
    } else if (frame === 'polaroid') {
      ctx.fillStyle = '#FAF7F9'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(46, 54, W - 92, H - 250); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 46, 54, W - 92, H - 250); else drawRomanticPlaceholderScene(ctx, 46, 54, W - 92, H - 250);
      ctx.restore();
      ctx.strokeStyle = '#BFD4E6'; ctx.lineWidth = 3; ctx.strokeRect(46, 54, W - 92, H - 250);
      ctx.fillStyle = '#4A434B'; ctx.textAlign = 'center'; ctx.font = '700 32px "Rounded Mgen+", sans-serif';
      ctx.fillText(state.boothCaption || s.coupleNames, W / 2, H - 116);
      ctx.font = '600 21px "Rounded Mgen+", sans-serif'; ctx.fillStyle = '#A46E7B';
      ctx.fillText(`${s.coupleNames}  ♥  ${s.weddingDate}`, W / 2, H - 68);
    } else if (frame === 'film') {
      ctx.fillStyle = '#252934'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#3C4252';
      for (let py = 30; py < H - 30; py += 58) { ctx.fillRect(16, py, 24, 34); ctx.fillRect(W - 40, py, 24, 34); }
      ctx.save(); ctx.beginPath(); ctx.rect(62, 64, W - 124, H - 178); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 62, 64, W - 124, H - 178); else drawRomanticPlaceholderScene(ctx, 62, 64, W - 124, H - 178);
      ctx.fillStyle = 'rgba(201, 168, 184, 0.14)'; ctx.fillRect(62, 64, W - 124, H - 178);
      ctx.restore();
      ctx.fillStyle = '#EED9BE'; ctx.font = '700 26px monospace'; ctx.textAlign = 'right';
      ctx.fillText(s.weddingDate.replace(/-/g, ' . '), W - 78, H - 134);
      ctx.textAlign = 'center'; ctx.fillStyle = '#EAEFF5'; ctx.font = '700 24px "Rounded Mgen+", sans-serif';
      ctx.fillText(`${s.coupleNames} — ${state.boothCaption}`, W / 2, H - 52);
    } else {
      ctx.fillStyle = '#F5EEF1'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(54, 110, W - 108, H - 250); ctx.clip();
      if (media) drawCoverMedia(ctx, media, 54, 110, W - 108, H - 250); else drawRomanticPlaceholderScene(ctx, 54, 110, W - 108, H - 250);
      ctx.restore();
      ctx.strokeStyle = '#C993A0'; ctx.lineWidth = 3; ctx.strokeRect(32, 32, W - 64, H - 64);
      ctx.strokeStyle = '#89A7C2'; ctx.lineWidth = 1.8; ctx.strokeRect(42, 42, W - 84, H - 84);
      ctx.fillStyle = '#89A7C2'; ctx.beginPath(); ctx.arc(W / 2, 74, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFDFD'; ctx.font = '700 18px "Rounded Mgen+", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(s.coupleMonogram, W / 2, 81);
      ctx.fillStyle = '#4A434B'; ctx.font = '700 30px "Rounded Mgen+", sans-serif';
      ctx.fillText(s.coupleNames, W / 2, H - 82);
      ctx.fillStyle = '#62829F'; ctx.font = '600 19px "Rounded Mgen+", sans-serif';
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
              <h2 class="section-title" style="margin-top:8px;">🕰️ 一週年時光膠囊</h2>
              <p class="section-desc">寫下「給一年後張琮岱與廖美雅的一句話」，系統將於明年結婚一週年紀念日自動寄出驚喜信件！</p>
            </div>
            <div class="wax-seal">${esc(s.coupleMonogram)}</div>
          </div>
          <div class="grid-2">
            <div class="field" style="margin-bottom:0;"><label>您的署名</label><input id="capName" class="input" value="${esc(guest.Name)}"></div>
            <div class="field" style="margin-bottom:0;"><label>與新人的關係</label><input id="capRel" class="input" value="${esc(guest.Title)}"></div>
          </div>
          <div class="field" style="margin-bottom:0;"><label>給一年後的 ${esc(s.coupleNames)}</label><textarea id="capMsg" class="textarea" rows="5" placeholder="親愛的琮岱和美雅，一年後的今天過得好嗎？…"></textarea></div>
          <div class="row-between" style="flex-wrap:wrap;">
            <span style="font-size:13px;color:var(--ink-secondary);">目前全場已封存 <strong>${state.bundle.timeCapsuleCount}</strong> 封時光信件</span>
            <button id="sealCapsuleBtn" class="btn btn-rose">🔒 蓋上玫瑰火漆印封存膠囊</button>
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
      btn.disabled = true; btn.textContent = '封存火漆印中…';
      try {
        const res = await callApi('submitTimeCapsule', { guestId: guest.GuestId, guestName, relation, message });
        state.bundle.timeCapsuleCount = res.totalCapsules;
        launchConfetti(42);
        showToast(`時光膠囊已封存！將於 ${res.anniversaryDate} 自動寄給新人 💌`);
        await refreshGuestBundle(false);
      } catch (err) { showToast(err.message, true); btn.disabled = false; btn.textContent = '🔒 蓋上玫瑰火漆印封存膠囊'; }
    };
  }

  // ==========================================================================
  // 8. 紅毯大螢幕連動 (酒紅玫瑰金舞台 + 男女方聲勢大比拚專頁)
  // ==========================================================================
  function normalizeSlideUrl(raw) {
    const u = String(raw || '').trim();
    if (!u) return '';
    const m = u.match(/drive\.google\.com\/file\/d\/([^/]+)/) || u.match(/drive\.google\.com\/open\?id=([^&]+)/);
    if (m && m[1]) return `https://lh3.googleusercontent.com/d/${m[1]}=w1920`;
    return u;
  }

  function getSlideshowItems(feed) {
    const items = [];
    (state.slideshow.localUrls || []).forEach((u, i) => items.push({ type: 'image', url: u, caption: `張琮岱 ♥ 廖美雅・婚紗寫真 ${i + 1}` }));
    const cloudRaw = (feed && feed.settings && feed.settings.weddingSlides) ? String(feed.settings.weddingSlides) : '';
    cloudRaw.split(/\r?\n/).map(normalizeSlideUrl).filter(Boolean).forEach((u, i) => {
      items.push({ type: 'image', url: u, caption: `張琮岱 ♥ 廖美雅・精選婚紗照 ${i + 1}` });
    });
    if (items.length === 0) {
      // 尚未載入本機／雲端婚紗照時，自動輪播莫蘭迪婚禮主視覺與賓客拍貼照
      items.push({
        type: 'card',
        script: 'Forever Begins Today',
        title: (feed && feed.settings && feed.settings.coupleNames) || '張琮岱 ♥ 廖美雅',
        sub: ((feed && feed.settings && feed.settings.weddingDate) || '2027-01-09') + ' ・ ' + ((feed && feed.settings && feed.settings.venueName) || '蘭克斯特 Lancaster House'),
        hint: '點擊下方「📂 載入電腦婚紗照」即可秒選多張 4K 婚紗照輪播，同時保留賓客即時祝福彈幕飛越！'
      });
      ((feed && feed.photos) || []).slice(0, 12).forEach(p => {
        if (p.ThumbUrl) items.push({ type: 'image', url: p.ThumbUrl, caption: `📸 賓客現場側拍・${p.GuestName}` });
      });
    }
    return items;
  }

  function updateSlideshowDom(feed) {
    const layer = document.getElementById('slideshowStageLayer');
    const counter = document.getElementById('slideshowCounterChip');
    const checkInChip = document.getElementById('slideshowCheckInChip');
    if (checkInChip && feed) checkInChip.textContent = `✨ 已報到 ${feed.checkedInCount} / ${feed.totalGuestCount} 位`;
    if (!layer) return;

    const items = getSlideshowItems(feed);
    if (!items.length) return;
    const idx = ((state.slideshow.index % items.length) + items.length) % items.length;
    state.slideshow.index = idx;
    const item = items[idx];

    if (counter) counter.textContent = `💍 婚紗照輪播 ${idx + 1} / ${items.length}`;
    if (item.type === 'image') {
      layer.innerHTML = `
        <img class="slideshow-photo-blurbg" src="${esc(item.url)}" alt="">
        <img class="slideshow-photo-contain" src="${esc(item.url)}" alt="${esc(item.caption)}">
      `;
    } else {
      layer.innerHTML = `
        <div class="slideshow-fallback-card">
          <div class="font-script" style="font-size:34px;color:var(--stage-gold);margin-bottom:6px;">${esc(item.script)}</div>
          <h2 style="font-size:clamp(34px,5vw,58px);color:#FFFDFD;margin:0;letter-spacing:0.06em;">${esc(item.title)}</h2>
          <div style="margin-top:14px;padding:7px 20px;border-radius:999px;background:rgba(255,255,255,0.12);border:1px solid rgba(238,217,190,0.4);color:#F3DCE2;font-size:17px;">💍 ${esc(item.sub)}</div>
          <p style="max-width:560px;margin:22px auto 0;font-size:14.5px;color:#D4CEDB;line-height:1.7;">${esc(item.hint)}</p>
        </div>
      `;
    }
  }

  function startSlideshowTimer() {
    if (state.slideshow.timer) { clearInterval(state.slideshow.timer); state.slideshow.timer = null; }
    if (!state.slideshow.playing) return;
    state.slideshow.timer = setInterval(() => {
      if (state.view !== 'screen' || state.screenMode !== 'slideshow' || !state.slideshow.playing) return;
      const items = getSlideshowItems(state.screenFeed);
      if (items.length <= 1) return;
      state.slideshow.index = (state.slideshow.index + 1) % items.length;
      updateSlideshowDom(state.screenFeed);
    }, (state.slideshow.intervalSec || 7) * 1000);
  }

  async function refreshBigScreen(isFirst) {
    if (state.inFlight.screen) return;
    state.inFlight.screen = true;
    try {
      const feed = await callApi('getBigScreenFeed');
      const prevEmpty = state.seenCheckInTimes.size === 0;
      state.screenFeed = feed;
      writeSwr('screenFeed', feed, false);
      if (feed && feed.settings) applyBrandHeader(feed.settings);
      if (isFirst || prevEmpty) {
        (feed.recentCheckIns || []).forEach(c => state.seenCheckInTimes.add(c.GuestId + '@' + c.CheckInTime));
      } else {
        const newlyArrived = (feed.recentCheckIns || []).find(c => !state.seenCheckInTimes.has(c.GuestId + '@' + c.CheckInTime));
        (feed.recentCheckIns || []).forEach(c => state.seenCheckInTimes.add(c.GuestId + '@' + c.CheckInTime));
        if (newlyArrived) triggerWelcomeSpotlight(newlyArrived);
      }
      if (state.view === 'screen') {
        // 婚紗照輪播模式中僅就地更新報到數與彈幕佇列，絕不重繪 <img> 避免畫面閃爍中斷！
        if (state.screenMode === 'slideshow' && document.getElementById('slideshowStageLayer')) {
          const checkInChip = document.getElementById('slideshowCheckInChip');
          if (checkInChip) checkInChip.textContent = `✨ 已報到 ${feed.checkedInCount} / ${feed.totalGuestCount} 位`;
          state.danmakuQueue = feed.messages || [];
        } else {
          renderBigScreenView();
        }
      }
    } catch (err) {
    } finally {
      state.inFlight.screen = false;
    }
  }

  function triggerWelcomeSpotlight(guestObj) {
    const el = document.getElementById('welcomeSpotlight');
    const sideText = guestObj.Side === 'bride' ? '👰 女方親友（美雅戰隊）' : '🤵 男方親友（琮岱戰隊）';
    el.innerHTML = `
      <div class="welcome-spotlight-card">
        <div class="font-script" style="font-size:28px;color:var(--stage-gold);margin-bottom:8px;">Red Carpet Welcome ✨</div>
        <div style="width:120px;height:120px;margin:0 auto 16px;" class="float-gentle">${getAvatarSvg(guestObj.Avatar)}</div>
        <div class="row-wrap" style="justify-content:center;margin-bottom:10px;">
          <span class="tag" style="background:${guestObj.Side === 'bride' ? '#CA92A0' : '#7E9FBD'};color:#FFF;font-size:14px;padding:6px 16px;">${sideText}</span>
          <span class="tag" style="background:rgba(238,217,190,0.22);color:#EED9BE;font-size:14px;padding:6px 16px;">✨ ${esc(guestObj.Title)} ✨</span>
        </div>
        <div style="font-family:var(--font-serif);font-size:clamp(34px,6vw,52px);font-weight:700;color:#FFFDFD;margin:10px 0 8px;">歡迎 ${esc(guestObj.Name)} 蒞臨！</div>
        <div style="font-size:18px;color:#E8C9D2;">專屬席次：${esc(guestObj.TableId)}・${esc(guestObj.TableName)}</div>
      </div>
    `;
    el.classList.remove('hidden');
    launchConfetti(60);
    if (state.spotlightTimer) clearTimeout(state.spotlightTimer);
    state.spotlightTimer = setTimeout(() => el.classList.add('hidden'), 5000);
    el.onclick = () => el.classList.add('hidden');
  }

  function renderBigScreenView() {
    const root = document.getElementById('appRoot');
    const feed = state.screenFeed || (state.bundle ? {
      settings: state.bundle.settings,
      checkedInCount: state.bundle.guests.filter(g => g.CheckedIn).length,
      totalGuestCount: state.bundle.guests.length,
      recentCheckIns: state.bundle.guests.filter(g => g.CheckedIn),
      messages: state.bundle.messages,
      leaderboard: state.bundle.leaderboard,
      teamBattle: state.bundle.teamBattle,
      photos: state.bundle.photos,
      quiz: state.bundle.quiz
    } : null);
    if (!feed) {
      root.innerHTML = '<div class="stage-card" style="text-align:center;padding:56px;color:#F2E4EC;">✨ 正在連線紅毯大螢幕即時動態…</div>';
      return;
    }
    const tb = feed.teamBattle || (state.bundle && state.bundle.teamBattle);
    const mode = state.screenMode;
    document.body.classList.toggle('theater-fullscreen', mode === 'slideshow' && Boolean(state.slideshow.theaterMode));
    let bodyHtml = '';

    if (mode === 'slideshow') {
      const ss = state.slideshow;
      bodyHtml = `
        <div class="slideshow-theater" id="slideshowTheater">
          <div class="slideshow-stage-layer" id="slideshowStageLayer"></div>
          <div class="slideshow-vignette"></div>
          <div class="slideshow-danmaku-layer ${ss.showDanmaku ? '' : 'hidden'}" id="danmakuStage"></div>

          <div class="slideshow-top-badge">
            <span class="slideshow-pill-chip" id="slideshowCounterChip">💍 婚紗照輪播</span>
            <span class="slideshow-pill-chip" id="slideshowCheckInChip">✨ 已報到 ${feed.checkedInCount} / ${feed.totalGuestCount} 位</span>
          </div>

          <div class="slideshow-hud">
            <div class="row-wrap" style="gap:6px;">
              <label class="stage-tab" style="cursor:pointer;background:rgba(201,147,160,0.38);border-color:#E8B8C4;">
                📂 載入電腦婚紗照（支援多選）
                <input id="slideshowLocalFiles" type="file" accept="image/*" multiple style="display:none;">
              </label>
              <button class="stage-tab" id="ssPrevBtn">⏮ 上一張</button>
              <button class="stage-tab" id="ssPlayBtn">${ss.playing ? '⏸ 暫停輪播' : '▶ 繼續輪播'}</button>
              <button class="stage-tab" id="ssNextBtn">⏭ 下一張</button>
            </div>
            <div class="row-wrap" style="gap:6px;">
              <button class="stage-tab" id="ssSpeedBtn">⏱ ${ss.intervalSec} 秒／張</button>
              <button class="stage-tab ${ss.showDanmaku ? 'active' : ''}" id="ssDanmakuToggleBtn">💬 即時彈幕：${ss.showDanmaku ? '開啟' : '隱藏'}</button>
              <button class="stage-tab ${ss.theaterMode ? 'active' : ''}" id="ssTheaterBtn">${ss.theaterMode ? '↙ 退出純淨全螢幕' : '🎬 純淨全螢幕投影'}</button>
            </div>
          </div>
        </div>
      `;
    } else if (mode === 'battle' && tb) {
      bodyHtml = `
        <div class="stage-card stack-lg" style="padding:32px;">
          <div style="text-align:center;">
            <div class="font-script" style="font-size:30px;color:var(--stage-gold);">Team Groom vs Team Bride</div>
            <h2 style="margin:4px 0 0;font-size:38px;color:#FFFDFD;">🔥 男女方親友聲勢大比拚</h2>
            <p style="color:#D8D2DD;margin-top:6px;">報到、完成尋寶任務、手機集氣應援，全都會即時灌注陣營總聲勢！</p>
          </div>

          <div class="battle-tug-track" style="height:44px;">
            <div class="battle-tug-groom" style="width:${Math.max(18, Math.min(82, tb.groom.percent))}%;font-size:18px;padding-left:20px;">🤵 男方 ${tb.groom.percent}%</div>
            <div class="battle-tug-bride" style="width:${Math.max(18, Math.min(82, tb.bride.percent))}%;font-size:18px;padding-right:20px;">${tb.bride.percent}% 女方 👰</div>
            <div class="battle-vs-badge" style="width:48px;height:48px;font-size:16px;">VS</div>
          </div>

          <div class="grid-2">
            <div style="padding:26px;border-radius:24px;background:rgba(137,167,194,0.2);border:2px solid #9CB9D4;text-align:center;">
              <div style="font-size:22px;font-weight:700;color:#C4D9EC;">🤵 男方親友・${esc(tb.groomName)}戰隊 ${tb.leading === 'groom' ? '👑' : ''}</div>
              <div style="font-family:var(--font-serif);font-size:58px;font-weight:700;color:#FFFDFD;line-height:1.1;margin:10px 0;">${tb.groom.totalScore.toLocaleString()}</div>
              <div style="font-size:15px;color:#D6E5F3;">已報到 ${tb.groom.checkedInCount} 人 ｜ 任務 ${tb.groom.questPoints} 分 ｜ 現場集氣 ${tb.groom.cheerPoints}</div>
              ${tb.groom.mvp ? `
                <div style="margin-top:16px;display:inline-flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,0.12);">
                  <div style="width:36px;height:36px;">${getAvatarSvg(tb.groom.mvp.Avatar)}</div>
                  <span style="color:#FFF;">男方 MVP：<strong>${esc(tb.groom.mvp.Name)}</strong> (${tb.groom.mvp.Points} pts)</span>
                </div>` : ''}
            </div>
            <div style="padding:26px;border-radius:24px;background:rgba(201,147,160,0.22);border:2px solid #DFB2BE;text-align:center;">
              <div style="font-size:22px;font-weight:700;color:#ECC4CE;">👰 女方親友・${esc(tb.brideName)}戰隊 ${tb.leading === 'bride' ? '👑' : ''}</div>
              <div style="font-family:var(--font-serif);font-size:58px;font-weight:700;color:#FFFDFD;line-height:1.1;margin:10px 0;">${tb.bride.totalScore.toLocaleString()}</div>
              <div style="font-size:15px;color:#F3DCE2;">已報到 ${tb.bride.checkedInCount} 人 ｜ 任務 ${tb.bride.questPoints} 分 ｜ 現場集氣 ${tb.bride.cheerPoints}</div>
              ${tb.bride.mvp ? `
                <div style="margin-top:16px;display:inline-flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,0.12);">
                  <div style="width:36px;height:36px;">${getAvatarSvg(tb.bride.mvp.Avatar)}</div>
                  <span style="color:#FFF;">女方 MVP：<strong>${esc(tb.bride.mvp.Name)}</strong> (${tb.bride.mvp.Points} pts)</span>
                </div>` : ''}
            </div>
          </div>
        </div>
      `;
    } else if (mode === 'welcome') {
      bodyHtml = `
        ${tb ? `
          <div class="stage-card" style="padding:14px 20px;margin-bottom:16px;">
            <div class="row-between" style="font-size:14px;margin-bottom:6px;">
              <strong style="color:#9FC9FF;">🤵 男方（${esc(tb.groomName)}隊） ${tb.groom.totalScore.toLocaleString()}</strong>
              <span style="color:var(--stage-gold);font-weight:700;">🔥 即時男女方聲勢比拚</span>
              <strong style="color:#FFB6C6;">${tb.bride.totalScore.toLocaleString()} 女方（${esc(tb.brideName)}隊） 👰</strong>
            </div>
            <div class="battle-tug-track" style="height:20px;margin:0;">
              <div class="battle-tug-groom" style="width:${Math.max(18, Math.min(82, tb.groom.percent))}%">${tb.groom.percent}%</div>
              <div class="battle-tug-bride" style="width:${Math.max(18, Math.min(82, tb.bride.percent))}%">${tb.bride.percent}%</div>
              <div class="battle-vs-badge" style="width:26px;height:26px;font-size:10px;">VS</div>
            </div>
          </div>` : ''}

        <div class="danmaku-stage" id="danmakuStage">
          <div style="position:absolute;top:14px;left:18px;font-size:12.5px;letter-spacing:0.12em;color:var(--stage-gold);">LIVE BLESSING DANMAKU・即時浪漫彈幕</div>
          <div style="position:absolute;bottom:14px;right:18px;font-size:12.5px;color:#E6BECA;">已報到賓客 ${feed.checkedInCount} / ${feed.totalGuestCount} 位</div>
        </div>

        <div class="grid-2" style="grid-template-columns: 2fr 1fr;">
          <div class="stage-card">
            <h3 style="margin:0 0 14px;color:var(--stage-gold);font-size:20px;">💌 賓客祝福瀑布流</h3>
            <div class="waterfall-grid">
              ${(feed.messages || []).slice(0, 8).map(m => `
                <div class="stage-msg-card">
                  <div class="row-between"><strong style="color:#FFF6F8;">${esc(m.GuestName)}</strong><span style="font-size:11.5px;color:#D4A8B7;">${esc(m.TableName || fmtTime(m.Timestamp))}</span></div>
                  <div style="font-size:15px;color:#FBEBEF;line-height:1.6;">${esc(m.Content)}</div>
                  ${m.PhotoUrl ? `<img src="${esc(m.PhotoUrl)}" alt="賓客自拍">` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="stage-card">
            <h3 style="margin:0 0 14px;color:var(--stage-gold);font-size:20px;">✨ 最新紅毯報到</h3>
            <div class="stack-sm">
              ${(feed.recentCheckIns || []).slice(0, 6).map(c => `
                <div style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid var(--stage-border);">
                  <div style="width:44px;height:44px;flex-shrink:0;">${getAvatarSvg(c.Avatar)}</div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;color:#FFFDFD;">${esc(c.Name)} <span style="font-size:11px;padding:2px 7px;border-radius:99px;background:${c.Side === 'bride' ? '#CA92A0' : '#7E9FBD'};color:#FFF;">${c.Side === 'bride' ? '女方' : '男方'}</span></div>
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
            <div><div class="font-script" style="font-size:22px;color:var(--stage-gold);">Live Quest Leaderboard</div><h2 style="margin:2px 0 0;font-size:30px;color:#FFFDFD;">🏆 全場婚禮闖關即時排行榜</h2></div>
            <div style="font-size:14px;color:#F0C8D4;">二次進場將從前幾名頒發新人特別大獎！</div>
          </div>
          <div class="grid-2">
            ${top.slice(0, 10).map((g, i) => `
              <div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;background:${i < 3 ? 'rgba(248,211,154,0.16)' : 'rgba(255,255,255,0.05)'};border:1.5px solid ${i < 3 ? 'rgba(248,211,154,0.55)' : 'var(--stage-border)'};">
                <div style="width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:16px;background:${i === 0 ? '#F8D39A' : i === 1 ? '#FF9EB4' : i === 2 ? '#E5A372' : '#4E2232'};color:${i < 3 ? '#2A1018' : '#F3D4DE'};">${i + 1}</div>
                <div style="width:48px;height:48px;">${getAvatarSvg(g.Avatar)}</div>
                <div style="flex:1;">
                  <div style="font-size:18px;font-weight:700;color:#FFFDFD;">${esc(g.Name)} <span style="font-size:11px;padding:2px 8px;border-radius:99px;background:${g.Side === 'bride' ? '#CA92A0' : '#7E9FBD'};">${g.Side === 'bride' ? '女方' : '男方'}</span></div>
                  <div style="font-size:12.5px;color:#E2BECA;">${esc(g.Title)}・${(g.Badges || []).length} 枚徽章</div>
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
              <h2 style="font-size:36px;color:#FFFDFD;margin:0;">張琮岱 ♥ 廖美雅・新人故事快問快答</h2>
              <p style="font-size:18px;color:#F0C8D4;margin-top:10px;">請賓客打開手機切換至「快答」分頁，角逐「最懂新人的朋友」！</p>
            </div>
          ` : qz.state === 'FINISHED' ? `
            <div style="text-align:center;">
              <div style="font-size:48px;">👑</div>
              <h2 style="font-size:36px;color:var(--stage-gold);margin:8px 0 22px;">最懂新人的朋友・榮耀榜</h2>
              <div class="grid-3">
                ${(qz.quizLeaderboard || []).slice(0, 3).map((r, i) => `
                  <div style="padding:26px 18px;border-radius:22px;background:rgba(248,211,154,0.14);border:1.5px solid var(--stage-gold);">
                    <div style="font-size:32px;">${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</div>
                    <div style="font-family:var(--font-serif);font-size:26px;font-weight:700;color:#FFFDFD;margin-top:8px;">${esc(r.GuestName)}</div>
                    <div style="font-size:22px;color:var(--stage-gold);margin-top:6px;">${r.QuizScore} 分</div>
                    <div style="font-size:13px;color:#E6C2CE;">答對 ${r.CorrectCount} 題</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : q ? `
            <div class="row-between">
              <span class="tag" style="background:rgba(248,211,154,0.22);color:var(--stage-gold);font-size:14px;">第 ${q.QuestionIndex} / ${qz.totalQuestions} 題</span>
              <span style="font-size:16px;color:#FAD5A0;">目前已有 <strong>${qz.answeredCount}</strong> 位賓客作答</span>
            </div>
            <h2 style="font-size:clamp(26px,3.8vw,40px);color:#FFFDFD;margin:0;line-height:1.35;">${esc(q.Question)}</h2>
            <div class="grid-2">
              ${q.Options.map((opt, idx) => {
                const count = (qz.optionCounts && qz.optionCounts[idx]) || 0;
                const pct = Math.round((count / totalVotes) * 100);
                const isCorrect = qz.state === 'REVEAL' && idx === q.CorrectIndex;
                return `
                  <div style="padding:20px;border-radius:18px;background:${isCorrect ? 'rgba(77,155,118,0.45)' : 'rgba(255,255,255,0.06)'};border:2px solid ${isCorrect ? '#8CE0B4' : 'var(--stage-border)'};">
                    <div class="row-between" style="font-size:20px;font-weight:700;color:#FFFDFD;">
                      <span>${letters[idx]}. ${esc(opt)}</span>
                      ${qz.state === 'REVEAL' ? `<span style="color:var(--stage-gold);">${count} 人 (${pct}%)</span>` : ''}
                    </div>
                    ${qz.state === 'REVEAL' ? `<div class="progress-track" style="margin-top:12px;"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
                  </div>`;
              }).join('')}
            </div>
            ${qz.state === 'REVEAL' && q.Story ? `<div style="padding:18px 22px;border-radius:16px;background:rgba(248,211,154,0.14);border:1.5px solid rgba(248,211,154,0.45);font-size:18px;color:#FFF5E8;">💡 <strong>新人小故事：</strong>${esc(q.Story)}</div>` : ''}
          ` : ''}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="stage-card">
          <h2 style="margin:0 0 16px;color:var(--stage-gold);">📸 共享雲端拍貼相簿牆（${(feed.photos || []).length} 張）</h2>
          ${(feed.photos || []).length ? `<div class="album-grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;">${feed.photos.map(p => `<div style="border-radius:14px;overflow:hidden;border:1.5px solid var(--stage-border);background:#261018;"><img src="${esc(p.ThumbUrl)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;display:block;"><div style="padding:8px 10px;font-size:12.5px;color:#F3CAD6;">${esc(p.GuestName)}</div></div>`).join('')}</div>` : '<div style="text-align:center;color:#D0A4B3;padding:40px;">等待賓客使用手機拍貼機上傳第一張側拍美照…</div>'}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="stage-header">
        <div>
          <div class="font-script" style="font-size:22px;color:var(--stage-gold);line-height:1;">Wedding Main Stage</div>
          <h1 style="margin:2px 0 0;font-size:28px;color:#FFFDFD;">${esc(feed.settings.coupleNames)}・婚禮現場大螢幕</h1>
        </div>
        <div class="stage-mode-tabs">
          <button class="stage-tab ${mode === 'slideshow' ? 'active' : ''}" data-smode="slideshow">💍 婚紗照＋彈幕</button>
          <button class="stage-tab ${mode === 'welcome' ? 'active' : ''}" data-smode="welcome">✨ 迎賓＋彈幕牆</button>
          <button class="stage-tab ${mode === 'battle' ? 'active' : ''}" data-smode="battle">🔥 男女方聲勢大比拚</button>
          <button class="stage-tab ${mode === 'leaderboard' ? 'active' : ''}" data-smode="leaderboard">🏆 積分排行榜</button>
          <button class="stage-tab ${mode === 'quiz' ? 'active' : ''}" data-smode="quiz">⚡ 快問快答</button>
          <button class="stage-tab ${mode === 'photos' ? 'active' : ''}" data-smode="photos">📸 拍貼牆</button>
          <button class="stage-tab" id="testSpotlightBtn">🎬 預覽迎賓動畫</button>
        </div>
      </div>
      ${bodyHtml}
    `;

    root.querySelectorAll('[data-smode]').forEach(btn => {
      btn.onclick = () => {
        state.slideshow.theaterMode = false;
        document.body.classList.remove('theater-fullscreen');
        state.screenMode = btn.dataset.smode;
        renderBigScreenView();
      };
    });
    document.getElementById('testSpotlightBtn').onclick = () => {
      const sample = (feed.recentCheckIns && feed.recentCheckIns[0]) || { Name: '陳沛瑄', Side: 'bride', Title: '彰師英語系1', Avatar: 'cat|flowerCrown|hearts|pearl|rose', TableId: 'T14', TableName: '彰師英語系1' };
      triggerWelcomeSpotlight(sample);
    };

    if (mode === 'slideshow') {
      updateSlideshowDom(feed);
      startSlideshowTimer();
      const fileInput = document.getElementById('slideshowLocalFiles');
      if (fileInput) {
        fileInput.onchange = e => {
          const files = Array.from(e.target.files || []);
          if (!files.length) return;
          (state.slideshow.localUrls || []).forEach(u => { try { URL.revokeObjectURL(u); } catch (err) {} });
          state.slideshow.localUrls = files.map(f => URL.createObjectURL(f));
          state.slideshow.index = 0;
          state.slideshow.playing = true;
          updateSlideshowDom(state.screenFeed || feed);
          startSlideshowTimer();
          showToast(`已載入 ${files.length} 張高畫質婚紗照，同步投影彈幕中！💍`);
        };
      }
      const prevBtn = document.getElementById('ssPrevBtn');
      const nextBtn = document.getElementById('ssNextBtn');
      const playBtn = document.getElementById('ssPlayBtn');
      const speedBtn = document.getElementById('ssSpeedBtn');
      const danmakuBtn = document.getElementById('ssDanmakuToggleBtn');
      const theaterBtn = document.getElementById('ssTheaterBtn');
      if (prevBtn) prevBtn.onclick = () => { state.slideshow.index -= 1; updateSlideshowDom(state.screenFeed || feed); };
      if (nextBtn) nextBtn.onclick = () => { state.slideshow.index += 1; updateSlideshowDom(state.screenFeed || feed); };
      if (playBtn) playBtn.onclick = () => { state.slideshow.playing = !state.slideshow.playing; playBtn.textContent = state.slideshow.playing ? '⏸ 暫停輪播' : '▶ 繼續輪播'; startSlideshowTimer(); };
      if (speedBtn) speedBtn.onclick = () => {
        const speeds = [5, 7, 10, 15];
        const nextIdx = (speeds.indexOf(state.slideshow.intervalSec) + 1) % speeds.length;
        state.slideshow.intervalSec = speeds[nextIdx];
        speedBtn.textContent = `⏱ ${state.slideshow.intervalSec} 秒／張`;
        startSlideshowTimer();
      };
      if (danmakuBtn) danmakuBtn.onclick = () => {
        state.slideshow.showDanmaku = !state.slideshow.showDanmaku;
        danmakuBtn.textContent = `💬 即時彈幕：${state.slideshow.showDanmaku ? '開啟' : '隱藏'}`;
        danmakuBtn.classList.toggle('active', state.slideshow.showDanmaku);
        const layer = document.getElementById('danmakuStage');
        if (layer) layer.classList.toggle('hidden', !state.slideshow.showDanmaku);
      };
      if (theaterBtn) theaterBtn.onclick = () => {
        state.slideshow.theaterMode = !state.slideshow.theaterMode;
        document.body.classList.toggle('theater-fullscreen', state.slideshow.theaterMode);
        theaterBtn.textContent = state.slideshow.theaterMode ? '↙ 退出純淨全螢幕' : '🎬 純淨全螢幕投影';
        theaterBtn.classList.toggle('active', state.slideshow.theaterMode);
        if (state.slideshow.theaterMode && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else if (!state.slideshow.theaterMode && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      };
      if (state.slideshow.showDanmaku) startDanmakuLoop(feed.messages || [], true);
    } else {
      if (state.slideshow.timer) { clearInterval(state.slideshow.timer); state.slideshow.timer = null; }
      if (mode === 'welcome') startDanmakuLoop(feed.messages || [], false);
    }
  }

  function startDanmakuLoop(messages, isSlideshowOverlay) {
    state.danmakuQueue = messages || [];
    if (state.danmakuTimer) clearInterval(state.danmakuTimer);
    if (!state.danmakuQueue.length) return;
    let cursor = 0;
    const spawn = () => {
      const stage = document.getElementById('danmakuStage');
      if (!stage || stage.classList.contains('hidden')) return;
      const q = state.danmakuQueue || [];
      if (!q.length) return;
      const m = q[cursor % q.length];
      cursor++;
      const pill = document.createElement('div');
      pill.className = 'danmaku-pill';
      if (isSlideshowOverlay) {
        // 避開婚紗照正中央新人臉部，主要分佈於上方 12%–32% 與下方 68%–78% 軌道！
        const lanes = [12, 20, 28, 66, 74];
        pill.style.top = lanes[cursor % lanes.length] + '%';
        pill.style.animationDuration = (11 + (cursor % 4) * 1.6) + 's';
      } else {
        pill.style.top = (42 + (cursor % 4) * 38) + 'px';
        pill.style.animationDuration = (9 + (cursor % 4) * 1.4) + 's';
      }
      pill.innerHTML = `<span style="color:var(--stage-gold);font-weight:700;">${esc(m.GuestName)}</span><span>${esc(m.Content)}</span>`;
      stage.appendChild(pill);
      setTimeout(() => pill.remove(), 17000);
    };
    spawn();
    state.danmakuTimer = setInterval(spawn, isSlideshowOverlay ? 2600 : 2200);
  }

  // ==========================================================================
  // 9. 收禮桌防呆介面 + 新娘安心儀表板 + 主持人後台
  // ==========================================================================
  async function refreshReception() {
    if (!state.passwords.reception || state.inFlight.reception) return;
    state.inFlight.reception = true;
    try {
      state.receptionData = await callApi('getReceptionData', state.passwords.reception);
      writeSwr('receptionData', state.receptionData, true);
      if (state.view === 'reception') renderReceptionView();
    } catch (err) {
      if (String(err.message || '').includes('密碼')) {
        state.passwords.reception = ''; state.receptionData = null; setSavedRolePwd('reception', ''); clearSwr('receptionData', true);
        if (state.view === 'reception') renderReceptionView();
      }
      showToast(err.message, true);
    } finally {
      state.inFlight.reception = false;
    }
  }

  function renderReceptionView() {
    const root = document.getElementById('appRoot');
    if (!state.passwords.reception) { renderRoleLogin(root, 'reception', '🧧 收禮桌防呆輸入系統', '招待人員透過平板或手機快速搜尋賓客，送出前強制跳出大字體防呆確認窗。', '8888'); return; }
    const data = state.receptionData;
    if (!data) { root.innerHTML = '<div class="card" style="text-align:center;padding:40px;">正在載入收禮桌名單…</div>'; refreshReception(); return; }

    const f = state.receptionForm;
    const kw = f.search.trim().toLowerCase();
    const filtered = data.guests.filter(g => !kw || g.Name.toLowerCase().includes(kw) || String(g.PhoneLast3).includes(kw) || String(g.TableName).toLowerCase().includes(kw));
    const presets = [1200, 1600, 2000, 2200, 2600, 3200, 3600, 6000, 6600, 8800, 12000];

    root.innerHTML = `
      <div class="stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div><h1 class="section-title" style="font-size:25px;">🧧 收禮桌防呆登錄介面</h1><p class="section-desc">快速關鍵字帶出賓客，一鍵標註合包／補寄喜餅，送出前必經大字體確認。</p></div>
          <div class="row-wrap"><span class="tag tag-rose" style="font-size:14px;padding:6px 14px;">已登錄 ${data.giftCount} 筆｜累計 ${fmtMoney(data.totalAmount)}</span><button class="btn btn-outline btn-sm" id="recRefreshBtn">同步試算表</button><button class="btn btn-danger-outline btn-sm" id="recLogoutBtn">登出</button></div>
        </div>

        <div class="grid-2" style="align-items:start;">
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
              `).join('') || '<div style="padding:16px;text-align:center;color:var(--ink-muted);">查無名單，可直接於右側手動輸入</div>'}
            </div>
          </section>

          <section class="card stack-sm">
            <h2 class="section-title" style="font-size:18px;">2. 登錄禮金與標註</h2>
            <div class="grid-2">
              <div class="field" style="margin-bottom:0;"><label>賓客姓名</label><input id="recGuestName" class="input" placeholder="點左側帶入或直接輸入" value="${esc(f.guestName)}"></div>
              <div class="field" style="margin-bottom:0;"><label>收禮金額（新台幣）</label><input id="recAmount" type="number" min="0" step="100" class="input" style="font-weight:700;font-size:18px;" placeholder="例如 3600" value="${esc(f.amount)}"></div>
            </div>
            <div class="amount-chips">${presets.map(amt => `<button type="button" class="amount-chip ${Number(f.amount) === amt ? 'active' : ''}" data-amt="${amt}">$${amt.toLocaleString()}</button>`).join('')}</div>
            <div class="divider"></div>
            <div class="field" style="margin-bottom:0;">
              <label>一鍵標註特殊狀況</label>
              <div class="row-wrap">
                <button type="button" class="toggle-tag-btn ${f.isGroupGift ? 'active' : ''}" id="tagGroupBtn">👥 多人合包</button>
                <button type="button" class="toggle-tag-btn ${f.needShipCake ? 'active' : ''}" id="tagShipCakeBtn">🍪 需補寄喜餅</button>
                <button type="button" class="toggle-tag-btn ${f.cakeTaken ? 'active-sage' : ''}" id="tagCakeTakenBtn">🎁 喜餅已領取</button>
                <button type="button" class="toggle-tag-btn ${f.method === '轉帳' ? 'active-sage' : ''}" id="tagMethodBtn">${f.method === '轉帳' ? '🏦 銀行轉帳' : '💵 現金紅包'}</button>
              </div>
            </div>
            ${f.isGroupGift ? `<div class="field" style="margin-bottom:0;"><label>合包親友名單</label><input id="recGroupMembers" class="input" placeholder="例如：張三、李四、王五" value="${esc(f.groupMembers)}"></div>` : ''}
            <div class="grid-2">
              <div class="field" style="margin-bottom:0;"><label>經手收禮人員</label><input id="recStaff" class="input" value="${esc(f.staffName)}"></div>
              <div class="field" style="margin-bottom:0;"><label>備註</label><input id="recNote" class="input" placeholder="寄送地址等（選填）" value="${esc(f.note)}"></div>
            </div>
            <button id="openGiftConfirmBtn" class="btn btn-primary btn-block" style="padding:14px;font-size:16px;margin-top:6px;">進入防呆確認視窗 →</button>
          </section>
        </div>

        <section class="card stack-sm">
          <h3 class="section-title" style="font-size:18px;">最近登錄明細</h3>
          <div class="stack-sm">
            ${(data.recentGifts || []).slice(0, 12).map(g => `
              <div class="card-subtle row-between" style="flex-wrap:wrap;">
                <div>
                  <strong>${esc(g.GuestName)}</strong>
                  <span style="font-family:var(--font-serif);font-weight:700;color:var(--rose-deep);margin-left:10px;font-size:17px;">${fmtMoney(g.Amount)}</span>
                  <span class="tag tag-neutral" style="margin-left:6px;">${esc(g.Method)}</span>
                  ${g.IsGroupGift ? '<span class="tag tag-amber">👥 多人合包</span>' : ''}
                  ${g.NeedShipCake ? '<span class="tag tag-rose">🍪 需補寄喜餅</span>' : ''}
                  ${g.GroupMembers ? `<div style="font-size:12px;color:var(--ink-secondary);margin-top:3px;">合包名單：${esc(g.GroupMembers)}</div>` : ''}
                  ${g.Note ? `<div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">備註：${esc(g.Note)}</div>` : ''}
                </div>
                <div style="font-size:12px;color:var(--ink-muted);text-align:right;">${esc(g.GiftId)}・${fmtTime(g.Timestamp)}<br>經手：${esc(g.StaffName)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('recRefreshBtn').onclick = refreshReception;
    document.getElementById('recLogoutBtn').onclick = () => { state.passwords.reception = ''; state.receptionData = null; setSavedRolePwd('reception', ''); render(); };
    document.getElementById('recSearchInput').oninput = e => { f.search = e.target.value; renderReceptionView(); const inp = document.getElementById('recSearchInput'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } };
    root.querySelectorAll('.search-item').forEach(btn => {
      btn.onclick = () => { const g = data.guests.find(x => x.GuestId === btn.dataset.gid); if (!g) return; f.selectedGuestId = g.GuestId; f.guestName = g.Name; renderReceptionView(); };
    });
    document.getElementById('recGuestName').oninput = e => { f.guestName = e.target.value; f.selectedGuestId = ''; };
    document.getElementById('recAmount').oninput = e => { f.amount = e.target.value; };
    root.querySelectorAll('.amount-chip').forEach(btn => { btn.onclick = () => { f.amount = btn.dataset.amt; renderReceptionView(); }; });
    document.getElementById('tagGroupBtn').onclick = () => { f.isGroupGift = !f.isGroupGift; renderReceptionView(); };
    document.getElementById('tagShipCakeBtn').onclick = () => { f.needShipCake = !f.needShipCake; if (f.needShipCake) f.cakeTaken = false; renderReceptionView(); };
    document.getElementById('tagCakeTakenBtn').onclick = () => { f.cakeTaken = !f.cakeTaken; if (f.cakeTaken) f.needShipCake = false; renderReceptionView(); };
    document.getElementById('tagMethodBtn').onclick = () => { f.method = f.method === '現金' ? '轉帳' : '現金'; renderReceptionView(); };
    const grpInp = document.getElementById('recGroupMembers'); if (grpInp) grpInp.oninput = e => { f.groupMembers = e.target.value; };
    document.getElementById('recStaff').oninput = e => { f.staffName = e.target.value; };
    document.getElementById('recNote').oninput = e => { f.note = e.target.value; };

    document.getElementById('openGiftConfirmBtn').onclick = () => {
      const name = f.guestName.trim(), amt = Number(f.amount);
      if (!name) return showToast('請先選擇或輸入賓客姓名！', true);
      if (!amt || amt <= 0) return showToast('請輸入正確的禮金金額！', true);
      const tags = [`<span class="tag tag-neutral">${esc(f.method)}</span>`, f.isGroupGift ? '<span class="tag tag-amber">👥 多人合包</span>' : '', f.needShipCake ? '<span class="tag tag-rose">🍪 需補寄喜餅</span>' : '', f.cakeTaken ? '<span class="tag tag-sage">🎁 喜餅已領取</span>' : ''].filter(Boolean).join('');
      openModal(`
        <div class="stack-md" style="text-align:center;">
          <div style="font-size:13px;font-weight:700;letter-spacing:0.12em;color:var(--rose-deep);">⚠️ 收禮防呆最後確認</div>
          <div style="font-family:var(--font-serif);font-size:28px;font-weight:700;">${esc(name)}</div>
          <div style="font-family:var(--font-serif);font-size:46px;font-weight:700;color:var(--rose-deep);line-height:1.1;">${fmtMoney(amt)}</div>
          <div style="font-size:17px;font-weight:700;">確認收妥並寫入禮金帳冊？</div>
          <div class="row-wrap" style="justify-content:center;">${tags}</div>
          <div class="grid-2" style="margin-top:6px;">
            <button class="btn btn-outline" id="cancelGiftModal">返回修改</button>
            <button class="btn btn-primary" id="finalSaveGiftBtn">✓ 確認收妥寫入</button>
          </div>
        </div>
      `);
      document.getElementById('cancelGiftModal').onclick = closeModal;
      document.getElementById('finalSaveGiftBtn').onclick = async () => {
        const btn = document.getElementById('finalSaveGiftBtn'); btn.disabled = true; btn.textContent = '寫入試算表中…';
        try {
          const res = await callApi('recordGift', { password: state.passwords.reception, guestId: f.selectedGuestId, guestName: name, amount: amt, method: f.method, isGroupGift: f.isGroupGift, groupMembers: f.groupMembers, needShipCake: f.needShipCake, cakeTaken: f.cakeTaken, staffName: f.staffName, note: f.note });
          state.receptionData = res.reception;
          writeSwr('receptionData', state.receptionData, true);
          clearSwr('brideData', true); clearSwr('adminData', true);
          Object.assign(f, { search: '', selectedGuestId: '', guestName: '', amount: '', isGroupGift: false, groupMembers: '', needShipCake: false, cakeTaken: true, note: '' });
          closeModal(); showToast(`已入帳：${name} ${fmtMoney(amt)}（${res.giftId}）`); renderReceptionView();
        } catch (err) { showToast(err.message, true); btn.disabled = false; btn.textContent = '✓ 確認收妥寫入'; }
      };
    };
  }

  async function refreshBrideDashboard() {
    if (!state.passwords.bride || state.inFlight.bride) return;
    state.inFlight.bride = true;
    try {
      state.brideData = await callApi('getBrideDashboardData', state.passwords.bride);
      writeSwr('brideData', state.brideData, true);
      if (state.view === 'bride') renderBrideView();
    } catch (err) {
      if (String(err.message || '').includes('密碼')) {
        state.passwords.bride = ''; state.brideData = null; setSavedRolePwd('bride', ''); clearSwr('brideData', true);
        if (state.view === 'bride') renderBrideView();
      }
      showToast(err.message, true);
    } finally {
      state.inFlight.bride = false;
    }
  }

  function renderBrideView() {
    const root = document.getElementById('appRoot');
    if (!state.passwords.bride) { renderRoleLogin(root, 'bride', '👰 美雅新娘專屬安心儀表板', '密碼保護的私密進度頁，讓妳在新娘房隨時掌握尾款達標狀態，安心當最美新娘！', '5201314'); return; }
    const d = state.brideData;
    if (!d) { root.innerHTML = '<div class="card" style="text-align:center;padding:44px;">正在更新即時禮金進度…</div>'; refreshBrideDashboard(); return; }

    root.innerHTML = `
      <div class="stack-lg">
        <section class="bride-hero">
          <div class="floral-corner tl">${FLORAL_SVG}</div>
          <div class="floral-corner tr">${FLORAL_SVG}</div>
          <div class="font-script" style="font-size:24px;color:var(--rose-main);">Bride Peace-of-Mind Dashboard</div>
          <div style="font-size:15px;color:var(--ink-secondary);margin-top:4px;">目前禮金總額（即時同步收禮桌）</div>
          <div class="bride-amount">${fmtMoney(d.totalAmount)}</div>
          <div class="bride-progress-track"><div class="bride-progress-fill ${d.reachedTarget ? 'reached' : ''}" style="width:${d.progressPct}%"></div></div>
          <div style="font-size:18px;font-weight:700;color:${d.reachedTarget ? 'var(--sage-main)' : 'var(--ink-primary)'};">
            ${d.reachedTarget ? '✨ 恭喜美雅！尾款目標已 100% 達標，請徹底放鬆享受今天！' : `尾款達標進度 ${d.progressPct}%・距離目標 ${fmtMoney(d.targetAmount)} 還差 ${fmtMoney(d.remainingAmount)}`}
          </div>
          <div class="row-wrap" style="justify-content:center;margin-top:16px;">
            <span class="tag tag-neutral">每 5 秒自動同步・最後更新 ${fmtTime(d.updatedAt)}</span>
            <button class="btn btn-outline btn-sm" id="brideManualRefresh">立即重整</button>
            <button class="btn btn-danger-outline btn-sm" id="brideLogoutBtn">登出</button>
          </div>
        </section>

        <section class="grid-4">
          <div class="stat-card"><div class="stat-label">已收禮金筆數</div><div class="stat-value">${d.giftCount} 筆</div></div>
          <div class="stat-card"><div class="stat-label">平均每包金額</div><div class="stat-value">${fmtMoney(d.averageGift)}</div></div>
          <div class="stat-card"><div class="stat-label">現金 / 轉帳</div><div class="stat-value" style="font-size:17px;">${fmtMoney(d.cashTotal)}<br><span style="color:var(--ink-muted);font-size:13px;">轉帳 ${fmtMoney(d.transferTotal)}</span></div></div>
          <div class="stat-card"><div class="stat-label">後續待辦提醒</div><div class="stat-value" style="font-size:17px;">合包 ${d.groupGiftCount} 筆<br><span style="color:var(--rose-deep);font-size:13px;">需補寄喜餅 ${d.needShipCakeCount} 筆</span></div></div>
        </section>

        <section class="card stack-sm">
          <div class="row-between">
            <div><h2 class="section-title" style="font-size:18px;">賓客報到率：${d.checkedInCount} / ${d.totalGuestCount} 位</h2><p class="section-desc">可保持收合明細，專心補妝準備進場即可。</p></div>
            <button class="btn btn-outline btn-sm" id="toggleBrideListBtn">${state.brideShowList ? '收合禮金明細' : '展開最新明細'}</button>
          </div>
          ${state.brideShowList ? `<div class="stack-sm" style="margin-top:8px;">${(d.recentGifts || []).map(g => `<div class="card-subtle row-between"><div><strong>${esc(g.GuestName)}</strong> ${g.IsGroupGift ? '<span class="tag tag-amber">合包</span>' : ''} ${g.NeedShipCake ? '<span class="tag tag-rose">補寄喜餅</span>' : ''}</div><div style="font-family:var(--font-serif);font-weight:700;font-size:18px;color:var(--rose-deep);">${fmtMoney(g.Amount)}</div></div>`).join('')}</div>` : ''}
        </section>
      </div>
    `;
    document.getElementById('brideManualRefresh').onclick = refreshBrideDashboard;
    document.getElementById('brideLogoutBtn').onclick = () => { state.passwords.bride = ''; state.brideData = null; setSavedRolePwd('bride', ''); stopBackgroundTimers(); render(); };
    document.getElementById('toggleBrideListBtn').onclick = () => { state.brideShowList = !state.brideShowList; renderBrideView(); };
  }

  // ==========================================================================
  // 10. 完整婚禮管理後台 (Back-Office Admin Console — 8 大管理分頁)
  // ==========================================================================
  async function refreshAdminOverview(silent) {
    if (!state.passwords.admin || state.inFlight.admin) return;
    state.inFlight.admin = true;
    try {
      state.adminData = await callApi('adminGetOverview', state.passwords.admin);
      writeSwr('adminData', state.adminData, true);
      if (state.adminData && state.adminData.settings) {
        applyBrandHeader(state.adminData.settings);
      }
      if (state.view === 'admin') renderAdminView();
    } catch (err) {
      if (String(err.message || '').includes('密碼')) {
        state.passwords.admin = ''; state.adminData = null; setSavedRolePwd('admin', ''); clearSwr('adminData', true);
        if (state.view === 'admin') renderAdminView();
      }
      if (!silent || !state.adminData) showToast('後台資料載入失敗：' + err.message, true);
    } finally {
      state.inFlight.admin = false;
    }
  }

  function applyAdminOverview(res) {
    if (res && res.overview) {
      state.adminData = res.overview;
      writeSwr('adminData', state.adminData, true);
      if (state.adminData.settings) applyBrandHeader(state.adminData.settings);
    }
    clearSwr('bundle', false);
    if (!state.locked) refreshGuestBundle(true);
    renderAdminView();
  }

  function renderAdminView() {
    const root = document.getElementById('appRoot');
    if (!state.passwords.admin) {
      const tabTitles = {
        overview: '🛠️ 婚禮管理後台・總覽控台',
        guests: '👥 婚禮後台・賓客名單控台',
        tables: '🪑 婚禮後台・桌次座位控台',
        quests: '🧭 婚禮後台・尋寶任務控台',
        quiz: '⚡ 婚禮後台・快問快答主持控台',
        messages: '💬 婚禮後台・祝福審核控台',
        gifts: '🧧 婚禮後台・禮金對帳控台',
        settings: '⚙️ 婚禮後台・系統設定與相簿控台'
      };
      renderRoleLogin(root, 'admin', tabTitles[state.adminTab] || '🛠️ 婚禮全功能管理後台', '輸入後台密碼即可進入（同瀏覽器切換各後台獨立分頁免重複輸入密碼）。', 'admin2026');
      return;
    }
    const d = state.adminData;
    if (!d) {
      root.innerHTML = '<div class="card" style="text-align:center;padding:44px;">正在載入婚禮管理後台資料…</div>';
      refreshAdminOverview();
      return;
    }

    const tabs = [
      { id: 'overview', label: '📊 總覽與連線', heading: '總覽與控台導覽' },
      { id: 'guests', label: `👥 賓客名單 (${d.guests.length})`, heading: '賓客名單控台' },
      { id: 'tables', label: `🪑 桌次座位 (${d.tables.length})`, heading: '桌次與座位平面圖控台' },
      { id: 'quests', label: `🧭 尋寶任務 (${d.quests.length})`, heading: '尋寶任務控台' },
      { id: 'quiz', label: `⚡ 快問快答 (${d.quizQuestions.length})`, heading: '快問快答主持控台' },
      { id: 'messages', label: `💬 祝福審核 (${d.messages.length})`, heading: '祝福牆審核控台' },
      { id: 'gifts', label: `🧧 禮金對帳 (${d.gifts.length})`, heading: '禮金帳冊與喜餅對帳控台' },
      { id: 'settings', label: '⚙️ 設定與相簿膠囊', heading: '系統設定・相簿與時光膠囊' }
    ];
    const currentTabObj = tabs.find(t => t.id === state.adminTab) || tabs[0];

    let tabBody = '';
    if (state.adminTab === 'overview') tabBody = renderAdminOverviewTab(d);
    else if (state.adminTab === 'guests') tabBody = renderAdminGuestsTab(d);
    else if (state.adminTab === 'tables') tabBody = renderAdminTablesTab(d);
    else if (state.adminTab === 'quests') tabBody = renderAdminQuestsTab(d);
    else if (state.adminTab === 'quiz') tabBody = renderAdminQuizTab(d);
    else if (state.adminTab === 'messages') tabBody = renderAdminMessagesTab(d);
    else if (state.adminTab === 'gifts') tabBody = renderAdminGiftsTab(d);
    else tabBody = renderAdminSettingsTab(d);

    root.innerHTML = `
      <div class="stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <div class="font-script" style="font-size:21px;color:var(--blue-deep);line-height:1;">Wedding Back-Office Console</div>
            <h1 class="section-title" style="font-size:26px;">🛠️ ${esc(d.settings.coupleNames)}・${state.adminMultiPage ? esc(currentTabObj.heading) : '婚禮管理後台'}</h1>
          </div>
          <div class="row-wrap">
            ${state.adminMultiPage ? '<a class="btn btn-outline btn-sm" href="./portal.html">💒 控台總入口</a>' : ''}
            <button class="btn btn-outline btn-sm" id="adminRefreshBtn">🔄 重新同步</button>
            <button class="btn btn-danger-outline btn-sm" id="adminLogoutBtn">登出後台</button>
          </div>
        </div>

        <nav class="admin-tabs" aria-label="後台管理獨立分頁">
          ${tabs.map(t => state.adminMultiPage
            ? `<a class="admin-tab-btn ${state.adminTab === t.id ? 'active' : ''}" href="./${ADMIN_PAGE_FILES[t.id]}">${t.label}</a>`
            : `<button class="admin-tab-btn ${state.adminTab === t.id ? 'active' : ''}" data-atab="${t.id}">${t.label}</button>`
          ).join('')}
        </nav>

        <div id="adminTabContent" class="stack-md">${tabBody}</div>
      </div>
    `;

    document.getElementById('adminRefreshBtn').onclick = () => { refreshAdminOverview(false); showToast('已同步最新資料！'); };
    document.getElementById('adminLogoutBtn').onclick = () => { state.passwords.admin = ''; state.adminData = null; setSavedRolePwd('admin', ''); clearSwr('adminData', true); render(); };
    if (!state.adminMultiPage) {
      root.querySelectorAll('[data-atab]').forEach(btn => {
        btn.onclick = () => { state.adminTab = btn.dataset.atab; renderAdminView(); };
      });
    }

    bindAdminTabEvents(root, d);
  }

  function renderAdminOverviewTab(d) {
    const sm = d.summary;
    const tb = d.teamBattle;
    const currentApiUrl = getGasApiUrl();
    const rolePages = [
      ['🎀 賓客專屬互動與報到頁（印在迎賓立牌／桌卡，純賓客視角）', getConsoleUrl('guest')],
      ['🧧 收禮桌防呆輸入專頁（給招待平板，密碼 ' + d.settings.receptionPassword + '）', getConsoleUrl('reception')],
      ['👰 新娘專屬安心儀表板專頁（給新娘手機，密碼 ' + d.settings.bridePassword + '）', getConsoleUrl('bride')],
      ['✨ 紅毯大螢幕投影專頁（接宴會廳投影機）', getConsoleUrl('screen')],
      ['💒 工作人員控台總入口頁（新人／總招待書籤頁）', getConsoleUrl('portal')]
    ];
    const adminPages = [
      ['📊 後台總覽與 GAS 連線', getConsoleUrl('overview')],
      ['👥 賓客名單管理專頁', getConsoleUrl('guests')],
      ['🧧 禮金帳冊與喜餅對帳專頁', getConsoleUrl('gifts')],
      ['🪑 桌次與座位平面圖專頁', getConsoleUrl('tables')],
      ['🧭 尋寶任務管理專頁', getConsoleUrl('quests')],
      ['⚡ 快問快答主持控台專頁（可單獨交給主持人）', getConsoleUrl('quiz')],
      ['💬 祝福牆審核控台專頁（可單獨交給音控／小編）', getConsoleUrl('messages')],
      ['⚙️ 婚禮設定・拍貼相簿與時光膠囊專頁', getConsoleUrl('settings')]
    ];

    return `
      <section class="grid-4">
        <div class="stat-card">
          <div class="stat-label">賓客報到進度</div>
          <div class="stat-value" style="color:var(--blue-deep);">${sm.checkedInGuests} / ${sm.totalGuests} <span style="font-size:14px;">位</span></div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:4px;">共 ${sm.totalTables} 桌席次</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">目前禮金總額（尾款 ${sm.giftPct}%）</div>
          <div class="stat-value" style="color:var(--rose-deep);">${fmtMoney(sm.giftTotal)}</div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:4px;">${sm.giftCount} 筆・需補寄喜餅 ${sm.needShipCakeCount} 筆</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">男女方聲勢比拚</div>
          <div class="stat-value" style="font-size:19px;">
            <span style="color:var(--groom-deep);">男 ${tb.groom.percent}%</span> vs <span style="color:var(--bride-deep);">女 ${tb.bride.percent}%</span>
          </div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:4px;">${tb.groom.totalScore} vs ${tb.bride.totalScore}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">現場互動內容</div>
          <div class="stat-value" style="font-size:19px;">💬 ${sm.messageCount} ｜ 📸 ${sm.photoCount}</div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:4px;">🕰️ 時光膠囊已封存 ${sm.timeCapsuleCount} 封</div>
        </div>
      </section>

      <!-- GAS 雲端資料庫連線設定 -->
      <section class="card stack-sm">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h2 class="section-title" style="font-size:19px;">🔌 Google Apps Script (GAS) 雲端資料庫連線</h2>
            <p class="section-desc">將 Google Sheets 的 Apps Script 部署成「網頁應用程式（所有人可存取）」後，把 <code>.../exec</code> 網址貼在下方即可即時切換為真實雲端同步！</p>
          </div>
          <span class="tag ${isLiveBackend() ? 'tag-sage' : 'tag-amber'}">${IS_GAS ? 'GAS 內嵌直連中' : currentApiUrl ? '已連線 GAS JSON API' : '目前為本機彩排模式'}</span>
        </div>

        ${!IS_GAS ? `
          <div class="gas-status-bar">
            <input id="adminGasUrlInput" class="input" style="flex:1;min-width:240px;" placeholder="https://script.google.com/macros/s/你的部署ID/exec" value="${esc(currentApiUrl)}">
            <div class="row-wrap">
              <button class="btn btn-primary btn-sm" id="testConnectGasBtn">🔌 測試並連線</button>
              ${currentApiUrl ? '<button class="btn btn-danger-outline btn-sm" id="disconnectGasBtn">切回彩排模式</button>' : ''}
            </div>
          </div>
          <div style="font-size:12px;color:var(--ink-muted);">
            💡 提示：此處連線會儲存在目前瀏覽器；若要讓所有賓客手機自動連上，請同時將網址貼進 GitHub 專案的 <code>config.js</code>（或直接把部署網址貼給助理幫你更新推送）。
          </div>
        ` : ''}
      </section>

      <!-- 現場彩排測試工具 -->
      <section class="card stack-sm">
        <h2 class="section-title" style="font-size:19px;">🎬 婚禮現場彩排與 0109 名單匯入工具</h2>
        <div class="row-wrap">
          <button class="btn btn-primary btn-sm" id="importReal0109Btn">📥 一鍵匯入 0109 蘭克斯特 248 人與 24 桌圖</button>
          <button class="btn btn-groom btn-sm" id="simGroomBtn">模擬男方親友報到</button>
          <button class="btn btn-bride btn-sm" id="simBrideBtn">模擬女方親友報到</button>
          <button class="btn btn-outline btn-sm" id="simDanmakuBtn">模擬發送祝福彈幕</button>
          <button class="btn btn-outline btn-sm" id="resetCheersBtn">歸零男女方集氣分數</button>
          ${!isLiveBackend() ? '<button class="btn btn-danger-outline btn-sm" id="resetDemoBtn">重置全部彩排範例資料</button>' : ''}
        </div>
      </section>

      <!-- 各角色獨立專頁網址 -->
      <section class="card stack-sm">
        <h2 class="section-title" style="font-size:19px;">🔗 各角色獨立專頁網址（彼此隔離、可單獨製作 QR Code）</h2>
        <p class="section-desc">賓客掃描 <code>index.html</code> 時完全看不到收禮桌、新娘儀表板或管理後台入口，每個終端各自獨立！</p>
        <div class="stack-sm">
          ${rolePages.map(([label, url]) => `
            <div class="card-subtle row-between" style="flex-wrap:wrap;">
              <div style="min-width:0;flex:1;"><div style="font-weight:700;font-size:14px;">${esc(label)}</div><div style="font-size:12px;color:var(--ink-muted);word-break:break-all;">${esc(url)}</div></div>
              <div class="row-wrap">
                <a class="btn btn-outline btn-sm" href="${esc(url)}" target="_blank" rel="noopener">開啟專頁 ↗</a>
                <button class="btn btn-outline btn-sm copy-url-btn" data-url="${esc(url)}">複製網址</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- 管理後台各功能獨立控台專頁 -->
      <section class="card stack-sm">
        <h2 class="section-title" style="font-size:19px;">🛠️ 管理後台各控台獨立專頁（可依分工發給不同工作人員）</h2>
        <div class="grid-2">
          ${adminPages.map(([label, url]) => `
            <div class="card-subtle row-between" style="flex-wrap:wrap;">
              <div style="min-width:0;flex:1;"><div style="font-weight:700;font-size:13.5px;">${esc(label)}</div><div style="font-size:11.5px;color:var(--ink-muted);word-break:break-all;">${esc(url)}</div></div>
              <div class="row-wrap" style="gap:6px;">
                <a class="btn btn-outline btn-sm" href="${esc(url)}" target="_blank" rel="noopener">開啟 ↗</a>
                <button class="btn btn-outline btn-sm copy-url-btn" data-url="${esc(url)}">複製</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderAdminGuestsTab(d) {
    const kw = state.adminGuestSearch.trim().toLowerCase();
    const flt = state.adminGuestFilter;
    const tMap = Object.fromEntries(d.tables.map(t => [t.TableId, t.TableName]));

    const list = d.guests.filter(g => {
      if (flt === 'groom' && g.Side === 'bride') return false;
      if (flt === 'bride' && g.Side !== 'bride') return false;
      if (flt === 'unchecked' && g.CheckedIn) return false;
      if (flt === 'checked' && !g.CheckedIn) return false;
      if (!kw) return true;
      return g.Name.toLowerCase().includes(kw) || String(g.PhoneLast3).includes(kw) || String(g.TableId).toLowerCase().includes(kw) || String(g.Title || '').toLowerCase().includes(kw);
    });

    return `
      <section class="card stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h2 class="section-title">👥 賓客名單管理（共 ${d.guests.length} 位）</h2>
            <p class="section-desc">新增、編輯、批量匯入賓客，或一鍵複製賓客專屬免選名報到網址。</p>
          </div>
          <div class="row-wrap">
            <button class="btn btn-outline btn-sm" id="openBulkGuestBtn">📥 批量貼上匯入</button>
            <button class="btn btn-primary btn-sm" id="openAddGuestBtn">＋ 新增賓客</button>
          </div>
        </div>

        <div class="row-between" style="flex-wrap:wrap;">
          <input id="adminGuestSearchInput" class="input" style="max-width:300px;" placeholder="搜尋姓名、末三碼、桌號、稱號…" value="${esc(state.adminGuestSearch)}">
          <div class="row-wrap">
            ${[['all', '全部'], ['groom', '🤵 男方'], ['bride', '👰 女方'], ['checked', '✓ 已報到'], ['unchecked', '未報到']].map(([k, lb]) => `
              <button class="cust-pill ${flt === k ? 'selected' : ''}" data-gflt="${k}">${lb}</button>
            `).join('')}
          </div>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr><th>編號</th><th>賓客</th><th>陣營</th><th>桌次</th><th>末三碼</th><th>積分</th><th>報到狀態</th><th>操作</th></tr>
            </thead>
            <tbody>
              ${list.map(g => `
                <tr>
                  <td><code>${esc(g.GuestId)}</code></td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px;">
                      <div style="width:32px;height:32px;flex-shrink:0;">${getAvatarSvg(g.Avatar)}</div>
                      <div><strong>${esc(g.Name)}</strong><div style="font-size:11.5px;color:var(--ink-muted);">${esc(g.Title)}${g.Note ? '・' + esc(g.Note) : ''}</div></div>
                    </div>
                  </td>
                  <td>${sideBadgeHtml(g.Side)}</td>
                  <td>${esc(g.TableId)} ${esc(tMap[g.TableId] || '')}</td>
                  <td>${esc(g.PhoneLast3 || '—')}</td>
                  <td><strong>${g.Points}</strong></td>
                  <td><span class="tag ${g.CheckedIn ? 'tag-sage' : 'tag-neutral'}">${g.CheckedIn ? '✓ 已報到' : '未報到'}</span></td>
                  <td>
                    <div class="row-wrap" style="gap:5px;">
                      <button class="btn btn-outline btn-sm copy-url-btn" data-url="${esc(getConsoleUrl('guest', 'guest=' + g.GuestId))}" title="複製專屬報到連結">🔗</button>
                      <button class="btn btn-outline btn-sm edit-guest-btn" data-gid="${esc(g.GuestId)}">編輯</button>
                      <button class="btn btn-danger-outline btn-sm del-guest-btn" data-gid="${esc(g.GuestId)}" data-gname="${esc(g.Name)}">刪除</button>
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);padding:24px;">查無符合條件的賓客</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderAdminTablesTab(d) {
    return `
      <div class="grid-2" style="align-items:start;">
        <section class="card stack-sm">
          <div class="row-between" style="flex-wrap:wrap;">
            <div><h2 class="section-title" style="font-size:19px;">🗺️ 蘭克斯特座位平面圖（${d.tables.length} 桌）</h2><p class="section-desc">點擊圖上任一桌位即可編輯座標與歡迎詞（藍＝男方／粉＝女方）</p></div>
            <div class="row-wrap">
              <button class="btn btn-outline btn-sm" id="adminViewVenueMapBtn">🖼️ 場地原圖</button>
              <button class="btn btn-primary btn-sm" id="openAddTableBtn">＋ 新增桌次</button>
            </div>
          </div>
          <div class="floorplan-box">
            ${renderLancasterFloorplanSvg(d.tables, { isAdmin: true, coupleNames: d.settings.coupleNames })}
          </div>
        </section>

        <section class="card stack-sm">
          <h2 class="section-title" style="font-size:19px;">🪑 桌次與專屬歡迎詞清單（${d.tables.length} 桌）</h2>
          <div class="stack-sm">
            ${d.tables.map(t => `
              <div class="card-subtle stack-sm">
                <div class="row-between">
                  <div><strong>${esc(t.TableId)}・${esc(t.TableName)}</strong> <span class="tag tag-neutral">${esc(t.Zone)}｜${t.Seats} 位｜(${t.PosX}, ${t.PosY})</span></div>
                  <div class="row-wrap" style="gap:6px;">
                    <button class="btn btn-outline btn-sm edit-table-btn" data-tid="${esc(t.TableId)}">編輯</button>
                    <button class="btn btn-danger-outline btn-sm del-table-btn" data-tid="${esc(t.TableId)}">刪除</button>
                  </div>
                </div>
                <div style="font-size:13px;color:var(--ink-secondary);">💌 ${esc(t.WelcomeMessage || '尚未設定歡迎詞')}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderAdminQuestsTab(d) {
    return `
      <section class="card stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h2 class="section-title">🧭 破冰尋寶任務管理（${d.quests.length} 項）</h2>
            <p class="section-desc">自由編輯任務分數、成就徽章、是否需上傳照片與「戴貝雷帽招待」的通關密語。</p>
          </div>
          <button class="btn btn-primary btn-sm" id="openAddQuestBtn">＋ 新增任務</button>
        </div>
        <div class="grid-2">
          ${d.quests.map(q => `
            <div class="card-subtle stack-sm">
              <div class="row-between">
                <strong>${esc(q.QuestId)}・${esc(q.Title)}</strong>
                <span class="tag tag-rose">+${q.Points} pts</span>
              </div>
              <div style="font-size:13px;color:var(--ink-secondary);">${esc(q.Description)}</div>
              <div class="row-wrap">
                <span class="tag">🏅 ${esc(q.BadgeName)}</span>
                ${q.RequirePhoto ? '<span class="tag tag-groom">📷 需上傳照片</span>' : ''}
                ${q.SecretCode ? `<span class="tag tag-amber">🔑 密語：${esc(q.SecretCode)}</span>` : ''}
              </div>
              <div class="row-wrap" style="justify-content:flex-end;">
                <button class="btn btn-outline btn-sm edit-quest-btn" data-qid="${esc(q.QuestId)}">編輯</button>
                <button class="btn btn-danger-outline btn-sm del-quest-btn" data-qid="${esc(q.QuestId)}">刪除</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderAdminQuizTab(d) {
    const qz = d.quiz;
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <section class="card stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h2 class="section-title">🎤 主持人現場快問快答遙控台</h2>
            <p class="section-desc">目前狀態：<strong style="color:var(--rose-deep);">${esc(qz.state)}</strong>｜第 ${qz.currentQuestionIndex} / ${qz.totalQuestions} 題｜本題作答人數：<strong>${qz.answeredCount}</strong> 人</p>
          </div>
          <button class="btn btn-outline btn-sm" id="adminSyncQuizBtn">🔄 同步作答數</button>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary" data-qact="START_QUESTION" data-qidx="1">▶ 開始第 1 題</button>
          <button class="btn btn-dark" data-qact="REVEAL">💡 揭曉本題答案與小故事</button>
          <button class="btn btn-sage" data-qact="NEXT">⏭ 進入下一題</button>
          <button class="btn btn-rose" data-qact="FINISH">🏆 公布最懂新人最終榜</button>
          <button class="btn btn-outline" data-qact="RESET">↺ 重置所有作答</button>
        </div>
      </section>

      <section class="card stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div><h2 class="section-title" style="font-size:19px;">📝 快問快答題庫管理（${d.quizQuestions.length} 題）</h2><p class="section-desc">可隨時新增或修改關於張琮岱與廖美雅的甜蜜考題。</p></div>
          <button class="btn btn-primary btn-sm" id="openAddQuizBtn">＋ 新增題目</button>
        </div>
        <div class="stack-sm">
          ${d.quizQuestions.map(q => `
            <div class="card-subtle stack-sm">
              <div class="row-between" style="flex-wrap:wrap;">
                <strong>Q${q.QuestionIndex}. ${esc(q.Question)}</strong>
                <div class="row-wrap" style="gap:6px;">
                  <button class="btn btn-outline btn-sm" data-qact="START_QUESTION" data-qidx="${q.QuestionIndex}">▶ 推播此題</button>
                  <button class="btn btn-outline btn-sm edit-quiz-btn" data-qidx="${q.QuestionIndex}">編輯</button>
                  <button class="btn btn-danger-outline btn-sm del-quiz-btn" data-qidx="${q.QuestionIndex}">刪除</button>
                </div>
              </div>
              <div class="row-wrap" style="font-size:13px;">
                ${[q.OptionA, q.OptionB, q.OptionC, q.OptionD].map((opt, idx) => `
                  <span class="tag ${Number(q.CorrectIndex) === idx ? 'tag-sage' : 'tag-neutral'}">${letters[idx]}. ${esc(opt)}${Number(q.CorrectIndex) === idx ? ' ✓' : ''}</span>
                `).join('')}
              </div>
              ${q.Story ? `<div style="font-size:12.5px;color:var(--ink-secondary);">💡 小故事：${esc(q.Story)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderAdminMessagesTab(d) {
    return `
      <section class="card stack-md">
        <div class="row-between">
          <div>
            <h2 class="section-title">💬 祝福留言牆審核管理（${d.messages.length} 則）</h2>
            <p class="section-desc">若有不適合投影在大螢幕的留言，可一鍵隱藏（不刪除原資料）或永久刪除。</p>
          </div>
        </div>
        <div class="stack-sm">
          ${d.messages.map(m => {
            const approved = m.Approved !== false && String(m.Approved).toLowerCase() !== 'false';
            return `
              <div class="card-subtle row-between" style="flex-wrap:wrap;opacity:${approved ? 1 : 0.58};">
                <div style="flex:1;min-width:220px;">
                  <div class="row-wrap" style="gap:6px;margin-bottom:4px;">
                    <strong>${esc(m.GuestName)}</strong>
                    ${m.TableName ? `<span class="tag tag-neutral">${esc(m.TableName)}</span>` : ''}
                    <span class="tag ${approved ? 'tag-sage' : 'tag-amber'}">${approved ? '✓ 大螢幕顯示中' : '已隱藏'}</span>
                    <span style="font-size:12px;color:var(--ink-muted);">${fmtTime(m.Timestamp)}</span>
                  </div>
                  <div style="font-size:14.5px;">${esc(m.Content)}</div>
                </div>
                <div class="row-wrap">
                  <button class="btn btn-outline btn-sm mod-msg-btn" data-mid="${esc(m.MsgId)}" data-mode="toggle">${approved ? '👁️ 隱藏' : '✨ 恢復上牆'}</button>
                  <button class="btn btn-danger-outline btn-sm mod-msg-btn" data-mid="${esc(m.MsgId)}" data-mode="delete">刪除</button>
                </div>
              </div>
            `;
          }).join('') || '<div style="text-align:center;color:var(--ink-muted);padding:24px;">目前尚無祝福留言</div>'}
        </div>
      </section>
    `;
  }

  function renderAdminGiftsTab(d) {
    const sm = d.summary;
    return `
      <section class="card stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h2 class="section-title">🧧 禮金帳冊與喜餅補寄對帳</h2>
            <p class="section-desc">共 ${sm.giftCount} 筆，累計 <strong>${fmtMoney(sm.giftTotal)}</strong>（尾款目標 ${sm.giftPct}%），待補寄喜餅 <strong>${sm.needShipCakeCount}</strong> 筆。</p>
          </div>
          <button class="btn btn-primary btn-sm" id="exportGiftsCsvBtn">📤 匯出 Excel 對帳表 (.csv)</button>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr><th>編號</th><th>時間</th><th>賓客姓名</th><th>金額</th><th>方式</th><th>合包 / 備註</th><th>喜餅狀態</th><th>操作</th></tr>
            </thead>
            <tbody>
              ${d.gifts.map(g => `
                <tr>
                  <td><code>${esc(g.GiftId)}</code></td>
                  <td>${fmtTime(g.Timestamp)}</td>
                  <td><strong>${esc(g.GuestName)}</strong></td>
                  <td><strong style="color:var(--rose-deep);">${fmtMoney(g.Amount)}</strong></td>
                  <td>${esc(g.Method)}</td>
                  <td style="max-width:220px;font-size:12.5px;">
                    ${g.IsGroupGift ? `<span class="tag tag-amber">合包</span> ${esc(g.GroupMembers)}<br>` : ''}
                    ${esc(g.Note || '—')}
                  </td>
                  <td>
                    <button class="tag ${g.NeedShipCake ? 'tag-rose' : 'tag-sage'} gift-act-btn" data-gfid="${esc(g.GiftId)}" data-mode="toggleCake" title="點擊切換喜餅補寄狀態">
                      ${g.NeedShipCake ? '🍪 需補寄（點此結案）' : '✓ 已領／免寄'}
                    </button>
                  </td>
                  <td>
                    <button class="btn btn-danger-outline btn-sm gift-act-btn" data-gfid="${esc(g.GiftId)}" data-mode="delete">刪除</button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);padding:24px;">目前尚無禮金紀錄</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderAdminSettingsTab(d) {
    const s = d.settings;
    return `
      <section class="card stack-md">
        <h2 class="section-title" style="font-size:19px;">⚙️ 婚禮資訊、尾款與角色密碼設定</h2>
        <div class="grid-2">
          <div class="field" style="margin-bottom:0;"><label>新人完整顯示名稱</label><input id="setCouple" class="input" value="${esc(s.coupleNames)}"></div>
          <div class="field" style="margin-bottom:0;"><label>婚禮徽章縮寫（例如 岱♥雅）</label><input id="setMonogram" class="input" value="${esc(s.coupleMonogram)}"></div>
          <div class="field" style="margin-bottom:0;"><label>新郎姓名（男方戰隊顯示用）</label><input id="setGroom" class="input" value="${esc(s.groomName || '張琮岱')}"></div>
          <div class="field" style="margin-bottom:0;"><label>新娘姓名（女方戰隊顯示用）</label><input id="setBride" class="input" value="${esc(s.brideName || '廖美雅')}"></div>
          <div class="field" style="margin-bottom:0;"><label>婚宴場地</label><input id="setVenue" class="input" value="${esc(s.venueName)}"></div>
          <div class="field" style="margin-bottom:0;"><label>尾款目標金額（新台幣）</label><input id="setTarget" type="number" class="input" value="${esc(s.targetGiftAmount)}"></div>
          <div class="field" style="margin-bottom:0;"><label>婚禮日期</label><input id="setDate" type="date" class="input" value="${esc(s.weddingDate)}"></div>
          <div class="field" style="margin-bottom:0;"><label>一週年時光膠囊自動寄信日</label><input id="setAnni" type="date" class="input" value="${esc(s.anniversaryDate)}"></div>
          <div class="field" style="margin-bottom:0;"><label>一週年時光膠囊收件 Email（多組逗號分隔）</label><input id="setEmail" class="input" value="${esc(s.coupleEmail || '')}"></div>
        </div>
        <div class="divider"></div>
        <h3 class="section-title" style="font-size:16px;">💍 大螢幕婚紗照輪播＋彈幕・雲端照片清單（選填）</h3>
        <div class="field" style="margin-bottom:0;">
          <label>每行貼上一張婚紗照圖片網址或 Google Drive 公開分享連結（投影端也可直接點「📂 載入電腦婚紗照」零延遲播 4K 原圖）</label>
          <textarea id="setWeddingSlides" class="textarea" rows="3" placeholder="https://drive.google.com/file/d/你的照片ID/view&#10;https://example.com/wedding-photo-2.jpg">${esc(s.weddingSlides || '')}</textarea>
        </div>
        <div class="divider"></div>
        <h3 class="section-title" style="font-size:16px;">🔐 三組後場密碼管理</h3>
        <div class="grid-3">
          <div class="field" style="margin-bottom:0;"><label>👰 新娘儀表板密碼</label><input id="setBridePwd" class="input" value="${esc(s.bridePassword || '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>🧧 收禮桌人員密碼</label><input id="setRecPwd" class="input" value="${esc(s.receptionPassword || '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>🛠️ 管理後台密碼</label><input id="setAdminPwd" class="input" value="${esc(s.adminPassword || '')}"></div>
        </div>
        <div><button class="btn btn-primary" id="saveFullSettingsBtn">💾 儲存所有系統設定</button></div>
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <div><h2 class="section-title" style="font-size:19px;">🕰️ 一週年時光膠囊（已封存 ${d.timeCapsules.length} 封）</h2><p class="section-desc">為保留明年結婚週年的驚喜，預設隱藏祝福內文。</p></div>
          <button class="btn btn-outline btn-sm" id="toggleCapsulesBtn">${state.adminShowCapsules ? '隱藏信件內文' : '展開檢視內文'}</button>
        </div>
        <div class="stack-sm">
          ${d.timeCapsules.map(c => `
            <div class="card-subtle">
              <div class="row-between"><strong>${esc(c.GuestName)}</strong> <span class="tag tag-rose">預定寄送：${esc(c.AnniversaryDate)}</span></div>
              <div style="font-size:13px;color:var(--ink-secondary);margin-top:4px;">${state.adminShowCapsules ? esc(c.Message) : '🔒 內容已安全封存（待一週年紀念日自動寄出）'}</div>
            </div>
          `).join('') || '<div style="color:var(--ink-muted);">尚無封存信件</div>'}
        </div>
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="section-title" style="font-size:19px;">📸 共享拍貼相簿管理（${d.photos.length} 張）</h2>
          ${s.driveFolderUrl ? `<a class="btn btn-outline btn-sm" target="_blank" href="${esc(s.driveFolderUrl)}">開啟 Google Drive 資料夾</a>` : ''}
        </div>
        ${d.photos.length ? `
          <div class="album-grid">
            ${d.photos.map(p => `
              <div class="album-item">
                <img src="${esc(p.ThumbUrl)}" alt="拍貼">
                <div class="album-caption row-between">
                  <span>${esc(p.GuestName)}</span>
                  <button class="del-photo-btn" data-pid="${esc(p.PhotoId)}" style="color:#B25D6D;font-weight:700;" title="移除照片">✕</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<div style="color:var(--ink-muted);text-align:center;padding:16px;">目前尚無上傳的拍貼照片</div>'}
      </section>
    `;
  }

  function bindAdminTabEvents(root, d) {
    // 複製網址共用
    root.querySelectorAll('.copy-url-btn').forEach(btn => {
      btn.onclick = async () => { try { await navigator.clipboard.writeText(btn.dataset.url); showToast('已複製網址到剪貼簿！'); } catch (e) { showToast('請手動複製網址', true); } };
    });

    // Overview: GAS 連線測試 & 彩排工具
    const testGasBtn = document.getElementById('testConnectGasBtn');
    if (testGasBtn) {
      testGasBtn.onclick = async () => {
        const url = document.getElementById('adminGasUrlInput').value.trim();
        if (!url.startsWith('https://script.google.com/')) return showToast('請貼上正確的 https://script.google.com/.../exec 網址', true);
        testGasBtn.disabled = true; testGasBtn.textContent = '連線測試中…';
        try {
          const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'ping', payload: {} }), redirect: 'follow' });
          const json = await res.json();
          if (!json || !json.ok) throw new Error((json && json.error) || 'API 回應異常');
          localStorage.setItem('wedding_gas_api_url', url);
          document.getElementById('envBadge').textContent = 'GAS API 即時連線';
          showToast('連線成功！已切換為 Google Sheets 即時資料庫 🔌');
          await refreshAdminOverview();
          await refreshGuestBundle(true);
        } catch (err) {
          showToast('連線失敗：' + err.message, true);
          testGasBtn.disabled = false; testGasBtn.textContent = '🔌 測試並連線';
        }
      };
    }
    const discGasBtn = document.getElementById('disconnectGasBtn');
    if (discGasBtn) {
      discGasBtn.onclick = async () => {
        localStorage.removeItem('wedding_gas_api_url');
        document.getElementById('envBadge').textContent = '彩排互動預覽';
        showToast('已切回本機彩排預覽模式');
        await refreshAdminOverview();
        await refreshGuestBundle(true);
      };
    }
    const imp0109 = document.getElementById('importReal0109Btn');
    if (imp0109) {
      imp0109.onclick = async () => {
        if (!confirm('確定要將 0109 蘭克斯特 24 桌座位圖與 248 位賓客名單一鍵寫入系統嗎？（會完整保留既有的禮金與題庫）')) return;
        imp0109.disabled = true; imp0109.textContent = '匯入 248 位賓客與 24 桌圖中…';
        try {
          const res = await callApi('adminImportReal0109Data', { password: state.passwords.admin });
          clearAllSwr();
          showToast(`匯入完成！已同步 ${res.tableCount || 24} 桌與 ${res.guestCount || 248} 位賓客 🎉`);
          applyAdminOverview(res);
        } catch (err) {
          showToast('匯入失敗（若為線上 GAS 請先將新版 gas/Code.gs 貼回並建立新版本）：' + err.message, true);
          imp0109.disabled = false; imp0109.textContent = '📥 一鍵匯入 0109 蘭克斯特 248 人與 24 桌圖';
        }
      };
    }
    const simG = document.getElementById('simGroomBtn');
    if (simG) simG.onclick = async () => { await callApi('checkInGuest', { guestName: '劉承翰', tableId: 'T1', side: 'groom', title: '琮岱死黨兄弟', avatar: randomAvatarString() }); showToast('已模擬男方親友報到！'); refreshAdminOverview(); };
    const simB = document.getElementById('simBrideBtn');
    if (simB) simB.onclick = async () => { await callApi('checkInGuest', { guestName: '蘇怡君', tableId: 'T14', side: 'bride', title: '美雅超強閨蜜', avatar: randomAvatarString() }); showToast('已模擬女方親友報到！'); refreshAdminOverview(); };
    const simD = document.getElementById('simDanmakuBtn');
    if (simD) simD.onclick = async () => { await callApi('postWallMessage', { guestId: 'G002', guestName: '彩排小幫手', tableName: '主舞台測試', content: '祝張琮岱 ♥ 廖美雅百年好合，幸福爆棚！🌸🥂' }); showToast('已發送測試彈幕！'); refreshAdminOverview(); };
    const rstCh = document.getElementById('resetCheersBtn');
    if (rstCh) rstCh.onclick = async () => { const res = await callApi('updateWeddingSettings', { password: state.passwords.admin, updates: {}, resetCheers: true }); showToast('已歸零男女方集氣分數！'); applyAdminOverview(res); };
    const rstDemo = document.getElementById('resetDemoBtn');
    if (rstDemo) rstDemo.onclick = () => { localStorage.removeItem(DEMO_KEY); localStorage.removeItem('wedding_current_guest_id_v2'); clearAllSwr(); state.guestId = ''; showToast('已重置彩排範例資料！'); refreshAdminOverview(); refreshGuestBundle(true); };

    // Guests Tab
    const gSearch = document.getElementById('adminGuestSearchInput');
    if (gSearch) gSearch.oninput = e => { state.adminGuestSearch = e.target.value; renderAdminView(); const el = document.getElementById('adminGuestSearchInput'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
    root.querySelectorAll('[data-gflt]').forEach(btn => { btn.onclick = () => { state.adminGuestFilter = btn.dataset.gflt; renderAdminView(); }; });
    const addGBtn = document.getElementById('openAddGuestBtn');
    if (addGBtn) addGBtn.onclick = () => openAdminGuestModal(null, d.tables);
    const bulkGBtn = document.getElementById('openBulkGuestBtn');
    if (bulkGBtn) bulkGBtn.onclick = () => openAdminBulkImportModal();
    root.querySelectorAll('.edit-guest-btn').forEach(btn => { btn.onclick = () => openAdminGuestModal(d.guests.find(x => x.GuestId === btn.dataset.gid), d.tables); });
    root.querySelectorAll('.del-guest-btn').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(`確定要刪除賓客「${btn.dataset.gname}」嗎？`)) return;
        const res = await callApi('adminDeleteGuest', { password: state.passwords.admin, guestId: btn.dataset.gid });
        showToast('已刪除賓客'); applyAdminOverview(res);
      };
    });

    // Tables Tab
    const adminMapImg = document.getElementById('adminViewVenueMapBtn');
    if (adminMapImg) adminMapImg.onclick = openVenueFloorplanModal;
    const addTBtn = document.getElementById('openAddTableBtn');
    if (addTBtn) addTBtn.onclick = () => openAdminTableModal(null);
    root.querySelectorAll('.edit-table-btn').forEach(btn => { btn.onclick = () => openAdminTableModal(d.tables.find(x => x.TableId === btn.dataset.tid)); });
    root.querySelectorAll('.del-table-btn').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(`確定要刪除桌次「${btn.dataset.tid}」嗎？`)) return;
        const res = await callApi('adminDeleteTable', { password: state.passwords.admin, tableId: btn.dataset.tid });
        showToast('已刪除桌次'); applyAdminOverview(res);
      };
    });

    // Quests Tab
    const addQBtn = document.getElementById('openAddQuestBtn');
    if (addQBtn) addQBtn.onclick = () => openAdminQuestModal(null);
    root.querySelectorAll('.edit-quest-btn').forEach(btn => { btn.onclick = () => openAdminQuestModal(d.quests.find(x => x.QuestId === btn.dataset.qid)); });
    root.querySelectorAll('.del-quest-btn').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm('確定要刪除此尋寶任務嗎？')) return;
        const res = await callApi('adminDeleteQuest', { password: state.passwords.admin, questId: btn.dataset.qid });
        showToast('已刪除任務'); applyAdminOverview(res);
      };
    });

    // Quiz Tab
    const syncQz = document.getElementById('adminSyncQuizBtn');
    if (syncQz) syncQz.onclick = () => refreshAdminOverview();
    root.querySelectorAll('[data-qact]').forEach(btn => {
      btn.onclick = async () => {
        try {
          const res = await callApi('hostControlQuiz', { password: state.passwords.admin, action: btn.dataset.qact, questionIndex: btn.dataset.qidx ? Number(btn.dataset.qidx) : undefined });
          state.adminData.quiz = res.quiz;
          writeSwr('adminData', state.adminData, true);
          if (state.bundle) state.bundle.quiz = res.quiz;
          showToast('快問快答狀態已更新：' + res.quiz.state); renderAdminView();
        } catch (err) { showToast(err.message, true); }
      };
    });
    const addQzBtn = document.getElementById('openAddQuizBtn');
    if (addQzBtn) addQzBtn.onclick = () => openAdminQuizModal(null, d.quizQuestions.length + 1);
    root.querySelectorAll('.edit-quiz-btn').forEach(btn => { btn.onclick = () => openAdminQuizModal(d.quizQuestions.find(x => Number(x.QuestionIndex) === Number(btn.dataset.qidx))); });
    root.querySelectorAll('.del-quiz-btn').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(`確定要刪除第 ${btn.dataset.qidx} 題嗎？`)) return;
        const res = await callApi('adminDeleteQuizQuestion', { password: state.passwords.admin, questionIndex: Number(btn.dataset.qidx) });
        showToast('已刪除題目'); applyAdminOverview(res);
      };
    });

    // Messages Tab
    root.querySelectorAll('.mod-msg-btn').forEach(btn => {
      btn.onclick = async () => {
        if (btn.dataset.mode === 'delete' && !confirm('確定要永久刪除此留言？')) return;
        const res = await callApi('adminModerateMessage', { password: state.passwords.admin, msgId: btn.dataset.mid, mode: btn.dataset.mode });
        showToast(btn.dataset.mode === 'delete' ? '已刪除留言' : '已切換留言顯示狀態'); applyAdminOverview(res);
      };
    });

    // Gifts Tab
    const expBtn = document.getElementById('exportGiftsCsvBtn');
    if (expBtn) expBtn.onclick = () => exportGiftsCsv(d.gifts);
    root.querySelectorAll('.gift-act-btn').forEach(btn => {
      btn.onclick = async () => {
        if (btn.dataset.mode === 'delete' && !confirm('確定要刪除這筆禮金紀錄嗎？')) return;
        const res = await callApi('adminManageGift', { password: state.passwords.admin, giftId: btn.dataset.gfid, mode: btn.dataset.mode });
        showToast(btn.dataset.mode === 'delete' ? '已刪除禮金紀錄' : '已更新喜餅補寄狀態'); applyAdminOverview(res);
      };
    });

    // Settings Tab
    const saveFullBtn = document.getElementById('saveFullSettingsBtn');
    if (saveFullBtn) {
      saveFullBtn.onclick = async () => {
        try {
          const newAdminPwd = document.getElementById('setAdminPwd').value.trim();
          const res = await callApi('updateWeddingSettings', {
            password: state.passwords.admin,
            updates: {
              coupleNames: document.getElementById('setCouple').value.trim(),
              coupleMonogram: document.getElementById('setMonogram').value.trim(),
              groomName: document.getElementById('setGroom').value.trim(),
              brideName: document.getElementById('setBride').value.trim(),
              venueName: document.getElementById('setVenue').value.trim(),
              targetGiftAmount: Number(document.getElementById('setTarget').value || 680000),
              weddingDate: document.getElementById('setDate').value,
              anniversaryDate: document.getElementById('setAnni').value,
              coupleEmail: document.getElementById('setEmail').value.trim(),
              weddingSlides: document.getElementById('setWeddingSlides') ? document.getElementById('setWeddingSlides').value.trim() : '',
              bridePassword: document.getElementById('setBridePwd').value.trim(),
              receptionPassword: document.getElementById('setRecPwd').value.trim(),
              adminPassword: newAdminPwd
            }
          });
          if (newAdminPwd) { state.passwords.admin = newAdminPwd; setSavedRolePwd('admin', newAdminPwd); }
          clearSwr('screenFeed', false);
          showToast('所有婚禮設定、婚紗照清單與密碼已儲存！✨');
          applyAdminOverview(res);
        } catch (err) { showToast(err.message, true); }
      };
    }
    const togCap = document.getElementById('toggleCapsulesBtn');
    if (togCap) togCap.onclick = () => { state.adminShowCapsules = !state.adminShowCapsules; renderAdminView(); };
    root.querySelectorAll('.del-photo-btn').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm('確定要從共享相簿牆移除這張照片？')) return;
        const res = await callApi('adminDeletePhoto', { password: state.passwords.admin, photoId: btn.dataset.pid });
        showToast('已移除照片'); applyAdminOverview(res);
      };
    });
  }

  function openAdminGuestModal(g, tables) {
    const isEdit = Boolean(g);
    openModal(`
      <div class="stack-sm">
        <h3 class="section-title">${isEdit ? '編輯賓客資料' : '＋ 新增賓客'}</h3>
        <div class="grid-2">
          <div class="field" style="margin-bottom:0;"><label>姓名 *</label><input id="mgName" class="input" value="${esc(g ? g.Name : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>手機末三碼</label><input id="mgPhone" class="input" maxlength="4" value="${esc(g ? g.PhoneLast3 : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>所屬陣營</label>
            <select id="mgSide" class="select">
              <option value="groom" ${(!g || g.Side !== 'bride') ? 'selected' : ''}>🤵 男方親友（琮岱隊）</option>
              <option value="bride" ${(g && g.Side === 'bride') ? 'selected' : ''}>👰 女方親友（美雅隊）</option>
            </select>
          </div>
          <div class="field" style="margin-bottom:0;"><label>桌次</label>
            <select id="mgTable" class="select">${tables.map(t => `<option value="${esc(t.TableId)}" ${g && g.TableId === t.TableId ? 'selected' : ''}>${esc(t.TableId)}・${esc(t.TableName)}</option>`).join('')}</select>
          </div>
          <div class="field" style="margin-bottom:0;"><label>專屬稱號</label><input id="mgTitle" class="input" value="${esc(g ? g.Title : '婚禮貴賓')}"></div>
          <div class="field" style="margin-bottom:0;"><label>積分</label><input id="mgPoints" type="number" class="input" value="${g ? g.Points : 0}"></div>
        </div>
        <div class="field" style="margin-bottom:0;"><label>備註（吃素、兒童椅等）</label><input id="mgNote" class="input" value="${esc(g ? g.Note : '')}"></div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;margin-top:4px;">
          <input id="mgChecked" type="checkbox" ${g && g.CheckedIn ? 'checked' : ''}> 已完成現場報到
        </label>
        <div class="row-between" style="margin-top:8px;">
          <button class="btn btn-outline" id="mgCancel">取消</button>
          <button class="btn btn-primary" id="mgSave">💾 儲存賓客</button>
        </div>
      </div>
    `);
    document.getElementById('mgCancel').onclick = closeModal;
    document.getElementById('mgSave').onclick = async () => {
      try {
        const res = await callApi('adminSaveGuest', {
          password: state.passwords.admin,
          guest: {
            GuestId: g ? g.GuestId : '',
            Name: document.getElementById('mgName').value.trim(),
            PhoneLast3: document.getElementById('mgPhone').value.trim(),
            Side: document.getElementById('mgSide').value,
            TableId: document.getElementById('mgTable').value,
            Title: document.getElementById('mgTitle').value.trim(),
            Points: Number(document.getElementById('mgPoints').value || 0),
            Note: document.getElementById('mgNote').value.trim(),
            CheckedIn: document.getElementById('mgChecked').checked
          }
        });
        closeModal(); showToast(isEdit ? '賓客資料已更新！' : '已新增賓客！'); applyAdminOverview(res);
      } catch (err) { showToast(err.message, true); }
    };
  }

  function openAdminBulkImportModal() {
    openModal(`
      <div class="stack-sm">
        <h3 class="section-title">📥 批量貼上匯入賓客名單</h3>
        <p class="section-desc">每行一位賓客，欄位以逗號 <code>,</code> 或 Tab（直接從 Excel 複製貼上）分隔：<br><strong>姓名, 手機末三碼, 桌號, 男/女方, 稱號, 備註</strong></p>
        <textarea id="bulkGuestText" class="textarea" rows="7" placeholder="王小明, 123, T1, 男方, 大學同學, 吃素&#10;林小美, 456, T2, 女方, 新娘閨蜜, 攜伴1位"></textarea>
        <div class="row-between">
          <button class="btn btn-outline" id="bulkCancel">取消</button>
          <button class="btn btn-primary" id="bulkRunBtn">✨ 立即批量匯入</button>
        </div>
      </div>
    `);
    document.getElementById('bulkCancel').onclick = closeModal;
    document.getElementById('bulkRunBtn').onclick = async () => {
      const raw = document.getElementById('bulkGuestText').value.trim();
      if (!raw) return showToast('請先貼上名單內容', true);
      const parsed = raw.split(/\r?\n/).map(line => {
        const cols = line.split(/[\t,，]/).map(s => s.trim());
        const sideRaw = cols[3] || '';
        const side = (sideRaw.includes('女') || sideRaw.toLowerCase() === 'bride') ? 'bride' : 'groom';
        return { Name: cols[0] || '', PhoneLast3: cols[1] || '', TableId: cols[2] || 'T1', Side: side, Title: cols[4] || '婚禮貴賓', Note: cols[5] || '' };
      }).filter(x => x.Name);
      if (!parsed.length) return showToast('解析不到有效賓客姓名', true);
      try {
        const res = await callApi('adminBulkImportGuests', { password: state.passwords.admin, guests: parsed });
        closeModal(); showToast(`成功批量匯入 ${res.importedCount} 位賓客！🎉`); applyAdminOverview(res);
      } catch (err) { showToast(err.message, true); }
    };
  }

  function openAdminTableModal(t) {
    const isEdit = Boolean(t);
    openModal(`
      <div class="stack-sm">
        <h3 class="section-title">${isEdit ? '編輯桌次與歡迎詞' : '＋ 新增桌次'}</h3>
        <div class="grid-2">
          <div class="field" style="margin-bottom:0;"><label>桌號（例如 T7）*</label><input id="mtId" class="input" ${isEdit ? 'readonly' : ''} value="${esc(t ? t.TableId : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>桌名 *</label><input id="mtName" class="input" value="${esc(t ? t.TableName : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>區域說明</label><input id="mtZone" class="input" value="${esc(t ? t.Zone : '宴會區')}"></div>
          <div class="field" style="margin-bottom:0;"><label>座位人數</label><input id="mtSeats" type="number" class="input" value="${t ? t.Seats : 10}"></div>
          <div class="field" style="margin-bottom:0;"><label>平面圖 X 座標 (10–90)</label><input id="mtX" type="number" min="5" max="95" class="input" value="${t ? t.PosX : 50}"></div>
          <div class="field" style="margin-bottom:0;"><label>平面圖 Y 座標 (20–92)</label><input id="mtY" type="number" min="15" max="95" class="input" value="${t ? t.PosY : 50}"></div>
        </div>
        <div class="field" style="margin-bottom:0;"><label>新人給該桌的專屬歡迎詞</label><textarea id="mtMsg" class="textarea" rows="3">${esc(t ? t.WelcomeMessage : '')}</textarea></div>
        <div class="row-between">
          <button class="btn btn-outline" id="mtCancel">取消</button>
          <button class="btn btn-primary" id="mtSave">💾 儲存桌次</button>
        </div>
      </div>
    `);
    document.getElementById('mtCancel').onclick = closeModal;
    document.getElementById('mtSave').onclick = async () => {
      try {
        const res = await callApi('adminSaveTable', {
          password: state.passwords.admin,
          table: {
            TableId: document.getElementById('mtId').value.trim(),
            TableName: document.getElementById('mtName').value.trim(),
            Zone: document.getElementById('mtZone').value.trim(),
            Seats: Number(document.getElementById('mtSeats').value || 10),
            PosX: Number(document.getElementById('mtX').value || 50),
            PosY: Number(document.getElementById('mtY').value || 50),
            WelcomeMessage: document.getElementById('mtMsg').value.trim()
          }
        });
        closeModal(); showToast('桌次已儲存！'); applyAdminOverview(res);
      } catch (err) { showToast(err.message, true); }
    };
  }

  function openAdminQuestModal(q) {
    openModal(`
      <div class="stack-sm">
        <h3 class="section-title">${q ? '編輯尋寶任務' : '＋ 新增尋寶任務'}</h3>
        <div class="field" style="margin-bottom:0;"><label>任務標題 *</label><input id="mqTitle" class="input" value="${esc(q ? q.Title : '')}"></div>
        <div class="field" style="margin-bottom:0;"><label>任務說明</label><textarea id="mqDesc" class="textarea" rows="2">${esc(q ? q.Description : '')}</textarea></div>
        <div class="grid-2">
          <div class="field" style="margin-bottom:0;"><label>獎勵積分</label><input id="mqPts" type="number" class="input" value="${q ? q.Points : 150}"></div>
          <div class="field" style="margin-bottom:0;"><label>解鎖成就徽章名稱</label><input id="mqBadge" class="input" value="${esc(q ? q.BadgeName : '尋寶達人')}"></div>
        </div>
        <div class="field" style="margin-bottom:0;"><label>通關密語（選填，留空則不驗證密語）</label><input id="mqCode" class="input" value="${esc(q ? q.SecretCode : '')}"></div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;">
          <input id="mqPhoto" type="checkbox" ${q && q.RequirePhoto ? 'checked' : ''}> 需上傳照片完成任務
        </label>
        <div class="row-between">
          <button class="btn btn-outline" id="mqCancel">取消</button>
          <button class="btn btn-primary" id="mqSave">💾 儲存任務</button>
        </div>
      </div>
    `);
    document.getElementById('mqCancel').onclick = closeModal;
    document.getElementById('mqSave').onclick = async () => {
      try {
        const res = await callApi('adminSaveQuest', {
          password: state.passwords.admin,
          quest: {
            QuestId: q ? q.QuestId : '',
            Title: document.getElementById('mqTitle').value.trim(),
            Description: document.getElementById('mqDesc').value.trim(),
            Points: Number(document.getElementById('mqPts').value || 100),
            BadgeName: document.getElementById('mqBadge').value.trim(),
            RequirePhoto: document.getElementById('mqPhoto').checked,
            SecretCode: document.getElementById('mqCode').value.trim()
          }
        });
        closeModal(); showToast('尋寶任務已儲存！'); applyAdminOverview(res);
      } catch (err) { showToast(err.message, true); }
    };
  }

  function openAdminQuizModal(q, nextIdx) {
    const idx = q ? q.QuestionIndex : nextIdx;
    openModal(`
      <div class="stack-sm">
        <h3 class="section-title">${q ? `編輯第 ${idx} 題` : `＋ 新增第 ${idx} 題`}</h3>
        <div class="field" style="margin-bottom:0;"><label>題目內容 *</label><input id="qzQ" class="input" value="${esc(q ? q.Question : '')}"></div>
        <div class="grid-2">
          <div class="field" style="margin-bottom:0;"><label>選項 A</label><input id="qzA" class="input" value="${esc(q ? q.OptionA : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>選項 B</label><input id="qzB" class="input" value="${esc(q ? q.OptionB : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>選項 C</label><input id="qzC" class="input" value="${esc(q ? q.OptionC : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>選項 D</label><input id="qzD" class="input" value="${esc(q ? q.OptionD : '')}"></div>
          <div class="field" style="margin-bottom:0;"><label>正確答案</label>
            <select id="qzAns" class="select">
              <option value="0" ${q && Number(q.CorrectIndex) === 0 ? 'selected' : ''}>選項 A</option>
              <option value="1" ${q && Number(q.CorrectIndex) === 1 ? 'selected' : ''}>選項 B</option>
              <option value="2" ${q && Number(q.CorrectIndex) === 2 ? 'selected' : ''}>選項 C</option>
              <option value="3" ${q && Number(q.CorrectIndex) === 3 ? 'selected' : ''}>選項 D</option>
            </select>
          </div>
          <div class="field" style="margin-bottom:0;"><label>答題限時（秒）</label><input id="qzSec" type="number" class="input" value="${q ? q.TimeLimitSec : 20}"></div>
        </div>
        <div class="field" style="margin-bottom:0;"><label>揭曉答案後顯示的新人小故事</label><textarea id="qzStory" class="textarea" rows="2">${esc(q ? q.Story : '')}</textarea></div>
        <div class="row-between">
          <button class="btn btn-outline" id="qzCancel">取消</button>
          <button class="btn btn-primary" id="qzSave">💾 儲存題目</button>
        </div>
      </div>
    `);
    document.getElementById('qzCancel').onclick = closeModal;
    document.getElementById('qzSave').onclick = async () => {
      try {
        const res = await callApi('adminSaveQuizQuestion', {
          password: state.passwords.admin,
          question: {
            QuestionIndex: idx,
            Question: document.getElementById('qzQ').value.trim(),
            OptionA: document.getElementById('qzA').value.trim(),
            OptionB: document.getElementById('qzB').value.trim(),
            OptionC: document.getElementById('qzC').value.trim(),
            OptionD: document.getElementById('qzD').value.trim(),
            CorrectIndex: Number(document.getElementById('qzAns').value || 0),
            TimeLimitSec: Number(document.getElementById('qzSec').value || 20),
            Story: document.getElementById('qzStory').value.trim()
          }
        });
        closeModal(); showToast('快問快答題目已儲存！'); applyAdminOverview(res);
      } catch (err) { showToast(err.message, true); }
    };
  }

  function exportGiftsCsv(gifts) {
    const headers = ['禮金編號', '時間', '賓客姓名', '金額', '支付方式', '多人合包', '合包名單', '需補寄喜餅', '現場已領喜餅', '經手人員', '備註'];
    const escCsv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = gifts.map(g => [
      g.GiftId, g.Timestamp, g.GuestName, g.Amount, g.Method,
      g.IsGroupGift ? '是' : '否', g.GroupMembers || '',
      g.NeedShipCake ? '需補寄' : '否', g.CakeTaken ? '已領' : '否',
      g.StaffName || '', g.Note || ''
    ].map(escCsv).join(','));
    const csv = '\uFEFF' + [headers.map(escCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `婚禮禮金對帳表_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast('已匯出 Excel 專用 UTF-8 CSV 禮金對帳表！📤');
  }

  function renderRoleLogin(root, role, title, desc, demoHint) {
    root.innerHTML = `
      <div class="card stack-md" style="max-width:440px;margin:32px auto;text-align:center;">
        <div style="font-size:40px;">🔐</div>
        <div><h1 class="section-title">${title}</h1><p class="section-desc" style="margin-top:6px;">${desc}</p></div>
        <div class="field" style="text-align:left;">
          <label>請輸入專屬通行密碼</label>
          <input id="rolePwdInput" type="password" class="input" placeholder="請輸入密碼" autocomplete="off">
          ${!isLiveBackend() ? `<div style="font-size:12px;color:var(--rose-deep);margin-top:6px;">彩排預覽預設密碼：<strong>${demoHint}</strong></div>` : ''}
        </div>
        <button id="roleLoginBtn" class="btn btn-primary btn-block">驗證進入</button>
      </div>
    `;
    const doLogin = async () => {
      const pwd = document.getElementById('rolePwdInput').value;
      const btn = document.getElementById('roleLoginBtn'); btn.disabled = true;
      try {
        if (role === 'bride') { state.brideData = await callApi('getBrideDashboardData', pwd); state.passwords.bride = pwd; setSavedRolePwd('bride', pwd); writeSwr('brideData', state.brideData, true); state.pollTimer = setInterval(() => { if (!document.hidden) refreshBrideDashboard(); }, 8000); }
        else if (role === 'reception') { state.receptionData = await callApi('getReceptionData', pwd); state.passwords.reception = pwd; setSavedRolePwd('reception', pwd); writeSwr('receptionData', state.receptionData, true); }
        else if (role === 'admin') { state.adminData = await callApi('adminGetOverview', pwd); state.passwords.admin = pwd; setSavedRolePwd('admin', pwd); writeSwr('adminData', state.adminData, true); if (state.adminData && state.adminData.settings) applyBrandHeader(state.adminData.settings); }
        showToast('驗證成功！'); render();
      } catch (err) { showToast(err.message || '密碼不正確', true); btn.disabled = false; }
    };
    document.getElementById('roleLoginBtn').onclick = doLogin;
    document.getElementById('rolePwdInput').onkeydown = e => { if (e.key === 'Enter') doLogin(); };
  }

  let enteredNativeFullscreenAt = 0;
  function exitTheaterFullscreenIfActive() {
    if (!state.slideshow.theaterMode) return;
    state.slideshow.theaterMode = false;
    enteredNativeFullscreenAt = 0;
    document.body.classList.remove('theater-fullscreen');
    const theaterBtn = document.getElementById('ssTheaterBtn');
    if (theaterBtn) {
      theaterBtn.textContent = '🎬 純淨全螢幕投影';
      theaterBtn.classList.remove('active');
    }
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.slideshow.theaterMode) {
      exitTheaterFullscreenIfActive();
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
      enteredNativeFullscreenAt = Date.now();
    } else if (state.slideshow.theaterMode && enteredNativeFullscreenAt > 0 && (Date.now() - enteredNativeFullscreenAt) > 400) {
      exitTheaterFullscreenIfActive();
    }
  });

  window.addEventListener('DOMContentLoaded', initApp);
})();
