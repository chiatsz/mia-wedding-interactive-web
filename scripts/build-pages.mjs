import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/home/antigravity/wedding-gas';
const ARTIFACT_PREVIEW = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/2b3c91e5-175c-4030-84d2-613797345a1b/wedding_preview.html';

const indexTpl = fs.readFileSync(path.join(ROOT, 'Index.html'), 'utf8');
const stylesRaw = fs.readFileSync(path.join(ROOT, 'Styles.html'), 'utf8');
const appRaw = fs.readFileSync(path.join(ROOT, 'App.html'), 'utf8');
const codeGs = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8');

const cssContent = stylesRaw.replace(/^<style>\s*/, '').replace(/\s*<\/style>\s*$/, '') + '\n';
const jsContent = appRaw.replace(/^<script>\s*/, '').replace(/\s*<\/script>\s*$/, '') + '\n';

// Syntax-check JS before emitting anything
new Function(jsContent);
new Function(codeGs);

// 1. Write shared static assets
fs.writeFileSync(path.join(ROOT, 'styles.css'), cssContent, 'utf8');
fs.writeFileSync(path.join(ROOT, 'app.js'), jsContent, 'utf8');

// Helper to build a static page from Index.html template
function buildStaticHtml({ title, boot, roleBadge, unlocked = false, inlineAssets = false }) {
  let html = indexTpl;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);

  if (!unlocked) {
    html = html.replace(
      /<nav class="role-switcher"[\s\S]*?<\/nav>/,
      `<nav class="role-switcher" aria-label="目前控台">\n        <span class="role-pill-static">${roleBadge}</span>\n        <span class="env-badge" id="envBadge">連線中</span>\n      </nav>`
    );
  }

  const bootScript = `<script>\n    window.__WEDDING_BOOT__ = ${JSON.stringify(boot, null, 6).replace(/\n/g, '\n    ')};\n  </script>`;
  html = html.replace(
    /<script>\s*window\.__WEDDING_BOOT__\s*=\s*\{[\s\S]*?\};\s*<\/script>/,
    bootScript
  );

  if (inlineAssets) {
    html = html.replace("<?!= include('Styles'); ?>", stylesRaw);
    html = html.replace("<?!= include('App'); ?>", appRaw);
  } else {
    html = html.replace("<?!= include('Styles'); ?>", '<link rel="stylesheet" href="./styles.css">');
    html = html.replace(
      "<?!= include('App'); ?>",
      '<script src="./config.js"></script>\n  <script src="./app.js"></script>'
    );
  }
  return html;
}

