/* js/main.js — 화면 바꾸기(render·라우팅)와 시작(boot). 반드시 마지막에 불러온다
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ================= 6. 라우팅 ================= */
function render(){document.body.classList.toggle('lite',view==='teacher');if(S.daily.d!==today())S.daily={d:today(),x:0,att:0};chrome();
 if(view!=='boss'&&timer)stopBoss();
 ({lobby:vLobby,map:vMap,stars:vStars,hero:vHero,bag:vBag,guild:vGuild,teacher:typeof vTeacher==='function'?vTeacher:vLobby,boss:vBoss}[view]||vLobby)()}
function route2(){if(!S)return;const h=location.hash.slice(1);view=TABS.some(t=>t[0]===h)||h==='boss'?h:'lobby';$('sheet').classList.remove('on');window.scrollTo(0,0);render()}
window.addEventListener('hashchange',route2);
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')close()});
boot();
