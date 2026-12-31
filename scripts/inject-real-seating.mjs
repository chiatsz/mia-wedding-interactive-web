import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/home/antigravity/wedding-gas';
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/real-seating-0109.json'), 'utf8'));

// 1. Build Code.gs data & one-click import block
const tableRows = data.tables.map(t => [t.TableId, t.TableName, t.Zone, t.PosX, t.PosY, t.Seats, t.WelcomeMessage]);
const guestRows = data.guests.map(g => [
  g.GuestId, g.Name, g.PhoneLast3, g.TableId, g.Side, g.Title, g.Avatar,
  false, '', 0, '', g.Note
]);

const gsBlock = `// === BEGIN_REAL_0109_DATA ===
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

    setSettingValue_('venueName', ${JSON.stringify(data.venueName)});
    setSettingValue_('weddingDate', ${JSON.stringify(data.weddingDate)});
    setSettingValue_('anniversaryDate', ${JSON.stringify(data.anniversaryDate)});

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
  return ${JSON.stringify(tableRows)};
}

function getReal0109GuestsRows_() {
  return ${JSON.stringify(guestRows)};
}
// === END_REAL_0109_DATA ===`;

let codeGs = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8');
if (codeGs.includes('// === BEGIN_REAL_0109_DATA ===')) {
  codeGs = codeGs.replace(/\/\/ === BEGIN_REAL_0109_DATA ===[\s\S]*?\/\/ === END_REAL_0109_DATA ===/, gsBlock);
} else {
  codeGs = codeGs.trimEnd() + '\n\n' + gsBlock + '\n';
}
fs.writeFileSync(path.join(ROOT, 'Code.gs'), codeGs, 'utf8');

// 2. Build compact data file for frontend static bundle (also embedded into App.html DemoServer)
const appTables = data.tables;
const appGuests = data.guests.map(g => ({ ...g, Badges: [] }));

const appDataBlock = `// === BEGIN_REAL_0109_APP_DATA ===
  const REAL_0109_META = {
    venueName: ${JSON.stringify(data.venueName)},
    weddingDate: ${JSON.stringify(data.weddingDate)},
    anniversaryDate: ${JSON.stringify(data.anniversaryDate)}
  };
  const REAL_0109_TABLES = ${JSON.stringify(appTables)};
  const REAL_0109_GUESTS = ${JSON.stringify(appGuests)};
  // === END_REAL_0109_APP_DATA ===`;

let appHtml = fs.readFileSync(path.join(ROOT, 'App.html'), 'utf8');
if (appHtml.includes('// === BEGIN_REAL_0109_APP_DATA ===')) {
  appHtml = appHtml.replace(/\/\/ === BEGIN_REAL_0109_APP_DATA ===[\s\S]*?\/\/ === END_REAL_0109_APP_DATA ===/, appDataBlock);
} else {
  appHtml = appHtml.replace(
    "  const DEMO_KEY = 'wedding_gas_demo_store_v2';",
    "  const DEMO_KEY = 'wedding_gas_demo_store_v3_0109';\n  " + appDataBlock
  );
}
fs.writeFileSync(path.join(ROOT, 'App.html'), appHtml, 'utf8');

// Syntax-validate Code.gs right away
new Function(codeGs);
console.log('Injected', tableRows.length, 'tables and', guestRows.length, 'guests into Code.gs and App.html cleanly!');