// 2. Define all standalone console pages
const STANDALONE_PAGES = [
  // 五大角色獨立專頁（賓客、收禮桌、新娘、紅毯大螢幕）
  {
    file: 'index.html',
    title: '張琮岱 ♥ 廖美雅・婚禮賓客報到與互動',
    roleBadge: '🎀 賓客專屬互動頁',
    boot: { initialView: 'guest', locked: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'reception.html',
    title: '張琮岱 ♥ 廖美雅・收禮桌禮金登錄專頁',
    roleBadge: '🧧 收禮桌專頁',
    boot: { initialView: 'reception', locked: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'bride.html',
    title: '廖美雅・新娘專屬安心儀表板',
    roleBadge: '👰 新娘安心儀表板',
    boot: { initialView: 'bride', locked: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'screen.html',
    title: '張琮岱 ♥ 廖美雅・紅毯大螢幕連動',
    roleBadge: '✨ 紅毯大螢幕',
    boot: { initialView: 'screen', locked: true, initialGuestId: '', appUrl: '' }
  },

  // 管理後台八大獨立控台專頁
  {
    file: 'admin.html',
    title: '張琮岱 ♥ 廖美雅・婚禮後台總覽控台',
    roleBadge: '🛠️ 後台總覽',
    boot: { initialView: 'admin', initialTab: 'overview', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-guests.html',
    title: '張琮岱 ♥ 廖美雅・賓客名單管理控台',
    roleBadge: '👥 賓客管理控台',
    boot: { initialView: 'admin', initialTab: 'guests', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-gifts.html',
    title: '張琮岱 ♥ 廖美雅・禮金帳冊對帳控台',
    roleBadge: '🧧 禮金對帳控台',
    boot: { initialView: 'admin', initialTab: 'gifts', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-tables.html',
    title: '張琮岱 ♥ 廖美雅・桌次與座位圖控台',
    roleBadge: '🪑 桌次座位控台',
    boot: { initialView: 'admin', initialTab: 'tables', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-quests.html',
    title: '張琮岱 ♥ 廖美雅・尋寶任務管理控台',
    roleBadge: '🧭 尋寶任務控台',
    boot: { initialView: 'admin', initialTab: 'quests', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-quiz.html',
    title: '張琮岱 ♥ 廖美雅・快問快答主持控台',
    roleBadge: '⚡ 快答主持控台',
    boot: { initialView: 'admin', initialTab: 'quiz', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-messages.html',
    title: '張琮岱 ♥ 廖美雅・祝福牆審核控台',
    roleBadge: '💬 祝福審核控台',
    boot: { initialView: 'admin', initialTab: 'messages', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  },
  {
    file: 'admin-settings.html',
    title: '張琮岱 ♥ 廖美雅・婚禮設定與相簿控台',
    roleBadge: '⚙️ 系統設定控台',
    boot: { initialView: 'admin', initialTab: 'settings', locked: true, adminMultiPage: true, initialGuestId: '', appUrl: '' }
  }
];

for (const page of STANDALONE_PAGES) {
  const out = buildStaticHtml(page);
  fs.writeFileSync(path.join(ROOT, page.file), out, 'utf8');
}

// 3. Build portal.html — Staff & Couple Hub Page linking to all standalone pages
const portalHtml = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <title>張琮岱 ♥ 廖美雅・婚禮各控台專屬總入口</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23C993A0'/%3E%3Cstop offset='100%25' stop-color='%2389A7C2'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='32' cy='32' r='30' fill='url(%23g)'/%3E%3Ctext x='32' y='41' text-anchor='middle' font-size='28' fill='%23FFFDFD' font-family='Georgia,serif'%3E%E2%99%A5%3C/text%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Huninn&family=M+PLUS+Rounded+1c:wght@400;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="./styles.css">
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand-mark">
        <div class="monogram-seal">岱♥雅</div>
        <div class="brand-text">
          <div class="brand-title">張琮岱 &amp; 廖美雅</div>
          <div class="brand-sub">婚禮各控台獨立頁面總入口</div>
        </div>
      </div>
      <nav class="role-switcher" aria-label="控台總入口">
        <span class="role-pill-static">💒 工作人員控台總入口</span>
        <a class="role-btn" href="./preview.html">🧪 整合彩排預覽</a>
      </nav>
    </div>
  </header>

  <main class="main-wrap">
    <div class="stack-lg">
      <section class="guest-hero" style="padding:26px 24px;">
        <div class="guest-hero-script">Wedding Consoles Directory</div>
        <h1 class="section-title" style="font-size:28px;">張琮岱 ♥ 廖美雅・婚禮分頁控台總覽</h1>
        <p class="section-desc" style="max-width:640px;margin:8px auto 0;">
          每個角色與管理控台都已拆分為<strong>獨立網址與獨立頁面</strong>，彼此完全隔離。賓客掃描報到頁不會看到任何工作人員入口，您也能依照分工把對應控台交給招待、主持人或財務夥伴。
        </p>
      </section>

      <section class="stack-md">
        <div>
          <h2 class="section-title">🎀 一、現場四大角色獨立專頁</h2>
          <p class="section-desc">各裝置開啟專屬頁面，無跨角色切換列，操作更專注防誤觸。</p>
        </div>
        <div class="grid-2" id="roleCardsGrid"></div>
      </section>

      <section class="stack-md">
        <div>
          <h2 class="section-title">🛠️ 二、管理後台八大獨立控台專頁</h2>
          <p class="section-desc">後台各項管理功能各自獨立成頁（預設密碼 <code>admin2026</code>，同一瀏覽器登入一次即可自由切換各後台分頁）。</p>
        </div>
        <div class="grid-2" id="adminCardsGrid"></div>
      </section>
    </div>
  </main>

  <div id="toastStack" class="toast-stack"></div>

  <script>
    (function () {
      const dirBase = window.location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
      const roleCards = [
        { icon: '🎀', title: '賓客報到與互動專頁', file: 'index.html', tag: '印在迎賓立牌／桌卡', tagClass: 'tag-bride', desc: '純賓客視角：QR 報到、五層虛擬角色客製、男／女方聲勢大比拚、座位平面圖、尋寶闖關、祝福牆、快問快答、拍貼機與時光膠囊。' },
        { icon: '🧧', title: '收禮桌禮金登錄專頁', file: 'reception.html', tag: '招待平板・預設密碼 8888', tagClass: 'tag-rose', desc: '快速姓名／末三碼搜尋帶出賓客、紅包面額快選、一鍵標註合包與補寄喜餅，送出前強制大字體防呆確認。' },
        { icon: '👰', title: '新娘專屬安心儀表板', file: 'bride.html', tag: '新娘手機・預設密碼 5201314', tagClass: 'tag-bride', desc: '超大字體即時顯示目前禮金總額與尾款達標進度條，每 5 秒自動同步收禮桌，在新娘房也能徹底安心。' },
        { icon: '✨', title: '紅毯大螢幕投影專頁', file: 'screen.html', tag: '接宴會廳投影機／主螢幕', tagClass: 'tag-groom', desc: '深邃莫蘭迪暮藍灰大螢幕：即時迎賓動畫、男女方親友聲勢拔河戰、祝福彈幕瀑布流、積分排行、快答題目與拍貼牆。' }
      ];

      const adminCards = [
        { icon: '📊', title: '後台總覽與 GAS 連線', file: 'admin.html', desc: '全場即時數據總覽、Google Apps Script 雲端連線測試、彩排模擬按鈕與所有 QR 網址清單。' },
        { icon: '👥', title: '賓客名單管理控台', file: 'admin-guests.html', desc: '新增／編輯／刪除賓客、支援從 Excel 批量貼上匯入名單、一鍵複製每位賓客專屬報到連結。' },
        { icon: '🧧', title: '禮金帳冊與喜餅對帳控台', file: 'admin-gifts.html', desc: '完整禮金明細檢視、一鍵標記喜餅已補寄結案、一鍵匯出 Excel 專用 UTF-8 CSV 對帳表。' },
        { icon: '🪑', title: '桌次與座位平面圖控台', file: 'admin-tables.html', desc: '管理每一桌名稱、席次、新人給該桌的專屬歡迎詞，調整 X/Y 座標並即時預覽 SVG 平面圖。' },
        { icon: '🧭', title: '尋寶任務管理控台', file: 'admin-quests.html', desc: '自訂破冰任務、點數獎勵、徽章名稱、是否需拍照打卡或設定現場通關密語。' },
        { icon: '⚡', title: '快問快答主持控台', file: 'admin-quiz.html', desc: '專交給主持人的現場遙控器（開始搶答／公布正解／下一題／總排行）與題庫增刪改。' },
        { icon: '💬', title: '祝福牆審核控台', file: 'admin-messages.html', desc: '即時審核賓客留言，一鍵隱藏／恢復上牆或刪除不適合投影到大螢幕的訊息。' },
        { icon: '⚙️', title: '婚禮設定・相簿與時光膠囊', file: 'admin-settings.html', desc: '修改新人姓名、場地、尾款目標、三組角色密碼，管理拍貼雲端相簿與一週年時光膠囊。' }
      ];

      function showToast(msg) {
        const stack = document.getElementById('toastStack');
        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = msg;
        stack.appendChild(el);
        setTimeout(() => el.remove(), 2600);
      }

      function renderCards(containerId, items) {
        const el = document.getElementById(containerId);
        el.innerHTML = items.map(item => {
          const fullUrl = dirBase + item.file;
          return \`
            <article class="portal-card">
              <div class="stack-sm">
                <div style="display:flex;align-items:center;gap:12px;">
                  <div class="portal-card-icon">\${item.icon}</div>
                  <div style="min-width:0;flex:1;">
                    <div style="font-size:17px;font-weight:700;color:var(--ink-primary);">\${item.title}</div>
                    \${item.tag ? \`<span class="tag \${item.tagClass}" style="margin-top:4px;">\${item.tag}</span>\` : \`<code style="font-size:12px;color:var(--blue-deep);">\${item.file}</code>\`}
                  </div>
                </div>
                <p style="margin:0;font-size:13.5px;color:var(--ink-secondary);line-height:1.6;">\${item.desc}</p>
              </div>
              <div class="row-between" style="flex-wrap:wrap;padding-top:6px;border-top:1px dashed var(--border-warm);">
                <code style="font-size:11.5px;color:var(--ink-muted);">./\${item.file}</code>
                <div class="row-wrap" style="gap:6px;">
                  <button type="button" class="btn btn-outline btn-sm copy-link-btn" data-url="\${fullUrl}">複製網址</button>
                  <a class="btn btn-primary btn-sm" href="./\${item.file}">進入控台 →</a>
                </div>
              </div>
            </article>
          \`;
        }).join('');
      }

      renderCards('roleCardsGrid', roleCards);
      renderCards('adminCardsGrid', adminCards);

      document.querySelectorAll('.copy-link-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url;
          if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => showToast('已複製網址：' + url));
          else showToast(url);
        });
      });
    })();
  </script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'portal.html'), portalHtml, 'utf8');

// 4. Keep unlocked preview.html & artifact wedding_preview.html for all-in-one preview
const previewHtml = buildStaticHtml({
  title: '張琮岱 ♥ 廖美雅・婚禮全視角彩排預覽',
  unlocked: true,
  inlineAssets: true,
  boot: { initialView: 'guest', locked: false, initialGuestId: '', appUrl: '' }
});
fs.writeFileSync(path.join(ROOT, 'preview.html'), previewHtml, 'utf8');
fs.writeFileSync(ARTIFACT_PREVIEW, previewHtml, 'utf8');

// 5. Sync GAS & deploy-2-files bundles
fs.writeFileSync(path.join(ROOT, 'gas', 'Code.gs'), codeGs, 'utf8');
fs.writeFileSync(path.join(ROOT, 'deploy-2-files', 'Code.gs'), codeGs, 'utf8');
const gasSingleHtml = indexTpl
  .replace("<?!= include('Styles'); ?>", stylesRaw)
  .replace("<?!= include('App'); ?>", appRaw);
fs.writeFileSync(path.join(ROOT, 'deploy-2-files', 'Index.html'), gasSingleHtml, 'utf8');

console.log('Built', STANDALONE_PAGES.length, 'standalone pages + portal.html + preview.html + GAS bundles successfully!');
