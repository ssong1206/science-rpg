/* teacher/grader.js — 자동 채점기(교사 화면이 켜져 있을 때만 돈다): 답안 채점, 경제 요청 처리, 카드팩 뽑기, 보스 참여 확인
   선생님이 로그인할 때만 불러온다(학생 태블릿에는 내려가지 않음). 순서: teacher.js → workshop.js → grader.js
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 경제 서버 검증 (4판, 2026-12-08) ----
   골드·재료·카드·카드팩·천장·닉네임 변경권·아이템은 progress 문서(선생님만 쓰기)에만 있다.
   학생 기기는 '요청'(submissions에 att, shop-pack, shop-nick, nick-req, item-use, init)만 보낸다.
   선생님 화면의 자동 채점기가 요청을 검사해 처리한다. 카드팩 결과(확률·천장·중복 전환)도 채점기가 정한다.
   학생 기기는 받은 팩을 '뒤집어 보기'만 한다(saves.pkSeen: 어디까지 열어 봤는지). */
const ECO_Q=['init','att','shop-pack','shop-nick','nick-req','item-use'];
const W0=()=>({gold:0,mats:0,pity:0,pd:{d:'',n:0},nb:0,nh:0,ns:0,att:'',pkN:0});
function nickBad(t){t=String(t||'').trim();const low=t.toLowerCase();
 if(t.length<2||t.length>8)return'2~8자로 지어 주세요';
 if(!/^[가-힣A-Za-z0-9]+$/.test(t))return'한글, 영문, 숫자만 쓸 수 있어요';
 if(/\d{4,}/.test(t))return'숫자는 3자리까지만 쓸 수 있어요 (학번 금지)';
 if(BAN.some(w=>low.includes(w.toLowerCase())))return'쓸 수 없는 낱말이 들어 있어요';return''}
// 채점기(선생님 기기)에서만 부른다: 카드팩 한 개를 뽑아 progress에 넣는다
function rollPack(P,day,why){const w=P.w;w.pity++;const res=[];
 for(let i=0;i<PACK.size;i++){let r=rollRar();if(i===PACK.size-1&&w.pity>=PACK.pity&&!res.some(x=>x.r==='전설'))r='전설';res.push(pick(CARDS.filter(k=>k.r===r)))}
 if(res.some(k=>k.r==='전설'))w.pity=0;
 const c=res.map(k=>{const d=P.cards[k.id]?1:0;P.cards[k.id]=(P.cards[k.id]||0)+1;if(d){w.gold+=DUP[k.r].g;w.mats+=DUP[k.r].m}return{id:k.id,d}});
 const pk={n:++w.pkN,at:day,why,c};if(!P.set8&&CARDS.every(k=>P.cards[k.id])){P.set8=1;pk.done=1}
 P.pk=(P.pk||[]).concat([pk]).slice(-40);return pk}
// 처음 처리할 때 한 번: 지금까지 서버가 준 골드·카드팩(rw)으로 지갑을 만든다. 시작 카드팩 1개 포함
function ecoInit(P,day){if(P.w)return;P.w=W0();P.w.gold=P.rw.gold||0;P.cards={};P.pk=[];P.iu={};P.wr=[];P.nreq=null;P.set8=0;
 for(let i=0;i<(P.rw.packs||0)+1;i++)rollPack(P,day,i?'퀘스트 보상':'시작 카드팩')}
// 몬스터 답 하나: XP·골드·재료는 하루 추가 XP 한도 안에서만. 오답의 샘 물약은 실제로 틀렸던 문제만
function ecoMon(P,it,x,ok,day,pl){const key=x.id||('#'+x.q);P.wr=P.wr||[];let xp=0;
 if(ok&&!x.well){xp=XPN(P,XP.monster,'earth',1,day);if(xp&&P.w){P.w.gold+=({하:2,중:3,상:5})[it.lv]||2;P.w.mats++}}
 if(!ok&&!x.well&&!P.wr.includes(key))P.wr=P.wr.concat([key]).slice(-300);
 if(ok&&x.well&&P.wr.includes(key)){P.wr=P.wr.filter(k=>k!==key);P.rw.items.push({k:'potion',at:day,why:'오답의 샘 정답'})}
 funMon(P,it,x,ok,day,pl,xp);funWeek(P,day,ok&&!x.well);return xp}
