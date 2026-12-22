/* 목록형(초등·중등) 보드 조작 규칙(계산만, 저장 없음). 화면에 먼저 보일 때와 저장할 때 같은 함수를 쓴다.
   X = {st:{id,cls}, d:{reg,fri,mkp,cat,ord}}   op(X,now) -> {l:이름, P:[[문서, [경로], 새 값]]} (undefined 는 지움)
   cat = 반 기본·개별 예외(vday/_cat), ord = 순서(vday/_ord). 학습 편집(stuedit)이 읽으므로 목록을 바꾸면 함께 맞춘다. */
import {C,RD,NB,ALIAS,NOLD,AREAV,DISP,DISPA} from './catalog.js?v=2';
import {get,same} from './ops.js?v=6';
export var KS=['reg','fri','mkp'],DAYN={reg:'평일',fri:'금',mkp:'토'};
var BY={},GR={};C.cat.forEach(function(g){GR[g.g]=1;g.items.forEach(function(v){BY[v.id]=v})});
var PF={'스텝':'#','플러스':'+','참고':'*','페널티':'!'};
function role(r){return r==='plus'?'플러스':r==='ref'?'참고':r==='pen'?'페널티':'스텝'}
function dflt(a){return a==='플러스'?'플러스':a==='페널티'?'페널티':'스텝'}
export function key(s,t){return (s+'|'+t).replace(/[^0-9A-Za-z가-힣|_ -]/g,'_')}
function cp(o){return o===undefined?o:JSON.parse(JSON.stringify(o))}
/* 자료 번호표: 공통 목록 + 선생님이 만든 항목 */
var MC=null,MR=null;
export function table(cat){cat=cat||{};if(MC===cat&&MR)return MR;var by=Object.assign({},BY),L=[],id={},nm={},used={};
  (cat.items||[]).forEach(function(x){var n=x.name||x.g||'';if(n&&!by[x.id])by[x.id]={id:x.id,n:n,t:x.sub!=null?x.sub:(x.t||''),u:x.u||''}});
  NB.forEach(function(r){var ids=(r[5]==='@rd'?RD.map(function(x){return x.id}):r[5].split(',')).filter(function(i){return by[i]});if(!ids.length)return;used[r[0]]=1;L.push({n:r[0],name:r[1],sub:r[2],area:r[3],role:r[4],ids:ids})});
  (cat.items||[]).forEach(function(x){if(x.no&&by[x.id])L.push({n:x.no,name:by[x.id].n,sub:by[x.id].t,area:x.a||'지정',role:x.role||dflt(x.a),ids:[x.id]})});
  L.forEach(function(e){var o=(cat.ov||{})[e.n];if(o&&o.role&&used[e.n])e.role=o.role;e.ids.forEach(function(i){id[i]=e});if(e.ids.length>1)nm[by[e.ids[0]].n]=e});
  MC=cat;return MR={by:by,L:L,id:id,nm:nm}}
function code(it){return ALIAS[it.c]||it.c||''}
export function ent(cat,it){var T=table(cat),c=code(it);return T.id[c]||(!c&&T.nm[it.n])||null}
function line(cat,it){var T=table(cat),r=role(it.r),e=ent(cat,it),v=T.by[code(it)];
  if(e){var li=v?e.ids.indexOf(v.id):-1,t0=v?(v.t||''):'',t=it.t||'',o='';if(t&&t!==t0)o=t0&&t.indexOf(t0+' · ')===0?t.slice(t0.length+3):t;o=o.replace(/[()]/g,' ').trim();
    return {s:(r!==e.role?PF[r]:'')+e.n+(li>=0&&e.ids.length>1?'-'+(li+1):'')+(o?' ('+o+')':''),n:e.n,li:e.ids.length===1?0:li,o:o,r:r}}
  var n=(it.n||'').replace(/[()]/g,' ').trim(),q=(it.t||'').replace(/[()]/g,' ').trim();return {s:(r!=='스텝'?PF[r]:'')+n+(q?' ('+q+')':''),n:0,nm:n}}
