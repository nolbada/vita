/* 초등·중등(목록형) 칸 메뉴·쉬는 기간·되돌리기. 규칙은 lops.js. 방식은 hub-act.js 와 같다:
   누르면 화면을 먼저 바꾸고 저장은 뒤에서 차례로 한다. 되돌리기 자료는 vday/<학생>/days/undo 에 마지막 한 건 */
import * as F from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import * as O from './lops.js?v=3';
var DK=['reg','fri','mkp','cat','ord'];
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function parse(s){try{return s?JSON.parse(s):{}}catch(e){return {}}}
function ref(db,s,k){return k==='cat'||k==='ord'?F.doc(db,'vday','_'+k,'days','main'):k==='vp'?F.doc(db,'vprog',s):F.doc(db,'vday',s,'days',k)}
async function read(get,db,st,sh){var a=await Promise.all(DK.map(function(k){return sh&&sh[k]?{exists:function(){return true},data:function(){return sh[k]}}:get(ref(db,st.id,k))})),d={};DK.forEach(function(k,i){d[k]=a[i].exists()?a[i].data():(k==='cat'||k==='ord'?{}:null)});O.setAreas(d.ord.areas);return {st:st,d:d}}
function write(tx,db,s,L,X,at){var by={};if(X)['reg','fri','mkp'].forEach(function(k){if(!X.d[k]&&L.some(function(q){return q[0]===k}))tx.set(ref(db,s,k),{items:[],done:{},fin:{},start:0,t:at})});L.forEach(function(q){(by[q[0]]=by[q[0]]||[]).push(new F.FieldPath(...q[1]),q[2]===undefined?F.deleteField():q[2])});Object.keys(by).forEach(function(k){tx.update(ref(db,s,k),...by[k])})}
export async function commit(db,st,fn,at){var l='';await F.runTransaction(db,async function(tx){var X=await read(function(r){return tx.get(r)},db,st),o=fn(X,at),u=O.undoOf(X,o);write(tx,db,st.id,o.P,X,at);tx.set(ref(db,st.id,'undo'),{at:at,j:JSON.stringify(u)});l=o.l});return l}
/* 여러 학생에게 한 번에: 모두 되거나 모두 안 된다. 되돌리기 자료는 누른 학생의 undo 에 둔다 */
export async function commitG(db,sts,fn,at,own){var l='';await F.runTransaction(db,async function(tx){var get=function(r){return tx.get(r)},c=(await get(ref(db,'','cat'))).data(),o=(await get(ref(db,'','ord'))).data(),sh={cat:c,ord:o};
    var Xs=await Promise.all(sts.map(function(s){return read(get,db,s,sh)})),U=[];Xs.forEach(function(X){var q=fn(X,at);l=q.l;U.push({s:X.st.id,q:O.undoOf(X,q).q});write(tx,db,X.st.id,q.P,X,at)});
    l=l+' · '+sts.length+'명';tx.set(ref(db,own,'undo'),{at:at,j:JSON.stringify({k:'grp',l:l,L:U})})});return l}
async function undoG(db,own){var l='';await F.runTransaction(db,async function(tx){var q=await tx.get(ref(db,own,'undo')),u=parse(q.data().j),get=function(r){return tx.get(r)},sh={cat:(await get(ref(db,'','cat'))).data(),ord:(await get(ref(db,'','ord'))).data()};l=u.l;
    var Xs=await Promise.all(u.L.map(function(x){return read(get,db,{id:x.s},sh)}));u.L.forEach(function(x,i){x.q.forEach(function(y){if(!O.same(O.get(Xs[i].d[y.d]||{},y.p),y.a))throw new Error('changed')})});
    u.L.forEach(function(x){write(tx,db,x.s,x.q.map(function(y){return [y.d,y.p,y.b]}))});tx.delete(ref(db,own,'undo'))});return l}
