/* 관리보드 부품: 초중등 (오늘의 학습 목록 + 선생님 숙제검사). 모양은 hub.html 껍데기가 정한 계약을 따른다. */
var WD=['일','월','화','수','목','금','토'];
function pad(n){return String(n).padStart(2,'0')}
function kst(ms){return new Date(ms+9*3600000)}
function ymd(d){return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
var NOW=Date.now();
var TODAY=ymd(kst(NOW));
/* 한 주의 시작: 토요일 18:00 (학생 화면 wkStart와 같음) */
function wkStart(){var k=kst(NOW),mid=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate());var sat=mid-((k.getUTCDay()+1)%7)*86400000+18*3600000-9*3600000;if(sat>NOW)sat-=7*86400000;return sat}
var WS=wkStart();
var ANCHOR=ymd(kst(WS)); /* 이번 주 토요일 날짜 */
function addDays(s,n){var a=s.split('-');var t=Date.UTC(+a[0],+a[1]-1,+a[2])+n*86400000;var d=new Date(t);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
var OFF={'토':0,'일':1,'월':2,'화':3,'수':4,'목':5,'금':6};
function dayDate(w){return addDays(ANCHOR,OFF[w]==null?2:OFF[w])}
/* 숙제검사 주 키: 토요일 0시 기준 (학생 화면 wkKey와 같음) */
function hwKey(){var k=kst(NOW),mid=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate());return ymd(new Date(mid-((k.getUTCDay()+1)%7)*86400000))}
function isOpt(it,k){return it.r==='plus'||it.r==='ref'||(k!=='fri'&&(/^dl-/.test(it.c||'')||/대화문/.test(it.n||'')||/^비단챌 문장성분/.test(it.n||'')))}
function isD(done,i){var t=done&&done[i];return !!t&&t>=WS}
function fd(ms){if(!ms)return '기록 없음';var d=kst(+ms),s=ymd(d);if(s===TODAY)return '오늘';return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+WD[d.getUTCDay()]+')'}
function z(n){return '<span class="n'+(n?'':' z')+'">'+n+'</span>'}
function lastUse(a,b){var m=0;[a,b].forEach(function(o){Object.keys(o||{}).forEach(function(k){var v=+o[k];if(v>m)m=v})});return m}
function calc(st,reg,fri,hp){
  var items=reg.items||[],done=reg.done||{},wd=reg.wd||{};
  var w1=wd.reg||'월',w2=wd.reg2||'수',wf=wd.fri||'금';
  var tot=0,dn=0,late=0;
  items.forEach(function(it,i){if(isOpt(it,'reg'))return;
    tot+=2;
    var a=isD(done,i),b=isD(done,i+100);
    if(a)dn++;else if(dayDate(w1)<TODAY)late++;
    if(b)dn++;else if(dayDate(w2)<TODAY)late++});
  var fi=(fri&&fri.items)||[],fdn=(fri&&fri.done)||{};
  fi.forEach(function(it,i){if(isOpt(it,'fri'))return;tot++;if(isD(fdn,i))dn++;else if(dayDate(wf)<TODAY)late++});
  var hx=0,ho=0,hs=0;
  try{var wk=hp&&hp.w&&hp.w[hwKey()];if(typeof wk==='string')wk=JSON.parse(wk);
    var meta=hp&&hp.meta;if(typeof meta==='string')meta=JSON.parse(meta);
    (meta&&meta.items||[]).forEach(function(it){var ms=(wk&&wk[it.k])||[];ms.forEach(function(m){if(m==='X')hx++;else if(m==='O')ho++;if(m==='O'||m==='X'||m==='T')hs++})})}catch(e){}
  return {u:st.id,n:st.name,g:st.grade||'',sc:st.school||'',c:st.cls||'',tot:tot,dn:dn,late:late,hx:hx,ho:ho,hs:hs,last:lastUse(done,fdn),
    days:[w1,w2].join('')+'·'+wf}}
export default {
  id:'elem',label:'초중등',
  grid:'22px 1.5fr 1.5fr 1fr .9fr 1fr',
  cols:[
    {h:'이번 주 학습',l:'학습',cell:function(r){return '<span class="n">'+r.dn+' / '+r.tot+'</span><div class="pg"><i style="width:'+(r.tot?r.dn*100/r.tot:0)+'%"></i></div>'}},
    {h:'밀린 학습',cell:function(r){return z(r.late)}},
    {h:'숙제검사 결과',l:'숙제',cell:function(r){return r.hs?(r.hx?'<span class="n w">X '+r.hx+'</span> <span class="pl">O '+r.ho+'</span>':'<span class="n">O '+r.ho+'</span>'):'<span class="pl">검사 전</span>'}},
    {h:'마지막 사용',full:1,cell:function(r){return fd(r.last)}}
  ],
  sorts:[
    ['late','밀림 많은 순',function(x,y){return (y.late+y.hx)-(x.late+x.hx)||x.n.localeCompare(y.n,'ko')}],
    ['rate','진행률 낮은 순',function(x,y){return (x.tot?x.dn/x.tot:1)-(y.tot?y.dn/y.tot:1)||x.n.localeCompare(y.n,'ko')}],
    ['last','오래 안 쓴 순',function(x,y){return x.last-y.last||x.n.localeCompare(y.n,'ko')}],
    ['n','이름순',function(x,y){return x.n.localeCompare(y.n,'ko')}]
  ],
  dot:function(r){var t=r.late+r.hx;return t>=8?'var(--red)':t>=4?'var(--amb)':'var(--ok)'},
  sub:function(r){return (r.sc+' '+r.g).trim()+' · '+r.days},
  legend:'밀린 학습: 지정된 요일이 지났는데 안 끝낸 필수 칸 (플러스·참고·대화문 제외)<br>숙제검사 결과: 이번 주 선생님 검사 표시 (X는 빨강, 검사 전이면 비어 있음)<br>한 주는 토요일 18시에 바뀝니다 · 점 색: 밀린 학습과 X 합계 기준 (빨강 8개 이상 · 노랑 4~7개 · 회색 3개 이하)',
  open:function(r){return {v:null,e:'stuedit.html?s='+encodeURIComponent(r.u)}},
  load:async function(c){
    var m=await c.getDoc(c.doc(c.db,'hw_c','master'));var all=(JSON.parse(m.data().j).s||[]);
    var out=await Promise.all(all.map(async function(s){
      try{var rg=await c.getDoc(c.doc(c.db,'vday',s.id,'days','reg'));if(!rg.exists())return null;var R=rg.data();
        if(!R||R.vac||!R.items||!R.items.length)return null;
        var fr=await c.getDoc(c.doc(c.db,'vday',s.id,'days','fri')).catch(function(){return null});
        var hp=null;if(R.tk){var h=await c.getDoc(c.doc(c.db,'hw_p',R.tk)).catch(function(){return null});if(h&&h.exists())hp=h.data()}
        return calc(s,R,fr&&fr.exists()?fr.data():null,hp)}catch(e){return null}}));
    return out.filter(Boolean)}
}
