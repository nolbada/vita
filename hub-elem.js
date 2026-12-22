/* 관리보드 부품: 초등, 중등 비내신 (오늘의 학습 목록 + 선생님 숙제검사). 같은 부품을 학년으로 나눠 탭 두 개로 낸다. 모양은 hub.html 껍데기가 정한 계약을 따른다. */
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
import {isOpt} from './lview.js?v=1';
function isD(done,i){var t=done&&done[i];return !!t&&t>=WS}
function fd(ms){if(!ms)return '기록 없음';var d=kst(+ms),s=ymd(d);if(s===TODAY)return '오늘';return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+WD[d.getUTCDay()]+')'}
function fdt(s){var a=s.split('-');return (+a[1])+'/'+(+a[2])+'('+WD[new Date(Date.UTC(+a[0],+a[1]-1,+a[2])).getUTCDay()]+')'}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function z(n){return '<span class="n'+(n?'':' z')+'">'+n+'</span>'}
function lastUse(a,b){var m=0;[a,b].forEach(function(o){Object.keys(o||{}).forEach(function(k){var v=+o[k];if(v>m)m=v})});return m}
var EN=[['reg',0,'reg','월'],['reg',100,'reg2','수'],['fri',0,'fri','금']];
function hol(H,d){return (H||[]).filter(function(h){return h.f<=d&&d<=h.t})[0]}
function nwl(f){return function(x,y){return (x.nw||0)-(y.nw||0)||f(x,y)}}
function calc(st,reg,fri,hp){
  var wd=reg.wd||{},H=reg.hold||[],w1=wd.reg||'월',w2=wd.reg2||'수',wf=wd.fri||'금',tot=0,dn=0,late=0,LT=[],hn=hol(H,TODAY),n5=0;
  EN.forEach(function(q){var D=q[0]==='reg'?reg:fri,w=wd[q[2]]||q[3],dt=dayDate(w),off=hol(H,dt),L=[];((D&&D.items)||[]).forEach(function(it,i){if(isOpt(it,q[0]))return;var y=isD(D.done||{},i+q[1]);if(off&&!y)return;tot++;if(y)dn++;else if(dt<TODAY){late++;L.push(/^(V시그널|개별 독해책|데일리보카|단어책|문법)$/.test(it.n)&&it.t?it.n+' '+it.t:it.n)}});if(L.length)LT.push({g:fdt(dt),n:L})});
  for(var z=2;z<7;z++)if(hol(H,addDays(ANCHOR,z)))n5++;
  var hx=0,ho=0,hs=0;
  try{var wk=hp&&hp.w&&hp.w[hwKey()];if(typeof wk==='string')wk=JSON.parse(wk);
    var meta=hp&&hp.meta;if(typeof meta==='string')meta=JSON.parse(meta);
    (meta&&meta.items||[]).forEach(function(it){var ms=(wk&&wk[it.k])||[];ms.forEach(function(m){if(m==='X')hx++;else if(m==='O')ho++;if(m==='O'||m==='X'||m==='T')hs++})})}catch(e){}
  if(n5>=3)hx=0;
  return {nw:(reg.items||[]).length||((fri&&fri.items)||[]).length?0:1,u:st.id,n:st.name,g:st.grade||'',sc:st.school||'',c:st.cls||'',tot:tot,dn:dn,late:late,hx:hx,ho:ho,hs:hs,LT:LT,hold:hn?hn.w:'',last:lastUse(reg.done,fri&&fri.done),cls:st.cls||'',st:st,hp:hp,
    days:[w1,w2].join('')+'·'+wf}}
