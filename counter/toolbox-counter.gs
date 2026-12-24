/**
 * 教學工具箱・使用人次計數器
 * 只記「哪一件作品被開了幾次」，不記姓名、班級、座號、網路位址或任何個人資料。
 *
 * ?m=hit&w=作品代號 ：這件作品 +1
 * ?m=read           ：讀取總數、今日人次、各作品人次
 *
 * 部署：部署 → 新增部署作業 → 網頁應用程式 → 執行身分「我」、存取權「所有人」。
 */

// 計數器啟用前就有的紀錄（2026-12-25 盤點）。
// 成績後台的紀錄用同一套規則整理：同一班級座號 40 分鐘內只算一次。
var BEFORE = [
  { name: '搬家前七件作品的公開瀏覽次數', n: 876 },
  { name: '大航海時代', n: 205 },
  { name: '漢人文化成為主流', n: 150 },
  { name: '打造科技島', n: 90 },
  { name: '城市成長模擬', n: 80 },
  { name: '經濟時光機大逃脫', n: 48 },
  { name: '穿越清帝國大逃脫', n: 41 },
  { name: '地形時光機', n: 31 },
  { name: '穿越時空的旅人', n: 19 },
  { name: '讀懂選舉公報、來臺的西方人、十大建設', n: 6 }
];
var MAX_WORKS = 200;

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.m === 'hit') return json_(hit_(String(p.w || '')));
  return json_(read_());
}

function today_() { return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'); }

function hit_(w) {
  if (!/^[a-z0-9][a-z0-9\-\/]{0,59}$/.test(w)) return { ok: false };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var props = PropertiesService.getScriptProperties();
    var d = JSON.parse(props.getProperty('data') || '{"since":"","total":0,"day":"","today":0,"works":{}}');
    var t = today_();
    if (!d.since) d.since = t;
    if (d.day !== t) { d.day = t; d.today = 0; }
    if (!d.works[w] && Object.keys(d.works).length >= MAX_WORKS) return { ok: false };
    d.works[w] = (d.works[w] || 0) + 1;
    d.total += 1;
    d.today += 1;
    props.setProperty('data', JSON.stringify(d));
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function read_() {
  var d = JSON.parse(PropertiesService.getScriptProperties().getProperty('data') || '{"since":"","total":0,"day":"","today":0,"works":{}}');
  var before = BEFORE.reduce(function (s, x) { return s + x.n; }, 0);
  return { total: d.total + before, counted: d.total, before: before, beforeList: BEFORE,
           today: d.day === today_() ? d.today : 0, since: d.since, works: d.works };
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