function baseOf(cat,cls,k){var T=table(cat),m={};String((cat.base||{})[key(cls,k)]||'').split('\n').forEach(function(s){var x=/^([+*!#]?)\s*(\d+)(?:-(\d+))?\s*(?:\(([^)]*)\))?$/.exec(s.trim());if(!x)return;var n=NOLD[+x[2]]||+x[2],e=T.L.filter(function(q){return q.n===n})[0];if(!e||m[n])return;
  m[n]={li:x[3]?+x[3]-1:(e.ids.length===1?0:-1),r:x[1]?{'+':'플러스','*':'참고','!':'페널티','#':'스텝'}[x[1]]:e.role,o:x[4]||''}});return m}
/* 바뀐 목록을 학습 편집 화면의 글과 순서로도 남긴다 */
function sync(X,k,its,P){var cat=X.d.cat||{},kk=key(X.st.id,k),B=baseOf(cat,X.st.cls,k),L=[],h={},o=[];its.forEach(function(it){var l=line(cat,it),b=l.n&&B[l.n];if(l.n)h[l.n]=1;o.push(l.n?'n'+l.n:'x:'+l.nm);if(b&&b.li===l.li&&b.r===l.r&&b.o===l.o)return;L.push(l.s)});
  Object.keys(B).forEach(function(n){if(!h[n])L.push('-'+n)});P.push(['cat',['exc',kk],L.join('\n')],['ord',['ord',kk],o])}
export function items(X,k){return (X.d[k]&&X.d[k].items)||[]}
/* sk = 'reg|3' (첫 등원일) 'reg2|3' (둘째) 'fri|0' 'mkp|0' */
export function at(X,sk){var p=String(sk).split('|'),k=p[0]==='reg2'?'reg':p[0],i=+p[1],it=items(X,k)[i];return it?{k:k,i:i,x:i+(p[0]==='reg2'?100:0),it:it}:null}
export function sameIt(a,b){return code(a)?code(a)===code(b):(!code(b)&&a.n===b.n&&(a.t||'')===(b.t||''))}
var LV=['gibon','baljeon','simhwa','gogyo'],LVN={gibon:'기본',baljeon:'발전',simhwa:'심화',gogyo:'고교'},BD=/^(bd-3|bd-|bs-|bz-)(gibon|baljeon|simhwa|gogyo)$/;
export function nextId(cat,it){var T=table(cat),c=code(it),e=T.id[c],m=BD.exec(c);if(!e||e.ids.length<2)return '';if(m){var i=LV.indexOf(m[2]);return i<3?m[1]+LV[i+1]:''}var n=(T.by[c]||{}).next;return n&&e.ids.indexOf(n)>=0?n:''}
/* 다음 단계로 함께 바뀌는 칸들. 비단챌은 같은 단계의 비단챌 칸이 모두 함께 오른다 */
export function nextSet(X,it){var cat=X.d.cat,m=BD.exec(code(it)),o=[];if(!nextId(cat,it))return o;KS.forEach(function(k){items(X,k).forEach(function(q,i){var z=BD.exec(code(q));if(m?z&&z[2]===m[2]:sameIt(it,q))o.push({k:k,i:i,to:nextId(cat,q)})})});return o}
export function nextLbl(X,it){var cat=X.d.cat,n=nextId(cat,it),m=BD.exec(n),v=table(cat).by[n];if(!n)return '';if(m)return '비단챌 전체 '+LVN[m[2]]+' · '+nextSet(X,it).length+'칸 함께';return v.n+' '+v.t}
function put(cat,it,id,keep){var T=table(cat),v=T.by[id],e=T.id[id],o={},t0=(T.by[code(it)]||{}).t||'',x='';if(keep&&t0&&(it.t||'').indexOf(t0+' · ')===0)x=it.t.slice(t0.length);
  o.n=keep?it.n:v.n;o.t=(v.t||'')+x;if(v.u)o.u=v.u;o.c=v.id;if(it.r)o.r=it.r;var a=keep?it.a:areaOf(cat,e);if(a)o.a=a;return o}
var ORDA={};export function setAreas(a){ORDA=a||{}}
export function areaOf(cat,e){return e?ORDA[e.n]||DISP[e.n]||DISPA[e.area]||'기타':''}
function change(X,list,P){var by={};list.forEach(function(q){(by[q.k]=by[q.k]||{})[q.i]=q});Object.keys(by).forEach(function(k){var D=X.d[k],A=items(X,k),B=[],od=D.done||{},of=D.fin||{},nd={},nf={},cut=false;
  A.forEach(function(it,i){var q=by[k][i];if(q&&!q.it){cut=true;return}var j=B.length;B.push(q?q.it:it);if(od[i]!=null)nd[j]=od[i];if(k==='reg'&&od[i+100]!=null)nd[j+100]=od[i+100];if(of[i]!=null)nf[j]=of[i]});
  P.push([k,['items'],B]);if(cut)P.push([k,['done'],nd],[k,['fin'],nf]);sync(X,k,B,P)})}
/* 교체 때 고를 자료. 같은 자료의 다른 단계가 먼저 */
export function lib(X,it){var cat=X.d.cat,T=table(cat),me=ent(cat,it),c=code(it),G=[],by={};
  if(me&&me.ids.length>1)G.push({g:'같은 자료의 다른 단계',L:me.ids.filter(function(i){return i!==c}).map(function(i){return {id:i,n:T.by[i].t||T.by[i].n}})});
  T.L.forEach(function(e){if(e===me)return;var a=areaOf(cat,e);(by[a]=by[a]||[]).push(e)});
  AREAV.concat(Object.keys(by).filter(function(a){return AREAV.indexOf(a)<0})).forEach(function(a){if(!by[a])return;var L=[];by[a].sort(function(x,y){return x.name.localeCompare(y.name,'ko')}).forEach(function(e){e.ids.forEach(function(i){L.push({id:i,n:e.name+(e.ids.length>1?' '+T.by[i].t:(e.sub?' · '+e.sub:''))})})});G.push({g:a,L:L})});return G}
export function where(X,it){var o=[];KS.forEach(function(k){items(X,k).forEach(function(q,i){if(sameIt(it,q))o.push({k:k,i:i})})});return o}
/* 앱에 쌓인 학습 기록: 자료 → 기록 이름. 리셋은 학생 기기가 다음에 열릴 때 지운다(reg.rst) */
var RK={'vs-k':[['V시그널 K','^vsig-k-']],'vs-e':[['V시그널 E','^vsig-e-']],'vs-y':[['V시그널 Y','^(vsig-y-|vsignalY_)']],'vs-x':[['X-ray','^xray-v1$']],'dv-m':[['데일리보카 M','^dv_M$']],'dv-b':[['데일리보카 B','^dv_B$']],'dv-h':[['데일리보카 H','^dv_H$']],
  'gr-gi1':[['그래머인사이드','^gi-l1-2021-v2$']],'gr-l2sb':[['Link2 교재','^link2-sb-v1$']],'gr-l2wb':[['Link2 WB','^link2-wb-v1$']],'vb-5':[['워마 2000','^wama2000_app_v1$']],'vb-vl':[['보카링크','^vl_(state_v2|test_v1|test_b_v1)$']]};
export function results(X,it,vp){var c=code(it),m=BD.exec(c),o=[],dn={},R=(X.d.reg||{}).rst||[],ks=Object.keys(vp||{}),fin={};try{JSON.parse(vp.__rsa||'[]').forEach(function(i){fin[i]=1})}catch(e){}
  function wait(re){return R.some(function(r){return r.k===re&&!fin[r.id]})}
  function add(t,re,v){var x=new RegExp(re);if(ks.some(function(k){return x.test(k)}))o.push({t:t,k:re,v:wait(re)?'리셋 대기':v||'기록 있음',w:wait(re)})}
  if(m&&m[1]==='bz-'){var L=LVN[m[2]];ks.forEach(function(k){var x=/^bq1\|[^|]+\|([^|]+)\|(\d+)$/.exec(k);if(!x||x[1]!==L||dn[x[2]])return;dn[x[2]]=1;var s={};try{s=JSON.parse(vp[k])}catch(e){}add('퀴즈 '+x[2]+'회','^bq1\\|[^|]+\\|'+L+'\\|'+x[2]+'(\\|p)?$',s.res?s.s+' / '+s.res.length:'')});o.sort(function(a,b){return parseInt(b.t.slice(3))-parseInt(a.t.slice(3))})}
  if(m&&m[1]==='bd-3')add('3카드 '+LVN[m[2]],'^bdc_'+LVN[m[2]]+'_');
  if(m&&m[1]==='bs-')add('문장성분 '+LVN[m[2]],'^bc_(pos|rec)_'+m[2]+'\\|');
  (RK[c]||[]).forEach(function(r){add(r[0],r[1])});
  if(/^rd-/.test(c))add(it.t,'^'+c.slice(3)+'(done|bk|unit)$');
  return o}
export var op={
  done:function(sk,on){return function(X,now){var q=at(X,sk);if(!q)throw new Error('gone');return {l:q.it.n+(on?' 완료 처리':' 완료 취소'),P:[[q.k,['done',String(q.x)],on?now:undefined]]}}},
  next:function(sk){return function(X){var q=at(X,sk);if(!q)throw new Error('gone');var L=nextSet(X,q.it),P=[],l=nextLbl(X,q.it);if(!L.length)throw new Error('none');change(X,L.map(function(z){return {k:z.k,i:z.i,it:put(X.d.cat,items(X,z.k)[z.i],z.to,true)}}),P);return {l:l.replace(/ · .*$/,'')+' 단계로',P:P}}},
  swap:function(sk,id){return function(X){var q=at(X,sk);if(!q)throw new Error('gone');var cat=X.d.cat,T=table(cat),e=T.id[id],kp=e&&e===ent(cat,q.it),P=[];
    var L=where(X,q.it).filter(function(z){return !items(X,z.k).some(function(y,i){var q0=T.id[id],y0=ent(cat,y);return i!==z.i&&(code(y)===id||(q0&&y0&&y0.n===q0.n))})});if(!L.length)throw new Error('dup');
    change(X,L.map(function(z){return {k:z.k,i:z.i,it:put(cat,items(X,z.k)[z.i],id,kp)}}),P);return {l:q.it.n+' → '+(kp?T.by[id].t:e.name+(e.ids.length>1?' '+T.by[id].t:'')),P:P}}},
  del:function(sk,all){return function(X){var q=at(X,sk);if(!q)throw new Error('gone');var P=[];change(X,all?where(X,q.it):[{k:q.k,i:q.i}],P);return {l:q.it.n+' 빼기',P:P}}},
  reset:function(sk,r){return function(X,now){var q=at(X,sk);if(!q)throw new Error('gone');var P=[],R=cp((X.d.reg||{}).rst||[]);
    if(!r){where(X,q.it).forEach(function(z){var D=X.d[z.k].done||{};[z.i,z.i+100].forEach(function(j){if(D[j]!=null&&(j<100||z.k==='reg'))P.push([z.k,['done',String(j)],undefined])})});if(!P.length)throw new Error('gone');return {l:q.it.n+' 체크 지움',P:P}}
    R.push({id:String(now),k:r.k,l:r.t});P.push(['reg',['rst'],R.slice(-80)]);return {l:r.t+' 리셋',P:P}}},
  /* 새 칸 담기. 플러스가 아니면 플러스 칸들 앞에 넣는다. ks = 넣을 요일 묶음 */
  add:function(ks,id){return function(X){var cat=X.d.cat,T=table(cat),e=T.id[id],P=[],hit=0;if(!e)throw new Error('gone');
    ks.forEach(function(k){var A=items(X,k),D=X.d[k]||{};if(A.some(function(y){var q=ent(cat,y);return code(y)===id||(q&&q.n===e.n)}))return;hit++;
      var r={'플러스':'plus','참고':'ref','페널티':'pen'}[e.role],p=A.length;if(!r)for(var i=0;i<A.length;i++)if(A[i].r==='plus'||A[i].r==='ref'){p=i;break}
      var B=A.slice();B.splice(p,0,put(cat,r?{n:'',r:r}:{n:''},id,false));P.push([k,['items'],B]);
      if(p<A.length){var od=D.done||{},of=D.fin||{},nd={},nf={};Object.keys(od).forEach(function(j){j=+j;var b=j>=100?100:0,x=j-b;nd[b+(x>=p?x+1:x)]=od[j]});Object.keys(of).forEach(function(j){j=+j;nf[j>=p?j+1:j]=of[j]});P.push([k,['done'],nd],[k,['fin'],nf])}
      sync(X,k,B,P)});if(!hit)throw new Error('dup');return {l:e.name+(e.ids.length>1?' '+T.by[id].t:'')+' 담기',P:P}}},
  /* 할 일이 없는 학생을 다른 학생과 같은 목록으로 시작 */
  setup:function(src,nm){return function(X){if(KS.some(function(k){return items(X,k).length}))throw new Error('has');var P=[];KS.forEach(function(k){var s=src[k];if(!s||!(s.items||[]).length)return;var B=cp(s.items);P.push([k,['items'],B],[k,['done'],{}],[k,['fin'],{}]);if(k==='mkp')P.push([k,['on'],false]);if(k==='reg'&&s.wd)P.push([k,['wd'],cp(s.wd)]);sync(X,k,B,P)});if(!P.length)throw new Error('none');return {l:nm+' 학생과 같게 세팅',P:P}}},
  /* 반 친구에게 같은 조작: 그 학생 목록에서 같은 칸을 찾아 한다. exact 는 단계까지 같을 때만 */
  like:function(it,k,mk,exact,only){return function(X,now){var hit='';(only?[k]:[k].concat(KS)).forEach(function(q){if(hit)return;items(X,q).forEach(function(y,i){if(!hit&&sameIt(it,y))hit=q+'|'+i})});
    if(!hit&&!exact){var e=ent(X.d.cat,it);if(e)(only?[k]:[k].concat(KS)).forEach(function(q){if(hit)return;items(X,q).forEach(function(y,i){var z=ent(X.d.cat,y);if(!hit&&z&&z.n===e.n)hit=q+'|'+i})})}
    if(!hit)throw new Error('miss');var o=mk(hit)(X,now),h=at(X,hit);o.dif=sameIt(it,h.it)?'':(h.it.t||'단계 없음');return o}},
  hold:function(f,t,w){return function(X,now){var H=cp((X.d.reg||{}).hold||[]);H.push({f:f,t:t,w:w||'쉬는 기간',g:now});H.sort(function(a,b){return a.f<b.f?-1:1});return {l:'쉬는 기간 '+(w||''),P:[['reg',['hold'],H]]}}},
  unhold:function(g){return function(X){var H=(X.d.reg||{}).hold||[],N=H.filter(function(h){return h.g!==g});if(N.length===H.length)throw new Error('gone');return {l:'쉬기 풀기',P:[['reg',['hold'],N]]}}}
};
export function onHold(H,d){return (H||[]).filter(function(h){return h.f<=d&&d<=h.t})[0]||null}
export function apply(X,o){var N={st:X.st,d:Object.assign({},X.d)};o.P.forEach(function(q){var p=q[1],c=N.d[q[0]]=Object.assign({},N.d[q[0]]||{});for(var i=0;i<p.length-1;i++){c[p[i]]=Object.assign({},c[p[i]]||{});c=c[p[i]]}var k=p[p.length-1];if(q[2]===undefined)delete c[k];else c[k]=q[2]});return N}
export function undoOf(X,o){return {l:o.l,k:'list',q:o.P.map(function(q){var b=get(X.d[q[0]]||{},q[1]),r={d:q[0],p:q[1]};if(b!==undefined)r.b=b;if(q[2]!==undefined)r.a=q[2];return r})}}
export {get,same,cp};
