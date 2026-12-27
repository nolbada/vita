/* 내신 구슬 "정답·해설(AN)" 공용 화면. 내용은 window.AN 에만 있다.
   AN={v:1,id,nm,les,pub,g,s:[{k:'pre',nm:'PRE-STEP',P:{},Q:[..]}..]}  기록: window.VITA_STORE load/save, 번호 = 칸*100+문항 (star=틀린 번호, seen=연 해설). 주소 뒤 &s=1|2|3 을 붙이면 PRE-STEP | 1회 | 2회 하나만 열린다. */
(function(){
var D=document,W=window,O=W.AN,NO='①②③④⑤⑥',one=(/[?&]s=([1-9])(&|$)/.exec(location.search)||[])[1],tab=one&&O.s[one-1]?one-1:0,MK=false,ON=false,ST={seen:{},star:{}},store=W.VITA_STORE||{load:function(){return Promise.resolve(null)},save:function(){}};
var s=D.createElement('style');s.textContent=
'*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}:root{--a:#7d2a44;--ink:#1a1f2e;--sub:#6c7486;--line:#dde0e8}'+
'body{font-family:"Malgun Gothic","맑은 고딕","Noto Sans KR","Noto Sans CJK KR",system-ui,sans-serif;background:#f4f3f6;color:var(--ink);font-size:16px;line-height:1.65;word-break:keep-all;overflow-wrap:anywhere}button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;text-align:left}'+
'.w{max-width:780px;margin:0 auto;padding:0 16px}.hero{background:linear-gradient(120deg,#7d2a44,#b0506c);color:#fff;padding:24px 0 20px}.hero small{font-size:14px;opacity:.9}.hero h1{font-size:25px;line-height:1.35}'+
'.bar{position:sticky;top:0;z-index:3;background:#fff;border-bottom:1px solid var(--line)}.tb{display:flex;gap:4px;padding-top:6px}.tb button{flex:1;text-align:center;padding:9px 4px;font-weight:700;color:var(--sub);border-bottom:3px solid transparent}.tb .on{color:var(--a);border-color:var(--a)}'+
'.tl{display:flex;gap:8px;margin:18px 0 10px;align-items:center}.tl h2{flex:1;font-size:19px}.tl button{border:1.5px solid var(--line);background:#fff;border-radius:8px;padding:7px 12px;font-size:15px;font-weight:700;color:#434a5c}.tl .on{background:var(--no,#c62f2f);border-color:#c62f2f;color:#fff}'+
'.qa{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}@media(min-width:640px){.qa{grid-template-columns:repeat(8,1fr)}}.qa button{background:#fff;border:1.5px solid var(--line);border-radius:9px;padding:6px 4px;text-align:center;line-height:1.35;scroll-margin:120px}.qa b{display:block;font-size:13.5px;color:var(--sub);font-weight:400}.qa span{font-size:18px;font-weight:700;color:var(--a)}.qa .now{border-color:var(--a);box-shadow:0 0 0 3px #e9c3cf}.qa .l{grid-column:1/-1;text-align:left;display:flex;gap:10px;padding:8px 12px}.qa .l b{flex:0 0 22px;padding-top:1px}.qa .l span{font-size:16px;font-weight:700;white-space:pre-line}.qa .x{border-color:#c62f2f;background:#fdeeec}.qa .x b{color:#c62f2f;font-weight:700}'+
'.q{background:#fff;border:1px solid var(--line);border-radius:12px;padding:15px 16px 17px;margin-top:14px;scroll-margin-top:66px}.q.x{border-left:5px solid #c62f2f}.m{display:flex;align-items:center;gap:8px;margin-bottom:5px}.m b{color:var(--a);font-size:17px}.m span{flex:1;font-size:14px;color:var(--sub)}.m button{border:1.5px solid var(--line);border-radius:7px;font-size:14px;padding:3px 10px;color:var(--sub)}.x .m button{background:#c62f2f;border-color:#c62f2f;color:#fff;font-weight:700}'+
'.ask{font-weight:700;margin-bottom:8px}.an{background:var(--a);color:#fff;border-radius:9px;padding:8px 13px;font-weight:700;margin-bottom:10px;white-space:pre-line}.an small{display:block;font-weight:400;font-size:14.5px;opacity:.95}'+
'.rf{border-left:3px solid #cfd3de;padding:1px 0 1px 11px;margin-bottom:10px}.k{display:block;color:var(--sub);font-size:14.5px;line-height:1.55}details{border:1px solid var(--line);border-radius:9px;margin-bottom:10px;background:#faf9fb}summary{padding:8px 12px;font-weight:700;font-size:15px;color:var(--a);cursor:pointer}details div{padding:2px 13px 11px}details p{margin-top:5px;line-height:1.7}u{text-underline-offset:4px;text-decoration-thickness:2px}'+
'.c{display:flex;gap:9px;border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;margin-top:7px}.c>i{font-style:normal;flex:0 0 20px;color:var(--sub)}.c>div{flex:1;min-width:0}.c.ok{border-color:var(--a);background:#fbf1f4}.c.ok>i{color:var(--a);font-weight:700}.tg{float:right;font-size:13.5px;font-weight:700;color:var(--a);margin-left:8px}.wy{border-left:3px solid #d5d8e2;padding-left:9px;margin-top:4px;font-size:15px;color:#353c4d}.ok .wy{border-color:#d29aac}'+
'.h{font-size:15px;font-weight:700;color:var(--a);margin:14px 0 3px}.n{padding:3px 0 3px 15px;position:relative}.n::before{content:"";position:absolute;left:2px;top:14px;width:5px;height:5px;border-radius:50%;background:var(--a)}'+
'.po{background:#fff4ad;border:1px solid #ecd76f;border-radius:4px;box-shadow:1px 3px 7px rgba(90,80,20,.16);padding:11px 14px;margin-top:14px}.po b{display:block}.po p{line-height:1.6}'+
'#up{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:4;background:var(--a);color:#fff;font-weight:700;font-size:15px;border-radius:22px;padding:10px 17px;box-shadow:0 3px 10px rgba(60,20,35,.3);display:none}.e{text-align:center;color:var(--sub);padding:30px 0}.id{text-align:center;color:#a4abb9;font-size:11px;padding:26px 0 80px}';
D.head.appendChild(s);
function e(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/&lt;(\/?u)>/g,'<$1>')}
function nn(q){return tab*100+q.n}
function k(t){return t?'<span class="k">'+e(t)+'</span>':''}
function card(q){var S=O.s[tab],p=q.p&&S.P[q.p],o=q.o||[],a=q.a||[];
 var h='<div class="q'+(ST.star[nn(q)]?' x':'')+'" id="q'+q.n+'"><div class="m"><b>'+q.n+'</b><span>'+e(q.t)+'</span><button data-x="'+q.n+'">틀림</button></div><div class="ask">'+e(q.q)+'</div>';
 h+='<div class="an"><small>정답</small>'+(a.length?a.map(function(i){var x=o[i],t=x[0].replace(/<\/?u>/g,'');return '<div>'+NO[i]+' '+e(t)+(x[1]?'<small>'+e(x[1])+'</small>':'')+'</div>'}).join(''):e(q.ans))+(q.alt?'<small>이렇게 써도 정답: '+e(q.alt)+'</small>':'')+'</div>';
 if(q.r&&q.r.length)h+='<div class="rf">'+q.r.map(function(x){return '<div>'+e(x[0])+k(x[1])+'</div>'}).join('')+'</div>';
 if(p){var A=p.en.split('\n'),B=p.ko.split('\n');h+='<details><summary>지문과 해석</summary><div>'+A.map(function(x,i){return x?'<p>'+e(x)+k(B[i])+'</p>':''}).join('')+'</div></details>'}
 h+='<div class="h">풀이</div>'+q.e.map(function(x){return '<div class="n">'+e(x)+'</div>'}).join('');
 if(o.length)h+='<div class="h">보기 풀이</div>'+o.map(function(x,i){var ok=a.indexOf(i)>=0;return '<div class="c'+(ok?' ok':'')+'"><i>'+NO[i]+'</i><div>'+(ok?'<span class="tg">정답</span>':'')+e(x[0])+k(x[1])+'<div class="wy">'+e(x[2])+'</div></div></div>'}).join('');
 var t=q.pt;h+='<div class="po"><b>'+e(t[0])+'</b><p>'+e(t[1])+'</p><p>(예) '+e(t[2])+' ('+e(t[3].replace(/\.$/,''))+')</p></div>';
 return h+'</div>'}
function chip(q){var a=q.a||[],l=!a.length;return '<button id="k'+q.n+'" data-k="'+q.n+'" class="'+(l?'l':'')+(ST.star[nn(q)]?' x':'')+'"><b>'+q.n+'</b><span>'+(l?e(q.ans):a.map(function(i){return NO[i]}).join(' '))+'</span></button>'}
function draw(){var S=O.s[tab],L=S.Q.filter(function(q){return !ON||ST.star[nn(q)]});
 D.getElementById('tb').innerHTML=O.s.map(function(x,i){return one&&i!==tab?'':'<button data-t="'+i+'" class="'+(i===tab?'on':'')+'">'+e(x.nm)+'</button>'}).join('');
 D.getElementById('bd').innerHTML='<div class="tl"><h2>빠른정답</h2><button id="mk" class="'+(MK?'on':'')+'">틀린 번호 표시</button><button id="on" class="'+(ON?'on':'')+'">틀린 것만</button></div><div class="qa">'+S.Q.map(chip).join('')+'</div><div class="tl"><h2>해설</h2></div>'+(L.length?L.map(card).join(''):'<div class="e">표시한 번호 없음</div>')}
function mark(n){var q=O.s[tab].Q.filter(function(x){return x.n==n})[0],i=nn(q),c;if(ST.star[i])delete ST.star[i];else ST.star[i]=1;store.save(ST);c=!!ST.star[i];D.getElementById('k'+n).classList.toggle('x',c);if(ON)draw();else{var y=D.getElementById('q'+n);if(y)y.classList.toggle('x',c)}}
D.body.insertAdjacentHTML('beforeend','<div class="hero"><div class="w"><small>2022 개정 | '+e(O.g)+' '+e(O.pub)+'</small><h1>'+O.les+'과 '+(/모의고사/.test(O.nm)?e(O.nm.split(/과 /).pop()):'예상문제 답지')+'</h1></div></div><div class="bar"><div class="w tb" id="tb"></div></div><div class="w" id="bd"></div><div class="id">'+e(O.id)+'</div><button id="up">빠른정답</button>');
var last=1,up=D.getElementById('up');
D.addEventListener('click',function(v){var b=v.target.closest&&v.target.closest('button');if(!b)return;var d=b.dataset;
 if(d.t){tab=+d.t;ON=false;last=1;draw();W.scrollTo(0,0);return}
 if(b.id==='mk'){MK=!MK;b.classList.toggle('on',MK);return}
 if(b.id==='on'){ON=!ON;draw();return}
 if(b.id==='up'){var f=0,g=D.querySelector('.bar').getBoundingClientRect().bottom+90;D.querySelectorAll('.q').forEach(function(y){if(y.getBoundingClientRect().top<g)f=y.id.slice(1)});var x=D.getElementById('k'+(f||last));last=f||last;x.scrollIntoView({block:'center'});x.classList.add('now');setTimeout(function(){x.classList.remove('now')},1600);return}
 if(d.x)return mark(d.x);
 if(d.k){if(MK)return mark(d.k);last=d.k;var y=D.getElementById('q'+d.k);if(!y){ON=false;draw();y=D.getElementById('q'+d.k)}y.scrollIntoView();W.scrollBy(0,y.getBoundingClientRect().top-D.querySelector('.bar').getBoundingClientRect().bottom-12);var q=tab*100+ +d.k;if(!ST.seen[q]){ST.seen[q]=1;store.save(ST)}}});
W.addEventListener('scroll',function(){var f=D.querySelector('.q');up.style.display=f&&f.getBoundingClientRect().top<120?'block':'none'},{passive:true});
draw();
Promise.resolve(store.load()).then(function(v){if(v){ST={seen:v.seen||{},star:v.star||{}};draw()}},function(){});
})();
