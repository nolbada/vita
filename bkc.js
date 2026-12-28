/* 자료(bk) 읽기 공통 부품. 한 번 받은 교재 내용을 이 기기(IndexedDB)에 두고, 서버의 고친 시각(updateTime)이 같으면 그대로 쓴다.
   - 자료만 보관한다. 학생 기록(점수·오답·체크)은 여기서 다루지 않는다. 기록은 각 앱이 지금처럼 계정(Firestore)에 저장한다.
   - 열 때마다 로그인한 계정으로 서버에 먼저 묻는다. 권한이 없으면 보관한 것도 쓰지 않는다.
   - 고친 시각은 서버가 저절로 남기므로 자료를 고칠 때 버전을 올릴 필요가 없다.
   - 무엇이든 실패하면 원래 방식(getDoc)으로 받는다.
   쓰는 법: var G=await import("/vita/bkc.js?v=1").then(m=>m.getter(S,db,au)); G(문서이름) 은 getDoc 결과처럼 exists()·data() 를 가진다 */
var ROOT='projects/h-roadmap/databases/(default)/documents',URL0='https://firestore.googleapis.com/v1/'+ROOT+':batchGet',DBN='vita-bkc',MAX=150;
function idb(){return new Promise(function(ok,no){var r=indexedDB.open(DBN,1);r.onupgradeneeded=function(){r.result.createObjectStore('d');r.result.createObjectStore('m')};r.onsuccess=function(){ok(r.result)};r.onerror=r.onblocked=function(){no(r.error||new Error('idb'))}})}
function rq(r){return new Promise(function(ok,no){r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}})}
function limit(p,ms){return Promise.race([p,new Promise(function(_,no){setTimeout(function(){no(new Error('time'))},ms)})])}
async function ask(au,ids,mask){var t=await au.currentUser.getIdToken(),b={documents:ids.map(function(i){return ROOT+'/bk/'+i})};if(mask)b.mask={fieldPaths:['zz']};
  var c=new AbortController(),h=setTimeout(function(){c.abort()},mask?6000:25000);
  try{var r=await fetch(URL0,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(b),signal:c.signal});if(!r.ok)throw new Error('http '+r.status);var a=await r.json(),o={};a.forEach(function(x){if(x.found)o[x.found.name.split('/').pop()]={v:x.found.updateTime,f:x.found.fields||{}}});return o}finally{clearTimeout(h)}}
/* 글자·숫자·참거짓만 다룬다. 그 밖의 값이 있으면 보관하지 않는다 */
function plain(f){var o={};for(var k in f){var v=f[k];if('stringValue' in v)o[k]=v.stringValue;else if('integerValue' in v)o[k]=+v.integerValue;else if('doubleValue' in v)o[k]=+v.doubleValue;else if('booleanValue' in v)o[k]=v.booleanValue;else return null}return o}
function snap(o){return {exists:function(){return true},data:function(){return o}}}
export var stat={hit:0,net:0,old:0};
/* 막다른 화면 막기: 학생 홈에서 들어왔는데(vita-in) 화면에 "오늘의 학습"으로 나가는 길이 하나도 없는 자료에만 맨 위 띠(exit.js)를 넣는다.
   이미 띠가 있거나 nav.js·link.js·exit.js 를 부르는 자료는 건드리지 않는다. */
var EXB=0;
function exitBar(){if(EXB)return;EXB=1;try{if(sessionStorage.getItem('vita-in')!=='1'||window.top!==window&&window.parent.document.getElementById('vback'))return}catch(e){return}
  var n=0,ok=0,h=setInterval(function(){try{
    if(++n>40){clearInterval(h);return}
    var D=document;if(D.readyState==='loading'||!D.body||D.getElementById('gmsg')||!D.body.innerText.trim())return;
    if(D.getElementById('vhome')||D.getElementById('vx-home')||[].some.call(D.scripts,function(x){return /\/(nav|link|exit)\.js/.test(x.src)})||[].some.call(D.querySelectorAll('a,button'),function(x){return /오늘의\s*학습$/.test((x.textContent||'').trim())})){clearInterval(h);return}
    if(++ok<3)return;clearInterval(h);var x=D.createElement('script');x.src='/vita/exit.js';D.body.appendChild(x)}catch(e){clearInterval(h)}},500)}
export function getter(S,db,au){
  exitBar();
  var Q=null;
  function old(id){stat.old++;return S.getDoc(S.doc(db,'bk',id))}
  async function flush(L){var ids=Array.from(new Set(L.map(function(x){return x.id}))),R={};
    try{var D=await limit(idb(),3000),t=D.transaction('d'),H={},st=t.objectStore('d');
      await limit(Promise.all(ids.map(function(i){return rq(st.get(i)).then(function(x){if(x)H[i]=x})})),5000);
      var need=ids;
      if(Object.keys(H).length){var V=await ask(au,ids,true);need=ids.filter(function(i){if(H[i]&&V[i]&&H[i].v===V[i].v){R[i]=H[i].o;stat.hit++;return false}return !!V[i]})}
      if(need.length){var N=await ask(au,need,false),W=[];need.forEach(function(i){if(!N[i])return;var o=plain(N[i].f);if(!o)return;R[i]=o;stat.net++;W.push([i,{v:N[i].v,o:o}])});save(D,W,ids)}else save(D,[],ids)}catch(e){}
    L.forEach(function(x){if(R[x.id])x.ok(snap(R[x.id]));else old(x.id).then(x.ok,x.no)})}
  /* 저장은 화면을 기다리게 하지 않는다. 오래 안 연 것부터 비운다 */
  function save(D,W,ids){try{var t=D.transaction(['d','m'],'readwrite'),d=t.objectStore('d'),m=t.objectStore('m'),now=Date.now();W.forEach(function(w){d.put(w[1],w[0])});ids.forEach(function(i){m.put(now,i)});
      var K=m.getAllKeys(),A=m.getAll();A.onsuccess=function(){var a=K.result.map(function(k,i){return [k,A.result[i]]});if(a.length>MAX)a.sort(function(x,y){return x[1]-y[1]}).slice(0,a.length-MAX+20).forEach(function(x){d.delete(x[0]);m.delete(x[0])})};t.onerror=t.onabort=function(e){e.preventDefault&&e.preventDefault()}}catch(e){}}
  return function(id){return new Promise(function(ok,no){if(!Q){var L=Q=[];Promise.resolve().then(function(){Q=null;flush(L)})}Q.push({id:id,ok:ok,no:no})})}}