// 요청 처리. 결과 문구는 progress.results[요청]에 남아 학생 화면에 뜬다
function ecoJudge(P,q,ans,day){if(!ECO_Q.includes(q))return null;const w=P.w,no=msg=>({ok:false,msg});
 if(q==='init')return{ok:true,msg:''};
 if(q==='att'){if(w.att===day)return no('오늘 출석 보상은 이미 받았어요');w.att=day;w.gold+=5;w.mats++;return{ok:true,msg:'출석 보상: 사냥 재료 1개 · 골드 5'}}
 if(q==='shop-pack'){if(w.pd.d!==day)w.pd={d:day,n:0};if(w.pd.n>=PACK.dayMax)return no('오늘 살 수 있는 카드팩을 다 샀어요');if(w.gold<PACK.price)return no('골드가 모자라요');
  w.gold-=PACK.price;w.pd.n++;rollPack(P,day,'골드로 구매');return{ok:true,msg:'카드팩 1개를 샀어요. 가방에서 열어 보세요'}}
 if(q==='shop-nick'){if(!w.ns)return no('첫 닉네임이 정해진 뒤에 살 수 있어요');if(w.nh)return no('이미 변경권을 가지고 있어요');if(w.nb>=NICK_MAX)return no('변경권 구매 한도에 도달했어요');if(w.gold<NICK_PRICE)return no('골드가 모자라요');
  w.gold-=NICK_PRICE;w.nb++;w.nh++;return{ok:true,msg:'닉네임 변경권을 샀어요'}}
 if(q==='nick-req'){if(ans.cancel){P.nreq=null;return{ok:true,msg:'닉네임 신청을 취소했어요'}}const name=String(ans.name||'').trim(),e=nickBad(name);if(e)return no(e);
  if(w.ns&&!w.nh)return no('닉네임을 바꾸려면 변경권이 필요해요');P.nreq={name,kind:w.ns?'change':'set',at:day};return{ok:true,msg:'선생님께 닉네임 승인 신청을 보냈어요'}}
 if(q==='item-use'){const i=Math.floor(+ans.i),it=P.rw.items[i];P.iu=P.iu||{};if(!it||P.iu[i])return no('쓸 수 없는 아이템이에요');P.iu[i]=day;return{ok:true,msg:(ITEMS[it.k]||'아이템')+' 사용 처리 · 선생님 화면에 기록됨'}}
 return null}
function XPN(P,n,stat,extra,day){
 if(extra){if(P.dx.d!==day)P.dx={d:day,x:0};n=Math.min(n,Math.max(0,XP.cap-P.dx.x));P.dx.x+=n;if(!n)return 0}
 const before=lvl(P.xp).L;P.xp+=n;P.stat[stat]=(P.stat[stat]||0)+n;if(stat==='earth')P.unit['2-8']=(P.unit['2-8']||0)+n;
 const after=lvl(P.xp).L;for(let L=before+1;L<=after;L++)P.rw.items.push({k:pick(['hint','ext','tool','seat']),at:day,why:'Lv.'+L+' 레벨업 보상'});return n}
