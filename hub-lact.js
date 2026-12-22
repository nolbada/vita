/* 초등·중등(목록형) 칸 메뉴·쉬는 기간·되돌리기. 규칙은 lops.js. 방식은 hub-act.js 와 같다:
   누르면 화면을 먼저 바꾸고 저장은 뒤에서 차례로 한다. 되돌리기 자료는 vday/<학생>/days/undo 에 마지막 한 건 */
import * as F from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import * as O from './lops.js?v=2';
var DK=['reg','fri','mkp','cat','ord'];
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function parse(s){try{return s?JSON.parse(s):{}}catch(e){return {}}}
function ref(db,s,k){return k==='cat'||k==='ord'?F.doc(db,'vday','_'+k,'days','main'):k==='vp'?F.doc(db,'vprog',s):F.doc(db,'vday',s,'days',k)}
async function read(get,db,st){var a=await Promise.all(DK.map(function(k){return get(ref(db,st.id,k))})),d={};DK.forEach(function(k,i){d[k]=a[i].exists()?a[i].data():(k==='cat'||k==='ord'?{}:null)});O.setAreas(d.ord.areas);return {st:st,d:d}}
function write(tx,db,s,L){var by={};L.forEach(function(q){(by[q[0]]=by[q[0]]||[]).push(new F.FieldPath(...q[1]),q[2]===undefined?F.deleteField():q[2])});Object.keys(by).forEach(function(k){tx.update(ref(db,s,k),...by[k])})}
export async function commit(db,st,fn,at){var l='';await F.runTransaction(db,async function(tx){var X=await read(function(r){return tx.get(r)},db,st),o=fn(X,at),u=O.undoOf(X,o);write(tx,db,st.id,o.P);tx.set(ref(db,st.id,'undo'),{at:at,j:JSON.stringify(u)});l=o.l});return l}
export async function undo(db,st){var l='';await F.runTransaction(db,async function(tx){var q=await tx.get(ref(db,st.id,'undo'));if(!q.exists())throw new Error('none');var u=parse(q.data().j);if(u.k!=='list')throw new Error('none');var X=await read(function(r){return tx.get(r)},db,st),vp=await tx.get(ref(db,st.id,'vp')),ap=parse(parse(vp.exists()?vp.data().m:'').__rsa||'[]');l=u.l;
    u.q.forEach(function(x){if(!O.same(O.get(X.d[x.d]||{},x.p),x.a))throw new Error('changed');
      if(x.p[0]==='rst'){var had={};(x.b||[]).forEach(function(r){had[r.id]=1});if((x.a||[]).some(function(r){return !had[r.id]&&Array.isArray(ap)&&ap.indexOf(r.id)>=0}))throw new Error('applied')}});
    write(tx,db,st.id,u.q.map(function(x){return [x.d,x.p,x.b]}));tx.delete(ref(db,st.id,'undo'))});return l}
