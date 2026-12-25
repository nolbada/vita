/* 더블보카 첨삭 정리함.
   왜: 채점 쪽이 첨삭을 vday/<학생>/days/reg.dvt 에 넣으면, reg 는 보드가 반 전원 것을 실시간으로 받는 문서라 전송량(요금)이 계속 는다.
   자리: 시험별 vday/<학생>/days/dvt_<키> {j}, 목차 vday/<학생>/days/dvt {x:{<키>:{n,dt,no}},t}. dvt.html 은 목차와 reg.dvt 를 둘 다 읽는다.
   순서: 보드가 학생 reg 에서 dvt 를 보면 sync() 가 시험별 칸과 목차로 옮기고 reg.dvt 에서 뺀다(한 번의 트랜잭션).
   채점 쪽은 새 칸에 바로 넣는 것이 원칙이지만, 예전처럼 reg.dvt 에 넣어도 여기서 옮겨진다. 선생님 로그인에서만 쓴다(학생은 새 문서를 만들 수 없다). */
function par(v){try{return typeof v==='string'?JSON.parse(v):v}catch(e){return null}}
export function xno(t){var no=0;(t.p1||[]).forEach(function(q){(q.o||[]).forEach(function(o){if(o.a!==o.k)no++})});(t.p2||[]).forEach(function(q){if(q.a!==q.k)no++});if(t.p3&&t.p3.a!==t.p3.k)no++;return no}
export function make(F,db){var busy={};
  async function sync(id,reg){var P=reg&&reg.dvt;if(!P||busy[id])return false;
    var ks=Object.keys(P).filter(function(k){return /^[A-Za-z0-9_-]{1,40}$/.test(k)&&par(P[k])});if(!ks.length)return false;busy[id]=1;
    try{var r=F.doc(db,'vday',id,'days','reg'),l=F.doc(db,'vday',id,'days','dvt'),moved=0;
      await F.runTransaction(db,async function(tx){var a=await tx.get(r),c=await tx.get(l);moved=0;if(!a.exists())return;
        var cur=a.data().dvt||{},x=Object.assign({},(c.exists()&&c.data().x)||{}),up=[];
        ks.forEach(function(k){var v=cur[k],t=par(v);if(v===undefined||!t)return;
          tx.set(F.doc(db,'vday',id,'days','dvt_'+k),{j:typeof v==='string'?v:JSON.stringify(v)});
          x[k]={n:String(t.n||''),dt:String(t.dt||''),no:xno(t)};up.push(new F.FieldPath('dvt',k),F.deleteField());moved++});
        if(!moved)return;tx.set(l,{x:x,t:Date.now()});tx.update.apply(tx,[r].concat(up))});
      return moved>0}catch(e){return false}finally{delete busy[id]}}
  return {sync:sync}}