function judge(P,s,sid){let ans={};try{ans=JSON.parse(s.answers||'{}')||{}}catch(e){}
 const q=s.questId,day=dayOf(s.serverAt&&s.serverAt.toDate?s.serverAt.toDate():new Date()),mas=(c,ok)=>{const r=P.m[c]||(P.m[c]={c:0,n:0});r.n++;if(ok)r.c++};
 const e=ecoJudge(P,q,ans,day);if(e)return e;
 if(MAIN[q]){const key=KEYS&&KEYS[q];if(!key)return{wait:1}; // 정답표가 없으면 채점하지 않고 남겨 둔다
  const cr=key.map(()=>0),bl=key.map(()=>'');const detail=key.map((k,i)=>{const a=ans[i];if(k.t==='ev'){const r=evJudge(P,q,k,a);cr[i]=r.cr;bl[i]=r.bl;if(MAIN[q][i])mas(MAIN[q][i].c,r.all);return r.all}const ok=k.t==='mc'?a===k.a:k.t==='blank'?k.a.includes(String(a||'').replace(/\s/g,'')):Array.isArray(a)&&a.join('|')===k.order.join('|');cr[i]=ok?1:0;if(MAIN[q][i])mas(MAIN[q][i].c,ok);return ok});
  const score=Math.round(cr.reduce((s,x)=>s+x,0)/key.length*100),ok=score>=80,t=P.tries[q]=(P.tries[q]||0)+1;let xp=0,pack=0;
  if(ok&&!P.clear[q]){P.clear[q]=1;P.rw.gold+=20;P.rw.packs++;if(P.w){P.w.gold+=20;rollPack(P,day,'퀘스트 보상')}pack=1;xp=XPN(P,t>1?XP.retry:XP.main,'earth',0,day)}
  P.results[q]={sid,score,ok,detail,bl,ex:key.map(k=>k.ex||''),xp,pack,retry:t>1};return{score,ok,xp}}
 if(/-mon$/.test(q)){const bank=BANK[q.replace(/-mon$/,'')]||[];let xp=0,n=0,c=0;(ans.list||[ans]).slice(0,20).forEach(x=>{const it=x.id?bank.find(b=>b.id===x.id):bank[x.q];if(!it)return;const ok=it.a===x.pick;n++;if(ok)c++;mas(it.c,ok);xp+=ecoMon(P,it,x,ok,day,q.replace(/-mon$/,''))});return{score:n?Math.round(c/n*100):null,xp}}
 if(/-exp$/.test(q)){let xp=0;if(!P.tries[q])xp=XPN(P,XP.report,'inq',0,day);P.tries[q]=(P.tries[q]||0)+1;return{ok:true,xp,review:1}}
 if(q==='8-1-B'){if(!(s._open||{})[q])return{ok:false,msg:'보스전이 아직 열리지 않았어요'};funBossFx(P,ans);return bossJudge(P,q,ans,day)}
 return{}}
async function loadKeys(){const sn=await F.getDocs(COL('keys'));KEYS={};sn.forEach(d=>{KEYS[d.id]=d.data().items});return KEYS}
async function uploadKeys(file){try{const j=JSON.parse(await file.text());const k=j.keys||j;let n=0;
 for(const [id,items] of Object.entries(k)){if(!MAIN[id]||!Array.isArray(items))continue;await F.setDoc(D('keys',id),{items});n++}
 if(!n)return toast('정답표 파일이 아닌 것 같아요');await loadKeys();toast('정답표 '+n+'개 퀘스트 올림');Grader.stop(1);Grader.start()}catch(e){toast('정답표를 올리지 못했어요: '+(e.code||e.message))}}
