/* 관리보드 학생 화면: 학원 칸을 누르면 뜨는 메뉴(완료·결과 리셋·다음 단계·교체·빼기·되돌리기).
   교체·빼기는 학습 편집 화면(vacedit.html)의 window.VE 를 불러 쓴다. 되돌리기 자료는 vday/<학생>/days/undo 에 마지막 한 건만 둔다.
   점수는 vmm/<학생>.m 에 있고, 버릴 때는 mmsync.js 의 __rs 표시로 학생 기기에서도 지운다. */
import * as F from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function st(x){return x===undefined?'~':JSON.stringify(x,function(k,v){return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce(function(o,q){o[q]=v[q];return o},{}):v})}
function bk(n){return n+Math.floor((n-1)/4)}
function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
export function find(V,k){var n=Math.floor((k-1000)/10),i=(k-1000)%10,r=null;Object.keys(V.s||{}).forEach(function(d){var S=V.s[d];if(S.n===n&&(S.it||[])[i])r={d:d,i:i,it:S.it[i]}});return r}
export function results(it,m){var a=[];
  if(it.id==='dv'){var p=/Pro|dvpro/.test(it.n+(it.u||''))?'p':'c',re=new RegExp('^dv'+p+'_exam_(\\d+)_');
    Object.keys(m).forEach(function(k){var x=re.exec(k);if(!x)return;var o={};try{o=JSON.parse(m[k])}catch(e){}if(!o.done)return;a.push({k:k,d:+x[1],lv:p==='p'?'더블보카 Pro':'더블보카 Core',s:+x[1],t:'DAY '+bk(+x[1]),v:o.score+' / '+o.total})})}
  if(it.id==='mm'){Object.keys(m).forEach(function(k){var x=/^via_mm_h(\d)_(\d\d)([ab])_/.exec(k);if(!x)return;var o={};try{o=JSON.parse(m[k])}catch(e){}a.push({k:k,s:(+x[1])*1000+(+x[2])*2+(x[3]==='b'?1:0),t:'고'+x[1]+' '+(+x[2])+'회 '+(x[3]==='a'?'01~06번':'07~12번'),v:o.sub&&typeof o.sub.s==='number'?o.sub.s+' / '+(o.sub.a||[]).length:'푸는 중'})})}
  return a.sort(function(x,y){return y.s-x.s})}
export function dayWords(mx,r){return Object.keys(mx||{}).filter(function(w){var v=mx[w]||{};return v.src==='dv'&&+v.dd===r.d&&(r.lv==='더블보카 Pro'?v.lv==='P':v.lv!=='P')})}
export function nextOf(it,lib){var f=null,u=it.u||'';
  if(it.id==='dv'&&!/Pro|dvpro/.test(it.n+u))f=function(q){return q.id==='dv'&&/dvpro/.test(q.u)};
  else if(it.id==='mm'){var x=/minimock\/h(\d)/.exec(u);if(x)f=function(q){return q.id==='mm'&&q.u.indexOf('minimock/h'+(+x[1]+1))>=0}}
  else if(it.id==='eb')f=function(q){return q.id==='ek'};
  else if(it.id==='eg'){var y=/g(\d)-haeseol/.exec(u);if(y)f=function(q){return q.id==='eg'&&q.u.indexOf('g'+(+y[1]+1)+'-haeseol')>=0}}
  return f?lib.filter(f)[0]||null:null}
function refs(db,s){return {reg:F.doc(db,'vday',s,'days','reg'),vmm:F.doc(db,'vmm',s),un:F.doc(db,'vday',s,'days','undo')}}
function parse(s){try{return s?JSON.parse(s):{}}catch(e){return {}}}
async function snap(R){var a=await Promise.all([F.getDoc(R.reg),F.getDoc(R.vmm)]);return {reg:a[0].data()||{},m:a[1].exists()?parse(a[1].data().m):{}}}
function get(o,p){for(var i=0;i<p.length;i++){if(o==null)return undefined;o=o[p[i]]}return o}
function fp(p){return new F.FieldPath(...p)}
/* 완료 표시·취소 */
export async function setDone(db,s,k,on){var R=refs(db,s),now=Date.now(),b;
  await F.runTransaction(db,async function(tx){b=((await tx.get(R.reg)).data().done||{})[k];tx.update(R.reg,{['done.'+k]:on?now:F.deleteField()});
    tx.set(R.un,{at:now,j:JSON.stringify({l:on?'완료 표시':'완료 취소',p:[{p:['done',String(k)],b:b,a:on?now:undefined}]})})})}
