/* teacher/teacher.js — 교사 모드 화면: 수업 진행·학생·계정·기록 내보내기·백업, 닉네임 승인, 오개념 신호
   선생님이 로그인할 때만 불러온다(학생 태블릿에는 내려가지 않음). 순서: teacher.js → workshop.js → grader.js
   고칠 때: game/online/README.md '파일 구조' 참고 */
const AUTO=['베가','리겔','시리우스','알타이르','데네브','카펠라','스피카','폴룩스','레굴루스','미라','미모사','두베','카스토르','안타레스'];
// 교사: 닉네임 승인·반려
async function nickDecide(r,ok){let name='';await F.runTransaction(F.db,async tx=>{const pref=D('progress',r.uid),ps=await tx.get(pref);const P=normP(ps.exists()?ps.data():null);const q=P.nreq;if(!q)throw new Error('이미 처리된 신청이에요');
  if(ok){if(!P.w)throw new Error('지갑이 아직 없어요');if(q.kind==='change'){if(!P.w.nh)throw new Error('변경권이 없어 승인할 수 없어요');P.w.nh--}P.w.ns=1;name=q.name;tx.update(D('players',r.uid),{nick:q.name})}
  P.nreq=null;tx.set(pref,P)});return name}
async function nickRevert(r){await F.runTransaction(F.db,async tx=>{const pref=D('progress',r.uid),ps=await tx.get(pref);const P=normP(ps.exists()?ps.data():null);if(P.w)P.w.ns=0;P.nreq=null;tx.set(pref,P);tx.update(D('players',r.uid),{nick:r.autoNick||r.nick})})}
function nickPanel(ros){const L=ros.map((r,i)=>[r,i]).filter(([r])=>r.p.nreq);
 return`<h3 style="margin-top:16px">닉네임 승인</h3><p class="sm mut">학생 화면과 채점기가 금칙어·길이를 먼저 검사한다. 실명이나 친구 이름인지 보고 승인한다. 변경은 변경권이 있어야 승인된다.</p>
 ${L.length?`<table>${L.map(([r,i])=>`<tr><td class="nw">${esc(r.code)}</td><td>${esc(r.nick||'')} → <b>${esc(r.p.nreq.name)}</b> <span class="tag">${r.p.nreq.kind==='set'?'첫 설정':'변경권'}</span></td><td style="text-align:right" class="nw"><button data-na="${i}">승인</button> <button data-nr="${i}">반려</button></td></tr>`).join('')}</table>`:'<p class="sm">승인을 기다리는 닉네임이 없다.</p>'}
 ${ros.some(r=>r.nick&&r.nick!==r.autoNick)?`<details style="margin-top:8px"><summary class="sm">정한 닉네임을 자동 닉네임으로 되돌리기</summary><table>${ros.map((r,i)=>r.nick&&r.nick!==r.autoNick?`<tr><td class="nw">${esc(r.code)}</td><td>${esc(r.nick)}</td><td style="text-align:right"><button data-nv="${i}">되돌리기</button></td></tr>`:'').join('')}</table></details>`:''}`}
function bindNickPanel(ros){
 document.querySelectorAll('[data-na],[data-nr]').forEach(b=>b.onclick=async()=>{const ok=b.dataset.na!=null,r=ros[+(ok?b.dataset.na:b.dataset.nr)];
  if(ok&&ros.some(x=>x.uid!==r.uid&&x.nick===r.p.nreq.name))return toast('같은 반에 이미 있는 닉네임이에요. 반려해 주세요');
  b.disabled=true;try{await nickDecide(r,ok);toast(r.code+(ok?' 닉네임 승인':' 닉네임 반려'));loadClass()}catch(e){toast('실패: '+(e.code||e.message));b.disabled=false}});
 document.querySelectorAll('[data-nv]').forEach(b=>b.onclick=async()=>{const r=ros[+b.dataset.nv];b.disabled=true;try{await nickRevert(r);toast(r.code+' 자동 닉네임으로 되돌림');loadClass()}catch(e){toast('실패: '+(e.code||e.message));b.disabled=false}})}
