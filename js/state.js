/* js/state.js — 상태와 공통 도구: 학생 상태(S) 기본값, 저장, esc·$·shuf·toast 등
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ================= 2. 상태와 저장 ================= */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fresh=()=>({me:{code:'K7Q2-M4XP',nick:'베가-17',autoNick:'베가-17',cls:'2-3',guild:'오리온'},gold:260,nickT:{bought:0,have:0},nickSet:0,nickReq:null,ban:[],xp:182,stat:{phy:48,chem:40,bio:44,earth:28,inq:16,coop:6},unit:{'2-8':20},m:{c1:{c:4,n:4},c2:{c:5,n:6},c3:{c:1,n:2}},clear:{'8-1-01':1},tries:{},items:[{k:'hint',used:0,at:'2026-12-03',why:'레벨업 보상'}],dex:['시차','연주 시차','히파르코스'],mats:3,wrong:[],log:[],daily:{d:'',x:0,att:0},grants:[{at:'2026-12-03',code:'K7Q2-M4XP',unit:'별과 우주',item:'힌트 카드',why:'연주 시차를 친구에게 그림으로 설명함'}],pending:[],bossOpen:0,role:'딜러',job:''});
let S;
const save=()=>{if(ROLE==='student')Cloud.save()}; // 학생 기록은 서버(Firebase)에 저장한다
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function lvl(xp){let L=1,need=20,acc=0;while(L<20&&xp>=acc+need){acc+=need;L++;need=10+10*L}return{L,into:xp-acc,need}}
const title=L=>L>=20?'수석 과학자':L>=15?'선임 연구원':L>=10?'정식 연구원':L>=5?'조수 연구원':'견습 연구원';
const nextTitle=L=>L<5?[5,'조수 연구원']:L<10?[10,'정식 연구원 · 전직']:L<15?[15,'선임 연구원']:L<20?[20,'수석 과학자']:null;
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