export async function undo(db,st){var z=await F.getDocFromServer(ref(db,st.id,'undo'));if(z.exists()&&parse(z.data().j).k==='grp')return undoG(db,st.id);var l='';await F.runTransaction(db,async function(tx){var q=await tx.get(ref(db,st.id,'undo'));if(!q.exists())throw new Error('none');var u=parse(q.data().j);if(u.k!=='list')throw new Error('none');var X=await read(function(r){return tx.get(r)},db,st),vp=await tx.get(ref(db,st.id,'vp')),ap=parse(parse(vp.exists()?vp.data().m:'').__rsa||'[]');l=u.l;
    u.q.forEach(function(x){if(!O.same(O.get(X.d[x.d]||{},x.p),x.a))throw new Error('changed');
      if(x.p[0]==='rst'){var had={};(x.b||[]).forEach(function(r){had[r.id]=1});if((x.a||[]).some(function(r){return !had[r.id]&&Array.isArray(ap)&&ap.indexOf(r.id)>=0}))throw new Error('applied')}});
    write(tx,db,st.id,u.q.map(function(x){return [x.d,x.p,x.b]}));tx.delete(ref(db,st.id,'undo'))});return l}
export default function(C){
  var box=null,S='',ST=null,X=null,VP={},K='',H=null,pend=0,Q=Promise.resolve(),offs=[],hush=0,tm=0,UN=null,px=0,py=0,T=C.today,RL=[],LB=[],HF={},SC=false,GP=null,AD=null;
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
  function why(e){return e.message==='gone'?'이미 바뀐 칸입니다':e.message==='dup'?'이미 담겨 있는 자료입니다':e.message==='none'?'바꿀 것이 없습니다':e.message==='has'?'이미 할 일이 있는 학생입니다':'적용하지 못했습니다'}
  function run(fn){if(C.dirty()){show(head(' ')+'<div class="e">오른쪽에서 바꾼 것을 저장하는 중입니다. 잠시 뒤 다시 눌러 주세요</div><div class="g">'+b('x','닫기')+'</div>');return}
    var s=S,st=ST,at=Date.now(),o;try{o=fn(X,at)}catch(e){show(head(' ')+'<div class="e">'+why(e)+'</div><div class="g">'+b('x','닫기')+'</div>');return}
    UN=X;X=O.apply(X,o);close();C.paint(s,X);C.say(o.l);C.undoBtn(o.l);queue(s,function(){return commit(C.db,st,fn,at)},'저장하지 못해 되돌렸습니다: '+o.l)}
  /* 반 전체: 바뀔 학생을 먼저 보여 주고 고른 학생에게만 적용 */
  function scope(){var M=C.mates(S);return M.length>1?'<div class="f">'+b('sc0','이 학생만',SC?'':'on')+b('sc1','반 전체',SC?'on':'')+'</div>':''}
  function pick(sp){if(!SC){run(sp.one);return}if(C.dirty()){run(sp.one);return}
    show(head2(sp.t,'반 학생들의 칸을 확인하는 중'));var s=S,M=C.mates(S);Promise.all(M.map(function(m){return m.id===S?Promise.resolve(X):read(F.getDocFromServer,C.db,{id:m.id,cls:m.cls},{cat:X.d.cat,ord:X.d.ord})})).then(function(R){if(S!==s||!box)return;
      GP={sp:sp,L:M.map(function(m,i){var o=null,w='';try{o=sp.all(R[i],1)}catch(e){w=e.message==='dup'?'이미 있음':'해당 없음'}return {m:m,X:R[i],w:w,dif:o&&o.dif||'',on:!!o&&(!o.dif||!!sp.wide),l:o&&o.l||''}})};grpUI()}).catch(function(){if(box)show(head2(sp.t,'불러오지 못했습니다')+'<div class="g">'+b('x','닫기')+'</div>')})}
  function head2(t,s){return '<h4>'+esc(t)+'</h4><small>'+esc(s)+'</small>'}
  function grpUI(){var L=GP.L,A=L.filter(function(q){return !q.w}),N=L.filter(function(q){return q.w}),n=A.filter(function(q){return q.on}).length;
    show(head2(GP.sp.t,'적용할 학생 (누르면 빠지거나 들어감)')+'<div class="f" style="flex-wrap:wrap">'+A.map(function(q){return b('gt',esc(q.m.n)+(q.dif?' <small>'+esc(q.dif)+'</small>':''),q.on?'on':'',q.m.id)}).join('')+'</div>'+(N.length?'<small>바뀌지 않는 학생: '+esc(N.map(function(q){return q.m.n+'('+q.w+')'}).join(', '))+'</small>':'')+'<div class="g">'+(n?b('ggo',n+'명에게 적용','p'):'')+b('x','닫기')+'</div>')}
  function grpGo(){var G=GP,s=S,at=Date.now(),L=G.L.filter(function(q){return !q.w&&q.on}),l='';if(!L.length)return;close();var bad=false,mine=L.filter(function(q){return q.m.id===s})[0];UN=null;
    if(mine){try{var o=G.sp.all(X,at);X=O.apply(X,o);C.paint(s,X)}catch(e){bad=true}}if(bad){C.say('이미 바뀐 칸입니다');return}
    C.say(G.sp.t+' 적용 중');C.undoBtn('');queue(s,function(){return commitG(C.db,L.map(function(q){return {id:q.m.id,cls:q.m.cls}}),G.sp.all,at,s).then(function(z){C.say(z);if(S===s)C.undoBtn(z);C.fresh(L.map(function(q){return q.m.id}).filter(function(i){return i!==s}))})},'저장하지 못해 모두 되돌렸습니다: '+G.sp.t)}
  function truth(s){return read(F.getDocFromServer,C.db,ST).then(function(N){if(pend||S!==s)return;hush=0;var d=!O.same(N.d,X.d);X=N;if(d)C.paint(s,X)})}
  function queue(s,job,bad,now){pend++;clearTimeout(tm);C.busy(true);Q=Q.then(job).then(function(){return null},function(e){return e||new Error('x')}).then(function(err){pend--;C.busy(!!pend,err);if(err)C.say(typeof bad==='function'?bad(err):bad);if(pend||S!==s)return;
      if(!err&&!now){hush=Date.now()+2500;tm=setTimeout(function(){truth(s).catch(function(){hush=0})},1800);return}
      UN=null;hush=Date.now()+2500;return truth(s).then(function(){return err?last(s).then(function(l){if(S===s)C.undoBtn(l?l.l:'')}):null}).catch(function(){hush=0})});return Q}
  async function last(s){var d=await F.getDoc(ref(C.db,s,'undo'));if(!d.exists())return null;var u=parse(d.data().j);return u.k==='list'||u.k==='grp'?{at:d.data().at,l:u.l}:null}
  function doUndo(){var s=S,st=ST,u=UN;C.undoBtn('');C.say(u?'되돌림':'되돌리는 중');if(u){UN=null;X=u;C.paint(s,X)}return queue(s,function(){return undo(C.db,st).then(function(l){C.say(l+' 되돌림');C.fresh(C.mates(s).map(function(m){return m.id}).filter(function(i){return i!==s}))})},function(e){return e.message==='changed'?'그 뒤에 기록이 바뀌어 되돌릴 수 없습니다':e.message==='applied'?'이미 학생 기기에서 비워져 되돌릴 수 없습니다':'되돌리지 못했습니다'},!u)}
  function isOn(){var t=((X.d[H.k]||{}).done||{})[H.x];return !!t&&t>=C.wkStart()}
  function main(){var on=isOn(),n=O.nextLbl(X,H.it);if(SC){show(head()+scope()+'<div class="g">'+(n?b('next','다음 단계로<br><small>'+esc(n.replace(/ · .*/,''))+'</small>'):'')+b('rep','다른 자료로 교체')+b('del','빼기','w')+b('x','닫기')+'</div>');return}show(head()+scope()+'<div class="g">'+(n?b('next','다음 단계로<br><small>'+esc(n)+'</small>'):'')+b('rs','점수·체크 리셋')+b('done',on?'완료 취소':'완료 처리')+b('rep','다른 자료로 교체')+b('del','빼기','w')+b('x','닫기')+'</div>')}
  function open(k,x,y){px=x;py=y;K=k;SC=false;AD=null;if(!X)return;H=O.at(X,k);if(H)main()}
  function rows(q){q=(q||'').trim().toLowerCase();return LB.map(function(g){var L=g.L.filter(function(z){return !q||z.n.toLowerCase().indexOf(q)>=0});return L.length?'<div class="h">'+esc(g.g)+'</div>'+L.map(function(z){return b('rep1',esc(z.n),'',z.id)}).join(''):''}).join('')}
  function filt(q){document.getElementById('lr').innerHTML=rows(q)}
  /* 담기 */
  function add(x,y){if(!X)return;px=x;py=y;H=null;SC=false;AD={id:'',ks:{reg:1}};LB=O.lib(X,{n:'',c:''});addUI()}
  function addUI(){if(!AD.id){show(head2('담기','넣을 자료')+'<div class="f"><input id="lq" placeholder="이름 검색" style="flex:1"></div><div class="g" id="lr">'+rows('')+'</div><div class="g">'+b('x','닫기')+'</div>');return}
    show(head2(AD.n,'넣을 요일')+'<div class="f">'+[['reg','평일'],['fri','금'],['mkp','토']].map(function(k){return b('ak',k[1],AD.ks[k[0]]?'on':'',k[0])}).join('')+'</div>'+scope()+'<div class="g">'+(Object.keys(AD.ks).length?b('ago','담기','p'):'')+b('am','다른 자료 고르기')+b('x','닫기')+'</div>')}
  /* 처음 세팅: 같은 반 학생이 먼저 나온다 */
  function setup(x,y){if(!X)return;px=x;py=y;H=null;AD=null;LB=[];var m=C.sources(S);if(m.same.length)LB.push({g:'같은 반',L:m.same});if(m.other.length)LB.push({g:'다른 반',L:m.other});show(head2('처음 세팅','누구와 같은 할 일로 시작할까요')+'<div class="f"><input id="lq" placeholder="이름 검색" style="flex:1"></div><div class="g" id="lr">'+rows('')+'</div><div class="g">'+b('x','닫기')+'</div>')}
  function doSetup(id){var s=S,n='';LB.forEach(function(g){g.L.forEach(function(z){if(z.id===id)n=z.n.replace(/ · .*/,'')})});show(head2('처음 세팅','불러오는 중'));read(F.getDocFromServer,C.db,{id:id},{cat:X.d.cat,ord:X.d.ord}).then(function(R){if(S===s)run(O.op.setup({reg:R.d.reg,fri:R.d.fri,mkp:R.d.mkp},n))}).catch(function(){show(head2('처음 세팅','불러오지 못했습니다')+'<div class="g">'+b('x','닫기')+'</div>')})}
  function hold(x,y){px=x;py=y;H=null;SC=false;AD=null;HF={f:T,t:T,w:''};if(X)holdUI()}
  function holdUI(){var ok=HF.f&&HF.t&&HF.f<=HF.t,L=((X.d.reg||{}).hold||[]).filter(function(h){return h.t>=T});
    show('<h4>쉬는 기간</h4><small>이 기간의 학습과 숙제가 밀림에서 빠짐</small><div class="f"><input type="date" data-i="f" value="'+HF.f+'"><span>~</span><input type="date" data-i="t" value="'+HF.t+'"></div><div class="f">'+['여행','시험기간','병결'].map(function(w){return b('hw',w,HF.w===w?'on':'',w)}).join('')+'</div>'+(ok?'':'<div class="e">날짜를 확인해 주세요</div>')+scope()+'<div class="g">'+(ok?b('hgo','적용','p'):'')+b('x','닫기')+'</div>'
    +(L.length?'<div class="h">지금 걸린 쉬기</div><div class="g">'+L.map(function(h){return b('hx','<span class="r"><span><b>'+esc(h.w)+'</b><br><small>'+C.fdate(h.f)+(h.t!==h.f?' ~ '+C.fdate(h.t):'')+'</small></span><span>풀기</span></span>','',h.g)}).join('')+'</div>':''))}
  function delGo(all){pick({t:H.it.n+' 빼기'+(all?'':' ('+O.DAYN[H.k]+'만)'),wide:1,one:O.op.del(K,all),all:O.op.like(H.it,H.k,function(k){return O.op.del(k,all)},false,!all)})}
  function on(e){var t=e.target.closest('button');if(!t)return;var a=t.dataset.a,v=t.dataset.v;
    if(a==='x')close();else if(a==='m')main();
    else if(a==='sc0'||a==='sc1'){SC=a==='sc1';if(H)main();else if(AD)addUI();else holdUI()}
    else if(a==='gt'){GP.L.forEach(function(q){if(q.m.id===v)q.on=!q.on});grpUI()}
    else if(a==='ggo')grpGo();
    else if(a==='ak'){if(AD.ks[v])delete AD.ks[v];else AD.ks[v]=1;addUI()}
    else if(a==='am'){AD.id='';addUI()}
    else if(a==='ago'){var fa=O.op.add(O.KS.filter(function(k){return AD.ks[k]}),AD.id);pick({t:AD.n+' 담기',one:fa,all:fa})}
    else if(a==='done')run(O.op.done(K,!isOn()));
    else if(a==='next')pick({t:O.nextLbl(X,H.it).replace(/ · .*/,'')+' 단계로',one:O.op.next(K),all:O.op.like(H.it,H.k,O.op.next,true)});
    else if(a==='rs'){RL=O.results(X,H.it,VP);show(head('비울 것')+'<div class="g">'+b('rs0','이번 주 체크만 지우기')+RL.map(function(r,i){return r.w?'<small>'+esc(r.t)+' 리셋 대기 (학생이 다음에 열 때 비워짐)</small>':b('rs1','<span class="r"><b>'+esc(r.t)+'</b><span>'+esc(r.v)+'</span></span>','',i)}).join('')+b('m','뒤로')+'</div>')}
    else if(a==='rs0')run(O.op.reset(K));
    else if(a==='rs1')run(O.op.reset(K,RL[+v]));
    else if(a==='rep'){LB=O.lib(X,H.it);show(head('바꿀 자료')+'<div class="f"><input id="lq" placeholder="이름 검색" style="flex:1"></div><div class="g" id="lr">'+rows('')+'</div><div class="g">'+b('m','뒤로')+'</div>')}
    else if(a==='rep1'){if(AD){AD.id=v;AD.n=t.textContent;addUI()}else if(!H)doSetup(v);else pick({t:H.it.n+' → '+t.textContent,one:O.op.swap(K,v),all:O.op.like(H.it,H.k,function(k){return O.op.swap(k,v)})})}
    else if(a==='del'){var w=O.where(X,H.it),ks={};w.forEach(function(z){ks[z.k]=1});if(Object.keys(ks).length<2)delGo(true);else show(head('어디에서 뺄까요')+'<div class="g">'+b('del1','모든 요일에서 빼기','w',1)+b('del1',O.DAYN[H.k]+'에서만 빼기','w','')+b('m','뒤로')+'</div>')}
    else if(a==='del1')delGo(!!v);
    else if(a==='hw'){HF.w=HF.w===v?'':v;holdUI()}
    else if(a==='hgo'){var fh=O.op.hold(HF.f,HF.t,HF.w);pick({t:'쉬는 기간 '+(HF.w||''),one:fh,all:fh})}
    else if(a==='hx')run(O.op.unhold(+v))}
  document.addEventListener('mousedown',function(e){if(box&&!box.contains(e.target))close()});
  return {open:open,hold:hold,add:add,setup:setup,empty:function(){return !!X&&!O.KS.some(function(k){return O.items(X,k).length})},close:close,watch:watch,undo:doUndo,last:last}}