// 교사 학급 현황: 확신했는데 틀린 몬스터 문제(오개념 신호)
function funReport(ros){const A={};(ros||[]).forEach(r=>Object.entries(r.p.cf||{}).forEach(([k,v])=>{if(!v||!v.w)return;const a=A[k]||(A[k]={s:0,w:0,n:0,p:{}});a.s++;a.w+=v.w;a.n+=v.n;Object.entries(v.p||{}).forEach(([c,m])=>a.p[c]=(a.p[c]||0)+m)}));
 const L=Object.entries(A).sort((x,y)=>(y[1].s-x[1].s)||(y[1].w-x[1].w)).slice(0,6);
 const row=([k,a])=>{const i=k.indexOf('|'),pl=k.slice(0,i),key=k.slice(i+1);if(pl==='E')return evSignalRow(key,a);if(pl==='B'){const f=FIX.find(x=>x.id===key);return`<tr><td class="nw sm">보스전</td><td>${f?esc('"'+f.s.join(' ')+'"'):esc(key)}${f?`<div class="sm mut">바른 설명: ${esc(f.f[0])} · 틀린 곳을 못 찾음 ${a.p['위치']||0}회 · 찾았지만 못 고침 ${a.p['고침']||0}회</div>`:''}</td><td class="nw" style="text-align:right">${a.s}명<div class="sm mut">${a.w}회</div></td></tr>`}const bank=BANK[pl]||[],it=key[0]==='#'?bank[+key.slice(1)]:bank.find(b=>b.id===key),place=(PLACES.find(p=>p.id===pl)||{}).n||pl;
  const top=Object.entries(a.p).sort((x,y)=>y[1]-x[1])[0],wr=it&&top?it.ch[+top[0]]:'';
  return`<tr><td class="nw sm">${esc(place)}</td><td>${it?esc(it.q):'<span class="mut">(지금은 출제되지 않은 문제 '+esc(key)+')</span>'}${wr?`<div class="sm mut">많이 고른 오답: <b class="no">${esc(wr)}</b> · 정답: ${esc(it.ch[it.a])}</div>`:''}</td><td class="nw" style="text-align:right">${a.s}명<div class="sm mut">${a.w}회</div></td></tr>`};
 return`<div class="card" style="margin-top:16px"><h3>오개념 신호 · 확신 오답, 보스 설명 고치기, 근거 빈칸</h3><p class="sm mut" style="margin:4px 0 8px">학생이 몬스터 사냥에서 '확신해요'를 누르고 틀린 문제와, 보스전에서 보스의 틀린 설명을 고치지 못한 문제, 메인 퀘스트 근거 빈칸에서 결론은 맞혔지만 근거를 틀린 문제다. 학생 수가 많은 순. 다음 수업 시작에 짚어 줄 후보로 쓴다. 사냥 답은 5개씩 모아 보내서 조금 늦게 잡힌다.</p>
 ${L.length?`<div class="scroll"><table><tr><th>장소</th><th>문제</th><th style="text-align:right">학생</th></tr>${L.map(row).join('')}</table></div>`:'<p class="sm">아직 모인 신호가 없다.</p>'}</div>`}
