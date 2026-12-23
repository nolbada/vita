/* 내신 구슬(naejin/?k=...) 공통: 별표·읽은 문장을 학생 계정에 저장하고, 위쪽에 "오늘의 학습" 띠를 둔다.
   껍데기(naejin/index.html)가 불러온다. 내용 문서는 window.VITA_STORE 의 load/save 만 쓰면 된다 (상태 = {seen:{번호:1},star:{번호:1}}).
   - 저장 자리: vprog/<학생ID> 의 m 안 "nj|<고유번호>" = {s:{번호:횟수},o:{번호:1}}. s 는 누른 횟수라 홀수면 별표, 짝수면 해제.
     큰 수가 이기므로 두 기기에서 따로 눌러도, 다른 앱이 쓰는 합치기(숫자는 큰 값)를 거쳐도 어긋나지 않는다.
   - m 의 다른 기록과 t(다른 앱이 새 기록인지 보는 시각)는 건드리지 않는다. 문서가 없으면 t:0 으로 만든다.
   - 기기에는 누르는 즉시, 계정에는 1분에 한 번 이하 + 화면을 나갈 때 묶어서 올린다(기록 문서를 통째로 받는 횟수 = 요금을 줄이려고).
   - 선생님 미리보기(?t=1)와 학생이 아닌 로그인에서는 저장하지 않는다. */
var V='https://www.gstatic.com/firebasejs/10.14.1/';
export function merge(a,b){a=a||{};b=b||{};var r={s:{},o:{}};['s','o'].forEach(function(k){[a[k]||{},b[k]||{}].forEach(function(x){Object.keys(x).forEach(function(n){r[k][n]=Math.max(r[k][n]||0,+x[n]||0)})})});return r}
export function view(c){var r={seen:{},star:{}};Object.keys(c.s||{}).forEach(function(n){if(c.s[n]%2)r.star[n]=1});Object.keys(c.o||{}).forEach(function(n){r.seen[n]=1});return r}
export function step(c,st){var r=merge(c,{});var ks={};Object.keys(r.s).concat(Object.keys(st.star||{})).forEach(function(n){ks[n]=1});Object.keys(ks).forEach(function(n){var on=!!(st.star||{})[n];if(on!==(((r.s[n]||0)%2)===1))r.s[n]=(r.s[n]||0)+1});Object.keys(st.seen||{}).forEach(function(n){r.o[n]=1});return r}
function parse(s){try{return s?JSON.parse(s):{}}catch(e){return null}}
function same(a,b){var k=function(x){return JSON.stringify([x.s,x.o].map(function(o){return Object.keys(o||{}).sort().map(function(n){return [n,o[n]]})}))};return k(a)===k(b)}
export async function student(A,U){var L=[];try{L.push(A.getApp('vita'))}catch(e){try{L.push(A.initializeApp(A.getApp().options,'vita'))}catch(x){}}try{L.push(A.getApp())}catch(e){}
  for(var i=0;i<L.length;i++){var au=U.getAuth(L[i]);await au.authStateReady();var u=au.currentUser;if(u&&/@vita\.local$/i.test(u.email||''))return {u:u,app:L[i]}}return null}
export async function store(A,U,F,id){
  var w=await student(A,U);if(!w)return null;
  var db=F.getFirestore(w.app),rf=F.doc(db,'vprog',w.u.uid),key='nj|'+id,LK='njl|'+w.u.uid+'|'+id,C={s:{},o:{}},tm=0,busy=null,again=false,dirty=false,WAIT=window.__njWait||60000;
  function loc(){try{return parse(localStorage.getItem(LK))||{}}catch(e){return {}}}
  function keep(){try{localStorage.setItem(LK,JSON.stringify(C))}catch(e){}}
  function put(){clearTimeout(tm);tm=0;if(busy){again=true;return busy}dirty=false;var sent=C;
    busy=F.runTransaction(db,async function(tx){var sn=await tx.get(rf),d=sn.exists()?sn.data():null,m=parse(d&&d.m);if(m===null)throw new Error('m');var old=parse(m[key])||{},n=merge(old,sent);if(d&&same(old,n))return n;m[key]=JSON.stringify(n);var s=JSON.stringify(m);if(s.length>900000)throw new Error('big');if(d)tx.update(rf,{m:s});else tx.set(rf,{m:s,t:0});return n})
      .then(function(n){C=merge(C,n);keep()},function(){dirty=true;if(!tm)tm=setTimeout(put,WAIT)}).then(function(){busy=null;if(again){again=false;return put()}});return busy}
  /* document.open() 이 앞서 건 장치를 모두 지우므로, 내용을 그린 다음 bar() 가 부른다 */
  function listen(){
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&dirty)put()});window.addEventListener('pagehide',function(){if(dirty)put()});
  /* "오늘의 학습"을 누르면 저장이 끝난 뒤(최대 1.8초) 나간다 */
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('#vhome'):null;if(!a||a.__njGo||!(dirty||busy))return;e.preventDefault();e.stopImmediatePropagation();var go=function(){a.__njGo=1;a.click();a.__njGo=0};Promise.race([Promise.resolve(put()),new Promise(function(r){setTimeout(r,1800)})]).then(go,go)},true);
  }
  return {load:async function(){C=merge(loc(),{});var srv={},ok=false;try{var sn=await F.getDoc(rf),m=parse(sn.exists()?sn.data().m:'')||{};srv=parse(m[key])||{};ok=true}catch(e){}var l=C;C=merge(C,srv);keep();if(ok&&!same(C,merge(srv,{}))&&!same(l,{s:{},o:{}})){dirty=true;tm=setTimeout(put,1500)}return view(C)},
    save:function(st){C=step(C,st);keep();dirty=true;if(!tm)tm=setTimeout(put,WAIT)},flush:put,listen:listen}}
/* 위쪽 띠: 학생 홈에서 들어왔으면 nav.js(완료 묻기 포함), 주소로 바로 들어왔으면 같은 모양의 띠. 하나만 둔다 */
export function bar(){try{if(window.VITA_STORE&&window.VITA_STORE.listen)window.VITA_STORE.listen()}catch(e){}var D=document,s=D.createElement('style');s.textContent='.bar{top:calc(46px + env(safe-area-inset-top,0px))!important}';D.head.appendChild(s);
  var on=false;try{on=sessionStorage.getItem('vita-in')==='1'}catch(e){}
  if(on){var j=D.createElement('script');j.src='/vita/nav.js?v=2';D.body.appendChild(j);return}
  s.textContent+='html{padding-top:calc(46px + env(safe-area-inset-top,0px))}#vhome{position:fixed;top:0;left:0;right:0;height:calc(46px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 0 0 16px;box-sizing:border-box;z-index:2147483000;background:#1f2937;color:#fff;font:700 16px/46px sans-serif;text-decoration:none}';
  var a=D.createElement('a');a.id='vhome';a.href='/vita/';a.textContent='← 오늘의 학습';D.body.appendChild(a)}
