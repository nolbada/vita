/* 나만의 단어장 옛 자리 정리.
   왜: 단어장은 vday/<학생>/days/my 에 있다(my·myx·rml·wt). 그런데 단어를 담는 곳이 여러 앱에 흩어져 있어서
       (미니모의고사 본문 백여 개, 데일리보카, 더블보카, 열어 둔 옛 화면 등) 일부는 아직 예전 자리 days/reg 에 담는다.
       그러면 단어가 단어장 화면에 안 보인다.
   하는 일: reg 에 단어(my 목록과 그 단어의 myx)가 있으면 days/my 로 옮기고 reg 에서 뺀다. 한 번의 트랜잭션.
       같은 단어가 이미 있으면 단어장 쪽 기록을 그대로 두고 틀린 횟수(w)만 더한다. days/my 가 없으면 아무것도 하지 않는다.
   부르는 곳: 단어장을 읽는 화면(mw·mwg1·mwg3·mwy·vac·vac2·nw·nwt)이 읽기 직전에, 보드가 학생 reg 에서 단어를 봤을 때.
   담는 쪽을 새로 만들 때는 처음부터 days/my 에 담는 것이 원칙이고, 이것은 놓친 곳을 받쳐 주는 안전망이다. */
export function heal(F,my){
  var rg=F.doc(my.parent,'reg');
  return F.getDoc(rg).then(function(s){
    if(!s.exists())return 0;var r0=s.data();
    if(!(Array.isArray(r0.my)&&r0.my.length))return 0;
    return F.runTransaction(my.firestore,function(tx){
      return tx.get(rg).then(function(a){return tx.get(my).then(function(y){
        if(!a.exists()||!y.exists())return 0;
        var r=a.data(),Y=y.data(),rx=(r.myx&&typeof r.myx==='object')?r.myx:{},yx=(Y.myx&&typeof Y.myx==='object')?Y.myx:{};
        var raws=(Array.isArray(r.my)?r.my:[]).filter(function(k){return typeof k==='string'&&k});
        if(!raws.length)return 0;
        var have={};(Array.isArray(Y.my)?Y.my:[]).forEach(function(k){have[k]=1});
        var add=raws.filter(function(k){return !have[k]}),up=['t',Date.now()],rup=['my',F.arrayRemove.apply(null,raws)];
        if(add.length)up.push('my',F.arrayUnion.apply(null,add));
        raws.forEach(function(k){var v=rx[k];if(!v||typeof v!=='object')return;var o=yx[k];
          if(o&&typeof o==='object'){var m={};Object.keys(v).forEach(function(f){m[f]=v[f]});Object.keys(o).forEach(function(f){m[f]=o[f]});if(+v.w>0)m.w=(+o.w||0)+(+v.w);up.push(new F.FieldPath('myx',k),m)}
          else up.push(new F.FieldPath('myx',k),v);
          rup.push(new F.FieldPath('myx',k),F.deleteField())});
        tx.update.apply(tx,[my].concat(up));tx.update.apply(tx,[rg].concat(rup));return raws.length})})})
  }).catch(function(){return 0})}
