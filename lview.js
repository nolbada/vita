/* 초등·중등 목록 화면의 공통 규칙(학생 홈 index.html 과 같은 기준): 한 주의 시작, 선택 항목, 쉬는 기간 문구 */
var WD=['일','월','화','수','목','금','토'];
/* 토요일 18:00 (한국 시간) */
export function weekStart(now){var k=new Date(now+9*3600000),mid=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate()),s=mid-((k.getUTCDay()+1)%7)*86400000+9*3600000;return s>now?s-7*86400000:s}
export function isOpt(it,k){return it.r==='plus'||it.r==='ref'||(k!=='fri'&&(/^dl-/.test(it.c||'')||/대화문/.test(it.n||'')||/^비단챌 문장성분/.test(it.n||'')))}
function fd(s){var a=s.split('-');return (+a[1])+'/'+(+a[2])+'('+WD[new Date(+a[0],+a[1]-1,+a[2]).getDay()]+')'}
export function holdText(H,now){var T=new Date(now+9*3600000).toISOString().slice(0,10),h=(H||[]).filter(function(x){return x.f<=T&&T<=x.t})[0];return h?'쉬는 기간 '+fd(h.f)+(h.t!==h.f?' ~ '+fd(h.t):'')+(h.w&&h.w!=='쉬는 기간'?' · '+h.w:''):''}
