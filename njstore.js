/* 내신 구슬(naejin/?k=...) 공통: 별표·읽은 문장을 학생 계정에 저장하고, 위쪽에 "오늘의 학습" 띠를 둔다.
   껍데기(naejin/index.html)가 불러온다. 내용 문서는 window.VITA_STORE 의 load/save 만 쓰면 된다 (상태 = {seen:{번호:1},star:{번호:1}}).
   - 저장 자리: vprog/<학생ID> 의 m 안 "nj|<고유번호>" = {s:{번호:횟수},o:{번호:1}}. s 는 누른 횟수라 홀수면 별표, 짝수면 해제.
     큰 수가 이기므로 두 기기에서 따로 눌러도, 다른 앱이 쓰는 합치기(숫자는 큰 값)를 거쳐도 어긋나지 않는다.
   - m 의 다른 기록과 t(다른 앱이 새 기록인지 보는 시각)는 건드리지 않는다. 문서가 없으면 t:0 으로 만든다.
   - 문제 풀이(QZ·GM)는 누를 때마다 기록이 바뀌므로 계정 저장을 5분에 한 번 이하로 묶는다(화면을 나가거나 가릴 때, 회차를 마칠 때는 바로 저장).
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
  var db=F.getFirestore(w.app),rf=F.doc(db,'vprog',w.u.uid),key='nj|'+id,LK='njl|'+w.u.uid+'|'+id,C={s:{},o:{}},tm=0,busy=null,again=false,dirty=false,WAIT=window.__njWait||(/-(QZ|GM)-/.test(id)?300000:60000);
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
/* 맨 아래 나가는 단추: 다 풀고 나서 막다른 화면이 되지 않게 한다. 학생 = 오늘의 학습(위쪽 띠와 같은 일), 선생님이 라인업 안에서 볼 때 = 목록, 새 창에서 볼 때 = 라인업.
   회차를 푸는 동안에는 그 화면의 "회차 목록"이 나가는 길이므로 숨긴다. */
function tail(){
  var D=document,W=window;if(D.getElementById('njout'))return;
  var pb=null;try{pb=W.parent!==W&&W.parent.document.getElementById('vback')}catch(e){}
  var t=/[?&]t=1(&|$)/.test(location.search),x=D.createElement('div'),b=D.createElement('button');
  x.id='njout';x.style.cssText='box-sizing:border-box;max-width:760px;margin:28px auto 0;padding:0 16px 96px';
  b.type='button';b.textContent=pb?'목록으로':(t?'라인업으로':'오늘의 학습으로');
  b.style.cssText='display:block;width:100%;padding:15px 0;border:1px solid #c9d1e0;border-radius:12px;background:#fff;color:#1f2f5c;font:700 16px/1.2 "Malgun Gothic","Noto Sans KR",sans-serif;cursor:pointer';
  b.onclick=function(){if(pb){pb.click();return}var h=D.getElementById('vhome');if(h){h.click();return}location.href=t?'/vita/sample.html':'/vita/'};
  x.appendChild(b);D.body.appendChild(x);
  var on=false;function chk(){on=false;var busy=[].some.call(D.querySelectorAll('button,a'),function(e){return e!==b&&/회차 목록/.test(e.textContent)&&e.getClientRects().length});var v=busy?'none':'';if(x.style.display!==v)x.style.display=v;if(D.body.lastElementChild!==x&&x.nextElementSibling&&getComputedStyle(x.nextElementSibling).position==='static'&&x.nextElementSibling.getClientRects().length)D.body.appendChild(x)}
  chk();new MutationObserver(function(){if(!on){on=true;setTimeout(chk,60)}}).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden']});
}
/* 파트 접기: 위쪽 파트 목록을 그대로 접었다 펴는 칸으로 쓴다. 처음엔 모두 접혀 있고, 누른 파트의 문장만 그 칸 바로 아래에 열린다(한 번에 하나).
   #nav 의 [data-go] 단추와 #body 의 h2 짝이 맞는 내용에만 적용하고, 짝이 안 맞으면 원래 모양 그대로 둔다. */
