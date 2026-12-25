/* 내신 구슬 가운데 "원터치 정답지"(한글 채우기 KB · 어법 선택 GR · 동사형 VF) 공용 화면. 내용은 여기 없다.
   내용은 로그인 뒤 bk/app-naejin-<고유번호>__0 에 있고, 그 문서가 window.OT 를 채운 다음 이 파일을 부른다. 주소는 via/naejin/?k=<고유번호>.
   OT = {v:1, id, t:'hg'|'eb'|'ds', nm:이름, les:과, pub:출판사, g:학년·과목, r:[{l:[[언어,글]..], a:[정답..], b:[밑줄 낱말..]}], x:[해설..]}
     글 속 ⟦ ⟧ = 칸. 해설 한 개 = "문법 용어\n설명..\n@예문|뜻|한마디" (KB 는 해설 없음)
   주소 뒤 &n=3-10 을 붙이면 그 번호만 보인다(조각을 더 쪼개지 않고 범위로 내주기).
   기록 = window.VITA_STORE 의 load/save 만 쓴다. 상태 {seen:{번호:1},star:{번호:1}} 는 직독직해와 같다. */
(function(){
var D=document,W=window,O=W.OT,T=O.t,K={hg:['빈칸 연습(우리말)','워크북 2','영문을 보고 우리말 해석을 완성하시오.'],eb:['어법 선택형 연습','워크북 6','괄호 안에서 어법상 알맞은 것을 골라 보세요.'],ds:['동사형 연습','워크북 5','괄호 안에 주어진 단어를 알맞게 고쳐 쓰세요.']}[T];
var s=D.createElement('style');s.textContent=
'*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}'+
'body{font-family:"Malgun Gothic","맑은 고딕","Noto Sans KR","Noto Sans CJK KR",system-ui,sans-serif;background:#e9ecf3;color:#16181d;font-size:16px;line-height:1.75;word-break:keep-all;overflow-wrap:anywhere}'+
'button{font:inherit;color:inherit;cursor:pointer}'+
'.bar{position:sticky;top:0;z-index:3;background:#fff;border-bottom:1px solid #d5dae6;padding:8px 10px}.bar div{max-width:800px;margin:0 auto;display:flex;gap:6px}'+
'.bar button{flex:1;font-size:15px;line-height:1.3;padding:10px 6px;border-radius:8px;border:1px solid #c9d1e3;background:#fff;color:#2b3a63;font-weight:700}#al{background:#fff4f4;border-color:#d9a3a3;color:#b3261e}#only.on{background:#24407f;color:#fff;border-color:#24407f}'+
'.sheet{max-width:800px;margin:12px auto 24px;background:#fff;box-shadow:0 1px 6px rgba(30,40,80,.14);padding:0 18px 34px}'+
'.hd{margin:0 -18px 14px;padding:22px 18px 8px;background:linear-gradient(#e6ebf6,#e6ebf6) right top/72% 46px no-repeat;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:flex-end}'+
'.pl{display:flex;align-items:center;font-weight:700;font-size:14px;line-height:1}.pl b{border:2px solid #3b62b8;border-right:0;border-radius:16px 0 0 16px;color:#3b62b8;padding:6px 8px 6px 11px;background:#fff}.pl i{font-style:normal;background:#3b62b8;color:#fff;padding:9px 13px;border-radius:16px;margin-left:-3px;z-index:1}.pl u{text-decoration:none;background:#f6e58c;color:#3b62b8;padding:8px 11px 8px 20px;border-radius:0 16px 16px 0;margin-left:-13px;font-size:12.5px}'+
'.pub{font-weight:700;font-size:12.5px;line-height:1.6}.pub s{text-decoration:none;background:#24407f;color:#fff;border-radius:4px;padding:2px 6px;margin-left:4px}'+
'.ins{font-size:14.5px;margin-bottom:16px}.ins::before{content:"";display:inline-block;width:6px;height:11px;background:#3b62b8;border-radius:0 6px 6px 0;margin-right:7px}'+
'.q{display:flex;margin-bottom:24px}.q>div{flex:1;min-width:0}.q>.lf{flex:0 0 34px;display:flex;flex-direction:column;align-items:flex-start}.no,.st{background:none;border:0;text-align:left}.no{min-width:30px}.st{padding:4px 8px 6px 0;line-height:0}.st svg{width:17px;height:17px;fill:none;stroke:#b4bccd;stroke-width:1.8}.st.on svg{fill:#f2c230;stroke:#d9a514}'+
'.ko{font-size:15px}.en{font-size:16px}.en strong{text-decoration:underline;text-underline-offset:3px}'+
'.b{background:none;border:0;display:inline;padding:0 1px;text-align:left}.b.bl{display:inline-block;min-width:76px;border-bottom:1.5px solid #16181d;text-align:center;line-height:1.35;padding:0 5px;min-height:23px;vertical-align:baseline}.b.g{font-weight:700;border-radius:4px;background:#f1f4fb}.b.o{color:#c62828;font-weight:700}.b.g.o{background:none}.b.x{background:#fdeceb!important}.b em{font-style:normal;color:#16181d;font-weight:400;font-size:.86em}.b sup{font-size:.68em;font-weight:700;color:#24407f;margin-right:1px;line-height:0}.b .r{color:#c62828;border:2px solid #c62828;border-radius:14px;padding:0 6px}.b .w{color:#8b909c;font-weight:400}'+
'.ex{margin:10px 0 4px;border-top:2px solid #24407f;border-bottom:1px solid #d5dae6;padding:9px 0 13px;font-size:15px}.ex h4{font-size:15.5px;color:#24407f;margin-bottom:3px}.gt{display:inline-block;background:#24407f;color:#fff;font-weight:700;font-size:14.5px;line-height:1.45;border-radius:6px;padding:4px 10px;margin:2px 0 7px}.ex p{padding-left:12px;text-indent:-12px}.ex p::before{content:"· "}.ex u{text-decoration-color:#d01f2e;text-decoration-thickness:2px;text-underline-offset:3px;font-weight:700}'+
'.po{position:relative;margin:12px 6px 2px 4px;max-width:360px;background:#fff3a6;padding:15px 14px 12px;box-shadow:2px 4px 8px rgba(80,70,10,.22);transform:rotate(-.6deg)}.po::before{content:"";position:absolute;top:-8px;left:50%;width:64px;height:16px;margin-left:-32px;background:rgba(190,200,225,.75)}.po b{display:block;font-size:16.5px;line-height:1.5}.po span{display:block;color:#4a4632}.po small{display:inline-block;margin-top:5px;font-size:14px;font-weight:700;color:#b3261e;border-top:1px dashed #cdb95a;padding-top:4px}'+
'.non{padding:30px 0;text-align:center;color:#6b7480}.id{text-align:center;font-size:10px;color:#9aa1b0;padding:0 0 18px}';
D.head.appendChild(s);
var ALL=false,X={},ONLY=false,ST={seen:{},star:{}},store=W.VITA_STORE||{load:function(){return Promise.resolve(null)},save:function(){}},BASE=[],n0=0,rg=/[?&]n=(\d+)-(\d+)(?:&|$)/.exec(location.search);
O.r.forEach(function(r){BASE.push(n0);n0+=r.a.length});
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function mk(t){return esc(t).replace(/\[\[(.*?)\]\]/g,'<u>$1</u>')}
function q1(t){return t.replace(/’/g,"'").trim()}
function note(a,t,n){var L=t.split('\n'),p=L.pop().slice(1).split('|'),g=L.shift();return '<div class="ex"><h4>'+(n?'('+n+') ':'')+esc(a)+'</h4><div class="gt">'+esc(g)+'</div>'+L.map(function(l){return '<p>'+mk(l)+'</p>'}).join('')+'<div class="po"><b>'+esc(p[0])+'</b><span>('+esc(p[1])+')</span><small>'+esc(p[2])+'</small></div></div>'}
function row(i){var r=O.r[i],k=0,bi=0,ex='',on=!!X[i],o=ALL||on,many=r.a.length>1&&T!=='hg';
 function cell(m,c0){var j=k++,a=r.a[j],h;if(on&&O.x)ex+=note(a,O.x[BASE[i]+j],many?j+1:0);
  if(T==='hg')h=o?esc(a):'&nbsp;';else if(T==='ds')h=o?esc(a)+' <em>('+c0+')</em>':'('+c0+')';
  else h=o?'['+c0.split('/').map(function(z){z=z.trim();return '<span class="'+(q1(z)===q1(esc(a))?'r':'w')+'">'+z+'</span>'}).join(' / ')+']':'['+c0+']';
  return '<button class="b '+(T==='hg'?'bl':'g')+(o?' o':'')+(on?' x':'')+'" data-i="'+i+'">'+(many?'<sup>('+(j+1)+')</sup>':'')+h+'</button>'}
 var body=r.l.map(function(x){var t=esc(x[1]);
  if(T==='hg'&&x[0]==='en'&&r.b){var p=0,out='';while(bi<r.b.length){var w=esc(r.b[bi]),n=t.indexOf(w,p);if(n<0)break;out+=t.slice(p,n)+'<strong>'+w+'</strong>';p=n+w.length;bi++}t=out+t.slice(p)}
  return '<div class="'+x[0]+'">'+t.replace(/\u27e6(.*?)\u27e7/g,cell)+'</div>'}).join('');
 return '<div class="q" id="q'+(i+1)+'"><div class="lf"><button class="no" data-i="'+i+'">'+(i+1)+'.</button><button class="st'+(ST.star[i+1]?' on':'')+'" data-s="'+(i+1)+'" aria-label="별표"><svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4L2.8 9.7l6.4-.8z"/></svg></button></div><div>'+body+ex+'</div></div>'}
function ids(){var L=[];O.r.forEach(function(r,i){if(rg&&(i+1<+rg[1]||i+1>+rg[2]))return;if(ONLY&&!ST.star[i+1])return;L.push(i)});return L}
function list(){var L=ids();D.getElementById('ls').innerHTML=L.length?L.map(row).join(''):'<div class="non">별표한 번호 없음</div>';D.getElementById('al').textContent=ALL?'정답 가리기':'정답 보이기';D.getElementById('only').classList.toggle('on',ONLY)}
function one(i){D.getElementById('q'+(i+1)).outerHTML=row(i)}
D.body.insertAdjacentHTML('beforeend','<div class="bar"><div><button id="al"></button><button id="only">별표만</button></div></div><div class="sheet"><div class="hd"><div class="pl"><b>Lesson '+O.les+'</b><i>'+K[0]+'</i><u>'+K[1]+'</u></div><div class="pub">2022 개정 | '+esc(O.pub)+'<s>'+esc(O.g)+'</s></div></div><div class="ins">'+K[2]+'</div><div id="ls"></div></div><div class="id">'+esc(O.id)+'</div>');
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;
 if(b.id==='al'){ALL=!ALL;if(!ALL)X={};list();return}
 if(b.id==='only'){ONLY=!ONLY;list();W.scrollTo(0,0);return}
 if(b.dataset.s){var n=b.dataset.s;if(ST.star[n])delete ST.star[n];else ST.star[n]=1;store.save(ST);if(ONLY)list();else one(n-1);return}
 if(b.dataset.i){var i=+b.dataset.i;if(X[i])delete X[i];else{X[i]=1;if(!ST.seen[i+1]){ST.seen[i+1]=1;store.save(ST)}}one(i)}});
list();
Promise.resolve(store.load()).then(function(v){if(v){ST={seen:v.seen||{},star:v.star||{}};list()}},function(){});
})();
