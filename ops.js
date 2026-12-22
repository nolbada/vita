/* 관리보드 조작 규칙(계산만, 저장 없음). 화면에 먼저 보여 줄 때와 실제로 저장할 때 같은 함수를 쓴다.
   op(D,m,now) -> {l:이름, P:[[경로,새 값]](undefined 는 지움), rmw:[단어장에서 뺄 단어], vk:vmm 에서 버릴 기록} */
var DOW={sun:0,mon:1,tue:2,wed:3,thu:4,fri:5,sat:6};
export function pd(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
export function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
export function addD(s,n){var d=pd(s);d.setDate(d.getDate()+n);return iso(d)}
export function monOf(s){return addD(s,-((pd(s).getDay()+6)%7))}
function own(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
export function skey(n,i){return 1000+n*10+i}
export function dvDay(n){return n+Math.floor((n-1)/4)}
export var LIB=[
{id:'dv',n:'더블보카 Core 시험',u:'/via/dvcore/',f:'단어'},{id:'dv',n:'더블보카 Pro 시험',u:'/via/dvpro/',f:'단어'},
{id:'daily',n:'데일리보카 H',u:'/via/daily/h/',f:'단어'},{id:'daily',n:'데일리보카 M',u:'/via/daily/m/',f:'단어'},{id:'daily',n:'데일리보카 B',u:'/via/daily/b/',f:'단어'},{id:'vl',n:'보카링크',u:'/via/vocalink/',f:'단어'},
{id:'mm',n:'미니모고 단어테스트 · 문제풀기 · 분석',u:'/via-high/h/minimock/h1/',f:'미니모의고사',g:'고1'},{id:'mm',n:'미니모고 단어테스트 · 문제풀기 · 분석',u:'/via-high/h/minimock/h2/',f:'미니모의고사',g:'고2'},{id:'mm',n:'미니모고 단어테스트 · 문제풀기 · 분석',u:'/via-high/h/minimock/h3/',f:'미니모의고사',g:'고3'},
{id:'ss',n:'천일문S 해석',u:'/via/sj/',f:'해석'},{id:'chum',n:'천일문S 해석 & 첨삭 및 제출',t:'손해석 · 첨삭본 확인 · 다시 쓰기',u:'/via/wn/chum/',f:'해석'},
{id:'ed',n:'데일리어법',u:'/via/eobeop-daily/',f:'어법·문법'},{id:'es',n:'어법 문장분석',u:'/via/eobeop-sentence/',f:'어법·문법'},{id:'gg',n:'문법 기출 풀기',u:'/via/giche-grammar/',f:'어법·문법'},
{id:'eg',n:'어법뽀개기 시험&해설 쓰기',t:'고1',u:'https://nolbada.github.io/via/H1,2_eobeop-gichul/g1-haeseol.html',f:'어법·문법'},{id:'eg',n:'어법뽀개기 시험&해설 쓰기',t:'고2',u:'https://nolbada.github.io/via/H1,2_eobeop-gichul/g2-haeseol.html',f:'어법·문법'},
{id:'eb',n:'어법2480제 기본1',t:'중2·3',u:'https://nolbada.github.io/via/eobeop2480/haeseol-app/b1/',f:'어법·문법'},{id:'ek',n:'어법2480제 심화1',t:'고1·2',u:'https://nolbada.github.io/via/eobeop2480/haeseol-app/s1/',f:'어법·문법'}];
export function lbl(q){return q.n+(q.g?' · '+q.g:'')+(q.t?' · '+q.t:'')}
export function find(V,k){var n=Math.floor((k-1000)/10),i=(k-1000)%10,r=null;Object.keys(V.s||{}).forEach(function(d){var S=V.s[d];if(S.n===n&&(S.it||[])[i])r={d:d,i:i,it:S.it[i]}});return r}
export function nextOf(it){var f=null,u=it.u||'';
  if(it.id==='dv'&&!/Pro|dvpro/.test(it.n+u))f=function(q){return q.id==='dv'&&/dvpro/.test(q.u)};
  else if(it.id==='mm'){var x=/minimock\/h(\d)/.exec(u);if(x)f=function(q){return q.id==='mm'&&q.u.indexOf('minimock/h'+(+x[1]+1))>=0}}
  else if(it.id==='eb')f=function(q){return q.id==='ek'};
  else if(it.id==='eg'){var y=/g(\d)-haeseol/.exec(u);if(y)f=function(q){return q.id==='eg'&&q.u.indexOf('g'+(+y[1]+1)+'-haeseol')>=0}}
  return f?LIB.filter(f)[0]||null:null}
/* 이 칸에서 비울 수 있는 결과 */
export function results(it,D,m){var a=[];
  if(it.id==='dv'){var pro=/Pro|dvpro/.test(it.n+(it.u||'')),lv=pro?'더블보카 Pro':'더블보카 Core',re=new RegExp('^dv'+(pro?'p':'c')+'_exam_(\\d+)_'),by={};
    Object.keys(m||{}).forEach(function(k){var x=re.exec(k);if(!x)return;var o={};try{o=JSON.parse(m[k])}catch(e){}if(o.done)by[+x[1]]={k:k,d:+x[1],lv:lv,s:+x[1],t:'DAY '+dvDay(+x[1]),v:o.score+' / '+o.total}});
    Object.keys(D.dvx||{}).forEach(function(k){var p=k.split('|');if(p[0]!==lv)return;var d=+p[1],q=String((D.dvx[k]||{}).s||'').split('/');by[d]=Object.assign({k:null,d:d,lv:lv,s:d,t:'DAY '+dvDay(d)},by[d]||{},{v:q.join(' / ')})});
    a=Object.keys(by).map(function(d){return by[d]})}
  if(it.id==='mm')Object.keys(m||{}).forEach(function(k){var x=/^via_mm_h(\d)_(\d\d)([ab])_/.exec(k);if(!x)return;var o={};try{o=JSON.parse(m[k])}catch(e){}a.push({k:k,mw:'h'+x[1]+'_'+x[2]+x[3],s:(+x[1])*1000+(+x[2])*2+(x[3]==='b'?1:0),t:'고'+x[1]+' '+(+x[2])+'회 '+(x[3]==='a'?'01~06번':'07~12번'),v:o.sub&&typeof o.sub.s==='number'?o.sub.s+' / '+(o.sub.a||[]).length:'푸는 중'})});
  return a.sort(function(x,y){return y.s-x.s})}
export function dayWords(mx,r){return Object.keys(mx||{}).filter(function(w){var v=mx[w]||{};return v.src==='dv'&&+v.dd===r.d&&(r.lv==='더블보카 Pro'?v.lv==='P':v.lv!=='P')})}
export var op={
  done:function(k,on,nm){return function(D,m,now){return {l:nm+(on?' 완료 처리':' 완료 취소'),P:[[['done',String(k)],on?now:undefined]]}}},
  reset:function(r){return function(D,m,now){var P=[],o={l:r.t+' 점수 리셋',P:P,rmw:[],vk:r.k&&m[r.k]!==undefined?r.k:null};
    if(r.lv){var key=r.lv+'|'+r.d;P.push([['dvrs',key],now]);if((D.dvx||{})[key])P.push([['dvx',key],undefined]);dayWords(D.myx,r).forEach(function(w){o.rmw.push(w);P.push([['myx',w],undefined])})}
    if(r.mw&&(D.mmw||{})[r.mw])P.push([['mmw',r.mw],undefined]);
    if(!o.vk&&!(r.lv&&(D.dvx||{})[r.lv+'|'+r.d]))throw new Error('gone');return o}},
  /* 오늘부터 rem 을 빼고, tpl 이 있으면 그 자리에 담는다. 지난 날은 그대로 */
  series:function(rem,tpl,label,T){return function(D){var V=D.vac,done=D.done||{},s=Object.assign({},V.s),tot=Object.assign({},V.tot||{}),P=[],r=0,a=0,pro=tpl&&rem==='dv'?/dvpro/.test(tpl.u||''):null;
    Object.keys(s).sort().forEach(function(d){if(d<T)return;var S=s[d],A=S.it||[],B=[],nv={},ch=false,hit=false,dup=tpl&&A.some(function(x,j){return x.id===tpl.id&&(x.id!==rem||done[skey(S.n,j)]!==undefined)}),kept=A.some(function(x,j){return x.id===rem&&done[skey(S.n,j)]!==undefined});
      A.forEach(function(it,j){var v=done[skey(S.n,j)];
        if(it.id===rem&&v===undefined){r++;ch=true;if(!tpl||dup||hit)return;hit=true;a++;B.push(tpl);return}
        if(pro!==null&&!kept&&it.id==='dvr'){var nn=it.n.replace(/Core|Pro/,pro?'Pro':'Core');if(nn!==it.n){it=Object.assign({},it,{n:nn});ch=true}}
        if(v!==undefined)nv[skey(S.n,B.length)]=v;B.push(it)});
      if(!ch)return;for(var j=0;j<A.length;j++){var k=skey(S.n,j);if(nv[k]!==done[k])P.push([['done',String(k)],nv[k]])}
      s[d]=Object.assign({},S,{it:B})});
    if(!r)throw new Error('none');
    if(rem in tot)tot[rem]=Math.max(0,tot[rem]-r);if(tpl&&tpl.id in tot)tot[tpl.id]+=a;
    P.push([['vac','s'],s],[['vac','tot'],tot]);if(tpl&&tpl.id==='mm'&&tpl.u)P.push([['vac','lib','mm'],tpl.u]);
    return {l:label,P:P}}},
  /* 쉬는 기간: 등원일의 학원 칸과, 고른 주의 숙제를 함께 면제 */
  hold:function(f,t,w,wks){return function(D,m,now){var V=D.vac,ds=holdDays(V,f,t),off=(V.off||[]).slice(),s=Object.assign({},V.s),tot=Object.assign({},V.tot||{}),sk=Object.assign({},V.sk||{}),ho=Object.assign({},V.hoff||{});w=w||'쉬는 기간';
    ds.forEach(function(d){off.push({d:d,w:w,u:1,g:now});if(s[d]){sk[d]=s[d];(s[d].it||[]).forEach(function(it){if(tot[it.id]>0)tot[it.id]--});delete s[d]}});
    var ws=wks.filter(function(x){return !ho[x]});ws.forEach(function(x){ho[x]={w:w,g:now}});if(!ds.length&&!ws.length)throw new Error('none');
    off.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});return {l:'쉬는 기간 '+w,P:[[['vac','off'],off],[['vac','s'],s],[['vac','tot'],tot],[['vac','sk'],sk],[['vac','hoff'],ho]]}}},
  unhold:function(h){return function(D){var V=D.vac,s=Object.assign({},V.s),tot=Object.assign({},V.tot||{}),sk=Object.assign({},V.sk||{}),ho=Object.assign({},V.hoff||{}),n=0;
    function mine(o){return h.g?o.g===h.g:(o.u&&!o.g&&o.d===h.f)}
    var off=(V.off||[]).filter(function(o){if(!mine(o))return true;n++;var d=o.d;if(sk[d]&&!s[d]){s[d]=sk[d];(s[d].it||[]).forEach(function(it){if(it.id in tot)tot[it.id]++})}delete sk[d];return false});
    if(h.g)Object.keys(ho).forEach(function(x){if(ho[x].g===h.g){delete ho[x];n++}});if(!n)throw new Error('none');
    return {l:'쉬기 풀기',P:[[['vac','off'],off],[['vac','s'],s],[['vac','tot'],tot],[['vac','sk'],sk],[['vac','hoff'],ho]]}}}
};
export function holdDays(V,f,t){var out=[],d=f;for(var i=0;d<=t&&i<400;i++,d=addD(d,1)){var w=pd(d).getDay();if((V.days||[]).some(function(x){return DOW[x]===w})&&d>=V.start&&d<=V.end&&!(V.off||[]).some(function(o){return o.d===d}))out.push(d)}return out}
/* 걸친 주와 그 주에 쉬는 날 수(월~일). 3일 이상이면 숙제도 쉬는 것이 기본 */
export function holdWeeks(V,f,t){var o=[],w=monOf(f);for(var i=0;w<=t&&i<60;i++,w=addD(w,7)){var a=w>f?w:f,b=addD(w,6)<t?addD(w,6):t,n=Math.round((pd(b)-pd(a))/86400000)+1;if(addD(w,6)<V.start||w>V.end)continue;o.push({w:w,n:n,on:n>=3,had:!!(V.hoff||{})[w]})}return o}
export function holds(V,T){var G={},L=[];(V.off||[]).forEach(function(o){if(!o.u)return;var k=o.g?'g'+o.g:'d'+o.d,h=G[k];if(!h){h=G[k]={g:o.g||0,w:o.w,f:o.d,t:o.d,ds:[],wk:[]};L.push(h)}h.ds.push(o.d);if(o.d>h.t)h.t=o.d});
  Object.keys(V.hoff||{}).forEach(function(w){var x=V.hoff[w],k='g'+x.g,h=G[k];if(!h){h=G[k]={g:x.g,w:x.w,f:w,t:addD(w,6),ds:[],wk:[]};L.push(h)}h.wk.push(w)});
  return L.filter(function(h){var e=h.t;h.wk.forEach(function(w){var z=addD(w,6);if(z>e)e=z});return e>=T})}
export function apply(D,o){var N=Object.assign({},D);o.P.forEach(function(x){var p=x[0],c=N;for(var i=0;i<p.length-1;i++){c[p[i]]=Object.assign({},c[p[i]]||{});c=c[p[i]]}var k=p[p.length-1];if(x[1]===undefined)delete c[k];else c[k]=x[1]});
  if(o.rmw&&o.rmw.length)N.my=(N.my||[]).filter(function(w){return o.rmw.indexOf(w)<0});return N}
export function get(o,p){for(var i=0;i<p.length;i++){if(o==null)return undefined;o=own(Object(o),p[i])?o[p[i]]:undefined}return o}
export function same(a,b){return st(a)===st(b)}
function st(x){return x===undefined?'~':JSON.stringify(x,function(k,v){return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce(function(o,q){o[q]=v[q];return o},{}):v})}
/* 되돌리기 자료 */
export function undoOf(D,m,o){return {l:o.l,p:o.P.map(function(x){return {p:x[0],b:get(D,x[0]),a:x[1]}}),w:(o.rmw||[]).filter(function(w){return (D.my||[]).indexOf(w)>=0}),v:o.vk?{k:o.vk,b:m[o.vk]}:null}}
