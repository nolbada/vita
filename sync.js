/* 학생이 VITA 홈을 거치지 않고 앱 주소로 직접 들어온 경우의 이어풀기.
   VITA 홈에서 들어온 경우는 vita/nav.js 가 맡는다(board/link.js 가 둘 중 하나만 불러온다).
   앱에 로그인한 학생(이름@vita.local)의 진행 기록을 vprog/<학생ID> 에 올리고 내려받는다. */
(function(){try{
  if(window.__vdir)return;window.__vdir=1;
  var PK=/^(gi-l1-2021-v2|link2-sb-v1|link2-wb-v1|vsig-k-v1|vsig-k-wq-v1|vsig-e-v1|vsig-e-wq-v2|xray-v1|dv_[BMH]|vsig-y-wl-v1|gi-l1-2021-wb-v1|clear-l2-sb-v2|clear-l2-wb-v2|ci2-v1|vsig-y-day-v1|vsig-y-wb-v1|vsig-y-rv-v1|vsignalY_clause_v3|vl_state_v2|vl_test_v1|vl_test_b_v1|wama2000_app_v1|vs_oral_(?:[hs]_)?v1(?:_log)?|fbi_last|fbi_g2_last)$/;
  var PP=/^(vs_recs_|vs_unl_|vs_cover_|bc_rec_|bc_pos_|bq1\||nsx\||bdc_|bp2n-|l7iv_|verb_study_|gk-m[12]\||m[12]-|bpm[23]-|bp3n-|hk2-sb-|mogo-p:|(?:1316reading|bricks|hackers|hackersmaster|hackersstarter|readinggraphy|tutorstarter|tutorjunior|tutorchallenger)\d+(?:done|bk|unit))/;
  /* 공용 책 화면(/via/shared/)에서 이름별로 두는 기록. 책 기록만 올린다(로그인 정보나 겹쳐 붙은 이름표는 올리지 않는다) */
  var SB=/^__sh:([^:]+):(?:1316reading|bricks|hackers|hackersmaster|hackersstarter|readinggraphy|tutorstarter|tutorjunior|tutorchallenger)\d+(?:done|bk|unit)/;
  function who(email){var m=/^n([0-9a-f]+)@vita\.local$/.exec(String(email||''));if(!m||m[1].length%2)return '';try{var h=m[1],b=new Uint8Array(h.length/2);for(var i=0;i<b.length;i++)b[i]=parseInt(h.substr(i*2,2),16);return new TextDecoder().decode(b).replace(/\s+/g,'')}catch(e){return ''}}
  /* 서버 기록과 합치기: 서버에만 있는 기록은 살리고, 둘 다 있으면 합쳐서(숫자는 큰 값) 기록이 줄지 않게 한다 */
  function mg(a,b){var A,B;try{A=JSON.parse(a)}catch(e){return b}try{B=JSON.parse(b)}catch(e){return a}var o={},ks={},k;for(k in A)ks[k]=1;for(k in B)ks[k]=1;Object.keys(ks).sort().forEach(function(k){o[k]=(k in A)?((k in B)?mv(A[k],B[k]):A[k]):B[k]});return JSON.stringify(o)}
  function mv(x,y){if(x===y)return y;var p,q;try{p=JSON.parse(x);q=JSON.parse(y)}catch(e){return String(x).length>String(y).length?x:y}return JSON.stringify(md(p,q))}
  function md(p,q){if(typeof p==='number'&&typeof q==='number')return Math.max(p,q);if(p&&q&&typeof p==='object'&&typeof q==='object'){if(Array.isArray(p)||Array.isArray(q))return(Array.isArray(p)&&Array.isArray(q)&&p.length>q.length)?p:q;var r={},k;for(k in p)r[k]=p[k];for(k in q)r[k]=(k in p)?md(p[k],q[k]):q[k];return r}return q}
  function Core(L,uid,n){
    function isK(k){return PK.test(k)||PP.test(k)||SB.test(k)}
    function mine(k){return PK.test(k)||PP.test(k)||(k.indexOf('__sh:'+n+':')===0&&SB.test(k))}
    function only(m){try{var o=JSON.parse(m),r={};Object.keys(o).forEach(function(k){if(k.indexOf('__sh:')!==0||mine(k))r[k]=o[k]});return JSON.stringify(r)}catch(e){return m}}
    function fits(m){try{return new Blob([m]).size<950000}catch(e){return m.length<330000}}
    function all(f){var a=[],i,k;for(i=0;i<L.length;i++){k=L.key(i);if(k&&f(k))a.push(k)}return a}
    var lastP='';
    function load(s,wipe){if(wipe)all(isK).forEach(function(k){L.removeItem(k)});try{var o=JSON.parse(s.m);Object.keys(o).forEach(function(k){if(isK(k)){var c=wipe?null:L.getItem(k);L.setItem(k,c==null||c===o[k]?o[k]:mv(c,o[k]))}})}catch(e){}L.setItem('vita-lt',String(s.t||0))}
    /* 서버 보관분을 반영한다. 화면을 다시 불러와야 하면 true */
    function pull(s){
      var own=L.getItem('vita-own')||'';
      if(own!==uid){
        var ow=String(L.getItem('dv-owner')||L.getItem('wn_name')||'').replace(/\s+/g,'');
        L.setItem('vita-own',uid);
        var sc=window.screen||{},phone=Math.min(sc.width||9999,sc.height||9999)<600;if(own===''&&(ow?ow===n:phone)){L.setItem('vita-lt','0');if(s&&s.m){var b0=snap();try{put(mg(s.m,b0))}catch(e){}return snap()!==b0}return false}
        var had=all(isK).length>0;if(had){try{var bak={};all(isK).forEach(function(k){bak[k]=L.getItem(k)});L.setItem('vita-stash-'+(own||'x'),JSON.stringify(bak))}catch(e){}}L.setItem('vita-lt','0');
        if(s&&s.m){load(s,true);return true}
        if(own===''){if(had)L.removeItem('vita-own');return false}all(isK).forEach(function(k){L.removeItem(k)});return had;
      }
      if(s&&s.m&&(s.t||0)>(+L.getItem('vita-lt')||0)){load(s,false);return true}
      return false;
    }
    function put(m){try{var o=JSON.parse(m);Object.keys(o).forEach(function(k){if(isK(k)&&L.getItem(k)!==o[k])L.setItem(k,o[k])})}catch(e){}}
    function snap(){var o={};all(mine).sort().forEach(function(k){var q=L.getItem(k);if(q!=null&&q.length<300000){if(/^vl_test/.test(k)){try{var vt=JSON.parse(q);delete vt.pend;q=JSON.stringify(vt)}catch(e){}}o[k]=q}});return JSON.stringify(o)}
    /* 올릴 내용이 있으면 {m,t} , 없으면 null */
    function out(){if(L.getItem('vita-own')!==uid)return null;var s=snap();if(s==='{}'||s===lastP||!fits(s))return null;return {m:s,t:Date.now()}}
    function sent(o){lastP=o.m;L.setItem('vita-lt',String(o.t))}
    return {isK:isK,pull:pull,out:out,sent:sent,snap:snap,merge:function(a,b){return only(mg(a,b))},put:put};
  }
  /* /via/shared/ 안에서는 저장 이름 앞에 '__sh:이름:' 이 저절로 붙는다. 그 이름표를 맞춰 읽고 쓴다. 이름표가 없는 공용 모드면 null(올리지 않음) */
  function shared(L,n){
    if(location.pathname.indexOf('/via/shared/')!==0)return L;
    var a=new URLSearchParams(location.search).get('a')||'';
    if(!/^(tutorstarter|hackersstarter|tutorjunior|hackers|1316reading|bricks|readinggraphy|tutorchallenger|hackersmaster)\d+(\/(exit\/?)?)?$/.test(a))return null;
    if(String(L.getItem('vita-wn')||'').replace(/\s+/g,'')!==n)return null;
    var X='__sh:'+n+':';function cut(k){return k.indexOf(X)===0?k.slice(X.length):null}
    return {get length(){return L.length},key:function(i){var k=L.key(i);return k==null?null:X+k},
      getItem:function(k){var c=cut(k);if(c!=null)return L.getItem(c);return (PK.test(k)||PP.test(k)||k.indexOf('__sh:')===0)?null:L.getItem(k)},
      setItem:function(k,v){var c=cut(k);if(c!=null)L.setItem(c,v);else if(!(PK.test(k)||PP.test(k)||k.indexOf('__sh:')===0))L.setItem(k,v)},
      removeItem:function(k){var c=cut(k);if(c!=null)L.removeItem(c);else if(!(PK.test(k)||PP.test(k)||k.indexOf('__sh:')===0))L.removeItem(k)}}
  }
  window.__vdirCore=Core;window.__vdirShared=shared;
  if(window.__vdirTest)return;
  var V='https://www.gstatic.com/firebasejs/10.14.1/';
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  (async function(){
    var A=await import(V+'firebase-app.js'),U=await import(V+'firebase-auth.js'),F=await import(V+'firebase-firestore.js');
    var CFG={apiKey:'AIzaSyC88G-OjMJOqVqnIVqunzh7fvk91wtKKnA',authDomain:'h-roadmap.firebaseapp.com',projectId:'h-roadmap',appId:'1:575520405083:web:b9f40b64cb0ae3d1a9317e'},started=false;
    /* 학생 로그인은 VITA 가 'vita' 앱에 둔다. 그 앱을 먼저 쓰고(이 페이지에 Firebase 가 없어도 된다), 페이지 기본 앱에 로그인이 있으면 그것도 본다. */
    function use(app){var auth=U.getAuth(app),db=F.getFirestore(app);
    U.onAuthStateChanged(auth,function(u){
      if(!u||started)return;var n=who(u.email);if(!n)return;started=true;
      var LL=shared(localStorage,n);if(!LL)return;if(LL!==localStorage&&LL.getItem('vita-own')!==u.uid){LL.setItem('vita-own',u.uid);LL.setItem('vita-lt','0')}
      var C=Core(LL,u.uid,n),ref=F.doc(db,'vprog',u.uid),SS=window.sessionStorage;
      F.getDoc(ref).then(function(sn){
        var s=sn.exists()?sn.data():null;
        if(C.pull(s)){try{if(SS.getItem('vdir-rl')!==u.uid){SS.setItem('vdir-rl',u.uid);try{var P0=Storage.prototype,os=P0.setItem;P0.setItem=function(k,v){if(this===localStorage&&C.isK(k))return;return os.apply(this,arguments)}}catch(e){}location.reload();return}}catch(e){}}
        function push(){var o=C.out();if(!o)return;F.getDoc(ref).then(function(sn){var o2=o;try{if(sn.exists()&&sn.data().m){var m=C.merge(sn.data().m,o.m);if(m!==o.m){C.put(m);o2={m:m,t:o.t}}}}catch(e){}return F.setDoc(ref,o2).then(function(){C.sent(o2)})}).catch(function(){})}
        setInterval(push,60000);
        window.addEventListener('pagehide',push);
        document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')push()});
        setTimeout(push,5000);
      }).catch(function(){});
    });
    }
    var a1;try{a1=A.getApp('vita')}catch(e){a1=A.initializeApp(CFG,'vita')}
    use(a1);
    var a0=null;try{a0=A.getApp()}catch(e){}if(a0&&a0!==a1)use(a0);
  })().catch(function(){});
}catch(e){}})();
