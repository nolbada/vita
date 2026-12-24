/* vita 연결: 학생 홈에서 활동을 눌러 들어온 경우에만 위쪽 "← 오늘의 학습" 바를 띄우고, 활동이 끝나면 그 학생의 오늘의 학습 항목에 완료를 기록한다.
   board/link.js 와 이 파일을 불러오는 모든 활동 앱이 함께 쓴다(board/link.js 는 이 파일을 불러오기만 한다). 홈에서 들어오지 않았으면 아무것도 하지 않는다. */
(function(){try{
  if(window.__vnav)return;window.__vnav=1;
  try{var sy=document.createElement('script');sy.src='https://nolbada.github.io/vita/sync.js?v=2';(document.head||document.documentElement).appendChild(sy)}catch(e){}
  var W=window,D=document,SS;
  try{SS=W.sessionStorage;if(SS.getItem('vita-in')!=='1')return}catch(e){return}
  var at=null;try{at=JSON.parse(SS.getItem('vita-at')||'null')}catch(e){}
  if(at&&!(/^(reg|reg2|fri|mkp)$/.test(at.k)&&typeof at.i==='number'&&at.i>=0&&at.i<100))at=null;
  var CFG={apiKey:'AIzaSyC88G-OjMJOqVqnIVqunzh7fvk91wtKKnA',authDomain:'h-roadmap.firebaseapp.com',projectId:'h-roadmap',appId:'1:575520405083:web:b9f40b64cb0ae3d1a9317e'};
  var V='https://www.gstatic.com/firebasejs/10.14.1/',fb=null,sent=false,auto=false,okd=false;
  function nm(){var n=at&&at.nm?String(at.nm).replace(/\s+/g,' ').trim():'';return n||'이 활동'}
  function jo(w){var c=w.charCodeAt(w.length-1);return (c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?'을':(c>=0xAC00&&c<=0xD7A3?'를':'을')}
  function exitTry(){if(!at||at.r||okd||wired())go();else ask()}
  function init(){
    if(fb)return fb;
    fb=(async function(){
      var A=await import(V+'firebase-app.js'),U=await import(V+'firebase-auth.js'),F=await import(V+'firebase-firestore.js');
      var app;try{app=A.getApp('vita')}catch(e){app=A.initializeApp(CFG,'vita')}
      var auth=U.getAuth(app);await auth.authStateReady();
      return {auth:auth,db:F.getFirestore(app),F:F};
    })();
    return fb;
  }
  function write(n){
    return init().then(function(c){
      var u=c.auth.currentUser;if(!u)return false;
      var now=Date.now(),up={t:now},dk=at.k==='reg2'?'reg':at.k;up['done.'+(at.i+(at.k==='reg2'?100:0))]=now;
      return c.F.updateDoc(c.F.doc(c.db,'vday',u.uid,'days',dk),up).then(function(){return true});
    }).catch(function(){fb=null;if(n<2)return new Promise(function(r){setTimeout(r,2500)}).then(function(){return write(n+1)})});
  }
  function mark(){if(sent||!at)return Promise.resolve();sent=true;return write(0)}
  var PK=/^(gi-l1-2021-v2|link2-sb-v1|link2-wb-v1|vsig-k-v1|vsig-k-wq-v1|vsig-e-v1|vsig-e-wq-v2|xray-v1|dv_[BMH]|vsig-y-wl-v1|vsig-y-day-v1|vsig-y-wb-v1|vsig-y-rv-v1|vsignalY_clause_v3|vl_state_v2|vl_test_v1|vl_test_b_v1|wama2000_app_v1|vs_oral_(?:[hs]_)?v1(?:_log)?|fbi_last|fbi_g2_last)$/,PP=/^(vs_recs_|vs_unl_|vs_cover_|bc_rec_|bc_pos_|bq1\||bdc_|bp2n-|l7iv_|verb_study_|gk-m[12]\||(?:1316reading|bricks|hackers|hackersmaster|hackersstarter|readinggraphy|tutorstarter|tutorjunior|tutorchallenger)\d+(?:done|bk|unit))/,lastP='';
  function sb(k){return /^__sh:[^:]+:(?:1316reading|bricks|hackers|hackersmaster|hackersstarter|readinggraphy|tutorstarter|tutorjunior|tutorchallenger)\d+(?:done|bk|unit)/.test(k)}
  function snap(){var o={},L=localStorage,SH='';try{var w0=String(L.getItem('vita-wn')||'').replace(/\s+/g,'');if(w0)SH='__sh:'+w0+':'}catch(e){}try{Object.keys(L).forEach(function(k){if(PK.test(k)||PP.test(k)||(SH&&k.indexOf(SH)===0&&sb(k))){var q=L.getItem(k);if(q!=null&&q.length<300000){if(/^vl_test/.test(k)){try{var vt=JSON.parse(q);delete vt.pend;q=JSON.stringify(vt)}catch(e){}}o[k]=q}}})}catch(e){}return JSON.stringify(o)}
  /* 서버 기록과 합치기: 서버에만 있는 기록은 살리고, 둘 다 있으면 합쳐서(숫자는 큰 값) 기록이 줄지 않게 한다 */
  function mg(a,b){var A,B;try{A=JSON.parse(a)}catch(e){return b}try{B=JSON.parse(b)}catch(e){return a}var o={},ks={},k;for(k in A)ks[k]=1;for(k in B)ks[k]=1;Object.keys(ks).sort().forEach(function(k){if(k.indexOf('__sh:')===0&&!sb(k))return;o[k]=(k in A)?((k in B)?mv(A[k],B[k]):A[k]):B[k]});return JSON.stringify(o)}
  function mv(x,y){if(x===y)return y;var p,q;try{p=JSON.parse(x);q=JSON.parse(y)}catch(e){return String(x).length>String(y).length?x:y}return JSON.stringify(md(p,q))}
  function md(p,q){if(typeof p==='number'&&typeof q==='number')return Math.max(p,q);if(p&&q&&typeof p==='object'&&typeof q==='object'){if(Array.isArray(p)||Array.isArray(q))return(Array.isArray(p)&&Array.isArray(q)&&p.length>q.length)?p:q;var r={},k;for(k in p)r[k]=p[k];for(k in q)r[k]=(k in p)?md(p[k],q[k]):q[k];return r}return q}
  /* 이어풀기 저장: 활동에서 나갈 때, 화면이 가려질 때, 5분마다(바뀐 경우만) 학생 계정(vprog/<학생ID>)에 올린다. 불러오기는 학생 홈이 활동을 열기 직전에 한다. */
  function push(){
    if(!at)return Promise.resolve();
    var s=snap();if(s==='{}'||s===lastP||s.length>900000)return Promise.resolve();
    return init().then(function(c){
      var u=c.auth.currentUser;if(!u)return;
      try{if(localStorage.getItem('vita-own')!==u.uid)return}catch(e){return}
      var t=Date.now();
      var rf=c.F.doc(c.db,'vprog',u.uid);return c.F.runTransaction(c.db,function(tx){return tx.get(rf).then(function(sn){var m=s;try{if(sn.exists()&&sn.data().m)m=mg(sn.data().m,s)}catch(e){}tx.set(rf,{m:m,t:t});return m})}).then(function(m){lastP=s;try{if(m===s)localStorage.setItem('vita-lt',String(t))}catch(e){}});
    }).catch(function(){fb=null});
  }
  function nav(){try{(W.top||W).location.href='/vita/'}catch(e){location.href='/vita/'}}
  function go(){Promise.race([push(),new Promise(function(r){setTimeout(r,1800)})]).then(nav,nav)}
  function wired(){try{return !!SS.getItem('vita-mk')}catch(e){return false}}
  function ask(){
    if(D.getElementById('vask'))return;
    var o=D.createElement('div');o.id='vask';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483646;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px';
    var b=D.createElement('div');b.style.cssText='background:#fff;border-radius:16px;padding:24px 20px;max-width:340px;width:100%;text-align:center;font-family:sans-serif';
    var h=D.createElement('div');var an=nm();h.textContent=an+jo(an)+' 마쳤습니다.';h.style.cssText='font:700 19px/1.4 sans-serif;color:#111;margin-bottom:18px';b.appendChild(h);
    function btn(t,bg,fg,fn){var x=D.createElement('button');x.type='button';x.textContent=t;x.style.cssText='display:block;width:100%;margin-top:10px;padding:15px 0;border:0;border-radius:12px;font:700 17px/1 sans-serif;background:'+bg+';color:'+fg;x.onclick=fn;b.appendChild(x)}
    btn('예','#1f2937','#fff',function(){okd=true;Promise.race([mark(),new Promise(function(r){setTimeout(r,2500)})]).then(go,go)});
    btn('아니오','#e5e7eb','#111',function(){o.parentNode.removeChild(o)});
    {var z=D.createElement('button');z.type='button';z.textContent='나중에 이어서 하기';z.style.cssText='display:block;width:100%;margin-top:14px;padding:8px 0;border:0;background:none;font:14px/1 sans-serif;color:#777;text-decoration:underline';z.onclick=go;b.appendChild(z)}
    o.onclick=function(e){if(e.target===o)o.parentNode.removeChild(o)};
    o.appendChild(b);D.body.appendChild(o);
  }
  function fin(){
    if(D.getElementById('vfin'))return;
    var o=D.createElement('div');o.id='vfin';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483646;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px';
    var b=D.createElement('div');b.style.cssText='background:#fff;border-radius:16px;padding:26px 20px;max-width:340px;width:100%;text-align:center;font-family:sans-serif';
    var h=D.createElement('div');h.textContent='틀린 문제를 확인해 보세요';h.style.cssText='font:700 20px/1.4 sans-serif;color:#111;margin-bottom:6px';b.appendChild(h);
    var p=D.createElement('div');p.textContent='';p.style.cssText='font:15px/1.4 sans-serif;color:#555;margin-bottom:18px';b.appendChild(p);
    function btn(t,bg,fg,fn){var x=D.createElement('button');x.type='button';x.textContent=t;x.style.cssText='display:block;width:100%;margin-top:10px;padding:15px 0;border:0;border-radius:12px;font:700 17px/1 sans-serif;background:'+bg+';color:'+fg;x.onclick=fn;b.appendChild(x)}
    btn('오답 보기','#1f2937','#fff',function(){o.parentNode.removeChild(o)});
    o.appendChild(b);D.body.appendChild(o);return p;
  }
  function add(){
    if(D.getElementById('vhome'))return;
    var s=D.createElement('style');
    s.textContent='.rst{display:none!important}html{padding-top:calc(46px + env(safe-area-inset-top,0px))!important}#vhome{position:fixed;top:0;left:0;right:0;height:calc(46px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 0 0 16px;box-sizing:border-box;z-index:2147483000;background:#1f2937;color:#fff;font:700 16px/46px sans-serif;text-align:left;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25)}';
    D.head.appendChild(s);
    var a=D.createElement('a');a.id='vhome';a.href='/vita/';a.textContent='← 오늘의 학습';
    a.addEventListener('click',function(e){e.preventDefault();exitTry()});
    D.body.appendChild(a);
  }
  if(D.body)add();else D.addEventListener('DOMContentLoaded',add);
  D.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target:null;if(!t)return;var a=t.closest('a');
    if(a&&a.id!=='vhome'&&a.textContent.trim()==='홈으로'){e.preventDefault();exitTry();return}
    var b=t.closest('button');
    if(b&&b.textContent.trim()==='제출'){var n=0,iv=setInterval(function(){n++;if(D.querySelector('#sbar .score')){clearInterval(iv);auto=true;var pp=fin();mark().then(function(ok){if(ok&&pp)pp.textContent='기록이 저장됐어요'})}else if(n>25)clearInterval(iv)},300)}
  },true);
  function ren(){var b=D.querySelectorAll('button');for(var j=0;j<b.length;j++){if(/비우기/.test(b[j].textContent))b[j].style.display='none'}var l=D.querySelectorAll('a');for(var i=0;i<l.length;i++){if(l[i].id!=='vhome'&&l[i].textContent.trim()==='홈으로')l[i].style.display='none'}}
  try{new MutationObserver(ren).observe(D.documentElement,{childList:true,subtree:true})}catch(e){}
  ren();
  setTimeout(function(){if(at)init().catch(function(){fb=null})},2500);
  D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden')push()});
  W.addEventListener('pagehide',function(){push()});
  setInterval(function(){push()},300000); /* 보드로 가는 링크 막기: 학생 홈에서 들어온 활동의 "목록으로"·"보드" 링크는 EM보드가 아니라 오늘의 학습으로 보낸다. 보드에 남은 앞 학생 이름이 보이는 일을 막는다. */ D.addEventListener('click',function(e){try{var t=e.target,k=t&&t.closest?t.closest('a[href]'):null;if(!k)return;var u=new URL(k.getAttribute('href'),W.location.href);if(u.origin===W.location.origin&&/^\/board(\/|$)/.test(u.pathname)){e.preventDefault();e.stopPropagation();go()}}catch(x){}},true);
}catch(e){}})();
