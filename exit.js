(function(){
  try{
    if(sessionStorage.getItem('vita-in')!=='1')return;
    if(/\/vita\/(vac|index)\.html$/.test(location.pathname)||/\/vita\/$/.test(location.pathname))return;
    var TXT='오늘의 학습';
    function mk(){
      var a=document.createElement('a');
      a.id='vx-home';a.href='/vita/vac.html';a.textContent='‹ '+TXT;
      a.setAttribute('translate','no');
      a.style.cssText='display:block;box-sizing:border-box;margin:0;padding:11px 16px;background:#1F2F5C;color:#fff;font:700 14px/1.2 "Malgun Gothic","Noto Sans KR",sans-serif;text-decoration:none;text-align:left;position:relative;z-index:2147483000';
      return a;
    }
    function other(){
      var n=document.querySelectorAll('a,button'),i,e,t;
      for(i=0;i<n.length;i++){
        e=n[i];
        if(e.id==='vx-home')continue;
        t=(e.textContent||'').replace(/\s+/g,'');
        if(t===TXT.replace(/\s+/g,'')||(e.tagName==='A'&&/vac\.html/.test(e.getAttribute('href')||'')))return true;
      }
      return false;
    }
    function put(){
      if(!document.body)return;
      var a=document.getElementById('vx-home');
      if(!a){a=mk();document.body.insertBefore(a,document.body.firstChild)}
      var want=other()?'none':'block';
      if(a.style.display!==want)a.style.display=want;
    }
    if(document.body)put();else document.addEventListener('DOMContentLoaded',put);
    try{new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
  }catch(e){}
})();