const Grader={on:false,off:null,busy:false,q:[],n:0,last:'',
 async start(){if(this.on||ROLE!=='teacher')return;try{await loadKeys()}catch(e){this.last='정답표를 읽지 못함('+(e.code||e.message)+')'}this.on=true;
  this.off=F.onSnapshot(F.query(COL('submissions'),F.where('graded','==',false),F.limit(100)),sn=>{sn.docs.forEach(d=>{if(!this.q.some(x=>x.id===d.id))this.q.push(d)});this.run()},e=>{this.on=false;this.last='채점기 멈춤: '+(e.code||e.message);paintGrader()});paintGrader()},
 stop(quiet){if(this.off)this.off();this.off=null;this.on=false;this.q=[];if(!quiet)paintGrader()},
 async run(){if(this.busy)return;this.busy=true;
  while(this.q.length){const d=this.q.shift();try{await this.one(d)}catch(e){console.warn('grade',e);this.last='채점 실패 ('+(e.code||e.message)+')'}paintGrader()}
  this.busy=false;paintGrader()},
 async one(d){let res=null;await F.runTransaction(F.db,async tx=>{res=null;const sref=D('submissions',d.id),cur=await tx.get(sref);if(!cur.exists()||cur.data().graded)return;const s=cur.data();
   const pref=D('progress',s.uid),ps=await tx.get(pref);const P=normP(ps.exists()?ps.data():null);ecoInit(P,dayOf(new Date()));if(s.questId==='8-1-B'){const c=await tx.get(D('classes',s.cls));s._open=c.exists()&&c.data().open||{}}const r=judge(P,s,d.id);if(r.wait){res=r;return}if(r.msg!=null&&r.msg!=='')P.results[s.questId]={sid:d.id,ok:!!r.ok,msg:r.msg};
   tx.set(pref,P);tx.update(sref,{graded:true,gradedAt:F.serverTimestamp(),score:r.score==null?null:r.score,ok:r.ok==null?null:!!r.ok,xp:r.xp||0,needsReview:!!r.review});res=r});
  if(res&&res.wait)this.last='정답표가 없는 퀘스트 답안은 남겨 둠';else if(res){this.n++;this.last=new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})+' 마지막 채점'}}};
/* ---- 재미 요소 1차 (5판, 2026-12-08): 정답 연속 불꽃 + 확신 걸기 ----
   몬스터 사냥에서만 쓴다. 속도 점수·순위·감점은 없다(성적 무관 원칙).
   - 불꽃: 오늘 연속으로 맞힌 수. 2연속 1단계, 3연속 2단계, 5연속 3단계(상한). 틀리면 꺼지고, 오답의 샘에서 맞히면 2연속으로 다시 켜진다.
   - 보너스 골드: 3연속 +2, 5·10·15…연속 +3, '확신해요'로 맞히면 +1. 모두 채점기가 계산하고 하루 추가 XP 한도(XP.cap) 안에서만 준다.
   - 확신 걸기: 답을 고른 뒤 '확신해요'/'잘 모르겠어요'. 확신했는데 틀린 답은 progress.cf에 모여 교사 학급 현황의 '오개념 신호'에 나온다.
   서버 값: progress.w.st={d:날짜,n:연속}, progress.w.sb(최고 연속), progress.cf['장소|문항']={n:확신 횟수,w:확신 오답,p:{보기번호:횟수}} */
const FIRE={step:[2,3,5],cap:150};
// 채점기(선생님 기기)에서만: 몬스터 답 하나마다 ecoMon 안에서 부른다
function funMon(P,it,x,ok,day,pl,xp){const w=P.w;if(!w)return;
 if(!w.st||w.st.d!==day)w.st={d:day,n:0};
 if(x.well){if(ok)w.st.n=Math.max(w.st.n,2)}else w.st.n=ok?w.st.n+1:0;
 w.sb=Math.max(w.sb||0,w.st.n);
 if(ok&&!x.well&&xp>0)w.gold+=fireBonus(w.st.n)+(x.cf?1:0);
 if(x.well||!x.cf)return;
 const cf=P.cf||(P.cf={}),k=String(pl)+'|'+(x.id||('#'+x.q)),r=cf[k]||(cf[k]={n:0,w:0,p:{}});r.n++;
 if(!ok){r.w++;const c=String(Math.floor(+x.pick)||0);r.p[c]=(r.p[c]||0)+1}
 const ks=Object.keys(cf);if(ks.length>FIRE.cap)ks.sort((a,b)=>(cf[a].w-cf[b].w)||(cf[a].n-cf[b].n)).slice(0,ks.length-FIRE.cap).forEach(z=>delete cf[z])}