/* 결과 리셋 */
export async function reset(db,s,r){var R=refs(db,s),now=Date.now(),n=0;
  await F.runTransaction(db,async function(tx){var g=await tx.get(R.reg),v=await tx.get(R.vmm),D=g.data(),m=parse(v.exists()?v.data().m:''),u={l:r.t+' 결과 리셋',p:[],w:[],v:null};
    if(!(r.k in m))throw new Error('gone');
    var rs=[];try{rs=JSON.parse(m.__rs||'[]')}catch(e){}if(!Array.isArray(rs))rs=[];
    u.v={k:r.k,b:m[r.k],id:String(now)};delete m[r.k];rs.push({k:r.k,id:String(now)});m.__rs=JSON.stringify(rs.slice(-60));
    if(r.lv){var key=r.lv+'|'+r.d,ks=dayWords(D.myx,r),my=D.my||[],ar=[fp(['dvrs',key]),now];n=ks.length;
      u.p.push({p:['dvrs',key],b:(D.dvrs||{})[key],a:now});
      if(ks.length){ar.push('my',F.arrayRemove(...ks));ks.forEach(function(w){u.w.push({w:w,my:my.indexOf(w)>=0,x:D.myx[w]});ar.push(fp(['myx',w]),F.deleteField())})}
      tx.update(R.reg,...ar)}
    tx.set(R.vmm,{m:JSON.stringify(m),t:now});tx.set(R.un,{at:now,j:JSON.stringify(u)})});return n}
/* 교체·빼기 (학습 편집 화면의 기능 사용) */
export async function series(db,s,VE,label,rem,tpl){var R=refs(db,s),b=(await F.getDoc(R.reg)).data(),res=await VE.series(s,rem,tpl?{tpl:tpl}:null);
  if(tpl&&rem==='dv'){var r2=null;Object.keys(b.vac.s).forEach(function(d){(b.vac.s[d].it||[]).forEach(function(i){if(i.id==='dvr')r2=i.n})});if(r2){var pr=/dvpro/.test(tpl.u||''),nn=r2.replace(/Core|Pro/,pr?'Pro':'Core');if(nn!==r2)await VE.name(s,'dvr',nn)}}
  if(tpl&&tpl.id==='mm'&&tpl.u)await F.updateDoc(R.reg,{'vac.lib.mm':tpl.u});
  var a=(await F.getDoc(R.reg)).data(),P=[];[['vac','s'],['vac','tot'],['vac','lib']].forEach(function(p){if(st(get(b,p))!==st(get(a,p)))P.push({p:p,b:get(b,p),a:get(a,p)})});
  var ks={};Object.keys(b.done||{}).concat(Object.keys(a.done||{})).forEach(function(k){ks[k]=1});Object.keys(ks).forEach(function(k){var x=(b.done||{})[k],y=(a.done||{})[k];if(x!==y)P.push({p:['done',k],b:x,a:y})});
  await F.setDoc(R.un,{at:Date.now(),j:JSON.stringify({l:label,p:P})});return res}
