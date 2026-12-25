/* 폰 진행 상황 복사본(dvls) 정리함.
   왜: 데일리보카·더블보카 등은 폰 저장값을 학생 계정에 복사해 둔다(기기를 바꿔도 이어지게). 그 자리가 vday/<학생>/days/reg.dvls 이면
       reg 는 보드가 반 전원 것을 실시간으로 받는 문서라, 문제를 풀 때마다 전송량(요금)이 는다.
   자리: vday/<학생>/days/dvls {dvls:{<키>:{v,at}},t}. 앱은 이 문서가 있으면 여기에 읽고 쓰고, 없으면 예전처럼 reg.dvls 에 쓴다
       (학생은 새 문서를 만들 수 없어서다. 신규생·옛 화면이 여기에 해당한다).
   순서: 보드가 학생 reg 에서 dvls 를 보면 sync() 가 전용 문서로 옮기고(키마다 at 이 더 나중인 쪽을 남긴다) reg.dvls 를 뺀다. 한 번의 트랜잭션.
   선생님 로그인에서만 쓴다. */
export function make(F,db){var busy={};
  async function sync(id,reg){var P=reg&&reg.dvls;if(!P||typeof P!=='object'||busy[id])return false;if(!Object.keys(P).length)return false;busy[id]=1;
    try{var r=F.doc(db,'vday',id,'days','reg'),d=F.doc(db,'vday',id,'days','dvls'),moved=0;
      await F.runTransaction(db,async function(tx){var a=await tx.get(r),c=await tx.get(d);moved=0;if(!a.exists())return;
        var cur=a.data().dvls;if(!cur||typeof cur!=='object')return;var ks=Object.keys(cur);if(!ks.length)return;
        for(var i=0;i<ks.length;i++){var v=cur[ks[i]];if(!v||typeof v!=='object'||typeof v.v!=='string')return}
        var have=(c.exists()&&c.data().dvls)||{},put=[];
        ks.forEach(function(k){var v=cur[k],o=have[k];if(!o||!(+o.at>=+v.at))put.push(k)});
        if(c.exists()){if(put.length){var args=[d];put.forEach(function(k){args.push(new F.FieldPath('dvls',k),cur[k])});args.push('t',Date.now());tx.update.apply(tx,args)}}
        else{var m={};put.forEach(function(k){m[k]=cur[k]});tx.set(d,{dvls:m,t:Date.now()})}
        tx.update(r,{dvls:F.deleteField()});moved=ks.length});
      return moved>0}catch(e){return false}finally{delete busy[id]}}
  return {sync:sync}}