export function fold(){
  try{tail()}catch(e){}
  var D=document,W=window,done=false;
  function top(){var b=D.querySelector('.bar');if(!b)return 0;var t=parseFloat(getComputedStyle(b).top);return (isNaN(t)?0:t)+b.offsetHeight+6}
  function run(){
    var nav=D.getElementById('nav'),body=D.getElementById('body');if(done||!nav||!body)return done;
    var bs=[].slice.call(nav.querySelectorAll('button[data-go]')),hs=[].slice.call(body.querySelectorAll('h2'));
    if(!bs.length||!hs.length)return false;
    done=true;if(bs.length<2||bs.length!==hs.length||bs.some(function(b,i){return b.getAttribute('data-go')!==hs[i].id||hs[i].parentNode!==body}))return true;
    var s=D.createElement('style');s.textContent='#nav{display:none}.njp{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin:8px 0 0;padding:12px 14px}.njp>span{flex:1;min-width:0}.njp b{display:block;color:var(--en,#14213d);font-size:16px}.njp small{display:block;color:#667;font-size:14px}.njp:after{content:"";flex:none;width:9px;height:9px;margin:0 4px 4px 0;border-right:2px solid #8a93a8;border-bottom:2px solid #8a93a8;transform:rotate(45deg)}.njp.on{border-color:var(--blue,#2b4ea8);background:#eef2fb}.njp.on b{color:var(--blue,#2b4ea8)}.njp.on:after{transform:rotate(225deg);margin:6px 4px 0 0}.njs{display:none;padding-bottom:10px}.njs.on{display:block}.njs>h2{display:none!important}';D.head.appendChild(s);
    var P=bs.map(function(b,i){var p=D.createElement('button'),w=D.createElement('div'),sp=D.createElement('span');p.type='button';p.className='njp';p.setAttribute('aria-expanded','false');sp.innerHTML=b.innerHTML;p.appendChild(sp);w.className='njs';body.insertBefore(p,hs[i]);body.insertBefore(w,hs[i]);var n=hs[i],x;while(n&&n!==hs[i+1]){x=n.nextSibling;w.appendChild(n);n=x}return {p:p,w:w}});
    var cur=-1;
    function star(){var o=D.getElementById('only');return !!(o&&o.classList.contains('on'))}
    function paint(){var st=star();P.forEach(function(x,i){var has=!st||[].some.call(x.w.querySelectorAll('.c'),function(c){return c.style.display!=='none'}),on=st?has:i===cur;x.p.style.display=has?'':'none';x.p.classList.toggle('on',on);x.w.classList.toggle('on',on);x.p.setAttribute('aria-expanded',String(on))})}
    function go(i){cur=i;paint();if(i>=0)W.scrollTo(0,Math.max(0,P[i].p.getBoundingClientRect().top+W.pageYOffset-top()))}
    P.forEach(function(x,i){x.p.addEventListener('click',function(){if(star())return;if(cur===i){cur=-1;paint()}else go(i)})});
    /* 원래 단추들이 제 일을 한 다음에 맞춘다: 별표만 = 별표 있는 파트를 모두 펴고, 목록으로 = 모두 접고, 해석 전체 보기 = 열린 파트가 없으면 첫 파트를 편다 */
    D.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('button'):null;if(!t)return;
      if(t.id==='only')paint();else if(t.id==='back'){cur=-1;if(!star())paint();W.scrollTo(0,0)}else if(t.id==='all'&&t.classList.contains('on')&&cur<0&&!star())go(0)});
    paint();return true}
  if(!run()){var m=new MutationObserver(function(){if(run())m.disconnect()});m.observe(D.documentElement,{childList:true,subtree:true})}
}