export default function(C){
  var box=null,S='',ST=null,X=null,VP={},K='',H=null,pend=0,Q=Promise.resolve(),offs=[],hush=0,tm=0,UN=null,px=0,py=0,T=C.today,RL=[],LB=[],HF={};
  if(!document.getElementById('actcss')){var c=document.createElement('style');c.id='actcss';c.textContent='#act{position:fixed;z-index:50;width:310px;max-width:calc(100vw - 20px);max-height:76vh;overflow:auto;background:#fff;border:1px solid #C9D2E6;border-radius:14px;box-shadow:0 10px 30px rgba(31,47,92,.18);padding:12px;text-align:left}#act h4{margin:0 0 2px;font-size:15px;color:#1F2F5C}#act small{color:#6B7690;font-size:12px}#act .g{display:grid;gap:6px;margin-top:10px}#act button{border:1px solid #E3E7F0;background:#fff;border-radius:9px;padding:10px 12px;font-size:14px;color:#1F2A44;text-align:left;min-height:42px}#act button:hover{background:#F5F7FB}#act button.w{color:#C8453B}#act button.p{background:#1F2F5C;color:#fff;border-color:#1F2F5C}#act .r{display:flex;justify-content:space-between;gap:8px}#act .h{font-size:12px;color:#6B7690;font-weight:700;margin-top:6px}#act .e{color:#C8453B;font-size:13px;margin-top:8px}#act .f{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}#act input{border:1px solid #C9D2E6;border-radius:8px;padding:8px;font:inherit;min-width:0}#act .f button{padding:6px 11px;min-height:34px;font-size:13px}#act .f button.on{background:#EEF1F8;border-color:#1F2F5C;font-weight:700}';document.head.appendChild(c)}
  function close(){if(box){box.remove();box=null}}
  function show(h){if(!box){box=document.createElement('div');box.id='act';document.body.appendChild(box);box.addEventListener('click',on);box.addEventListener('change',function(e){if(e.target.dataset.i){HF[e.target.dataset.i]=e.target.value;holdUI()}});box.addEventListener('input',function(e){if(e.target.id==='lq')filt(e.target.value)})}box.innerHTML=h;box.scrollTop=0;var w=box.offsetWidth,ht=box.offsetHeight;box.style.left=Math.max(10,Math.min(px,innerWidth-w-10))+'px';box.style.top=Math.max(10,Math.min(py,innerHeight-ht-10))+'px'}
  function b(a,t,c,v){return '<button data-a="'+a+'"'+(v!=null?' data-v="'+esc(v)+'"':'')+(c?' class="'+c+'"':'')+'>'+t+'</button>'}
  function dl(){var w=(X.d.reg||{}).wd||{},p=String(K).split('|')[0];return p==='reg'?(w.reg||'월'):p==='reg2'?(w.reg2||'수'):p==='fri'?(w.fri||'금'):(w.mkp||'토')}
  function head(t){return '<h4>'+esc(H?H.it.n:'')+'</h4><small>'+esc(t||((H&&H.it.t)?H.it.t+' · ':'')+dl()+'요일')+'</small>'}
  function drop(){offs.forEach(function(f){f()});offs=[]}
  function watch(s,st){drop();close();clearTimeout(tm);hush=0;UN=null;S=s;ST=null;X=null;VP={};if(!s)return;ST={id:s,cls:st&&st.cls||''};
    F.getDoc(ref(C.db,s,'vp')).then(function(d){if(S===s)VP=parse(d.exists()?d.data().m:'')}).catch(function(){});
    read(F.getDoc,C.db,ST).then(function(x){if(S!==s)return;X=x;C.paint(s,X,true);['reg','fri','mkp'].forEach(function(k){offs.push(F.onSnapshot(ref(C.db,s,k),function(d){if(S!==s||pend||Date.now()<hush||!X)return;var n=d.exists()?d.data():null;if(O.same(n,X.d[k]))return;X={st:X.st,d:Object.assign({},X.d)};X.d[k]=n;C.paint(s,X)},function(){}))});
      offs.push(F.onSnapshot(ref(C.db,s,'cat'),function(d){if(S===s&&!pend&&X&&d.exists()){X={st:X.st,d:Object.assign({},X.d,{cat:d.data()})}}},function(){}))}).catch(function(){C.say('기록을 불러오지 못했습니다')})}
  function why(e){return e.message==='gone'?'이미 바뀐 칸입니다':e.message==='dup'?'이미 담겨 있는 자료입니다':e.message==='none'?'바꿀 것이 없습니다':'적용하지 못했습니다'}
  function run(fn){if(C.dirty()){show(head(' ')+'<div class="e">오른쪽 학습 편집에 보내지 않은 변경이 있습니다. 먼저 보내거나 되돌려 주세요</div><div class="g">'+b('x','닫기')+'</div>');return}
    var s=S,st=ST,at=Date.now(),o;try{o=fn(X,at)}catch(e){show(head(' ')+'<div class="e">'+why(e)+'</div><div class="g">'+b('x','닫기')+'</div>');return}
    UN=X;X=O.apply(X,o);close();C.paint(s,X);C.say(o.l);C.undoBtn(o.l);queue(s,function(){return commit(C.db,st,fn,at)},'저장하지 못해 되돌렸습니다: '+o.l)}
  function truth(s){return read(F.getDocFromServer,C.db,ST).then(function(N){if(pend||S!==s)return;hush=0;var d=!O.same(N.d,X.d);X=N;if(d)C.paint(s,X)})}
  function queue(s,job,bad,now){pend++;clearTimeout(tm);C.busy(true);Q=Q.then(job).then(function(){return null},function(e){return e||new Error('x')}).then(function(err){pend--;if(!pend)C.busy(false);if(err)C.say(typeof bad==='function'?bad(err):bad);if(pend||S!==s)return;
      if(!err&&!now){hush=Date.now()+2500;tm=setTimeout(function(){truth(s).catch(function(){hush=0})},1800);return}
      UN=null;hush=Date.now()+2500;return truth(s).then(function(){return err?last(s).then(function(l){if(S===s)C.undoBtn(l?l.l:'')}):null}).catch(function(){hush=0})});return Q}
  async function last(s){var d=await F.getDoc(ref(C.db,s,'undo'));if(!d.exists())return null;var u=parse(d.data().j);return u.k==='list'?{at:d.data().at,l:u.l}:null}
  function doUndo(){var s=S,st=ST,u=UN;C.undoBtn('');C.say(u?'되돌림':'되돌리는 중');if(u){UN=null;X=u;C.paint(s,X)}return queue(s,function(){return undo(C.db,st).then(function(l){C.say(l+' 되돌림')})},function(e){return e.message==='changed'?'그 뒤에 기록이 바뀌어 되돌릴 수 없습니다':e.message==='applied'?'이미 학생 기기에서 비워져 되돌릴 수 없습니다':'되돌리지 못했습니다'},!u)}
  function isOn(){var t=((X.d[H.k]||{}).done||{})[H.x];return !!t&&t>=C.wkStart()}
  function main(){var on=isOn(),n=O.nextLbl(X,H.it);show(head()+'<div class="g">'+(n?b('next','다음 단계로<br><small>'+esc(n)+'</small>'):'')+b('rs','점수·체크 리셋')+b('done',on?'완료 취소':'완료 처리')+b('rep','다른 자료로 교체')+b('del','빼기','w')+b('x','닫기')+'</div>')}
  function open(k,x,y){px=x;py=y;K=k;if(!X)return;H=O.at(X,k);if(H)main()}
  function rows(q){q=(q||'').trim().toLowerCase();return LB.map(function(g){var L=g.L.filter(function(z){return !q||z.n.toLowerCase().indexOf(q)>=0});return L.length?'<div class="h">'+esc(g.g)+'</div>'+L.map(function(z){return b('rep1',esc(z.n),'',z.id)}).join(''):''}).join('')}
  function filt(q){document.getElementById('lr').innerHTML=rows(q)}
  function hold(x,y){px=x;py=y;H=null;HF={f:T,t:T,w:''};if(X)holdUI()}
  function holdUI(){var ok=HF.f&&HF.t&&HF.f<=HF.t,L=((X.d.reg||{}).hold||[]).filter(function(h){return h.t>=T});
    show('<h4>쉬는 기간</h4><small>이 기간의 학습과 숙제가 밀림에서 빠짐</small><div class="f"><input type="date" data-i="f" value="'+HF.f+'"><span>~</span><input type="date" data-i="t" value="'+HF.t+'"></div><div class="f">'+['여행','시험기간','병결'].map(function(w){return b('hw',w,HF.w===w?'on':'',w)}).join('')+'</div>'+(ok?'':'<div class="e">날짜를 확인해 주세요</div>')+'<div class="g">'+(ok?b('hgo','적용','p'):'')+b('x','닫기')+'</div>'
    +(L.length?'<div class="h">지금 걸린 쉬기</div><div class="g">'+L.map(function(h){return b('hx','<span class="r"><span><b>'+esc(h.w)+'</b><br><small>'+C.fdate(h.f)+(h.t!==h.f?' ~ '+C.fdate(h.t):'')+'</small></span><span>풀기</span></span>','',h.g)}).join('')+'</div>':''))}
  function on(e){var t=e.target.closest('button');if(!t)return;var a=t.dataset.a,v=t.dataset.v;
    if(a==='x')close();else if(a==='m')main();
    else if(a==='done')run(O.op.done(K,!isOn()));
    else if(a==='next')run(O.op.next(K));
    else if(a==='rs'){RL=O.results(X,H.it,VP);show(head('비울 것')+'<div class="g">'+b('rs0','이번 주 체크만 지우기')+RL.map(function(r,i){return r.w?'<small>'+esc(r.t)+' 리셋 대기 (학생이 다음에 열 때 비워짐)</small>':b('rs1','<span class="r"><b>'+esc(r.t)+'</b><span>'+esc(r.v)+'</span></span>','',i)}).join('')+b('m','뒤로')+'</div>')}
    else if(a==='rs0')run(O.op.reset(K));
    else if(a==='rs1')run(O.op.reset(K,RL[+v]));
    else if(a==='rep'){LB=O.lib(X,H.it);show(head('바꿀 자료')+'<div class="f"><input id="lq" placeholder="이름 검색" style="flex:1"></div><div class="g" id="lr">'+rows('')+'</div><div class="g">'+b('m','뒤로')+'</div>')}
    else if(a==='rep1')run(O.op.swap(K,v));
    else if(a==='del'){var w=O.where(X,H.it),ks={};w.forEach(function(z){ks[z.k]=1});if(Object.keys(ks).length<2)run(O.op.del(K,true));else show(head('어디에서 뺄까요')+'<div class="g">'+b('del1','모든 요일에서 빼기','w',1)+b('del1',O.DAYN[H.k]+'에서만 빼기','w','')+b('m','뒤로')+'</div>')}
    else if(a==='del1')run(O.op.del(K,!!v));
    else if(a==='hw'){HF.w=HF.w===v?'':v;holdUI()}
    else if(a==='hgo')run(O.op.hold(HF.f,HF.t,HF.w));
    else if(a==='hx')run(O.op.unhold(+v))}
  document.addEventListener('mousedown',function(e){if(box&&!box.contains(e.target))close()});
  return {open:open,hold:hold,close:close,watch:watch,undo:doUndo,last:last}}
