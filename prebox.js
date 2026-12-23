/* 다음 학기 10문제(종이 시험) 결과 정리함.
   왜: 채점 결과(해설 전문)가 vday/<학생>/days/reg.pre 에 들어온다. reg 는 학생 홈·모니터링이 늘 읽는 문서라 해설이 쌓이면 전송량(요금)이 계속 는다.
   자리: 점수 요약 hw_c/pre {<학생ID>:{<시험키>:{d,u(몇 과),r(몇 회),a,w,s,m}}}  - 선생님만 읽힘. 숙제검사는 이 문서 하나만 읽는다.
         학생별 목록 vday/<학생ID>/days/pre {x:{<시험키>:{n,nm,dt,a,w}}},  해설 전문 vday/<학생ID>/days/pre_<시험키> {j}
   순서: sync() 가 reg.pre 를 보면 먼저 요약에 올리고(s=본 시각), 10분이 지난 것만 해설을 옮긴 뒤 reg.pre 에서 뺀다(채점 쪽이 넣자마자 확인할 시간을 둔다).
   채점 쪽은 예전처럼 reg.pre 에 넣으면 된다. 선생님 로그인에서만 쓴다. */
export var WAIT=600000;
function par(v){try{return typeof v==='string'?JSON.parse(v):v}catch(e){return null}}
export function idx(k,v){var t=par(v);if(!/^[A-Za-z0-9_-]{1,40}$/.test(k)||!t||!Array.isArray(t.q)||!t.q.length)return null;
  return {d:(/(\d{8})/.exec(k)||[])[1]||'',n:String(t.n||''),nm:String(t.nm||''),dt:String(t.dt||''),a:t.q.length,w:t.q.filter(function(q){return !q.ok}).map(function(q){return +q.n||0})}}
/* 시험 이름(n 또는 nm)에서 몇 과 몇 회인지 뽑는다. 예: '중1 동아(윤정미) 1과 내용 이해 1회' */
export function ur(x){var m=/(\d+)\s*과[^\d]*(\d+)\s*회/.exec(String(x.n||''))||/(\d+)\s*과[^\d]*(\d+)\s*회/.exec(String(x.nm||''));return m?[+m[1],+m[2]]:[0,0]}
/* 요약에는 이름 대신 숫자만 둬서 문서를 작게 유지한다(전원 24회가 한 문서) */
export function brief(x){var q=ur(x);return {d:x.d,u:q[0],r:q[1],a:x.a,w:x.w}}
function same(a,b){return !!a&&['d','u','r','a'].every(function(f){return a[f]===b[f]})&&JSON.stringify(a.w)===JSON.stringify(b.w)}
export function make(F,db,now){
  now=now||Date.now;var S=null,busy={},rf=F.doc(db,'hw_c','pre');
  function load(force){if(S&&!force)return Promise.resolve(S);return F.getDoc(rf).then(function(s){S=s.exists()?s.data():{};return S})}
  function put(id,k,v){S[id]=S[id]||{};S[id][k]=v;return F.updateDoc(rf,new F.FieldPath(id,k),v).catch(function(e){if(e&&e.code==='not-found'){var o={};o[id]={};o[id][k]=v;return F.setDoc(rf,o,{merge:true})}throw e})}
  function trim(id){var ks=Object.keys(S[id]||{}).sort(function(a,b){return S[id][a].d<S[id][b].d?1:-1}).slice(40);return ks.reduce(function(p,k){return p.then(function(){delete S[id][k];return F.updateDoc(rf,new F.FieldPath(id,k),F.deleteField())})},Promise.resolve())}
  function move(id,k){var r=F.doc(db,'vday',id,'days','reg'),l=F.doc(db,'vday',id,'days','pre'),b=F.doc(db,'vday',id,'days','pre_'+k);
    return F.runTransaction(db,async function(tx){var a=await tx.get(r),c=await tx.get(l);if(!a.exists())return false;var v=(a.data().pre||{})[k],x=idx(k,v);if(!x)return false;
      var o=(c.exists()&&c.data().x)||{};o[k]={n:x.n,nm:x.nm,dt:x.dt,a:x.a,w:x.w,d:x.d};tx.set(b,{j:typeof v==='string'?v:JSON.stringify(v)});tx.set(l,{x:o});tx.update(r,new F.FieldPath('pre',k),F.deleteField());return true})}
  /* 이미 읽은 reg 내용을 넘긴다(추가 읽기 없음). 바뀐 것이 있으면 true */
  async function sync(id,reg){var P=reg&&reg.pre;if(!P||!Object.keys(P).length||busy[id])return false;busy[id]=1;var ch=false;
    try{await load();var ks=Object.keys(P);for(var i=0;i<ks.length;i++){var k=ks[i],x=idx(k,P[k]),o=(S[id]||{})[k];if(!x)continue;x=brief(x);
      if(!same(o,x)||o.m){x.s=now();await put(id,k,x);ch=true}
      else if(now()-(o.s||0)>=WAIT){if(await move(id,k)){var y=Object.assign({},o,{m:1});await put(id,k,y)}}}
      if(ch)await trim(id)}finally{delete busy[id]}return ch}
  /* 숙제검사용: 이 반 학생들의 새 결과를 확인한다. 같은 기기에서 20분에 한 번만 */
  async function check(ids,tag){var L=null,K='p10|'+tag;try{L=localStorage;if(now()-(+L.getItem(K)||0)<1200000)return false}catch(e){}
    var ch=false;await load();var R=await Promise.all(ids.map(function(id){return F.getDoc(F.doc(db,'vday',id,'days','reg')).then(function(s){return [id,s.exists()?s.data():null]}).catch(function(){return null})}));
    for(var i=0;i<R.length;i++)if(R[i]&&await sync(R[i][0],R[i][1]))ch=true;try{L.setItem(K,String(now()))}catch(e){}return ch}
  /* 검사할 시험: 오늘 본 것은 다음 수업에 검사하므로 오늘 이전 가운데 가장 최근. until=그 주 마지막 날 */
  function pick(id,today,until){var o=(S||{})[id]||{},L=Object.keys(o).map(function(k){return Object.assign({k:k},o[k])}).filter(function(x){return !x.d||x.d<=until}).sort(function(a,b){return a.d<b.d?1:-1});return L.filter(function(x){return x.d<today})[0]||L[0]||null}
  return {load:load,sync:sync,check:check,pick:pick,move:move,get:function(){return S}}
}
