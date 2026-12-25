/* 관리보드 학생 화면 조작: 칸 메뉴·쉬는 기간·되돌리기. 규칙은 ops.js.
   누르면 화면을 먼저 바꾸고(약 0초) 저장은 뒤에서 차례로 한다. 저장에 실패하면 서버 내용으로 되돌리고 알린다.
   되돌리기 자료는 vday/<학생>/days/undo 에 마지막 한 건만 둔다. */
import * as F from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import * as O from './ops.js?v=6';
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function parse(s){try{return s?JSON.parse(s):{}}catch(e){return {}}}
function fp(p){return new F.FieldPath(...p)}
var MYK={my:1,myx:1,rml:1,wt:1};function pk(d){var o={t:Date.now()};d=d||{};['my','myx','rml','wt'].forEach(function(k){if(d[k]!==undefined)o[k]=d[k]});return o} function mg(d,y){if(!y||!y.exists())return d;var Y=y.data();return Object.assign({},d,{my:Y.my||[],myx:Y.myx||{},rml:Y.rml||[]},Y.wt!==undefined?{wt:Y.wt}:{})} function refs(db,s){return {my:F.doc(db,'vday',s,'days','my'),reg:F.doc(db,'vday',s,'days','reg'),vmm:F.doc(db,'vmm',s),un:F.doc(db,'vday',s,'days','undo')}}
export async function commit(db,s,fn,at){var R=refs(db,s),out=null;
  await F.runTransaction(db,async function(tx){var g=await tx.get(R.reg),v=await tx.get(R.vmm),y=await tx.get(R.my),now=at||Date.now(),D=g.exists()?mg(g.data(),y):g.data(),m=parse(v.exists()?v.data().m:''),o=fn(D,m,now),u=O.undoOf(D,m,o),ar=[],am=[];
    o.P.forEach(function(x){(MYK[x[0][0]]?am:ar).push(fp(x[0]),x[1]===undefined?F.deleteField():x[1])});if((o.rmw||[]).length)am.push('my',F.arrayRemove(...o.rmw));
    if(o.vk){var rs=[];try{rs=JSON.parse(m.__rs||'[]')}catch(e){}if(!Array.isArray(rs))rs=[];u.v.id=String(now);delete m[o.vk];rs.push({k:o.vk,id:String(now)});m.__rs=JSON.stringify(rs.slice(-60))}
    if(ar.length)tx.update(R.reg,...ar);if(am.length){if(!y.exists())tx.set(R.my,pk(g.data()));tx.update(R.my,...am)}if(o.vk)tx.set(R.vmm,{m:JSON.stringify(m),t:now});tx.set(R.un,{at:now,j:JSON.stringify(u)});out=o.l});return out}
export async function undo(db,s){var R=refs(db,s),l='';
  await F.runTransaction(db,async function(tx){var q=await tx.get(R.un);if(!q.exists())throw new Error('none');var u=parse(q.data().j),g=await tx.get(R.reg),v=u.v?await tx.get(R.vmm):null,y=await tx.get(R.my),D=g.exists()?mg(g.data(),y):g.data(),ar=[],am=[];l=u.l;
    (u.p||[]).forEach(function(x){if(!O.same(O.get(D,x.p),x.a))throw new Error('changed');(MYK[x.p[0]]?am:ar).push(fp(x.p),x.b===undefined?F.deleteField():x.b)});
    if((u.w||[]).length)am.push('my',F.arrayUnion(...u.w));
    if(u.v){var m=parse(v.exists()?v.data().m:'');if(m[u.v.k]!==undefined)throw new Error('changed');m[u.v.k]=u.v.b;var rs=[];try{rs=JSON.parse(m.__rs||'[]')}catch(e){}m.__rs=JSON.stringify(rs.filter(function(z){return z.id!==u.v.id}));tx.set(R.vmm,{m:JSON.stringify(m),t:Date.now()})}
    if(ar.length)tx.update(R.reg,...ar);if(am.length){if(!y.exists())tx.set(R.my,pk(g.data()));tx.update(R.my,...am)}tx.delete(R.un)});return l}

