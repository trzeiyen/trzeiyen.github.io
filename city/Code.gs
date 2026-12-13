/**
 * 從隆恩埔到北大特區・城市成長模擬　GAS 後端
 * 用法：建立一個新的 Google 試算表 →「擴充功能」→「Apps Script」，
 * 把這份程式整個貼上 → 部署 → 新增部署作業 → 類型選「網頁應用程式」，
 * 執行身分選「我」，存取權選「所有人」→ 部署，複製網址。
 * 把網址貼到 index.html 和 teacher.html 最上面的 GAS_URL。
 */
const SHEET = 'records';
const COLS = ['key','updated','cls','seats','mode','progress','total','l0','l1','city','l3','knowledge',
  'env','sat','eco','population','decisions','role','vote','reason','pros','cons','suggestion','fair','reflection','refl','bonus','graded','state'];
const KEEP = ['bonus','graded'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(COLS); sh.setFrozenRows(1); }
  const head = sh.getRange(1, 1, 1, COLS.length).getValues()[0];
  if (head.join() !== COLS.join()) sh.getRange(1, 1, 1, COLS.length).setValues([COLS]);
  return sh;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function rows_() {
  const v = sheet_().getDataRange().getValues();
  const head = v.shift();
  return v.map((r, i) => { const o = { _row: i + 2 }; head.forEach((h, j) => o[h] = r[j]); return o; });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.action === 'save') {
      const rec = Object.assign({}, p.record, { key: String(p.key), updated: new Date() });
      const sh = sheet_();
      const found = rows_().find(r => String(r.key) === rec.key);
      const line = COLS.map(c => KEEP.includes(c) && found ? found[c] : (rec[c] == null ? '' : rec[c]));
      if (found) sh.getRange(found._row, 1, 1, COLS.length).setValues([line]);
      else sh.appendRow(line);
      return out_({ ok: true });
    }
    if (p.action === 'grade') {
      const sh = sheet_();
      const found = rows_().find(r => String(r.key) === String(p.key));
      if (!found) return out_({ ok: false, error: 'not found' });
      sh.getRange(found._row, COLS.indexOf('bonus') + 1, 1, 2).setValues([[Number(p.bonus) || 0, '1']]);
      return out_({ ok: true });
    }
    if (p.action === 'load') {
      const r = rows_().find(x => String(x.key) === String(p.key));
      return out_({ ok: true, state: r ? r.state : '' });
    }
    if (p.action === 'reset' && p.cls) {
      const sh = sheet_();
      rows_().filter(r => String(r.cls) === String(p.cls)).reverse().forEach(r => sh.deleteRow(r._row));
      return out_({ ok: true });
    }
    return out_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.action === 'list') {
    const list = rows_()
      .filter(r => !p.cls || String(r.cls) === String(p.cls))
      .map(r => { const o = Object.assign({}, r); delete o.state; delete o._row; o.updated = r.updated ? new Date(r.updated).toISOString() : ''; return o; });
    return out_({ ok: true, rows: list });
  }
  return out_({ ok: true, msg: '城市成長模擬後端運作中' });
}
