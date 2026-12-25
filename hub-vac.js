/* 관리보드 부품: 방학형 (고등·중3 방학형 학생). 껍데기(hub.html)는 이 파일의 모양만 압니다. */
var WD=['일','월','화','수','목','금','토'];
var DN={mon:'월',tue:'화',wed:'수',thu:'목',fri:'금',sat:'토',sun:'일'};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pd(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function ds(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function addD(s,n){var d=pd(s);d.setDate(d.getDate()+n);return ds(d)}
function monOf(s){return addD(s,-((pd(s).getDay()+6)%7))}
var TODAY=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
function lastSat(){var d=new Date(Date.now()+9*3600000);return new Date(d.getTime()-((d.getUTCDay()+1)%7)*86400000).toISOString().slice(0,10)}
function skey(n,i){return 1000+n*10+i}
function fd(d){if(!d)return '기록 없음';if(d===TODAY)return '오늘';var a=d.split('-'),x=new Date(+a[0],+a[1]-1,+a[2]);return (+a[1])+'/'+(+a[2])+'('+WD[x.getDay()]+')'}
function z(n){return '<span class="n'+(n?'':' z')+'">'+n+'</span>'}
/* 밀린 것 목록: 학생 화면 숙제 카드(vac.html hwDef·hwVal)와 같은 기준. 숙제 항목을 바꾸면 두 곳을 함께 고친다. 새 숙제 카드는 2026-12-21 주부터라 그 전 주는 체크 칸이 있던 항목만 센다 */
var HW0='2026-12-21',SN={dv:'더블보카 시험',dvr:'더블보카 틀린 것 쓰기',mm:'미니모고',ss:'천일문S',eb:'어법2480제',ek:'어법2480제',eg:'어법뽀개기',chum:'천일문S 첨삭'};
function hwLate(V,hc,w){
  var its=((V.h||{})[w]||{}).it||[],o=V.hwo||{},rm=o.rm||[],mn=o.min||{},H=hc[w]||{},out=[];
  function src(id){var it=its.filter(function(x){return x.id===id})[0];return it&&(it.b||[]).length?it:null}
  var D=[['a','모의고사 분석',5,'지문'],['w','실모 단어',5,'일차','mw'],['m','미니모고',2,'회분'],['l','듣기',2,'회','ls'],['e','어법2480제',6,'쪽']];
  ['tc','tb','nwp','dvp'].forEach(function(id){var it=src(id);if(it)D.push(['x'+id,it.n,it.b.length,id==='tc'||id==='tb'?'구간':'회',id])});
  D.forEach(function(d){if(rm.indexOf(d[0])>=0)return;var it=d[4]?src(d[4]):null;if(w<HW0&&!it)return;var min=mn[d[0]]||d[2],v=0,i;
    if(d[0]==='m'){var rows=H.hw_m||[];for(i=0;i<min;i++)if(rows[i]===7)v++}
    else if(it){var a=Array.isArray(H[d[4]])?H[d[4]]:[],nb=it.b.filter(function(b){return !b.bonus}).length;min=Math.min(min,nb||min);it.b.forEach(function(b,i){if(a[i])v++});
      if(v<min&&d[0]==='w'){var ms=[];it.b.forEach(function(b,i){if(!a[i])ms.push(i+1)});out.push(v?d[1]+' '+ms.join('·')+'일차':d[1]+' 전체');return}}
    else v=H['hw_'+d[0]]||0;
    if(v<min)out.push(d[1]+' '+(v?v+'/'+min+d[3]:min+d[3]))});
  return out}
/* 오늘이 쉬는 기간이면 그 이름 */
function holdNow(V){var h=(V.hoff||{})[monOf(TODAY)],r='';if(h)r=h.w;(V.off||[]).forEach(function(o){if(o.u&&o.d===TODAY)r=o.w});return r}
/* 학생 한 명의 집계 (vac.html과 같은 기준) */
function calc(st,R){
  var V=R.vac,done=R.done||{},hc=R.hc||{};
  var CMR=monOf(V.start&&TODAY<V.start?V.start:TODAY),ix={mon:0,tue:1,wed:2,thu:3,fri:4,sat:5},wk=[];
  (V.days||[]).forEach(function(k){var d=addD(CMR,ix[k]);if(d>=V.start&&d<=V.end)wk.push(d)});
  var tot=0,dn=0,late=0,LT=[];
  wk.forEach(function(d){var S=V.s[d];if(!S)return;(S.it||[]).forEach(function(it,i){if(it.id==='rv'||it.id==='mock')return;tot++;if(done[skey(S.n,i)])dn++;else if(d<TODAY){late++;var g=fd(d)+' 학원',q=LT[LT.length-1];if(!q||q.g!==g)LT.push(q={g:g,n:[]});q.n.push(SN[it.id]||it.n)}})});
  var lateH=0;
  var LH=[];Object.keys(V.h||{}).sort().forEach(function(w){if(w>=CMR||w<monOf(V.start)||(V.hoff||{})[w])return;var a=hwLate(V,hc,w);if(!a.length)return;lateH+=a.length;var p=w.split('-');LH.unshift({g:w===addD(CMR,-7)?'지난주 숙제':(+p[1])+'/'+(+p[2])+' 주 숙제',n:a})});LT=LH.concat(LT);
  var my=R.my||[],mx=R.myx||{},G={},t0=Date.parse(TODAY+'T00:00:00+09:00'),ls=lastSat();
  my.forEach(function(raw){var p=String(raw).split('||'),k=p[0].toLowerCase(),x=mx[raw]||{};var g=G[k]=G[k]||{out:false,at:0,l:'',rv:false,fl:0};if(x.out)g.out=true;if(x.at>g.at)g.at=x.at;if((x.n||0)>0)g.rv=true;if(x.fl>g.fl)g.fl=x.fl;if(x.kp)g.kp=1;var d=x.d||[];if(d.length&&d[d.length-1]>g.l)g.l=d[d.length-1]});
  var TW=Date.parse(CMR+'T00:00:00+09:00'),live=0,td=0,bu=0,bf=0;
  Object.keys(G).forEach(function(k){var g=G[k];if(g.out)return;if(TW&&!(g.at>=TW||g.kp)){if(!g.rv)bu++;else if(g.fl>=TW)bf++;return}live++;if(g.at>=t0)td++});
  var last=R.t?new Date(+R.t+9*3600000).toISOString().slice(0,10):null;
  return {u:st.id,n:st.name,g:st.grade||'',sc:st.school||'',d:(V.days||[]).map(function(x){return DN[x]||x}).join(''),
    hold:holdNow(V),tot:tot,dn:dn,LT:LT,late:late,lateH:lateH,live:live,td:td,bu:bu,bf:bf,life:Object.keys(G).length+(R.rm||0),last:last}}
export default {
  id:'vac',label:'고등 방학',
  grid:'22px 1.2fr 1fr 3fr .8fr 1.1fr .8fr .8fr',
  cols:[
    {h:'이번 주 학원 칸',l:'학원 칸',cell:function(r){return '<span class="n">'+r.dn+' / '+r.tot+'</span><div class="pg"><i style="width:'+(r.tot?r.dn*100/r.tot:0)+'%"></i></div>'}},
    {h:'밀린 것',full:1,cell:function(r){var n=r.late+r.lateH;return n?'<span class="n'+(n>=9?' w':'')+'">'+n+'건</span>'+r.LT.map(function(x){return '<div style="font-size:12.5px;line-height:1.55;margin-top:2px"><b style="color:#1F2F5C">'+esc(x.g)+'</b> '+esc(x.n.join(', '))+'</div>'}).join(''):z(0)}},
    {h:'이번 주 단어',cell:function(r){return '<span class="n">'+r.live.toLocaleString('ko-KR')+'</span>'+(r.td?' <span class="pl">오늘 +'+r.td+'</span>':'')}},
    {h:'밀린 단어',cell:function(r){return z(r.bu)+(r.bu+r.bf>0?' <span class="pl">메움 '+r.bf+'/'+Math.min(30,r.bu+r.bf)+'</span>':'')}},
    {h:'누적 단어',cell:function(r){return '<span class="n">'+r.life.toLocaleString('ko-KR')+'</span>'}},
    {h:'마지막 사용',full:1,cell:function(r){return fd(r.last)}}
  ],
  sorts:[
    ['late','밀림 많은 순',function(x,y){return (y.late+y.lateH)-(x.late+x.lateH)||x.n.localeCompare(y.n,'ko')}],
    ['live','이번 주 단어 많은 순',function(x,y){return y.live-x.live}],
    ['last','오래 안 쓴 순',function(x,y){return (x.last||'').localeCompare(y.last||'')||x.n.localeCompare(y.n,'ko')}],
    ['bu','밀린 단어 많은 순',function(x,y){return y.bu-x.bu||x.n.localeCompare(y.n,'ko')}],
    ['n','이름순',function(x,y){return x.n.localeCompare(y.n,'ko')}]
  ],
  dot:function(r){var t=r.late+r.lateH;return t>=9?'var(--red)':t>=4?'var(--amb)':'var(--ok)'},
  calc:calc,
  sub:function(r){return (r.sc+' '+r.g).trim()+' · '+r.d+(r.hold?' · 쉬는 중 ('+r.hold+')':'')},
  legend:'밀린 것: 이번 주 지난 등원일의 미완료 칸(모의고사 제외)과 지난 주까지 최소 분량을 못 채운 숙제<br>밀린 단어: 지난 단어 중 눈도장이 없는 단어, 메움은 이번 주 메운 개수와 목표<br>점 색: 밀린 칸 합계 기준 (빨강 9개 이상 · 노랑 4~8개 · 회색 3개 이하)',
  side:function(r){var o={},n=r.late+r.lateH;r.LT.forEach(function(x){x.n.forEach(function(y){o[y.replace(/ (전체|[0-9].*)$/,'')]=1})});return r.hold?{c:'쉼',t:'쉬는 중 · '+r.hold}:{c:n?String(n):'',t:n?Object.keys(o).join(', '):'밀린 것 없음'}},
  late:function(r){return r.LT.map(function(x){return {g:x.g,n:x.n.join(', ')}}).concat(r.bu?[{g:'밀린 단어',n:r.bu+'개 (이번 주 '+r.bf+'/'+Math.min(30,r.bu+r.bf)+')'}]:[])},
  open:function(r){var q='?s='+encodeURIComponent(r.u);return {v:'vac.html'+q,e:'vacedit.html'+q}},
  load:async function(c){
    var m=await c.getDoc(c.doc(c.db,'hw_c','master'));var all=(JSON.parse(m.data().j).s||[]);
    var out=await Promise.all(all.map(function(s){return c.getDoc(c.doc(c.db,'vday',s.id,'days','reg')).then(function(sn){if(!sn.exists())return null;var R=sn.data();if(!R||!R.vac||!R.vac.s)return null;return c.getDoc(c.doc(c.db,'vday',s.id,'days','my')).then(function(y){var Y=y.exists()?y.data():{};R.my=Y.my||[];R.myx=Y.myx||{};return calc(s,R)},function(){R.my=[];R.myx={};return calc(s,R)})}).catch(function(){return null})}));
    return out.filter(Boolean)}
}