export async function lastUndo(db,s){var d=await F.getDoc(refs(db,s).un);return d.exists()?{at:d.data().at,l:parse(d.data().j).l}:null}
export async function undo(db,s){var R=refs(db,s),l='';
  await F.runTransaction(db,async function(tx){var q=await tx.get(R.un);if(!q.exists())throw new Error('none');var u=parse(q.data().j),g=await tx.get(R.reg),v=u.v?await tx.get(R.vmm):null,D=g.data(),ar=[];l=u.l;
    (u.p||[]).forEach(function(x){if(st(get(D,x.p))!==st(x.a))throw new Error('changed');ar.push(fp(x.p),x.b===undefined?F.deleteField():x.b)});
    var add=[];(u.w||[]).forEach(function(w){if((D.myx||{})[w.w])return;if(w.my)add.push(w.w);ar.push(fp(['myx',w.w]),w.x)});if(add.length)ar.push('my',F.arrayUnion(...add));
    if(u.v){var m=parse(v.exists()?v.data().m:'');if(m[u.v.k]!==undefined)throw new Error('changed');m[u.v.k]=u.v.b;var rs=[];try{rs=JSON.parse(m.__rs||'[]')}catch(e){}m.__rs=JSON.stringify(rs.filter(function(z){return z.id!==u.v.id}));tx.set(R.vmm,{m:JSON.stringify(m),t:Date.now()})}
    if(ar.length)tx.update(R.reg,...ar);tx.delete(R.un)});return l}