// 채점기: 보스전 결과에 함께 온 고치기 오답을 오개념 신호로 모은다(보상 없음)
function funBossFx(P,ans){const fx=Array.isArray(ans.fx)?ans.fx.slice(0,20):[];if(!fx.length)return;const cf=P.cf||(P.cf={});
 fx.forEach(x=>{const it=FIX.find(f=>f.id===x.id);if(!it)return;const k='B|'+it.id,r=cf[k]||(cf[k]={n:0,w:0,p:{}});r.n++;r.w++;const c=x.s1?'고침':'위치';r.p[c]=(r.p[c]||0)+1})}
function funWeek(P,day,ok){if(!ok)return;const w=weekOf(day),k=P.wk||(P.wk={id:w,n:0,prev:0});if(k.id!==w){const last=new Date(w+'T00:00:00');last.setDate(last.getDate()-7);k.prev=k.id===weekOf(dayOf(last))?k.n:0;k.id=w;k.n=0}k.n++}
// 채점기: 보낸 기록 가운데 실제로 있는 문제만 센다
function bossValid(lg){if(!Array.isArray(lg))return 0;const all=Object.values(BANK).flat().map(b=>String(b.q).slice(0,80)),tk=TANK.map(t=>String(t[0]).slice(0,80));
 return lg.slice(0,60).filter(x=>x&&(x.t==='d'&&all.includes(x.q)||x.t==='x'&&tk.includes(x.q)||x.t==='f'&&FIX.some(f=>f.id===x.id)||x.t==='w'&&DEBUFF[x.k]||x.t==='s'&&String(x.h||'').trim().length>=10)).length}
function bossJudge(P,q,ans,day){const n=bossValid(ans.lg),bp=P.bp||(P.bp={last:0,best:0,at:''});bp.last=n;bp.best=Math.max(bp.best||0,n);bp.at=day;
 if(!ans.win)return{ok:false,xp:0,msg:''};
 if(n<BOSS_MIN)return{ok:false,xp:0,msg:`보스는 쓰러졌지만 참여 기록이 ${n}문제예요. 다음 보스전에서 ${BOSS_MIN}문제 이상 풀면 보상을 받아요`};
 let xp=0;if(!P.clear[q]){P.clear[q]=1;xp=XPN(P,XP.boss,'coop',0,day)}return{ok:true,xp,msg:xp?`보스전 승리! +${xp} XP`:'보스전 승리! (보상은 처음 한 번만)'}}
// 채점기: 빈칸마다 채점. 결론은 맞고 근거가 틀리면 오개념 신호
function evJudge(P,q,k,a){const n=(k.a||[]).length;a=Array.isArray(a)?a.slice(0,n):[];const bl=k.a.map((x,j)=>a[j]===x),c=bl.filter(Boolean).length;
 const idx=k.a.map((_,j)=>j),cl=idx.filter(j=>evRole(k,j)==='결론'),rs=idx.filter(j=>evRole(k,j)==='근거');
 if(k.id&&cl.length&&rs.length){const cf=P.cf||(P.cf={}),key='E|'+q+'~'+k.id,r=cf[key]||(cf[key]={n:0,w:0,p:{}});r.n++;
  if(cl.every(j=>bl[j])&&rs.some(j=>!bl[j])){r.w++;rs.filter(j=>!bl[j]).forEach(j=>{const v=a[j],t=Number.isInteger(v)?String(v):'빈칸';r.p[t]=(r.p[t]||0)+1})}
  const cap=typeof FIRE!=='undefined'&&FIRE.cap||150,ks=Object.keys(cf);if(ks.length>cap)ks.sort((x,y)=>(cf[x].w-cf[y].w)||(cf[x].n-cf[y].n)).slice(0,ks.length-cap).forEach(z=>delete cf[z])}
 return{cr:n?c/n:0,all:n>0&&c===n,bl:bl.map(b=>b?'1':'0').join('')}}
