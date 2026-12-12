(function(){
  try{
    if(sessionStorage.getItem('vita-in')!=='1')return;
    if(/\/vita\/(vac|index)\.html$/.test(location.pathname)||/\/vita\/$/.test(location.pathname))return;
    function mk(){
      var a=document.createElement('a');
      a.id='vx-home';a.href='/vita/vac.html';a.textContent='‹ 오늘의 학습';
      a.setAttribute('translate','no');
      a.style.cssText='display:block;box-sizing:border-box;margin:0;padding:11px 16px;background:#1F2F5C;color:#fff;font:700 14px/1.2 "Malgun Gothic","Noto Sans KR",sans-serif;text-decoration:none;text-align:left;position:relative;z-index:2147483000';
      return a;
    }
    function put(){
      if(!document.body||document.getElementById('vx-home'))return;
      document.body.insertBefore(mk(),document.body.firstChild);
    }
    if(document.body)put();else document.addEventListener('DOMContentLoaded',put);
    try{new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
  }catch(e){}
})();