/* 화면 */
export default function(C){
  var box=null,S='',K=0,H=null,D=null,busy=false;
  var css=document.createElement('style');css.textContent='#act{position:fixed;z-index:50;width:300px;max-width:calc(100vw - 20px);max-height:70vh;overflow:auto;background:#fff;border:1px solid #C9D2E6;border-radius:14px;box-shadow:0 10px 30px rgba(31,47,92,.18);padding:12px;text-align:left}#act h4{margin:0 0 2px;font-size:15px;color:#1F2F5C}#act small{color:#6B7690;font-size:12px}#act .g{display:grid;gap:6px;margin-top:10px}#act button{border:1px solid #E3E7F0;background:#fff;border-radius:9px;padding:10px 12px;font-size:14px;color:#1F2A44;text-align:left;min-height:42px}#act button:hover{background:#F5F7FB}#act button.w{color:#C8453B}#act button.p{background:#1F2F5C;color:#fff;border-color:#1F2F5C}#act .r{display:flex;justify-content:space-between;gap:8px}#act .h{font-size:12px;color:#6B7690;font-weight:700;margin-top:6px}#act .e{color:#C8453B;font-size:13px;margin-top:8px}';document.head.appendChild(css);
  function close(){if(box){box.remove();box=null}}
  function show(h){if(!box){box=document.createElement('div');box.id='act';document.body.appendChild(box);box.addEventListener('click',on)}box.innerHTML=h;var w=box.offsetWidth,ht=box.offsetHeight;box.style.left=Math.max(10,Math.min(C.x,innerWidth-w-10))+'px';box.style.top=Math.max(10,Math.min(C.y,innerHeight-ht-10))+'px'}
  function head(t){return '<h4>'+esc(H?H.it.n:'')+'</h4><small>'+esc(t||(H?C.fdate(H.d):''))+'</small>'}
  function b(a,t,c,v){return '<button data-a="'+a+'"'+(v!=null?' data-v="'+v+'"':'')+(c?' class="'+c+'"':'')+'>'+t+'</button>'}
  function VE(){try{var w=document.getElementById('ed').contentWindow.VE;return w&&w.has(S)?w:null}catch(e){return null}}
  function lib(){var v=VE();return v?v.lib():[]}
  function main(){var on=!!(D.reg.done||{})[K],nx=nextOf(H.it,lib()),rs=(H.it.id==='dv'||H.it.id==='mm');
    show(head()+'<div class="g">'+b('done',on?'완료 취소':'완료 표시')+(rs?b('rs','결과 리셋'):'')+(nx?b('next','다음 단계로<br><small>'+esc(VE().lbl(nx))+'</small>'):'')+b('rep','교체')+b('del','빼기','w')+b('x','닫기')+'</div>')}
  async function open(s,k,x,y){close();S=s;K=k;C.x=x;C.y=y;H=null;show('<small>불러오는 중</small>');try{D=await snap(refs(C.db,s));H=find(D.reg.vac,k);if(!H){close();return}main()}catch(e){show('<div class="e">불러오지 못했습니다</div><div class="g">'+b('x','닫기')+'</div>')}}
  function conf(t,a,v,l){show(head(' ')+'<div style="margin-top:8px;font-size:14px;line-height:1.6">'+t+'</div><div class="g">'+b(a,l,'p',v)+b('m','취소')+'</div>')}
  var RL=[],LB=[];
  async function act(fn,msg){if(busy)return;busy=true;show(head()+'<div style="margin-top:8px">처리 중</div>');try{var r=await fn();close();C.done(typeof msg==='function'?msg(r):msg)}catch(e){show(head()+'<div class="e">'+(e&&e.message==='gone'?'이미 비워진 기록입니다':'저장하지 못했습니다')+'</div><div class="g">'+b('m','돌아가기')+b('x','닫기')+'</div>')}busy=false}
  function on(e){var t=e.target.closest('button');if(!t)return;var a=t.dataset.a,v=+t.dataset.v,nm=H?H.it.n:'';
    if(a==='x')close();else if(a==='m')main();
    else if(a==='done'){var o=!(D.reg.done||{})[K];act(function(){return setDone(C.db,S,K,o)},nm+(o?' 완료 표시':' 완료 취소'))}
    else if(a==='rs'){RL=results(H.it,D.m);show(head('결과 리셋')+'<div class="g">'+(RL.length?RL.map(function(r,i){return '<button data-a="rs1" data-v="'+i+'"><span class="r"><b>'+esc(r.t)+'</b><span>'+esc(r.v)+'</span></span></button>'}).join(''):'<small>서버에 저장된 결과가 없습니다</small>')+b('m','뒤로')+'</div>')}
    else if(a==='rs1'){var r=RL[v];conf('<b>'+esc(r.t)+'</b> ('+esc(r.v)+')<br>'+(r.lv?'점수와 이날 담긴 단어 '+dayWords(D.reg.myx,r).length+'개를 비움':'점수와 풀이 기록을 비움<br>단어장 단어는 남음'),'rs2',v,'리셋')}
    else if(a==='rs2'){var q=RL[v];act(function(){return reset(C.db,S,q)},q.t+' 결과 리셋')}
    else if(a==='next'){var n=nextOf(H.it,lib());conf('오늘부터 <b>'+esc(VE().lbl(n))+'</b>(으)로 바뀜<br>지난 기록은 그대로','next2',0,'바꾸기')}
    else if(a==='next2'){var n2=nextOf(H.it,lib());swap(n2)}
    else if(a==='rep'){var E=VE();if(!E){show(head()+'<div class="e">학습 편집을 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요</div><div class="g">'+b('m','뒤로')+'</div>');return}LB=E.lib();show(head('교체')+'<div class="g">'+E.fold.map(function(f){var a2=LB.filter(function(q){return f[1].indexOf(q.id)>=0&&q.id!=='mock'&&!(q.id===H.it.id&&q.u===(H.it.u||''))});return a2.length?'<div class="h">'+esc(f[0])+'</div>'+a2.map(function(q){return b('rep1',esc(E.lbl(q)),'',LB.indexOf(q))}).join(''):''}).join('')+b('m','뒤로')+'</div>')}
    else if(a==='rep1'){conf('오늘부터 <b>'+esc(VE().lbl(LB[v]))+'</b>(으)로 바뀜<br>지난 기록은 그대로','rep2',v,'바꾸기')}
    else if(a==='rep2')swap(LB[v]);
    else if(a==='del')conf('오늘부터 <b>'+esc(nm)+'</b> 칸을 모두 뺌<br>지난 기록은 그대로','del2',0,'빼기');
    else if(a==='del2'){if(!VE())return;act(function(){return series(C.db,S,VE(),nm+' 빼기',H.it.id,null)},function(r){return nm+' '+r.r+'회 뺌'})}}
  function swap(q){var E=VE();if(!E)return;var tp={id:q.id,n:q.n};if(q.t)tp.t=q.t;if(q.u)tp.u=q.u;var l=E.lbl(q);act(function(){return series(C.db,S,E,H.it.n+' → '+l,H.it.id,tp)},function(r){return l+' '+r.a+'회로 바꿈'})}
  document.addEventListener('mousedown',function(e){if(box&&!box.contains(e.target))close()});
  return {open:open,close:close,undo:function(s){return undo(C.db,s)},last:function(s){return lastUndo(C.db,s)}}}
