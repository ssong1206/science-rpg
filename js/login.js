/* js/login.js — 로그인: 학생 게임 코드·교사 이메일 로그인, 기록 불러오기, 교사용 파일 불러오기(loadTeacher)
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 교사용 파일: 선생님이 로그인할 때만 불러온다(학생 태블릿에는 내려가지 않음) ---- */
const VER=(document.currentScript&&document.currentScript.src.split('?v=')[1])||'';
const TEA_FILES=['teacher/teacher.js','teacher/workshop.js','teacher/grader.js'],TEA_OK={};let TEA_P=null;
function loadTeacher(){return TEA_P||(TEA_P=new Promise((ok,no)=>{const L=TEA_FILES.filter(f=>!TEA_OK[f]);let n=0,bad=0;if(!L.length)return ok();
 L.forEach(f=>{const s=document.createElement('script');s.src=f+(VER?'?v='+VER:'');s.async=false;
  s.onload=()=>{TEA_OK[f]=1;if(++n===L.length)bad?no(bad):ok()};
  s.onerror=()=>{bad=new Error('교사용 파일을 불러오지 못했어요('+f+')');if(++n===L.length)no(bad)};document.body.appendChild(s)})}).catch(e=>{TEA_P=null;throw e}))}
/* ---- 로그인 ---- */
const G={teacher:false};
function gateShow(err){$('gate').hidden=false;$('gWait').hidden=true;$('gForm').hidden=false;$('gSwap').hidden=false;$('gErr').textContent=err||'';$('gStu').hidden=G.teacher;$('gTea').hidden=!G.teacher;$('gSwap').textContent=G.teacher?'학생 로그인으로 돌아가기':'선생님 로그인';$('gMsg').textContent=G.teacher?'선생님 계정으로 들어가요':'게임 코드와 비밀번호로 들어와요'}
function gateWait(t,err){$('gate').hidden=false;$('gForm').hidden=true;$('gSwap').hidden=true;$('gWait').hidden=false;$('gWait').textContent=t;$('gErr').textContent=err||''}
async function boot(){gateWait('게임 서버에 연결하는 중…');
 $('gSwap').onclick=()=>{G.teacher=!G.teacher;gateShow()};
 $('gForm').onsubmit=async e=>{e.preventDefault();const pw=$('gPw').value;let mail;$('gErr').textContent='';
  if(G.teacher)mail=$('gMail').value.trim();else{const c=normCode($('gCode').value);if(!c){$('gErr').textContent='게임 코드는 영어·숫자 8자예요 (예: K7Q2-M4XP)';return}mail=codeMail(c)}
  if(!G.teacher){try{const cd=await F.getDoc(D('codes',normCode($('gCode').value)));if(cd.exists()&&cd.data().r)mail=codeMail($('gCode').value,cd.data().r)}catch(e){}}
  if(!mail||!pw){$('gErr').textContent='빈칸을 모두 채워 주세요';return}
  const go=$('gGo');go.disabled=true;go.textContent='확인 중…';
  try{await F.setPersistence(F.auth,G.teacher?F.browserLocalPersistence:F.browserSessionPersistence);await F.signInWithEmailAndPassword(F.auth,mail,pw);$('gPw').value=''}
  catch(er){$('gErr').textContent=er.code==='auth/too-many-requests'?'여러 번 틀려서 잠시 막혔어요. 몇 분 뒤 다시 해 주세요.':er.code==='auth/network-request-failed'?'인터넷 연결을 확인해 주세요.':(G.teacher?'이메일 또는 비밀번호가 맞지 않아요.':'게임 코드 또는 비밀번호가 맞지 않아요.')}
  finally{go.disabled=false;go.textContent='탐험 시작'}};
 try{await loadFB()}catch(e){console.warn(e);return gateWait('','게임 서버에 연결하지 못했어요. 인터넷 연결을 확인하고 새로 고쳐 주세요.')}
 F.onAuthStateChanged(F.auth,u=>{offs.forEach(f=>f());offs=[];if(typeof Grader!=='undefined')Grader.stop(1);started=false;if(!u){ME=null;ROLE=null;S=null;$('hud').innerHTML=$('view').innerHTML=$('nav').innerHTML='';$('sheet').classList.remove('on');gateShow();return}enter(u)})}
async function enter(u){gateWait('기록을 불러오는 중…');try{await loadContent();
 const pl=await F.getDoc(D('players',u.uid));
 if(pl.exists()){ME=u;ROLE='student';const sv=await F.getDoc(D('saves',u.uid));S=blank(pl.data());if(sv.exists())Object.assign(S,sv.data());S=fix(S);
  const pr=await F.getDoc(D('progress',u.uid));Cloud.apply(pr.exists()?pr.data():null);if(!P.w)send('init',{});
  offs.push(F.onSnapshot(D('progress',u.uid),d=>{if(!S)return;const r=Cloud.apply(d.exists()?d.data():null);if(!started)return;if(r.gain>0)toast('채점 반영 · +'+r.gain+' XP'+(r.got.length?' · '+r.got.join(', '):''));else if(r.got.length)toast('보상 도착: '+r.got.join(', '));if(view==='boss')chrome();else render()},e=>console.warn(e)));
  offs.push(F.onSnapshot(D('players',u.uid),d=>{if(!S||!d.exists())return;const x=d.data();S.me.nick=x.nick||S.me.nick;S.me.guild=x.guild||S.me.guild;if(started)chrome()},e=>console.warn(e)));
  offs.push(F.onSnapshot(D('classes',S.me.cls),d=>{if(!S)return;S.open=d.exists()&&d.data().open||{};if(started&&view!=='boss')render()},e=>console.warn(e)));
  try{const cd=await F.getDoc(D('classes',S.me.cls));S.open=cd.exists()&&cd.data().open||{}}catch(e){S.open={}}Cloud.save();psel=nextPlace();started=true;$('gate').hidden=true;if(location.hash==='#teacher')location.hash='lobby';route2();return}
 let tea=false;try{await F.getDoc(D('config','teacher'));tea=true}catch(e){}
 if(tea){await loadTeacher();ME=u;ROLE='teacher';S=fix(fresh());S.me.nick='선생님(체험)';started=true;$('gate').hidden=true;
  try{const cb=await F.getDoc(D('config','backup'));T.backupAt=cb.exists()?cb.data().at||'':''}catch(e){}
  if(location.hash!=='#teacher')location.hash='teacher';else route2();Grader.start();loadClass();return}
 await F.signOut(F.auth);gateShow('등록되지 않은 계정이에요. 선생님께 게임 코드를 확인해 주세요.')}
 catch(e){console.warn(e);gateShow('기록을 불러오지 못했어요 ('+(e.code||e.message)+'). 새로 고쳐 다시 해 주세요.')}}
async function logout(){flushMon();await Cloud.flush();location.hash='';await F.signOut(F.auth)}
