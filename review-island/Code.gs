/**
 * 點亮社會島：成績後台（Google Apps Script）
 * 1. 新增一份 Google 試算表 → 擴充功能 → Apps Script，貼上全部內容，存檔。
 * 2. 上方選 setup → 執行一次（第一次會請您授權），會自動建立「成績」「設定」兩張工作表。
 * 3. 在「設定」工作表 B1 填入您自己的後台密碼（沒填之前，後台讀不到任何成績）。
 * 4. 部署 → 新增部署作業 → 網頁應用程式；執行身分「我」；存取權「所有人」。
 * 5. 把 /exec 結尾的網址，貼到 index.html 和 teacher.html 的 GAS_URL。
 * 之後修改程式：部署 → 管理部署作業 → 編輯 → 版本選「新版本」，網址不變。
 * 一次挑戰，每位座號各記一列；同一次挑戰重複送出，只會記一次。
 */
const SHEET = '成績';
const HEAD = ['時間', '挑戰代碼', '單元', '班級', '座號', '同組座號', '關卡', '分數', '一次答對', '訂正成功', '用時秒', '各題結果(JSON)'];
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
function key_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('設定');
  if (!sh) { sh = ss.insertSheet('設定'); sh.getRange('A1').setValue('後台密碼（請填在右邊 B1）'); sh.setColumnWidth(1, 220); }
  return String(sh.getRange('B1').getValue()).trim();
}
function setup() { sheet_(); key_(); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function id_(s, n) { return String(s || '').replace(/[^A-Za-z0-9\-]/g, '').replace(/^-+/, '').slice(0, n); }
function num_(x, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(Number(x)) || 0)); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const rid = id_(d.rid, 24), unit = id_(d.unit, 20), stage = id_(d.stage, 8), cls = String(d.cls || '').replace(/\D/g, '').slice(0, 3);
    const seats = (Array.isArray(d.seats) ? d.seats : []).slice(0, 3).map(n => num_(n, 0, 50)).filter((n, i, a) => n && a.indexOf(n) === i);
    // 資料不完整就回 ok，讓平板不要一直重送
    if (d.game !== 'review-island' || !rid || !unit || !stage || cls.length !== 3 || !seats.length) return json_({ ok: true, skip: true });
    const sh = sheet_(), n = sh.getLastRow();
    if (n > 1 && sh.getRange(2, 2, n - 1, 1).createTextFinder('r' + rid).matchEntireCell(true).findNext()) return json_({ ok: true, dup: true });
    const ans = {};
    Object.keys(d.ans || {}).slice(0, 20).forEach(k => { ans[id_(k, 10)] = d.ans[k] ? 1 : 0; });
    const rows = seats.map(s => [new Date(), 'r' + rid, unit, cls, s, seats.filter(x => x !== s).join('、'), stage,
      num_(d.score, 0, 100), num_(d.first, 0, 10), num_(d.fixed, 0, 10), num_(d.secs, 0, 36000), JSON.stringify(ans)]);
    sh.getRange(n + 1, 1, rows.length, HEAD.length).setValues(rows);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}
function rows_() {
  const sh = sheet_(), n = sh.getLastRow();
  return n > 1 ? sh.getRange(2, 1, n - 1, HEAD.length).getValues() : [];
}
function doGet(e) {
  const q = e.parameter || {};
  // 學生端：換平板時取回自己的最高分（只回傳分數，不含其他資料）
  if (q.a === 'prog') {
    const best = {};
    rows_().forEach(r => { if (String(r[2]) === q.unit && String(r[3]) === q.cls && String(r[4]) === q.seat) best[r[6]] = Math.max(best[r[6]] || 0, Number(r[7]) || 0); });
    return json_({ ok: true, best: best });
  }
  // 教師端：需要密碼
  const k = key_();
  if (!k || q.key !== k) return json_({ ok: false, error: 'key' });
  const out = rows_().filter(r => (!q.unit || String(r[2]) === q.unit) && (!q.cls || String(r[3]) === q.cls)).map(r => {
    let ans = {}; try { ans = JSON.parse(r[11]); } catch (x) {}
    return { ts: new Date(r[0]).getTime(), rid: String(r[1]), cls: String(r[3]), seat: Number(r[4]), stage: String(r[6]), score: Number(r[7]) || 0, first: Number(r[8]) || 0, fixed: Number(r[9]) || 0, secs: Number(r[10]) || 0, ans: ans };
  });
  return json_({ ok: true, rows: out });
}