var P={at:0,p:null};
function all(c){if(P.p&&P.at===c.run)return P.p;P.at=c.run;return P.p=readAll(c)}
function type(id,label,re){return {
  id:id,label:label,list:1,
  grid:'22px 1.2fr 1fr 3fr .8fr .8fr',
  cols:[
    {h:'이번 주 학습',l:'학습',cell:function(r){return '<span class="n">'+r.dn+' / '+r.tot+'</span><div class="pg"><i style="width:'+(r.tot?r.dn*100/r.tot:0)+'%"></i></div>'}},
    {h:'밀린 학습',full:1,cell:function(r){return r.nw?'<span class="pl">할 일 없음 · 처음 세팅 필요</span>':r.late?'<span class="n'+(r.late>=8?' w':'')+'">'+r.late+'건</span>'+r.LT.map(function(x){return '<div style="font-size:12.5px;line-height:1.55;margin-top:2px"><b style="color:#1F2F5C">'+esc(x.g)+'</b> '+esc(x.n.join(', '))+'</div>'}).join(''):z(0)}},
    {h:'숙제검사 결과',l:'숙제',cell:function(r){return r.hs?(r.hx?'<span class="n w">X '+r.hx+'</span> <span class="pl">O '+r.ho+'</span>':'<span class="n">O '+r.ho+'</span>'):'<span class="pl">검사 전</span>'}},
    {h:'마지막 사용',full:1,cell:function(r){return fd(r.last)}}
  ],
  sorts:[
    ['late','밀림 많은 순',nwl(function(x,y){return (y.late+y.hx)-(x.late+x.hx)||x.n.localeCompare(y.n,'ko')})],
    ['rate','진행률 낮은 순',nwl(function(x,y){return (x.tot?x.dn/x.tot:1)-(y.tot?y.dn/y.tot:1)||x.n.localeCompare(y.n,'ko')})],
    ['last','오래 안 쓴 순',nwl(function(x,y){return x.last-y.last||x.n.localeCompare(y.n,'ko')})],
    ['n','이름순',function(x,y){return x.n.localeCompare(y.n,'ko')}]
  ],
  dot:function(r){var t=r.late+r.hx;return t>=8?'var(--red)':t>=4?'var(--amb)':'var(--ok)'},
  sub:function(r){return (r.sc+' '+r.g).trim()+' · '+r.days+(r.hold?' · 쉬는 중 ('+r.hold+')':'')},
  side:function(r){var o={};r.LT.forEach(function(x){x.n.forEach(function(y){o[y]=1})});var k=Object.keys(o);return r.hold?{c:'쉼',t:'쉬는 중 · '+r.hold}:{c:r.late?String(r.late):'',t:r.late?k.slice(0,3).join(', ')+(k.length>3?' 외 '+(k.length-3):''):r.nw?'할 일 없음':'밀린 것 없음'}},
  late:function(r){return r.LT.map(function(x){return {g:x.g,n:x.n.join(', ')}})},
  recalc:function(r,X){return calc(r.st,X.d.reg||{},X.d.fri,r.hp)},
  legend:'밀린 학습: 지정된 요일이 지났는데 안 끝낸 필수 칸 (플러스·참고·대화문과 쉬는 기간 제외)<br>숙제검사 결과: 이번 주 선생님 검사 표시 (X는 빨강, 검사 전이면 비어 있음)<br>한 주는 토요일 18시에 바뀝니다 · 점 색: 밀린 학습과 X 합계 기준 (빨강 8개 이상 · 노랑 4~7개 · 회색 3개 이하)',
  open:function(r){return {v:'list.html?s='+encodeURIComponent(r.u),e:'stuedit.html?fx=1&e=1&auto=1&s='+encodeURIComponent(r.u)}},
  load:async function(c){return (await all(c)).filter(function(r){return re.test(r.g||r.c)})}
}}
async function readAll(c){
    var m=await c.getDoc(c.doc(c.db,'hw_c','master'));var all=(JSON.parse(m.data().j).s||[]);
    var out=await Promise.all(all.map(async function(s){
      try{var rg=await c.getDoc(c.doc(c.db,'vday',s.id,'days','reg'));var R=rg.exists()?rg.data():{};
        if(R.vac)return null;if(!(R.items||[]).length)return /^(초|중1|중2)/.test(s.grade||'')&&(!s.status||s.status==='on')?calc(s,R,null,null):null;
        var fr=await c.getDoc(c.doc(c.db,'vday',s.id,'days','fri')).catch(function(){return null});
        var hp=null;if(R.tk){var h=await c.getDoc(c.doc(c.db,'hw_p',R.tk)).catch(function(){return null});if(h&&h.exists())hp=h.data()}
        return calc(s,R,fr&&fr.exists()?fr.data():null,hp)}catch(e){return null}}));
    return out.filter(Boolean)}
export default [type('elem','초등',/^초/),type('mid','중등 비내신',/^중/)];