let ROSTER={},ISSUED='';
const nameOf=c=>ROSTER[c]?ROSTER[c].sn+' '+ROSTER[c].name:'';
const clean=v=>String(v==null?'':v).replace(/[\t\r\n]+/g,' ');
const stamp=iso=>{const d=new Date(iso);if(isNaN(d))return clean(iso);const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const placeOf=q=>PLACES.find(p=>String(q).startsWith(p.id));
const kindOf=q=>/-exp$/.test(q)?'보고서':/-mon$/.test(q)?'몬스터':/-B$|-F$/.test(q)?'보스전':q==='item-use'?'아이템 사용':MAIN[q]?'메인 퀘스트':'기타';
function copyText(t,el){const ok=()=>toast('복사됨. 시트의 A1 칸에 붙여 넣으세요'),no=()=>{if(el){el.focus();el.select()}toast('자동 복사가 막혔다. 선택된 글을 Ctrl+C로 복사하세요')};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}}
/* ---- 교사 모드 (실제 서버 자료) ---- */
const CLASSES=['2-1','2-2','2-3','2-4','2-5','2-6','2-7'];
const TT=[['lesson','수업 진행'],['students','학생·계정'],['records','기록 내보내기'],['backup','백업·정리'],['workshop','문제 공방']];
const T={tab:'lesson',cls:'2-1',ros:null,rev:[],gr:[],busy:0,issued:[],issMsg:'',ex:'',open:{},backupAt:'',note:'',delMsg:''};
window.addEventListener('beforeunload',e=>{if(T.issued.some(r=>r.done&&!r.copied)){e.preventDefault();e.returnValue=''}});
const newPw=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=new Uint32Array(8);crypto.getRandomValues(b);return Array.from(b,x=>A[x%A.length]).join('')};
function issuer(){const a2=F.getApps().find(x=>x.name==='issuer')||F.initializeApp(FB_CFG,'issuer');if(!ISS_AUTH){ISS_AUTH=F.initializeAuth(a2,{persistence:F.inMemoryPersistence});if(window.FB_EMU)F.connectAuthEmulator(ISS_AUTH,'http://127.0.0.1:9099',{disableWarnings:true})}return ISS_AUTH}
const ago=ts=>{if(!ts||!ts.toDate)return'';const d=ts.toDate(),m=Math.round((Date.now()-d)/60000);return m<1?'방금':m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':dayOf(d)};
async function loadClass(){T.busy=1;if(view==='teacher')render();try{
 const ps=await F.getDocs(F.query(COL('players'),F.where('cls','==',T.cls)));
 T.ros=(await Promise.all(ps.docs.map(async d=>{const [pr,sv]=await Promise.all([F.getDoc(D('progress',d.id)),F.getDoc(D('saves',d.id))]);return Object.assign({uid:d.id},d.data(),{p:normP(pr.exists()?pr.data():null),seen:sv.exists()?sv.data().seen:null})}))).sort((a,b)=>a.code.localeCompare(b.code));
 const cd=await F.getDoc(D('classes',T.cls));T.open=cd.exists()&&cd.data().open||{};
 const rv=await F.getDocs(F.query(COL('submissions'),F.where('needsReview','==',true)));T.rev=rv.docs.map(d=>Object.assign({id:d.id},d.data())).filter(x=>x.cls===T.cls);
 const g=await F.getDocs(F.query(COL('grants'),F.where('cls','==',T.cls)));T.gr=g.docs.map(d=>d.data()).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
}catch(e){toast('불러오기 실패: '+(e.code||e.message))}T.busy=0;if(view==='teacher')render()}
function paintGrader(){const e=$('grd');if(e)e.innerHTML=graderHTML(),bindGrader()}
function graderHTML(){const k=KEYS?Object.keys(KEYS).length:0;return`<div class="row" style="justify-content:space-between"><h3>자동 채점기</h3><span class="tag ${Grader.on?'m':'r'}">${Grader.on?'켜짐':'꺼짐'}</span></div>
 <p class="sm">학생이 낸 답안을 이 화면이 정답표와 비교해 채점하고 XP를 준다. <b>수업 중에는 이 교사 모드 창을 켜 두세요.</b> 꺼져 있을 때 낸 답안은 다음에 켤 때 한꺼번에 채점된다.</p>
 <p class="sm mut">채점한 답안 ${Grader.n}건 · 대기 ${Grader.q.length}건 · 정답표 ${k}개 퀘스트${Grader.last?' · '+esc(Grader.last):''}</p>
 <div class="row"><button id="gOn">${Grader.on?'채점기 끄기':'채점기 켜기'}</button><label class="sm" for="keyF">정답표 파일 올리기</label><input type="file" id="keyF" accept=".json,application/json" style="width:auto;min-height:0;flex:1 1 180px"></div>${k?'':'<p class="sm no" style="margin:8px 0 0">아직 정답표가 없다. teacher-only 폴더의 answer-keys.json을 올려 주세요. 올리기 전에 낸 메인 퀘스트 답안은 기다렸다가 채점된다.</p>'}`}
function bindGrader(){const b=$('gOn');if(b)b.onclick=()=>Grader.on?Grader.stop():Grader.start();const f=$('keyF');if(f)f.onchange=()=>{if(f.files[0])uploadKeys(f.files[0])}}
function newCodes(cls,n){ // n명분 코드
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=k=>{const b=new Uint32Array(k);crypto.getRandomValues(b);return Array.from(b,x=>A[x%A.length]).join('')};
 return Array.from({length:n},()=>({code:r(4)+'-'+r(4),cls,pw:r(8),done:0,err:''}))}
const issuedTSV=()=>['게임코드\t반\t초기비밀번호\t학번\t이름'].concat(T.issued.filter(r=>r.done).map(r=>[r.code,r.cls,r.pw,'',''].join('\t'))).join('\n');
async function createAccounts(){const rows=T.issued.filter(r=>!r.done);if(!rows.length)return;issuer();
 let i=0;for(const r of rows){i++;T.issMsg=`계정 만드는 중 ${i}/${rows.length}…`;const m=$('issM');if(m)m.textContent=T.issMsg;
  try{if(!r.uid){const cr=await F.createUserWithEmailAndPassword(ISS_AUTH,codeMail(r.code),r.pw);r.uid=cr.user.uid;await F.signOut(ISS_AUTH)}
   const auto=pick(AUTO)+'-'+(10+Math.floor(Math.random()*90)),guild=GUILDS[Math.floor(Math.random()*GUILDS.length)];
   await F.setDoc(D('players',r.uid),{code:r.code,cls:r.cls,nick:auto,autoNick:auto,guild,createdAt:F.serverTimestamp()});
   await F.setDoc(D('progress',r.uid),PROG0());r.done=1;r.err=''}
  catch(e){r.err=e.code||e.message;if(/too-many-requests|network/.test(r.err)){T.issMsg='한 시간에 만들 수 있는 수(약 100명)에 걸렸어요. 지금까지 만든 명단을 먼저 ③으로 복사해 두고, 한 시간 뒤 이 창에서 ②를 다시 누르면 남은 계정부터 이어서 만든다. (창을 닫으면 남은 코드는 새로 만들면 된다)';render();return}}}
 const bad=T.issued.filter(r=>!r.done).length;T.issMsg=bad?`${bad}명은 만들지 못했어요. 다시 누르면 이어서 만든다.`:'모두 만들었어요. 명단을 복사해 시트에 붙여 넣으세요.';loadClass()}
async function giveItem(r,k,why){await F.runTransaction(F.db,async tx=>{const pref=D('progress',r.uid),ps=await tx.get(pref);const P=normP(ps.exists()?ps.data():null);P.rw.items.push({k,at:today(),why});XPN(P,XP.part,'inq',0,today());tx.set(pref,P)});
 await F.addDoc(COL('grants'),{uid:r.uid,code:r.code,cls:r.cls,at:today(),unit:'별과 우주',item:ITEMS[k],why,serverAt:F.serverTimestamp()})}
async function reviewOk(id){await F.runTransaction(F.db,async tx=>{const sref=D('submissions',id),s=await tx.get(sref);if(!s.exists()||!s.data().needsReview)return;const pref=D('progress',s.data().uid),ps=await tx.get(pref);const P=normP(ps.exists()?ps.data():null);XPN(P,XP.reportOk,'inq',0,today());tx.set(pref,P);tx.update(sref,{needsReview:false,reviewedAt:F.serverTimestamp()})})}
async function answersTSV(){const sn=await F.getDocs(F.query(COL('submissions'),F.where('cls','==',T.cls)));const rows=sn.docs.map(d=>d.data()).filter(r=>!ECO_Q.includes(r.questId)).sort((a,b)=>String(a.submittedAt).localeCompare(String(b.submittedAt)));
 const h=['게임코드','반','기록종류','퀘스트ID','소단원','성취기준','제출시각','점수','통과','답안'];
 return[h.join('\t')].concat(rows.map(r=>{const p=placeOf(r.questId);return[r.code,r.cls,kindOf(r.questId),r.questId,p?p.s:'',p&&p.std?p.std:'',stamp(r.submittedAt),r.score==null?'':r.score,r.ok==null?'':(r.ok?'O':'X'),r.answers].map(clean).join('\t')})).join('\n')}
const notesTSV=()=>['날짜\t게임코드\t단원\t종류\t내용'].concat(T.gr.map(g=>[g.at,g.code,g.unit,g.item,g.why].map(clean).join('\t'))).join('\n');
async function setOpen(ids,val,all){const cls=all?CLASSES:[T.cls];const b=F.writeBatch(F.db);cls.forEach(c=>{const o={};ids.forEach(id=>o[id]=val);b.set(D('classes',c),{open:o},{merge:true})});await b.commit()}
async function resetPw(r){const cd=await F.getDoc(D('codes',r.code));const n=(cd.exists()&&cd.data().r||0)+1,pw=newPw(),au=issuer();
 const cr=await F.createUserWithEmailAndPassword(au,codeMail(r.code,n),pw);const nu=cr.user.uid;await F.signOut(au);
 const got=await Promise.all(['players','progress','saves'].map(c=>F.getDoc(D(c,r.uid))));const b=F.writeBatch(F.db);
 got.forEach((d,i)=>{const c=['players','progress','saves'][i];if(d.exists())b.set(D(c,nu),d.data());b.delete(D(c,r.uid))});b.set(D('codes',r.code),{r:n});await b.commit();return pw}
async function delQuery(q){let n=0;for(;;){const sn=await F.getDocs(F.query(q,F.limit(400)));if(sn.empty)return n;const b=F.writeBatch(F.db);sn.docs.forEach(d=>b.delete(d.ref));await b.commit();n+=sn.size}}
async function delStudent(r){const b=F.writeBatch(F.db);['players','progress','saves'].forEach(c=>b.delete(D(c,r.uid)));b.delete(D('codes',r.code));await b.commit();await delQuery(F.query(COL('submissions'),F.where('uid','==',r.uid)));await delQuery(F.query(COL('grants'),F.where('uid','==',r.uid)))}
async function backupAll(){const out={app:'science-rpg',made:new Date().toISOString(),data:{}};
 for(const c of ['players','progress','saves','submissions','grants','classes','codes','keys','config','bank','sources','content']){const sn=await F.getDocs(COL(c));out.data[c]={};sn.forEach(d=>{out.data[c][d.id]=d.data()})}
 const txt=JSON.stringify(out,(k,v)=>v&&typeof v==='object'&&typeof v.toDate==='function'?v.toDate().toISOString():v);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download='science-rpg-backup-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
 await F.setDoc(D('config','backup'),{at:today()});T.backupAt=today();return Object.values(out.data).reduce((s,o)=>s+Object.keys(o).length,0)}
async function yearEnd(grade){const cls=CLASSES.filter(c=>c.startsWith(grade+'-'));let n=0;
 const ps=await F.getDocs(F.query(COL('players'),F.where('cls','in',cls)));
 for(let i=0;i<ps.docs.length;i+=100){const b=F.writeBatch(F.db);ps.docs.slice(i,i+100).forEach(d=>{['players','progress','saves'].forEach(c=>b.delete(D(c,d.id)));b.delete(D('codes',d.data().code))});await b.commit()}
 n+=ps.size;await delQuery(F.query(COL('submissions'),F.where('cls','in',cls)));await delQuery(F.query(COL('grants'),F.where('cls','in',cls)));
 const b=F.writeBatch(F.db);cls.forEach(c=>b.delete(D('classes',c)));await b.commit();return n}
function vTeacher(){if(ROLE!=='teacher'){location.hash='lobby';return}const linked=Object.keys(ROSTER).length,ros=T.ros||[];
 const done=r=>PLACES.filter(p=>r.p.clear[p.id]).length,revN=uid=>T.rev.filter(x=>x.uid===uid).length;
 $('view').innerHTML=`<section class="band"><div class="row" style="justify-content:space-between"><h1>교사 모드</h1><span class="row"><select id="cls" style="width:auto">${CLASSES.map(c=>`<option value="${c}" ${T.cls===c?'selected':''}>${c.replace('-','학년 ')}반</option>`).join('')}</select><button id="lo2">로그아웃</button></span></div>
 <p class="sm mut">${esc(ME.email||'')} 로 로그인함. 이 계정으로 게임 화면을 둘러보는 것은 체험용이라 기록되지 않는다.</p>
 ${(()=>{const d=T.backupAt?Math.round((Date.now()-new Date(T.backupAt+'T00:00:00'))/864e5):null;return d===null||d>=7?`<div class="card" style="margin-top:12px;border-color:var(--red)"><div class="row" style="justify-content:space-between"><span><b>백업할 때가 됐어요.</b> <span class="sm mut">${d===null?'아직 한 번도 백업하지 않았다.':'마지막 백업 '+esc(T.backupAt)+' ('+d+'일 전)'}</span></span><button class="go" id="bk1">지금 백업 내려받기</button></div></div>`:''})()}
 <div class="row ttab" role="tablist" style="margin-top:14px">${TT.map(([k,t])=>`<button role="tab" aria-selected="${T.tab===k}" class="${T.tab===k?'go':''}" data-tt="${k}">${t}</button>`).join('')}</div>
 ${T.tab==='lesson'?` <div class="card" style="margin-top:16px" id="grd">${graderHTML()}</div>
 <div class="grid2" style="margin-top:16px"><div class="card"><h3>장소 열기 · ${esc(T.cls)}</h3><p class="sm mut" style="margin:4px 0 8px">학생은 선생님이 연 장소에만 들어갈 수 있다. 수업 진도에 맞춰 하나씩 연다. 한 번 클리어한 장소는 닫아도 기록이 남는다.</p>
 <table>${PLACES.map(p=>`<tr><td><b>${esc(p.n)}</b> <span class="sm mut">${esc(p.s)}</span></td><td style="text-align:right" class="nw"><span class="tag ${T.open[p.id]?'m':''}">${T.open[p.id]?'열림':'닫힘'}</span> <button class="tbtn" data-op="${esc(p.id)}">${T.open[p.id]?'닫기':'열기'}</button></td></tr>`).join('')}</table>
 <div class="row" style="margin-top:8px"><button id="opAll">이 반 설정을 2학년 모든 반에 똑같이</button></div>
</div>
 <div class="card"><h3>보고서 서술형 확인</h3>${T.rev.length?T.rev.map(x=>{let a={};try{a=JSON.parse(x.answers)}catch(e){}return`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row" style="justify-content:space-between"><span class="sm">${esc(x.code)}${nameOf(x.code)?' ('+esc(nameOf(x.code))+')':''} · ${esc(x.questId)} · ${esc(stamp(x.submittedAt))}</span><button data-ok="${esc(x.id)}">확인 +${XP.reportOk} XP</button></div><p class="sm mut" style="margin:4px 0 0">${esc(a.conclusion||x.answers.slice(0,200))}</p></div>`}).join(''):'<p class="sm mut">확인할 답안이 없다.</p>'}
</div></div>
 <div class="grid2" style="margin-top:16px"><div class="card"><h3>질문·대답 아이템 지급</h3>${ros.length?`<label class="sm mut" for="gw">학생</label><select id="gw">${ros.map((r,i)=>`<option value="${i}">${esc(r.code)} ${esc(nameOf(r.code)||r.nick||'')}</option>`).join('')}</select><label class="sm mut" for="gi">아이템</label><select id="gi">${['hint','ext','tool','seat'].map(k=>`<option value="${k}">${ITEMS[k]}</option>`).join('')}</select><label class="sm mut" for="gr">지급 사유 한 줄 (세특 근거)</label><input id="gr" maxlength="120" placeholder="예: 겉보기 등급과 절대 등급 차이를 질문함"><p class="sm mut" style="margin:6px 0 0">사유에는 이름을 쓰지 않는다. 서버에는 게임 코드와 함께 저장된다.</p><button class="go" id="give" style="margin-top:10px;width:100%">지급 (+${XP.part} XP)</button>`:'<p class="sm mut">학급 계정이 있어야 지급할 수 있다.</p>'}
</div><div class="card"><h3>세특 근거 기록</h3>${T.gr.length?`<div class="scroll"><table><tr><th>날짜</th><th>학생</th><th>내용</th></tr>${T.gr.slice(0,8).map(g=>`<tr><td class="nw">${esc(g.at)}</td><td class="nw">${esc(nameOf(g.code)||g.code)}</td><td>${esc(g.item)}: ${esc(g.why)}</td></tr>`).join('')}</table></div>`:'<p class="sm mut">아직 기록이 없다.</p>'}
</div></div>`:''}
 ${T.tab==='students'?`<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3>학급 현황 · ${esc(T.cls)}</h3><span class="row"><span class="tag ${linked?'m':''}">${linked?'명단 연결됨 '+linked+'명':'코드로 표시 중'}</span><button id="rl" ${T.busy?'disabled':''}>${T.busy?'불러오는 중…':'새로 고침'}</button></span></div>
 ${T.ros&&!ros.length?'<p class="sm mut">이 반에는 아직 계정이 없다. 아래 계정 발급에서 만든다.</p>':''}<div class="scroll"><table><tr><th>게임 코드</th><th>닉네임</th><th>${linked?'학번·이름':''}</th><th>Lv</th><th>XP</th><th>클리어</th><th>보스 참여</th><th>서술형</th><th>최근 접속</th><th></th></tr>${ros.map((r,i)=>`<tr><td class="nw">${esc(r.code)}</td><td>${esc(r.nick||'')}</td><td>${esc(nameOf(r.code))}</td><td>${lvl(r.p.xp).L}</td><td class="nw">${r.p.xp}</td><td>${done(r)}/9</td><td class="nw">${r.p.bp?`<span class="${r.p.bp.last<BOSS_MIN?'no':''}">${r.p.bp.last}문제</span>`:'-'}</td><td>${revN(r.uid)?`<span class="no">${revN(r.uid)}</span>`:'0'}</td><td class="nw sm ${r.seen?'':'no'}">${r.seen?esc(ago(r.seen)):'접속 없음'}</td><td class="nw"><button class="tbtn" data-rp="${i}">비번 초기화</button> <button class="tbtn" data-del="${i}">삭제</button></td></tr>`).join('')}</table></div>
 ${T.note?`<div class="card sm" style="margin-top:10px;border-color:var(--gold)">${T.note}</div>`:''}
 <p class="sm mut" style="margin:8px 0 0">'접속 없음'은 계정을 받고 한 번도 들어오지 않은 학생이다. 로그인이 안 된다는 학생은 게임 코드를 확인하고, 그래도 안 되면 비번 초기화로 새 비밀번호를 준다(게임 코드와 기록은 그대로).</p>
</div>
 ${funReport(ros)}
 <div class="grid2" style="margin-top:16px"><div class="card"><h3>계정 발급 (여러 반 한꺼번에)</h3><p class="sm mut" style="margin:4px 0 8px">① 인원수를 넣고 코드 만들기 → ② 서버에 계정 만들기 → ③ 명단 복사해 시트 '명단' 탭에 붙여 넣고 학번·이름 채우기. 비밀번호 칸은 학생에게 나눠 준 다음 지운다. 한 시간에 약 100명까지 만들 수 있어, 100명이 넘으면 중간에 멈추고 한 시간 뒤 이어서 만든다.</p>
 <div class="grid3" style="gap:8px">${CLASSES.map(c=>`<label class="sm" style="display:flex;align-items:center;gap:6px">${c}반<input class="bulk" data-c="${c}" type="number" min="0" max="35" placeholder="0" style="width:5em"></label>`).join('')}</div>
 <div class="row" style="margin-top:8px"><button id="iss">① 코드 만들기</button>${T.issued.length?`<button class="go" id="mk" ${T.issued.every(r=>r.done)?'disabled':''}>② 서버에 계정 만들기 (${T.issued.filter(r=>!r.done).length}명)</button>`:''}</div>
 <p class="sm" id="issM" style="margin:8px 0 0">${esc(T.issMsg)}</p>
 ${T.issued.length?`<div class="scroll" style="max-height:220px;margin-top:8px"><table><tr><th>게임 코드</th><th>반</th><th>초기 비밀번호</th><th>상태</th></tr>${T.issued.map(r=>`<tr><td class="nw">${esc(r.code)}</td><td>${esc(r.cls)}</td><td class="nw">${esc(r.pw)}</td><td class="sm ${r.done?'ok':r.err?'no':'mut'}">${r.done?'만듦':r.err?esc(r.err):'대기'}</td></tr>`).join('')}</table></div><textarea id="issT" rows="3" readonly style="margin-top:8px;font-size:13px">${esc(issuedTSV())}</textarea><button id="issC" style="margin-top:8px" ${T.issued.some(r=>r.done)?'':'disabled'}>③ 만든 계정 명단 복사</button>`:''}</div>
 <div class="card"><h3>명단 연결 (이 화면에서만)</h3><p class="sm mut" style="margin:4px 0 8px">선생님 시트에서 <b>게임코드, 학번, 이름</b> 세 칸을 복사해 붙여 넣는다. 비밀번호 칸은 넣지 않는다.</p><textarea id="rost" rows="3" placeholder="K7Q2-M4XP	20315	홍길동"></textarea><div class="row" style="margin-top:8px"><button id="link">이름 보기</button><button id="unlink" ${linked?'':'disabled'}>지우기</button></div> ${nickPanel(ros)}
</div></div> <div class="card" style="margin-top:16px"><h3>개인정보는 어디에 있나</h3><div class="grid3" style="margin-top:8px"><div><b>게임 서버(Firebase)</b><p class="sm mut" style="margin:4px 0 0">게임 코드, 반, 닉네임, 답안, 게임 기록. 이름과 학번은 없다. 비밀번호는 Firebase 인증이 따로 보관한다.</p></div><div><b>선생님 시트(교육청 Workspace)</b><p class="sm mut" style="margin:4px 0 0">게임 코드 ↔ 학번·이름 명단. 내보낸 답안도 이 시트에서 코드로 이름을 붙인다.</p></div><div><b>이 화면</b><p class="sm mut" style="margin:4px 0 0">명단을 붙여 넣으면 이름을 화면에만 잠시 보여 준다. 서버와 브라우저 저장소에 남지 않고, 새로 고치면 사라진다.</p></div></div></div>
`:''}
 ${T.tab==='records'?`<div class="card" style="margin-top:16px"><h3>답안·세특 근거 내보내기 · ${esc(T.cls)}</h3><p class="sm">복사한 뒤 선생님 시트의 새 탭 A1 칸에 붙여 넣으면 칸이 나뉘어 들어간다.</p>
 <div class="row"><button class="go" id="exA">답안 기록 복사</button><button id="exN">세특 근거 복사 (${T.gr.length}건)</button></div>${T.ex?`<textarea id="exT" rows="3" readonly style="margin-top:8px;font-size:13px">${esc(T.ex)}</textarea>`:''}
 <p class="sm" style="margin:14px 0 4px"><b>시트에서 이름 붙이기</b> · 명단 탭(A 게임코드, B 반, C 초기비밀번호, D 학번, E 이름)이 있을 때 답안 탭의 빈 열에:</p><pre id="fx">학번: =XLOOKUP(A2, 명단!A:A, 명단!D:D, "")
이름: =XLOOKUP(A2, 명단!A:A, 명단!E:E, "")</pre>
 <h3 style="margin-top:16px">활동지 결과 형식</h3><p class="sm">모든 HTML 활동지는 같은 형식으로 결과를 보낸다. 게임 코드와 반은 활동지가 보내지 않고, 로그인 정보로 붙는다.</p><pre id="spec">window.parent.postMessage({type:'sci-rpg:result', questId:'8-1-01-exp', answers:{...}, submittedAt:new Date().toISOString()}, '*')</pre><button id="cp">연결 규격 복사</button></div>`:''}
 ${T.tab==='backup'?`<div class="grid2" style="margin-top:16px"><div class="card"><h3>백업</h3><p class="sm">서버의 모든 게임 기록(계정 정보, 답안, XP, 정답표)을 파일 하나로 내려받는다. <b>일주일에 한 번</b> 받아 교육청 구글 드라이브에 보관하세요. 이름·학번은 서버에 없으므로 파일에도 없다.</p><p class="sm mut">마지막 백업: ${T.backupAt?esc(T.backupAt):'없음'}</p><button class="go" id="bk2">전체 백업 내려받기</button></div>
 <div class="card"><h3>학년 말 정리</h3><p class="sm">한 학년의 모든 계정·답안·기록을 서버에서 지운다. <b>되돌릴 수 없다.</b> 지우기 직전에 백업 파일이 자동으로 내려받아진다. 세특 근거와 답안은 먼저 반별로 시트에 내보내 두세요.</p>
 <div class="row"><select id="yeG" style="width:auto"><option value="2">2학년</option></select><input id="yeC" placeholder="'2학년 삭제'라고 입력" style="flex:1 1 180px;width:auto"><button class="boss" id="yeGo">모두 지우기</button></div><p class="sm" id="yeM" style="margin:8px 0 0">${esc(T.delMsg)}</p></div></div>`:''}
 ${T.tab==='workshop'?'<div id="ws" style="margin-top:16px"></div>':''}</section>`;
 bindGrader();const $$=id=>$(id)||{};
 document.querySelectorAll('[data-tt]').forEach(x=>x.onclick=()=>{T.tab=x.dataset.tt;render()});
 $$('lo2').onclick=logout;bindNickPanel(ros);$$('cls').onchange=()=>{T.cls=$('cls').value;T.ros=null;T.rev=[];T.gr=[];T.ex='';T.note='';T.open={};loadClass()};$$('rl').onclick=loadClass;
 const gv=$('give');if(gv)gv.onclick=async()=>{const r=ros[+$('gw').value],k=$('gi').value,why=$('gr').value.trim();if(!why)return toast('지급 사유를 한 줄 적어 주세요');gv.disabled=true;try{await giveItem(r,k,why);toast(r.code+'에게 '+ITEMS[k]+' 지급');loadClass()}catch(e){toast('지급 실패: '+(e.code||e.message));gv.disabled=false}};
 document.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await reviewOk(b.dataset.ok);toast('서술형 확인 · +'+XP.reportOk+' XP');loadClass()}catch(e){toast('실패: '+(e.code||e.message));b.disabled=false}});
 document.querySelectorAll('[data-op]').forEach(b=>b.onclick=async()=>{const id=b.dataset.op,v=!T.open[id];b.disabled=true;try{await setOpen([id],v);T.open[id]=v;toast(v?'열었다':'닫았다');render()}catch(e){toast('실패: '+(e.code||e.message));b.disabled=false}});
 $$('opAll').onclick=async()=>{try{await setOpen(PLACES.map(p=>p.id),false,1);await setOpen(PLACES.filter(p=>T.open[p.id]).map(p=>p.id),true,1);toast('2학년 모든 반에 같은 설정을 적용했다')}catch(e){toast('실패: '+(e.code||e.message))}};
 document.querySelectorAll('[data-rp]').forEach(b=>b.onclick=async()=>{const r=ros[+b.dataset.rp];b.disabled=true;b.textContent='만드는 중…';try{const pw=await resetPw(r);T.note=`<b>${esc(r.code)}</b>의 새 비밀번호: <b style="font-size:18px;letter-spacing:.08em">${esc(pw)}</b> · 학생에게 알려 주고, 시트의 초기 비밀번호 칸도 바꿔 두세요. 게임 코드와 기록은 그대로다.`;loadClass()}catch(e){toast('초기화 실패: '+(e.code||e.message));b.disabled=false;b.textContent='비번 초기화'}});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const r=ros[+b.dataset.del];if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='한 번 더 누르면 삭제';return}b.disabled=true;try{await delStudent(r);T.note=`<b>${esc(r.code)}</b> 계정의 기록을 모두 지웠다. 이 코드로는 더 이상 들어올 수 없다.`;loadClass()}catch(e){toast('삭제 실패: '+(e.code||e.message));b.disabled=false}});
 [$('bk1'),$('bk2')].forEach(b=>{if(b)b.onclick=async()=>{b.disabled=true;b.textContent='모으는 중…';try{const n=await backupAll();toast('백업 파일을 내려받았다 ('+n+'개 기록)');render()}catch(e){toast('백업 실패: '+(e.code||e.message));b.disabled=false}}});
 $$('yeGo').onclick=async()=>{const g=$('yeG').value;if($('yeC').value.replace(/\s/g,'')!==g+'학년삭제')return toast("확인 칸에 '"+g+"학년 삭제'라고 입력해 주세요");const b=$('yeGo');b.disabled=true;try{T.delMsg='백업 받는 중…';$('yeM').textContent=T.delMsg;await backupAll();T.delMsg='지우는 중…';$('yeM').textContent=T.delMsg;const n=await yearEnd(g);T.delMsg=g+'학년 학생 '+n+'명의 기록을 지웠다. 마지막으로 Firebase 콘솔 Authentication에서 로그인 계정도 지워 주세요.';T.ros=null;loadClass()}catch(e){T.delMsg='중간에 실패: '+(e.code||e.message)+'. 다시 누르면 남은 것부터 지운다.';render()}};
 $$('link').onclick=()=>{const m={};$('rost').value.split(/\r?\n/).forEach(l=>{const p=l.split(/\t|,/).map(x=>x.trim());if(p.length>=3&&/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(p[0]))m[p[0]]={sn:p[1],name:p[2]}});const n=Object.keys(m).length;if(!n)return toast('게임코드, 학번, 이름 순서의 줄을 찾지 못했다');ROSTER=m;toast(n+'명 이름을 화면에만 표시');render()};
 $$('unlink').onclick=()=>{ROSTER={};render()};
 $$('iss').onclick=()=>{if(T.issued.some(r=>r.done&&!r.copied))return toast('만든 계정 명단을 먼저 ③으로 복사해 주세요');const rows=[];document.querySelectorAll('.bulk').forEach(i=>{const n=Math.max(0,Math.min(35,+i.value||0));if(n)rows.push(...newCodes(i.dataset.c,n))});if(!rows.length)return toast('반별 인원수를 넣어 주세요');T.issued=rows;T.issMsg='아직 서버에 만들지 않았다. ②를 눌러 주세요.';render()};
 const mk=$('mk');if(mk)mk.onclick=()=>{mk.disabled=true;$('iss').disabled=true;createAccounts()};
 const ic=$('issC');if(ic)ic.onclick=()=>{T.issued.forEach(r=>{if(r.done)r.copied=1});copyText(issuedTSV(),$('issT'))};
 $$('exA').onclick=async()=>{try{T.ex=await answersTSV();render();copyText(T.ex,$('exT'))}catch(e){toast('불러오기 실패: '+(e.code||e.message))}};
 $$('exN').onclick=()=>{T.ex=notesTSV();render();copyText(T.ex,$('exT'))};
 $$('cp').onclick=()=>copyText($('spec').textContent);if(T.tab==='workshop')wsMount()}
// 교사 학급 현황 '오개념 신호' 한 줄
function evSignalRow(key,a){const t=key.indexOf('~'),pl=key.slice(0,t),id=key.slice(t+1),it=(MAIN[pl]||[]).find(x=>x.id===id),place=(PLACES.find(p=>p.id===pl)||{}).n||pl;
 const top=Object.entries(a.p||{}).filter(([c])=>c!=='빈칸').sort((x,y)=>y[1]-x[1])[0],wr=it&&top?(it.ch||[])[+top[0]]:'';
 return`<tr><td class="nw sm">${esc(place)}<div class="mut">근거 빈칸</div></td><td>${it?esc(it.q):'<span class="mut">(지금은 출제되지 않은 문제 '+esc(id)+')</span>'}<div class="sm mut">결론은 맞혔지만 근거를 틀림${wr?` · 많이 고른 틀린 근거: <b class="no">${esc(wr)}</b>`:''}${(a.p||{})['빈칸']?` · 근거 빈칸을 비워 둠 ${a.p['빈칸']}회`:''}</div></td><td class="nw" style="text-align:right">${a.s}명<div class="sm mut">${a.w}회</div></td></tr>`}