export default function(C){
  var box=null,S='',K=0,H=null,D=null,M={},T=C.today,pend=0,Q=Promise.resolve(),off=null,X=0,Y=0,hush=0,tm=0,UN=null;
  var css=document.createElement('style');css.textContent='#act{position:fixed;z-index:50;width:310px;max-width:calc(100vw - 20px);max-height:76vh;overflow:auto;background:#fff;border:1px solid #C9D2E6;border-radius:14px;box-shadow:0 10px 30px rgba(31,47,92,.18);padding:12px;text-align:left}#act h4{margin:0 0 2px;font-size:15px;color:#1F2F5C}#act small{color:#6B7690;font-size:12px}#act .g{display:grid;gap:6px;margin-top:10px}#act button{border:1px solid #E3E7F0;background:#fff;border-radius:9px;padding:10px 12px;font-size:14px;color:#1F2A44;text-align:left;min-height:42px}#act button:hover{background:#F5F7FB}#act button.w{color:#C8453B}#act button.p{background:#1F2F5C;color:#fff;border-color:#1F2F5C}#act .r{display:flex;justify-content:space-between;gap:8px}#act .h{font-size:12px;color:#6B7690;font-weight:700;margin-top:6px}#act .e{color:#C8453B;font-size:13px;margin-top:8px}#act .f{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}#act input{border:1px solid #C9D2E6;border-radius:8px;padding:8px;font:inherit;min-width:0}#act .f button{padding:6px 11px;min-height:34px;font-size:13px}#act .f button.on{background:#EEF1F8;border-color:#1F2F5C;font-weight:700}';document.head.appendChild(css);
  function close(){if(box){box.remove();box=null}}
  function show(h){if(!box){box=document.createElement('div');box.id='act';document.body.appendChild(box);box.addEventListener('click',on);box.addEventListener('change',function(e){if(e.target.dataset.i){HF[e.target.dataset.i]=e.target.value;if(e.target.dataset.i!=='w'){HF.sel=null;holdUI()}}})}box.innerHTML=h;var w=box.offsetWidth,ht=box.offsetHeight;box.style.left=Math.max(10,Math.min(X,innerWidth-w-10))+'px';box.style.top=Math.max(10,Math.min(Y,innerHeight-ht-10))+'px'}
  function b(a,t,c,v){return '<button data-a="'+a+'"'+(v!=null?' data-v="'+v+'"':'')+(c?' class="'+c+'"':'')+'>'+t+'</button>'}
  function head(t){return '<h4>'+esc(H?H.it.n:'')+'</h4><small>'+esc(t||(H?C.fdate(H.d):''))+'</small>'}
  /* 학생을 열 때: 기록을 계속 지켜본다(학생이 풀면 화면도 따라 바뀐다) */
  function watch(s){if(off){off();off=null}close();clearTimeout(tm);hush=0;UN=null;S=s;D=null;M={};if(!s)return;var R=refs(C.db,s);
    F.getDoc(R.vmm).then(function(x){if(S===s)M=parse(x.exists()?x.data().m:'')}).catch(function(){});
    var ys=null,oA=F.onSnapshot(R.my,function(y){ys=y;if(S!==s||pend||Date.now()<hush||!D)return;D=mg(D,ys);C.paint(s,D)},function(){}),oB=F.onSnapshot(R.reg,function(x){if(S!==s||pend||Date.now()<hush)return;var first=!D;D=x.exists()?mg(x.data(),ys):null;if(D)C.paint(s,D,first)},function(){});off=function(){oA();oB()}}
  function run(fn){var s=S,o,at=Date.now();try{o=fn(D,M,at)}catch(e){show(head(' ')+'<div class="e">'+(e.message==='gone'?'이미 비워진 기록입니다':e.message==='none'?'바꿀 날짜가 없습니다':'적용하지 못했습니다')+'</div><div class="g">'+b('x','닫기')+'</div>');return}
    var m2=M;if(o.vk){m2=Object.assign({},M);delete m2[o.vk]}UN={D:D,M:M};D=O.apply(D,o);M=m2;close();C.paint(s,D);C.say(o.l);C.undoBtn(o.l);queue(s,function(){return commit(C.db,s,fn,at)},'저장하지 못해 되돌렸습니다: '+o.l)}
  /* 저장 직후에는 Firebase 가 잠깐 예전 내용을 줄 수 있다. 그동안은 누른 결과를 그대로 보여 주고, 조금 뒤 서버 원본을 직접 읽어 맞춘다 */
  function truth(s){var R=refs(C.db,s);return Promise.all([F.getDocFromServer(R.reg),F.getDocFromServer(R.vmm),F.getDocFromServer(R.my)]).then(function(a){if(pend||S!==s)return;hush=0;var N=a[0].exists()?mg(a[0].data(),a[2]):a[0].data();M=parse(a[1].exists()?a[1].data().m:'');if(!O.same(N,D)){D=N;C.paint(s,D)}})}
  function queue(s,job,bad,now){pend++;clearTimeout(tm);C.busy(true);Q=Q.then(job).then(function(){return null},function(e){return e||new Error('x')}).then(function(err){pend--;C.busy(!!pend,err);if(err)C.say(typeof bad==='function'?bad(err):bad);if(pend||S!==s)return;
      if(!err&&!now){hush=Date.now()+2500;tm=setTimeout(function(){truth(s).catch(function(){hush=0})},1800);return}
      UN=null;hush=Date.now()+2500;return truth(s).then(function(){return err?last(s).then(function(l){if(S===s)C.undoBtn(l?l.l:'')}):null}).catch(function(){hush=0})});return Q}
  async function last(s){var d=await F.getDoc(refs(C.db,s).un);return d.exists()?{at:d.data().at,l:parse(d.data().j).l}:null}
  function doUndo(){var s=S,u=UN;C.undoBtn('');C.say(u?'되돌림':'되돌리는 중');if(u){UN=null;D=u.D;M=u.M;C.paint(s,D)}return queue(s,function(){return undo(C.db,s).then(function(l){C.say(l+' 되돌림')})},function(e){return e.message==='changed'?'그 뒤에 기록이 바뀌어 되돌릴 수 없습니다':'되돌리지 못했습니다'},!u)}
  function main(){var on=!!(D.done||{})[K],nx=O.nextOf(H.it),rs=(H.it.id==='dv'||H.it.id==='mm');
    show(head()+'<div class="g">'+(nx?b('next','다음 단계로<br><small>'+esc(O.lbl(nx))+'</small>'):'')+(rs?b('rs','점수 리셋'):'')+b('done',on?'완료 취소':'완료 처리')+b('rep','다른 자료로 교체')+b('del','빼기','w')+b('x','닫기')+'</div>')}
  function open(k,x,y){X=x;Y=y;K=k;if(!D||!D.vac)return;H=O.find(D.vac,k);if(H)main()}
  var RL=[],HF={};
  function swap(q){var tp={id:q.id,n:q.n};if(q.t)tp.t=q.t;if(q.u)tp.u=q.u;run(O.op.series(H.it.id,tp,H.it.n+' → '+O.lbl(q),T))}
  function hold(x,y){X=x;Y=y;H=null;HF={f:T,t:T,w:'',sel:null};if(D&&D.vac)holdUI()}
  function fd(d){return C.fdate(d)}
  function holdUI(){var V=D.vac,ok=HF.f&&HF.t&&HF.f<=HF.t,ds=ok?O.holdDays(V,HF.f,HF.t):[],ws=ok?O.holdWeeks(V,HF.f,HF.t):[];if(!HF.sel){HF.sel={};ws.forEach(function(w){if(w.on&&!w.had)HF.sel[w.w]=1})}
    var n=Object.keys(HF.sel).length,L=O.holds(V,T);
    show('<h4>쉬는 기간</h4><small>학원 칸과 숙제가 밀림에서 빠짐</small><div class="f"><input type="date" data-i="f" value="'+HF.f+'"><span>~</span><input type="date" data-i="t" value="'+HF.t+'"></div>'
    +'<div class="f">'+['여행','시험기간','병결'].map(function(w){return '<button data-a="hw" data-v="'+w+'"'+(HF.w===w?' class="on"':'')+'>'+w+'</button>'}).join('')+'</div>'
    +(ok?'<div class="h">쉬는 등원일</div><div style="font-size:13.5px">'+(ds.length?ds.map(fd).join(', '):'없음')+'</div>'+(ws.length?'<div class="h">숙제도 쉬는 주</div><div class="f">'+ws.map(function(w){return w.had?'<small>'+fd(w.w)+' 주 이미 쉼</small>':'<button data-a="hk" data-v="'+w.w+'"'+(HF.sel[w.w]?' class="on"':'')+'>'+fd(w.w)+' 주'+(HF.sel[w.w]?' 쉼':'')+'</button>'}).join('')+'</div>':''):'<div class="e">날짜를 확인해 주세요</div>')
    +'<div class="g">'+(ds.length||n?b('hgo','적용','p'):'')+b('x','닫기')+'</div>'
    +(L.length?'<div class="h">지금 걸린 쉬기</div><div class="g">'+L.map(function(h,i){return '<button data-a="hx" data-v="'+i+'"><span class="r"><span><b>'+esc(h.w)+'</b><br><small>'+fd(h.f)+(h.t!==h.f?' ~ '+fd(h.t):'')+(h.wk.length?' · 숙제 '+h.wk.length+'주':'')+'</small></span><span>풀기</span></span></button>'}).join('')+'</div>':''))}
  function on(e){var t=e.target.closest('button');if(!t)return;var a=t.dataset.a,v=t.dataset.v;
    if(a==='x')close();else if(a==='m')main();
    else if(a==='done')run(O.op.done(K,!(D.done||{})[K],H.it.n));
    else if(a==='rs'){RL=O.results(H.it,D,M);show(head('비울 점수')+'<div class="g">'+(RL.length?RL.slice(0,12).map(function(r,i){var n=r.lv?O.dayWords(D.myx,r).length:0;return '<button data-a="rs1" data-v="'+i+'"><span class="r"><b>'+esc(r.t)+'</b><span>'+esc(r.v)+'</span></span>'+(n?'<small>담긴 단어 '+n+'개도 비움</small>':'')+'</button>'}).join(''):'<small>저장된 점수가 없습니다</small>')+b('m','뒤로')+'</div>')}
    else if(a==='rs1')run(O.op.reset(RL[+v]));
    else if(a==='next')swap(O.nextOf(H.it));
    else if(a==='rep'){var fs=[];O.LIB.forEach(function(q){if(fs.indexOf(q.f)<0)fs.push(q.f)});show(head('오늘부터 바꿀 자료')+'<div class="g">'+fs.map(function(f){return '<div class="h">'+f+'</div>'+O.LIB.map(function(q,i){return q.f===f&&!(q.id===H.it.id&&q.u===(H.it.u||''))?b('rep1',esc(O.lbl(q)),'',i):''}).join('')}).join('')+b('m','뒤로')+'</div>')}
    else if(a==='rep1')swap(O.LIB[+v]);
    else if(a==='del')run(O.op.series(H.it.id,null,H.it.n+' 빼기',T));
    else if(a==='hw'){HF.w=HF.w===v?'':v;holdUI()}
    else if(a==='hk'){if(HF.sel[v])delete HF.sel[v];else HF.sel[v]=1;holdUI()}
    else if(a==='hgo')run(O.op.hold(HF.f,HF.t,HF.w,Object.keys(HF.sel)));
    else if(a==='hx')run(O.op.unhold(O.holds(D.vac,T)[+v]))}
  document.addEventListener('mousedown',function(e){if(box&&!box.contains(e.target))close()});
  return {open:open,hold:hold,close:close,watch:watch,undo:doUndo,last:last}}
