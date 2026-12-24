/* 教學工具箱・使用人次
   只送出「作品代號」，不含姓名、班級、座號、成績。
   同一台裝置、同一件作品，40 分鐘內只算一次（換下一個班用同一台平板會再算一次）。
   不想被計入的裝置（例如備課用電腦）：打開任何作品時在網址後加 ?nocount=1；要恢復改成 ?nocount=0 */
(function(){
  var URL_='https://script.google.com/macros/s/AKfycbwuM6F-3HBLZ6-htGg4GWSyhkCV3DZ1zhe5VPUpZPbe5Rgu6zC0ixLX9i-wrfye8T5i/exec';               // ← 計數器的網頁應用程式網址；留空就完全不運作
  var GAP=40*60*1000;
  window.toolboxCount=function(){
    if(!URL_)return Promise.reject(new Error('off'));
    return fetch(URL_+'?m=read').then(function(r){return r.json()}).then(function(j){
      if(typeof j.total!=='number')throw new Error('bad');return j});
  };
  var me=document.currentScript;
  if(!URL_||!me||me.hasAttribute('data-read')||location.hostname!=='trzeiyen.github.io')return;
  try{
    var q=new URLSearchParams(location.search).get('nocount');
    if(q==='1')localStorage.setItem('tb-nocount','1');
    if(q==='0')localStorage.removeItem('tb-nocount');
    if(localStorage.getItem('tb-nocount'))return;
  }catch(e){}
  var w=location.pathname.toLowerCase().replace(/index\.html$/,'').replace(/\.html$/,'').replace(/^\/+|\/+$/g,'');
  if(!w)return;
  function last(){try{return JSON.parse(localStorage.getItem('tb-use')||'{}')}catch(e){return{}}}
  // 停留幾秒才算；時間錯開，全班同時打開時才不會塞住成績後台
  setTimeout(function(){
    var m=last(),now=Date.now();
    if(m[w]&&now-m[w]<GAP)return;
    m[w]=now;
    try{localStorage.setItem('tb-use',JSON.stringify(m))}catch(e){}
    try{fetch(URL_+'?m=hit&w='+encodeURIComponent(w),{mode:'no-cors',keepalive:true}).catch(function(){})}catch(e){}
  },5000+Math.random()*15000);
})();
