/* js/server.js — 서버 연결(Firebase): 불러오기, 학생 저장(Cloud), 답안 제출(send), 몬스터 답 묶음 보내기, 활동지 결과 받기
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ================= 3. 서버 연결 (Firebase) =================
   학생 기기는 답안만 제출한다. 채점과 XP 지급은 교사 모드의 자동 채점기가 정답표(교사만 읽을 수 있음)로 처리해
   progress 문서에 쓴다. 학생은 progress를 읽기만 한다. 보안 규칙은 teacher-only/firestore.rules
   모든 활동지는 같은 결과 형식을 보낸다: {questId, answers, submittedAt}. 게임 코드와 반은 로그인 정보로 붙인다 */
const FB_V='13.4.0';
const FB_CFG={apiKey:"AIzaSyC0fGKzJAnJjal7T6cKE9j3fIlPmCEuI5Q",authDomain:"science-rpg.firebaseapp.com",projectId:"science-rpg",storageBucket:"science-rpg.firebasestorage.app",messagingSenderId:"894959065511",appId:"1:894959065511:web:6ba8d59c10d04323c07e82"};
const MAIL='@science-rpg.firebaseapp.com'; // 게임 코드로 만드는 로그인용 주소(실제 메일은 가지 않음)
const normCode=c=>{const t=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return t.length===8?t.slice(0,4)+'-'+t.slice(4):''};
const codeMail=(c,r)=>normCode(c).toLowerCase()+(r?'.r'+r:'')+MAIL; // r: 비밀번호 초기화 횟수(초기화 때마다 새 로그인 주소)
let F=null,ME=null,ROLE=null,P=null,KEYS=null,WAIT={},offs=[],started=false,MONQ={},ISS_AUTH=null;
async function loadFB(){if(F)return F;const b='https://www.gstatic.com/firebasejs/'+FB_V+'/';
 const [a,au,fs]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js'),import(b+'firebase-firestore.js')]);
 const app=a.initializeApp(FB_CFG);F=Object.assign({},a,au,fs,{app,auth:au.getAuth(app),db:fs.getFirestore(app)});
 if(window.FB_EMU){au.connectAuthEmulator(F.auth,'http://127.0.0.1:9099',{disableWarnings:true});fs.connectFirestoreEmulator(F.db,'127.0.0.1',8080)} // 개발 시험용(실제 사용 때는 꺼져 있음)
 return F}
const D=(...p)=>F.doc(F.db,...p),COL=n=>F.collection(F.db,n);
// 학생이 직접 저장하는 값(꾸미기·가방 등). XP·스탯·숙련도·클리어는 progress(교사만 쓰기)에 있다
const CLIENT=['wrong','daily','role','log','pkSeen']; // 골드·카드·아이템 등은 progress(선생님만 쓰기)에 있다
const PROG0=()=>({xp:0,stat:{},unit:{},m:{},clear:{},tries:{},results:{},dx:{d:'',x:0},rw:{gold:0,packs:0,items:[]}});
const normP=p=>{const o=Object.assign(PROG0(),p||{});o.rw=Object.assign({gold:0,packs:0,items:[]},o.rw);o.dx=o.dx||{d:'',x:0};return o};
function blank(pl){return fix({me:{code:pl.code,nick:pl.nick||pl.autoNick,autoNick:pl.autoNick,cls:pl.cls,guild:pl.guild},gold:0,nickT:{bought:0,have:0},nickSet:0,nickReq:null,ban:[],xp:0,stat:{},unit:{},m:{},clear:{},tries:{},items:[],dex:[],mats:0,wrong:[],log:[],daily:{d:'',x:0,att:0},grants:[],pending:[],bossOpen:0,role:'딜러',job:'',cards:{},packs:0,pkSeen:0})}
const Cloud={t:null,
 data(){const o={};CLIENT.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});o.wrong=(S.wrong||[]).slice(-300);o.log=(S.log||[]).slice(0,20).map(r=>({questId:String(r.questId),submittedAt:String(r.submittedAt||'')}));const j=JSON.parse(JSON.stringify(o));j.seen=F.serverTimestamp();return j},
 save(){clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),2500)},
 flush(){clearTimeout(this.t);this.t=null;if(ROLE!=='student'||!S)return Promise.resolve();try{return F.setDoc(D('saves',ME.uid),this.data()).catch(e=>console.warn('save',e))}catch(e){console.warn('save',e);return Promise.resolve()}},
 apply(p){P=normP(p);const before=S.xp||0;
  ['xp','stat','unit','m','clear','tries'].forEach(k=>S[k]=P[k]);
  if(!S.daily||S.daily.d!==today())S.daily={d:today(),x:0,att:0};S.daily.x=P.dx.d===today()?P.dx.x:0;
  const got=ecoView(started);
  Object.values(P.results||{}).forEach(r=>{if(r&&WAIT[r.sid]){const f=WAIT[r.sid];delete WAIT[r.sid];f(r)}});
  return{gain:S.xp-before,got}}};
// 답안 제출: 학생 기기가 하는 유일한 '기록' 일. 점수와 XP는 정하지 않는다
async function send(questId,answers,submittedAt){
 if(ROLE!=='student'){toast('교사 계정은 체험용이라 제출이 기록되지 않아요. 시험용 학생 계정으로 확인해 주세요');return null}
 const a=JSON.stringify(answers==null?{}:answers);if(a.length>20000){toast('답안이 너무 길어요');return null}
 const at=submittedAt||new Date().toISOString(),ref=F.doc(COL('submissions'));
 try{await F.setDoc(ref,{uid:ME.uid,code:S.me.code,cls:S.me.cls,questId:String(questId).slice(0,40),answers:a,submittedAt:String(at).slice(0,40),serverAt:F.serverTimestamp(),graded:false});
  S.log.unshift({questId,gameCode:S.me.code,answers,submittedAt:at});S.log=S.log.slice(0,20);save();return ref.id}
 catch(e){console.warn(e);toast('제출하지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요');return null}}
// 몬스터 사냥 답은 5개씩 묶어 보낸다(무료 요금제의 하루 쓰기 한도 절약)
function queueMon(pid,x){if(ROLE!=='student')return;(MONQ[pid]=MONQ[pid]||[]).push(x);if(MONQ[pid].length>=5)flushMon()}
function flushMon(){if(ROLE!=='student')return;const q=MONQ;MONQ={};Object.entries(q).forEach(([pid,list])=>{if(list.length)send(pid+'-mon',{list})})}
const Server={mastery(c,ok){const r=S.m[c]||(S.m[c]={c:0,n:0});r.n++;if(ok)r.c++}}; // 화면 즉시 반영용. 진짜 값은 채점기가 덮어쓴다

/* ---- 교사 기기에서만 도는 채점기 ---- */
const dayOf=d=>{const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
// 별도 HTML 활동지가 iframe이나 새 창에서 결과를 보내면 같은 통로로 받는다
window.addEventListener('message',e=>{const d=e.data;if(d&&d.type==='sci-rpg:result'&&d.questId&&ROLE==='student'){send(String(d.questId),d.answers||{},d.submittedAt).then(id=>{if(id)toast('활동지 결과 접수 · 채점 후 XP 반영')})}});
