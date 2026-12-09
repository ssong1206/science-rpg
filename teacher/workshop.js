/* teacher/workshop.js — 문제 공방: 문제 은행 편집·자동 검사·Gemini·출제, 그림·표·근거 빈칸 편집
   선생님이 로그인할 때만 불러온다(학생 태블릿에는 내려가지 않음). 순서: teacher.js → workshop.js → grader.js
   고칠 때: game/online/README.md '파일 구조' 참고 */
// 몬스터 이름·색이 아직 없는 장소(우주 중단원)에 기본값
{const MON={'8-2-01':['은하 먼지 정령','#9fe3c8'],'8-2-02':['부풀 풍선 요정','#c9a7ff'],'8-2-03':['길 잃은 탐사 로봇','#ffc78a']};PLACES.forEach(p=>{if(!p.boss&&MON[p.id]){p.mon=p.mon||MON[p.id][0];p.col=p.col||MON[p.id][1]}})}

const PL_PAGES={'8-1-01':[280,283],'8-1-02':[284,287],'8-1-03':[288,289],'8-2-01':[294,297],'8-2-02':[298,299],'8-2-03':[300,305]};
const PL_REV=pl=>pl.startsWith('8-1')?[[290,291],[308,312]]:[[306,307],[308,312]]; // 중단원 점검·대단원 마무리
const WS_IDS=Object.keys(PL_PAGES);
const STD_OF=id=>(PLACES.find(p=>p.id===id)||{}).std||'';
const BAN_DEF=['허블 법칙','허블의 법칙','허블 상수','적색 편이','적색편이','청색 편이','후퇴 속도','거리 지수','거리지수','log','로그 함수','H-R도','HR도','주계열','lx','럭스','룩스'];
const WS_SUB=[['list','문제 목록'],['gen','AI로 만들기'],['main','메인 퀘스트'],['io','가져오기·내보내기'],['set','Gemini 설정']];
const TYPE={mc:'선택형',ox:'O/X',blank:'빈칸',order:'순서',ev:'근거 빈칸'},USE={main:'메인',monster:'몬스터',tank:'오개념 함정',debuff:'자료 해석'},STT={draft:'초안',approved:'승인',archived:'보관'};
const W={sub:'list',pl:'8-1-01',db:{},src:{},rev:{},ban:null,f:{st:'all',t:'all',lv:'all',u:'all',q:''},sel:{},ed:null,busy:'',msg:'',gen:{n:{하:2,중:2,상:1},t:{mc:1,ox:1,blank:0,order:0,ev:0},fig:0,u:'monster',calc:0,more:''},
 key:sessionStorage.getItem('ws.gkey')||localStorage.getItem('ws.gkey')||'',model:localStorage.getItem('ws.model')||'gemini-flash-latest',models:[],pubSure:0};
const wsN=s=>String(s==null?'':s).replace(/[\s*#>_`"“”'‘’]/g,'');
const BG=new Map();const bigr=s=>{const t=wsN(s);if(BG.has(t))return BG.get(t);const o=new Set();for(let i=0;i<t.length-1;i++)o.add(t.slice(i,i+2));BG.set(t,o);return o};
const sim=(a,b)=>{if(!a.size||!b.size)return 0;let n=0;a.forEach(x=>{if(b.has(x))n++});return 2*n/(a.size+b.size)};
function rng(id){let h=2166136261;for(const ch of String(id)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}h=h||1;return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296}}
function dshuf(a,id){const r=rng(id),o=a.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}if(o.length>1&&o.join('|')===a.join('|'))o.push(o.shift());return o}
const wsHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33+s.charCodeAt(i))|0;return String(h>>>0)};
// 파일·Gemini에서 온 문항을 한 모양으로 (같은 뜻의 다른 칸 이름도 받음: al=ach, uses=use, src.p/s)
function wsItem(x,pl){x=x||{};const s=x.src||{};const it={id:String(x.id||''),t:x.t,q:String(x.q||'').replace(/_{3,}/g,'(   )'),ex:String(x.ex||''),c:x.c||'',std:x.std||STD_OF(pl),lv:x.lv||'',ach:x.ach||x.al||'',use:[].concat(x.use||x.uses||[]).filter(u=>USE[u]),
  src:{page:+(s.page||s.p)||null,quote:String(s.quote||s.s||'')},calc:!!x.calc,status:x.status==='archived'?'archived':'draft',origin:x.origin||'teacher',checks:Array.isArray(x.checks)?x.checks.map(String).filter(Boolean):[]};
 if(it.t==='mc'){it.ch=(x.ch||[]).map(String);it.a=Number.isInteger(x.a)?x.a:-1}
 if(it.t==='ox')it.a=String(x.a).trim().toUpperCase()==='O'||x.a===true?'O':String(x.a).trim().toUpperCase()==='X'||x.a===false?'X':'';
 if(it.t==='blank')it.a=[].concat(x.a||[]).map(String).filter(v=>v.trim());
 if(it.t==='order')it.items=(x.items||[]).map(String);
 evItem(it,x);const fg=figNorm(x.fig);if(fg)it.fig=fg;
 return it}
// 번호 머리글: 파일(문제 은행)은 8-1-01-001, 게임 기본 문제는 k, Gemini는 g, 선생님이 새로 쓴 문항은 t (서로 겹치지 않게)
function wsNextId(pl,pre){pre=pre||'';let m=0;const re=new RegExp('^'+pl+'-'+pre+'(\\d+)$');((W.db[pl]||{}).items||[]).forEach(it=>{const x=String(it.id).match(re);if(x)m=Math.max(m,+x[1])});return pl+'-'+pre+String(m+1).padStart(3,'0')}
// 자동 검사: red = 고쳐야 승인 가능, yel = 하나씩 열어 확인하고 승인
function wsCheck(it,pl){const red=[],yel=[],ban=W.ban||BAN_DEF;const txt=[it.q,it.ex,it.s||'',...(it.ch||[]),...(it.items||[]),...(Array.isArray(it.a)?it.a:[]),...figTxt(it.fig)].join(' ').toLowerCase();
 if(!TYPE[it.t])red.push('유형 없음');
 if(!String(it.q||'').trim())red.push('문제 없음');
 if(!String(it.ex||'').trim())red.push('해설 없음');
 if(!CON[it.c])red.push('개념 코드 없음');
 if(!['하','중','상'].includes(it.lv))red.push('난이도 없음');
 if(!(it.use||[]).length)red.push('쓰임새 없음');
 if(it.t==='mc'){const ch=(it.ch||[]).map(x=>String(x).trim());if(ch.length<2||ch.length>5)red.push('보기는 2~5개');if(ch.some(x=>!x))red.push('빈 보기');if(new Set(ch).size!==ch.length)red.push('같은 보기가 있음');if(!(Number.isInteger(it.a)&&it.a>=0&&it.a<ch.length))red.push('정답 번호 없음')}
 if(it.t==='ox'&&!['O','X'].includes(it.a))red.push('O/X 정답 없음');
 if(it.t==='blank'){if(!(Array.isArray(it.a)&&it.a.some(x=>String(x).trim())))red.push('허용 답 없음');if(!/\(\s*\)/.test(it.q))red.push('문제에 빈칸 (   ) 없음')}
 if(it.t==='order'){const o=(it.items||[]).map(x=>String(x).trim());if(o.length<3||o.length>6)red.push('순서 항목은 3~6개');if(new Set(o).size!==o.length||o.some(x=>!x))red.push('같거나 빈 항목')}
 evCheck(it,red,yel,pl);
 const bw=ban.filter(w=>w&&txt.includes(String(w).toLowerCase()));if(bw.length)red.push('금지어: '+bw.join(', '));
 (it.checks||[]).forEach(c=>yel.push('확인 메모: '+c));
 const src=(W.src[pl]||'')+'\n'+(W.rev[pl]||''),pg=PL_PAGES[pl],P=it.src&&it.src.page;
 if(!P||!String(it.src.quote||'').trim())yel.push('교과서 근거(쪽·문장) 없음');
 else{if(pg&&!(P>=pg[0]&&P<=pg[1])&&!PL_REV(pl).some(r=>P>=r[0]&&P<=r[1]))yel.push('근거 쪽('+P+')이 이 소단원('+pg[0]+'~'+pg[1]+'쪽)이 아님');
  if(src.trim()&&!wsN(src).includes(wsN(it.src.quote)))yel.push('근거 문장이 교과서 본문에서 그대로 찾아지지 않음')}
 if(src.trim()&&!it.calc){const sN=src.replace(/(\d),(\d)/g,'$1$2'),nums=(String(it.q)+' '+(it.ch||[]).join(' ')).replace(/(\d),(\d)/g,'$1$2').match(/\d+(?:\.\d+)?/g)||[];
  const miss=[...new Set(nums)].filter(x=>!(+x<=10&&!x.includes('.'))&&!sN.includes(x));if(miss.length)yel.push('교과서에 없는 수: '+miss.join(', '))}
 const u=it.use||[];
 if(u.includes('tank')&&it.t!=='ox')yel.push('오개념 함정은 O/X 문항만 보스전에 나감');
 if(u.includes('monster')&&!['mc','ox'].includes(it.t))yel.push('몬스터 사냥에는 선택형·O/X만 나감');
 if(it.calc)red.push('계산 문제는 내지 않기로 함: 부등호로 크기를 비교하는 문제로 바꾸고 "계산 문제" 체크를 풀어 주세요');
 const d=W.db[pl];if(d&&it.status!=='archived'){const me=bigr(it.q);const dup=d.items.find(o=>o.id!==it.id&&o.status!=='archived'&&sim(me,bigr(o.q))>=.8);if(dup)yel.push('비슷한 문항 있음: '+dup.id)}
 return{red,yel}}
/* ---- 서버 읽기·쓰기 ---- */
async function wsLoad(pl,force){if(W.db[pl]&&!force)return;
 const [b,s]=await Promise.all([F.getDoc(D('bank',pl)),F.getDoc(D('sources',pl))]);
 W.src[pl]=s.exists()?s.data().text||'':'';W.rev[pl]=s.exists()?s.data().rev||'':'';
 W.db[pl]=b.exists()?Object.assign({items:[],main:[],n:''},b.data()):await wsSeed(pl);
 if(!W.ban){try{const c=await F.getDoc(D('config','workshop'));W.ban=c.exists()&&Array.isArray(c.data().ban)?c.data().ban:BAN_DEF.slice()}catch(e){W.ban=BAN_DEF.slice()}}}
// 처음 열 때: 게임에 원래 들어 있던 메인 퀘스트(정답표 포함)·몬스터 문제를 '승인' 상태로 불러온다
async function wsSeed(pl){if(!KEYS){try{await loadKeys()}catch(e){}}
 const items=[],main=[],std=STD_OF(pl),k=(KEYS&&KEYS[pl])||[];let n=0;const nid=()=>pl+'-k'+String(++n).padStart(3,'0');
 const base=x=>Object.assign({std,ach:'',src:{page:null,quote:''},calc:false,status:'approved',origin:'built-in',checks:[]},x);
 (MAIN0[pl]||[]).forEach((q,i)=>{const key=k[i]||{},o=base({id:nid(),t:q.t,q:q.q,c:q.c,ex:key.ex||'',lv:'중',use:['main']});
  if(q.t==='mc'){o.ch=q.ch;o.a=Number.isInteger(key.a)?key.a:-1}if(q.t==='blank')o.a=key.a||[];if(q.t==='order')o.items=key.order||q.items;items.push(o);main.push(o.id)});
 (BANK0[pl]||[]).forEach(q=>items.push(base({id:nid(),t:'mc',q:q.q,ch:q.ch,a:q.a,c:q.c,ex:q.ex||'',lv:q.lv||'중',use:['monster']})));
 return{items,main,n:QN0[pl]||'',seeded:1}}
const wsPlain=o=>JSON.parse(JSON.stringify(o));
async function wsSave(pl){const d=W.db[pl];figSize(d,'이 소단원 문제 은행');delete d.seeded;d.at=new Date().toISOString();await F.setDoc(D('bank',pl),wsPlain(d))}
/* ---- 출제본 만들기 ---- */
function wsBuild(pl){const d=W.db[pl],ok=d.items.filter(it=>it.status==='approved'&&!wsCheck(it,pl).red.length),by=Object.fromEntries(ok.map(it=>[it.id,it]));
 const mi=(d.main||[]).map(id=>by[id]).filter(Boolean);
 const main=mi.map(it=>it.t==='ev'?evMain(it).main:Object.assign(figOf(it),it.t==='mc'?{t:'mc',q:it.q,c:it.c,ch:it.ch}:it.t==='ox'?{t:'mc',q:it.q,c:it.c,ch:['O','X']}:it.t==='blank'?{t:'blank',q:it.q,c:it.c}:{t:'order',q:it.q,c:it.c,items:dshuf(it.items,it.id)}));
 const key=mi.map(it=>it.t==='ev'?evMain(it).key:it.t==='mc'?{t:'mc',a:it.a,ex:it.ex}:it.t==='ox'?{t:'mc',a:it.a==='O'?0:1,ex:it.ex}:it.t==='blank'?{t:'blank',a:it.a.map(v=>String(v).replace(/\s/g,'')).filter(Boolean),ex:it.ex}:{t:'order',order:it.items,ex:it.ex});
 const bank=ok.filter(it=>(it.use||[]).includes('monster')&&(it.t==='mc'||it.t==='ox')).map(it=>({id:it.id,t:'mc',q:it.q,ch:it.t==='ox'?['O','X']:it.ch,a:it.t==='ox'?(it.a==='O'?0:1):it.a,c:it.c,lv:it.lv,ex:it.ex,...figOf(it)}));
 const tank=ok.filter(it=>(it.use||[]).includes('tank')&&it.t==='ox').map(it=>({q:it.q,o:it.a==='O'?1:0,ex:it.ex}));
 const n=String(d.n||QN0[pl]||'').trim();
 return{main,key,bank,tank,n,hash:wsHash(JSON.stringify([main,key,bank,tank,n]))}}
async function wsPublish(pl){const d=W.db[pl],b=wsBuild(pl);figSize({main:b.main,bank:b.bank,tank:b.tank},'출제본');
 if(!b.main.length&&(MAIN0[pl]||(CONTENT[pl]&&(CONTENT[pl].main||[]).length)))throw new Error('메인 퀘스트 문항을 먼저 골라 주세요 (메인 퀘스트 탭)');
 if(b.main.length&&b.main.length<3)throw new Error('메인 퀘스트는 3문항 이상이어야 해요');
 const ver=(d.pubVer||0)+1,bt=F.writeBatch(F.db);
 bt.set(D('content',pl),{ver,at:F.serverTimestamp(),n:b.n,main:b.main,bank:b.bank,tank:b.tank});
 if(b.key.length)bt.set(D('keys',pl),{items:b.key});
 d.pubVer=ver;d.pubHash=b.hash;d.pubAt=new Date().toISOString();delete d.seeded;d.at=d.pubAt;bt.set(D('bank',pl),wsPlain(d));
 await bt.commit();applyContent(pl,{n:b.n,main:b.main,bank:b.bank,tank:b.tank});if(b.key.length){KEYS=KEYS||{};KEYS[pl]=b.key}return b}
/* ---- Gemini (선생님 브라우저에서 바로 부름. 키는 이 브라우저에만) ---- */
async function gem(path,body,sec){if(!W.key)throw new Error('API 키가 없어요. Gemini 설정 탭에서 넣어 주세요');
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),(sec||60)*1000);
 let r;try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/'+path,{method:body?'POST':'GET',signal:ac.signal,headers:Object.assign({'x-goog-api-key':W.key},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined})}catch(e){clearTimeout(tm);throw new Error(e.name==='AbortError'?'시간 초과('+(sec||60)+'초). 문항 수를 5개 정도로 줄이거나, 설정 탭에서 이름에 flash-lite가 들어간 모델을 골라 다시 해 주세요':'Gemini 서버에 연결하지 못했어요. 인터넷이나 학교 방화벽을 확인해 주세요')}
 clearTimeout(tm);
 const j=await r.json().catch(()=>({}));if(r.ok)return j;const m=(j.error&&j.error.message)||r.statusText||'';
 throw new Error(r.status===429?'사용 한도에 걸렸어요. 1~2분 뒤 다시 하거나 문항 수를 줄여 주세요. ('+m+')':r.status===400&&/api key/i.test(m)?'API 키가 맞지 않아요. 다시 복사해 넣어 주세요':r.status===403?'이 키로는 쓸 수 없어요: '+m:r.status===404?'모델 이름을 찾지 못했어요. 설정 탭에서 "모델 목록 불러오기"로 다시 골라 주세요':r.status>=500?'Gemini 서버가 바빠요. 잠시 뒤 다시 해 주세요':m)}
const wsModel=()=>String(W.model||'').replace(/^models\//,'').trim()||'gemini-flash-latest';
const GSCHEMA={type:'ARRAY',items:{type:'OBJECT',properties:{t:{type:'STRING',enum:['mc','ox','blank','order','ev']},q:{type:'STRING'},ch:{type:'ARRAY',items:{type:'STRING'}},answer_index:{type:'INTEGER'},answer_ox:{type:'STRING',enum:['O','X']},answer_texts:{type:'ARRAY',items:{type:'STRING'}},order_items:{type:'ARRAY',items:{type:'STRING'}},s:{type:'STRING'},answer_indexes:{type:'ARRAY',items:{type:'INTEGER'}},table_head:{type:'ARRAY',items:{type:'STRING'}},table_rows:{type:'ARRAY',items:{type:'STRING'}},figure_svg:{type:'STRING'},figure_caption:{type:'STRING'},ex:{type:'STRING'},c:{type:'STRING',enum:Object.keys(CON)},lv:{type:'STRING',enum:['하','중','상']},page:{type:'INTEGER'},quote:{type:'STRING'},calc:{type:'BOOLEAN'}},required:['t','q','ex','c','lv','page','quote','calc']}};
function wsPrompt(pl){const g=W.gen,p=PLACES.find(x=>x.id===pl),d=W.db[pl],types=Object.keys(g.t).filter(k=>g.t[k]),pg=PL_PAGES[pl];
 const have=d.items.filter(it=>it.status!=='archived').slice(-40).map(it=>'- '+String(it.q).slice(0,50)).join('\n');
 return`너는 대한민국 중학교 2학년 과학 교사를 돕는 문항 출제 도우미다. 2022 개정 교육과정, 과학 2학년 Ⅷ. 별과 우주 > ${p.s} (성취기준 [${p.std}]).

[근거 교과서 본문, ${pg[0]}~${pg[1]}쪽. [p.쪽] 표시가 쪽 번호다]
${W.src[pl]}

[규칙]
1. 위 교과서 본문에 있는 내용으로만 출제한다. 본문에 없는 수치·사실·용어·인물을 새로 만들지 않는다.
2. page에는 근거가 있는 쪽 번호, quote에는 그 근거 문장을 본문에서 글자 그대로 옮긴다(고치거나 요약하지 않는다).
3. 다루지 않는 내용: ${(W.ban||BAN_DEF).join(', ')}. 별까지의 거리를 등급으로 계산하는 식, 적색 편이, 허블 법칙은 성취기준 해설에서 다루지 않으므로 넣지 않는다.
4. 계산 문제는 만들지 않는다(calc는 항상 false). 수치는 부등호로 크기를 비교하는 수준까지만 쓴다. 예: "A는 B보다 멀다", "연주 시차가 더 큰 별이 더 가깝다", "등급 숫자가 작은 별이 더 밝다". 곱셈·나눗셈·제곱으로 값을 구하게 하지 않는다.
4-1. 중학교에서 배우지 않는 단위(lx, 럭스 등)는 쓰지 않는다. 그런 물리량은 단위 없이 숫자만 쓴다. 예: "밝기가 100일 때".
5. 난이도: 하 = 용어·사실 확인, 중 = 개념 적용·비교, 상 = 자료 해석·추론(계산 없이).
6. 선택형(mc): 보기 4개, 정답은 하나, answer_index는 0부터 센 정답 번호. 오답 보기는 학생이 흔히 갖는 오개념으로 만든다. "모두 고르시오", "옳지 않은 것을 모두" 금지. 정답 위치를 고르게 섞는다.
7. O/X(ox): 한 문장 진술, answer_ox에 O 또는 X.${g.u==='tank'?' 이번에는 보스전 "오개념 함정"용이므로 학생이 흔히 믿는 틀린 진술(정답 X)을 주로 만든다.':''}
8. 빈칸(blank): 문제 속에 (   ) 하나, answer_texts에 인정할 답(띄어쓰기 다른 표기 포함).
9. 순서(order): order_items에 정답 순서대로 3~6개, 문제에 무엇의 순서인지 밝힌다.
9-1. 근거 빈칸(ev): q에는 상황·자료와 질문(예: "별 A의 연주 시차는 0.5″, 별 B는 1.0″이다. 지구로부터 더 가까운 별은?"), s에는 빈칸 (   ) 두 개가 있는 답 문장(첫 빈칸은 결론, 둘째 빈칸은 근거. 예: "지구로부터 더 가까운 별은 (   )이다. 그 까닭은 (   ) 때문이다."), ch에는 보기 4~6개(정답 말 2개 + 학생이 흔히 갖는 오개념으로 만든 틀린 근거·결론), answer_indexes에는 빈칸 순서대로 정답 보기 번호(0부터). 근거 보기들은 길이를 비슷하게 맞춘다. 계산 없이 비교로 판단하게 한다.
10. 해설(ex)은 중학생 눈높이로 1~2문장, 왜 정답인지와 흔한 오답의 이유.
11. 개념 코드 c: ${Object.entries(CON).map(([k,v])=>k+' '+v).join(', ')}. 이 소단원에 맞는 코드만 쓴다.
${g.fig?`13. 그림·표: 자료를 읽고 판단하는 문항에는 풀이에 필요한 표나 간단한 그림을 함께 만든다(이번 문항의 절반 정도). 표는 table_head(제목 칸)와 table_rows(한 줄에 한 행, 칸은 ' | '로 나눔)에 넣고, 수치는 위 교과서 본문에 있는 값만 쓴다. 그림은 figure_svg에 간단한 SVG 코드로 넣는다: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200">로 시작, 어두운 남색 배경(#0d1330) 위에 밝은 색 도형·점·선·화살표·짧은 한글 글자만, script·image·foreignObject·외부 주소·애니메이션 금지, 5000자 이내. 그래프는 축 이름을 적는다. 사진이 있어야 하는 자료는 만들지 말고 모식도나 표로 바꾼다. figure_caption에는 그림·표 설명 한 줄. 그림·표가 필요 없는 문항은 이 칸들을 비운다. 문제 글에는 '표는', '그림은'처럼 자료를 가리킨다.
`:''}12. 아래 이미 있는 문항과 같은 내용을 반복하지 않는다.
${have||'- (아직 없음)'}

[이번에 만들 문항]
난이도별 개수: 하 ${g.n.하}개, 중 ${g.n.중}개, 상 ${g.n.상}개 (모두 ${g.n.하+g.n.중+g.n.상}개)
유형: ${types.map(t=>t+'('+TYPE[t]+')').join(', ')} 중에서 고르게
쓰임새: ${USE[g.u]}
${g.more.trim()?'선생님 추가 요청: '+g.more.trim():''}
JSON 배열로만 답한다.`}
function wsFromGem(x,pl){const it=wsItem({t:x.t,q:x.q,ex:x.ex,c:x.c,lv:x.lv,use:[W.gen.u],src:{page:x.page,quote:x.quote},calc:false,origin:'gemini'},pl);
 if(it.t==='mc'){it.ch=(x.ch||[]).map(String);it.a=Number.isInteger(x.answer_index)?x.answer_index:-1}
 if(it.t==='ox')it.a=x.answer_ox==='O'||x.answer_ox==='X'?x.answer_ox:'';
 if(it.t==='blank')it.a=(x.answer_texts||[]).map(String).filter(v=>v.trim());
 if(it.t==='order')it.items=(x.order_items||[]).map(String);
 if(it.t==='ev'){it.s=String(x.s||'');it.ch=(x.ch||[]).map(String);it.a=(x.answer_indexes||[]).map(v=>Number.isInteger(v)?v:-1);it.bk=it.a.map((_,j)=>j?'근거':'결론');it.use=['main']}
 figGem(it,x);return it}
async function wsGenerate(pl){const g=W.gen,d=W.db[pl],tot=g.n.하+g.n.중+g.n.상;
 if(!W.src[pl])return toast('교과서 본문을 먼저 올려 주세요 (Gemini 설정 탭)');
 if(!tot||tot>15)return toast('한 번에 1~15문항까지 만들 수 있어요');
 if(!Object.values(g.t).some(Boolean))return toast('문항 유형을 하나 이상 골라 주세요');
 const t0=Date.now(),busy=()=>{W.busy=`Gemini가 문제를 만드는 중이에요… ${Math.round((Date.now()-t0)/1000)}초 지남 (3분이 넘으면 멈추고 알려 드려요). 이 화면을 닫지 마세요.`;const e=document.querySelector('#ws [data-busy]');if(e)e.textContent=W.busy;else wsPaint()};busy();const tick=setInterval(busy,1000);W.msg='';
 try{const gc={responseMimeType:'application/json',responseSchema:GSCHEMA,temperature:.7,maxOutputTokens:16384},body=th=>({contents:[{role:'user',parts:[{text:wsPrompt(pl)}]}],generationConfig:Object.assign({},gc,th?{thinkingConfig:th}:{})});
  // 생각(thinking) 단계를 줄여 빠르게: 새 모델은 thinkingLevel, 2.5 모델은 thinkingBudget. 모델이 거부하면 다음 방식으로
  let j=null,err=null;for(const th of [{thinkingLevel:'low'},{thinkingBudget:512},null]){try{j=await gem('models/'+wsModel()+':generateContent',body(th),180);break}catch(e){err=e;if(!/thinking/i.test(e.message))throw e}}if(!j)throw err;
  const cand=(j.candidates||[])[0];if(!cand)throw new Error('답이 비어 있어요'+(j.promptFeedback&&j.promptFeedback.blockReason?' ('+j.promptFeedback.blockReason+')':''));
  const txt=((cand.content&&cand.content.parts)||[]).map(x=>x.text||'').join('');let arr;
  try{arr=JSON.parse(txt)}catch(e){throw new Error(cand.finishReason==='MAX_TOKENS'?'답이 길어서 잘렸어요. 문항 수를 줄여 다시 해 주세요':'답을 읽지 못했어요. 한 번 더 눌러 주세요')}
  if(!Array.isArray(arr))arr=arr&&arr.items||[];let n=0;
  arr.forEach(x=>{const it=wsFromGem(x,pl);it.id=wsNextId(pl,'g');d.items.push(it);n++});
  if(n)await wsSave(pl);W.msg=n?`${n}문항을 '초안'으로 넣었어요. 문제 목록에서 표시를 보고 고치거나 승인하세요. 승인·출제 전에는 학생에게 나가지 않아요.`:'만들어진 문항이 없어요. 다시 눌러 주세요.';if(n){W.f.st='draft';W.sub='list'}
 }catch(e){W.msg='만들지 못했어요: '+e.message}clearInterval(tick);W.busy='';wsPaint()}
/* ---- 교과서 md 파일: <!-- p.280 --> 쪽 표시로 나눠 소단원별로 저장 ---- */
async function wsUploadMd(file){const t=await file.text(),pages={},re=/<!--\s*p\.(\d+)\s*-->/g;let m,last=null,at=0;
 while((m=re.exec(t))){if(last!=null)pages[last]=(pages[last]||'')+t.slice(at,m.index);last=+m[1];at=re.lastIndex}if(last!=null)pages[last]=(pages[last]||'')+t.slice(at);
 const nums=Object.keys(pages).map(Number).sort((a,b)=>a-b);if(!nums.length)throw new Error('쪽 표시(<!-- p.280 -->)가 있는 교과서 md 파일이 아니에요');
 const pick2=(a,b)=>nums.filter(p=>p>=a&&p<=b).map(p=>'[p.'+p+']\n'+pages[p].trim()).join('\n\n');
 const bt=F.writeBatch(F.db);let n=0;
 for(const pl of WS_IDS){const [a,b]=PL_PAGES[pl],text=pick2(a,b),rev=PL_REV(pl).map(r=>pick2(r[0],r[1])).filter(Boolean).join('\n\n');if(!text)continue;
  bt.set(D('sources',pl),{text,rev,pages:[a,b],file:String(file.name).slice(0,100),at:new Date().toISOString()});W.src[pl]=text;W.rev[pl]=rev;n++}
 await bt.commit();return n}
/* ---- 파일 가져오기 (question-bank/8-1-01.json 등, sci-rpg-bank/1) ---- */
async function wsImport(files){let add=0,skip=0,bad=0,upd=0;const touched=new Set();
 for(const f of files){let j;try{j=JSON.parse(await f.text())}catch(e){bad++;continue}
  const groups=Array.isArray(j)?[[W.pl,j]]:j&&j.places?Object.entries(j.places).map(([k,v])=>[k,Array.isArray(v)?v:v.items||[]]):[[j&&j.place||W.pl,j&&j.items||[]]];
  for(const [pl,items] of groups){if(!PL_PAGES[pl]||!Array.isArray(items)){bad++;continue}await wsLoad(pl);const d=W.db[pl];
   for(const x of items){const it=wsItem(x,pl);if(!TYPE[it.t]){bad++;continue}if(!it.id||!it.id.startsWith(pl+'-'))it.id=wsNextId(pl);const at=d.items.findIndex(o=>o.id===it.id);if(at>=0){if(d.items[at].status==='draft'){d.items[at]=it;upd++;touched.add(pl)}else skip++;continue}d.items.push(it);add++;touched.add(pl)}}}
 for(const pl of touched)await wsSave(pl);return{add,skip,bad,upd}}
const ansText=it=>it.t==='ev'?evAns(it):it.t==='mc'?((it.a+1)+'번 '+((it.ch||[])[it.a]||'')):it.t==='ox'?it.a:it.t==='blank'?(it.a||[]).join(' / '):(it.items||[]).join(' → ');
function wsTSV(pl){const h=['id','상태','유형','난이도','개념','쓰임새','문제','보기','정답','해설','쪽','근거 문장','계산','검사'];
 return[h.join('\t')].concat(W.db[pl].items.map(it=>{const k=wsCheck(it,pl);return[it.id,STT[it.status],TYPE[it.t],it.lv,CON[it.c]||'',(it.use||[]).map(u=>USE[u]).join(','),it.q,(it.ch||[]).join(' | '),ansText(it),it.ex,it.src&&it.src.page||'',it.src&&it.src.quote||'',it.calc?'O':'',k.red.concat(k.yel).join(' / ')].map(clean).join('\t')})).join('\n')}
function wsDownload(name,txt){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
/* ---- 화면 ---- */
async function wsMount(){const pl=W.pl;if(!W.db[pl]){wsPaint();try{await wsLoad(pl)}catch(e){W.msg='불러오지 못했어요 ('+(e.code||e.message)+'). 보안 규칙에 bank·sources·content가 들어갔는지 확인해 주세요.'}}wsPaint()}
const opt=(v,cur,t)=>`<option value="${esc(v)}" ${String(v)===String(cur)?'selected':''}>${esc(t==null?v:t)}</option>`;
const cbx='style="width:auto;min-height:0;margin:0 4px 0 0"';
function wsPaint(){const el=$('ws');if(!el)return;const pl=W.pl,d=W.db[pl];
 el.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><h3>문제 공방</h3><select id="wsPl" style="width:auto">${WS_IDS.map(id=>opt(id,pl,id+' '+(PLACES.find(x=>x.id===id)||{}).s)).join('')}</select></div>
 <p class="sm mut" style="margin:4px 0 0">문제를 만들고 고친 뒤 <b>승인</b>하고, <b>학생에게 내보내기(출제)</b>를 눌러야 학생 화면에 나간다. 장소를 여는 것은 '수업 진행' 탭에서 한다.</p>
 ${d?wsStatus(pl,d):'<p class="sm mut">불러오는 중…</p>'}
 <div class="row ttab" style="margin-top:10px">${WS_SUB.map(([k,t])=>`<button class="${W.sub===k?'go':''}" data-ws="${k}">${t}</button>`).join('')}</div>
 ${W.busy?`<p class="sm" style="margin:10px 0 0;color:var(--blue)"><b data-busy>${esc(W.busy)}</b></p>`:''}${W.msg?`<p class="sm" style="margin:10px 0 0;color:var(--gold)">${esc(W.msg)}</p>`:''}</div>
 ${d?`<div class="card" style="margin-top:12px">${({list:wsList,gen:wsGen,main:wsMain,io:wsIO,set:wsSet}[W.sub]||wsList)(pl,d)}</div>`:''}`;
 wsBind(el,pl,d)}
function wsStatus(pl,d){const c={approved:0,draft:0,archived:0};let red=0,yel=0;
 d.items.forEach(it=>{c[it.status]=(c[it.status]||0)+1;if(it.status!=='archived'){const k=wsCheck(it,pl);if(k.red.length)red++;else if(k.yel.length)yel++}});
 const b=wsBuild(pl),dirty=!d.pubVer||d.pubHash!==b.hash,mon=b.bank.length;
 return`<div class="row sm" style="gap:6px;margin-top:10px"><span class="tag m">승인 ${c.approved}</span><span class="tag">초안 ${c.draft}</span><span class="tag">보관 ${c.archived}</span>${red?`<span class="tag r">고칠 것 ${red}</span>`:''}${yel?`<span class="tag b">확인할 것 ${yel}</span>`:''}</div>
 <p class="sm" style="margin:8px 0 0">학생에게 나갈 것: 메인 퀘스트 <b>${b.main.length}</b>문항 · 몬스터 사냥 <b class="${mon>=20&&mon<=30?'ok':''}">${mon}</b>문항(목표 20~30) · 오개념 함정 <b>${b.tank.length}</b>문항 · ${d.pubVer?`지금 학생 화면은 ${d.pubVer}판 (${esc(String(d.pubAt||'').slice(0,10))})`:'아직 출제 안 함(게임에 원래 있던 문제가 나가는 중)'} ${dirty?'· <b class="no">출제 안 한 변경 있음</b>':'· <span class="ok">최신</span>'}</p>
 <div class="row" style="margin-top:8px"><button class="go" id="wsPub" ${dirty&&!W.busy?'':'disabled'}>${W.pubSure?'한 번 더 누르면 학생에게 나가요':'학생에게 내보내기 (출제)'}</button>${d.seeded?'<span class="sm mut">게임에 원래 들어 있던 문제를 불러왔다. 고치거나 출제하면 서버에 저장된다.</span>':''}</div>
 <p class="sm mut" style="margin:6px 0 0">출제는 수업 시간이 아닐 때 하세요. 메인 퀘스트를 풀고 있던 학생의 답이 바뀐 정답표로 채점될 수 있어요.</p>`}
function wsList(pl,d){const f=W.f,rows=d.items.map(it=>({it,k:wsCheck(it,pl)})).filter(({it,k})=>(f.st==='all'?it.status!=='archived':f.st==='warn'?it.status!=='archived'&&(k.red.length||k.yel.length):it.status===f.st)&&(f.t==='all'||it.t===f.t)&&(f.lv==='all'||it.lv===f.lv)&&(f.u==='all'||(it.use||[]).includes(f.u))&&(!f.q||[it.id,it.q,it.ex,...(it.ch||[])].join(' ').includes(f.q)));
 const nSel=Object.keys(W.sel).filter(k=>W.sel[k]).length;
 return`<div class="row" style="gap:6px"><select id="fSt" style="width:auto">${[['all','보관 뺀 전체'],['draft','초안'],['approved','승인'],['warn','표시 있는 것'],['archived','보관함']].map(([v,t])=>opt(v,f.st,t)).join('')}</select>
 <select id="fT" style="width:auto">${opt('all',f.t,'모든 유형')}${Object.entries(TYPE).map(([v,t])=>opt(v,f.t,t)).join('')}</select>
 <select id="fL" style="width:auto">${opt('all',f.lv,'모든 난이도')}${['하','중','상'].map(v=>opt(v,f.lv,'난이도 '+v)).join('')}</select>
 <select id="fU" style="width:auto">${opt('all',f.u,'모든 쓰임새')}${Object.entries(USE).map(([v,t])=>opt(v,f.u,t)).join('')}</select>
 <input id="fQ" placeholder="글자로 찾기 (Enter)" value="${esc(f.q)}" style="flex:1 1 160px;width:auto"><button id="wsNew" class="go">새 문항 쓰기</button></div>
 <div class="row" style="margin-top:8px;gap:6px"><button id="wsAll">보이는 것 모두 선택</button><button id="wsNone" ${nSel?'':'disabled'}>선택 풀기</button><button id="wsApv" ${nSel?'':'disabled'}>선택 승인</button><button id="wsDr" ${nSel?'':'disabled'}>선택 초안으로</button><button id="wsArc" ${nSel?'':'disabled'}>선택 보관</button>${f.st==='archived'?`<button id="wsDel" class="boss" ${nSel?'':'disabled'}>선택 완전 삭제</button>`:''}<span class="sm mut">${nSel}개 선택 · ${rows.length}개 보임</span></div>
 <p class="sm mut" style="margin:6px 0">빨강 = 고쳐야 승인할 수 있음. 노랑 = 문항을 열어 확인한 뒤 하나씩 승인. 한꺼번에 승인은 표시가 없는 문항만 된다. 문제 글을 누르면 고치는 창이 열린다.</p>
 <div class="scroll"><table><tr><th></th><th>상태</th><th>유형</th><th>난이도</th><th>문제</th><th>쓰임새</th><th>검사</th></tr>${rows.map(({it,k})=>`<tr><td><input type="checkbox" data-wsc="${esc(it.id)}" ${W.sel[it.id]?'checked':''} ${cbx} aria-label="선택"></td><td class="nw"><span class="tag ${it.status==='approved'?'m':''}">${STT[it.status]}</span>${(d.main||[]).includes(it.id)?' <span class="tag b">메인</span>':''}</td><td class="nw sm">${TYPE[it.t]||'?'}${it.calc?' · 계산':''}</td><td class="nw">${esc(it.lv||'?')}</td>
 <td><button class="tbtn" data-wse="${esc(it.id)}" style="text-align:left;min-height:0;padding:6px 8px;border:0;background:none;font-weight:400">${esc(String(it.q).slice(0,70))}${String(it.q).length>70?'…':''}<br><span class="sm mut">${esc(it.id)} · ${esc(CON[it.c]||'')} · 정답: ${esc(String(ansText(it)).slice(0,30))}</span></button></td>
 <td class="sm">${(it.use||[]).map(u=>USE[u]).join(', ')}</td><td class="sm">${k.red.length?`<span class="no">빨강 ${k.red.length}</span><br><span class="mut">${esc(k.red[0])}</span>`:k.yel.length?`<span style="color:var(--gold)">노랑 ${k.yel.length}</span><br><span class="mut">${esc(k.yel[0])}</span>`:'<span class="ok">통과</span>'}</td></tr>`).join('')}</table></div>${rows.length?'':'<p class="sm mut">조건에 맞는 문항이 없다.</p>'}`}
function wsGen(pl,d){const g=W.gen,src=W.src[pl],pg=PL_PAGES[pl];
 return`<h3>AI로 문제 만들기 (Gemini)</h3>
 ${W.key?'':'<p class="no sm">먼저 "Gemini 설정" 탭에서 API 키를 넣어 주세요.</p>'}${src?`<p class="sm mut">근거로 보낼 교과서 본문: ${pg[0]}~${pg[1]}쪽 (${src.length.toLocaleString()}자)</p>`:'<p class="no sm">교과서 본문이 아직 없어요. "Gemini 설정" 탭에서 교과서 md 파일을 한 번 올려 주세요.</p>'}
 <div class="grid3" style="gap:8px;margin-top:8px">${['하','중','상'].map(l=>`<label class="sm">난이도 ${l}<input type="number" min="0" max="15" data-gn="${l}" value="${g.n[l]}"></label>`).join('')}</div>
 <label class="sm" style="display:flex;align-items:center;gap:6px;margin-top:10px"><input type="checkbox" id="gFig" ${W.gen.fig?'checked':''} ${cbx}>그림·표도 함께 만들기 (표, 간단한 모식도·그래프. 사진은 선생님이 직접 올려 주세요)</label><p class="sm" style="margin:10px 0 4px">문항 유형</p><div class="row">${Object.entries(TYPE).map(([k,t])=>`<label class="sm"><input type="checkbox" data-gt="${k}" ${g.t[k]?'checked':''} ${cbx}>${t}</label>`).join('')}</div>
 <div class="grid2" style="gap:8px;margin-top:10px"><label class="sm">쓰임새<select id="gU">${Object.entries(USE).filter(([k])=>k!=='debuff').map(([k,t])=>opt(k,g.u,t)).join('')}</select></label>
 <p class="sm mut" style="margin-top:22px">계산 문제는 만들지 않는다. 수치는 "A는 B보다 멀다"처럼 크기 비교까지만, 중학교에서 배우지 않는 단위(lx 등)는 숫자만.</p></div>
 <label class="sm" style="display:block;margin-top:10px">추가 요청 (선택)<textarea id="gM" rows="2" placeholder="예: 교과서 표 1의 별 자료를 활용해 줘">${esc(g.more)}</textarea></label>
 <div class="row" style="margin-top:10px"><button class="go" id="wsGo" ${W.busy||!W.key||!src?'disabled':''}>${W.busy?'만드는 중…':'문제 만들기 (최대 15문항)'}</button></div>
 <p class="sm mut" style="margin:10px 0 0">만든 문제는 모두 '초안'으로 들어가고, 선생님이 확인·승인·출제하기 전에는 학생에게 나가지 않는다. 교과서 본문에 없는 수, 금지어, 배우지 않는 단위(lx 등)가 있으면 표시된다.<br>무료 등급은 보낸 내용이 구글의 모델 개선에 쓰일 수 있다. 그래서 교과서 본문과 요청 글만 보내고, 학생 정보는 보내지 않는다. 추가 요청 칸에도 학생 이름을 적지 마세요.</p>`}
function wsMain(pl,d){const ok=d.items.filter(it=>it.status==='approved'&&!wsCheck(it,pl).red.length),cur=(d.main||[]).map(id=>ok.find(x=>x.id===id)).filter(Boolean),cand=ok.filter(it=>(it.use||[]).includes('main')&&!cur.includes(it));
 const lost=(d.main||[]).filter(id=>!ok.some(x=>x.id===id));
 return`<h3>메인 퀘스트 구성</h3><p class="sm">학생이 장소에서 푸는 활동지. 80% 이상 맞히면 클리어. <b>5문항</b>을 권장한다(3~10문항). 승인된 문항 중 쓰임새에 '메인'이 있는 것을 넣을 수 있다.</p>
 <label class="sm">퀘스트 이름<input id="wsQn" value="${esc(d.n||QN0[pl]||'')}" maxlength="30"></label>
 <h3 style="margin-top:14px">지금 순서 (${cur.length}문항)</h3>${cur.length?`<table>${cur.map((it,i)=>`<tr><td class="nw">${i+1}.</td><td>${esc(it.q)}<br><span class="sm mut">${TYPE[it.t]} · 정답: ${esc(ansText(it))}</span></td><td class="nw"><button class="tbtn" data-mu="${i}" ${i?'':'disabled'} aria-label="위로">↑</button><button class="tbtn" data-md="${i}" ${i<cur.length-1?'':'disabled'} aria-label="아래로">↓</button><button class="tbtn" data-mx="${esc(it.id)}">빼기</button></td></tr>`).join('')}</table>`:'<p class="sm mut">아직 없다. 아래에서 넣어 주세요.</p>'}
 ${lost.length?`<p class="sm no">승인이 풀리거나 빨강 표시가 생겨 빠지는 문항: ${lost.map(esc).join(', ')}</p>`:''}
 <h3 style="margin-top:14px">넣을 수 있는 문항 (${cand.length})</h3>${cand.length?`<div class="scroll" style="max-height:320px"><table>${cand.map(it=>`<tr><td>${esc(it.q)}<br><span class="sm mut">${esc(it.id)} · ${TYPE[it.t]} · 난이도 ${esc(it.lv)}</span></td><td class="nw"><button class="tbtn" data-ma="${esc(it.id)}" ${cur.length>=10?'disabled':''}>넣기</button></td></tr>`).join('')}</table></div>`:'<p class="sm mut">승인된 문항 중 쓰임새가 \'메인\'인 문항이 없다. 문제 목록에서 문항을 열어 쓰임새에 \'메인\'을 체크하세요.</p>'}`}
function wsIO(pl,d){return`<h3>파일 가져오기</h3><p class="sm">문제 은행 파일(<b>question-bank</b> 폴더의 <b>8-1-01.json</b> ~ <b>8-2-03.json</b>)을 고르면 각 소단원에 '초안'으로 들어간다. 여러 파일을 한꺼번에 골라도 된다. 같은 번호(id)가 이미 있으면, 아직 초안인 문항은 새 파일 내용으로 바꾸고 승인·보관한 문항은 그대로 둔다(고친 파일을 다시 올려도 된다).</p>
 <input type="file" id="wsImp" accept=".json,application/json" multiple>
 <h3 style="margin-top:16px">내보내기 · ${esc(pl)}</h3><p class="sm">이 소단원 문항 전체를 파일로 받거나(다른 선생님께 전달, 보관용), 시트에 붙여 넣어 검토할 수 있다.</p>
 <div class="row"><button id="wsExJ">JSON 파일 내려받기</button><button id="wsExT">시트용으로 복사</button></div><textarea id="wsT" rows="3" readonly style="margin-top:8px;font-size:13px" hidden></textarea>`}
function wsSet(pl,d){return`<h3>Gemini API 키</h3><p class="sm">키는 <b>이 브라우저에만</b> 보관한다. 게임 서버와 학생 화면에는 저장되지 않는다. 키는 Google AI Studio(aistudio.google.com)의 "Get API key"에서 만든다.</p>
 <div class="row"><input id="gK" type="password" placeholder="${W.key?'저장된 키 있음 (바꾸려면 새로 붙여 넣기)':'AIza로 시작하는 키 붙여 넣기'}" autocomplete="off" style="flex:1 1 220px;width:auto"><button id="gKs" class="go">키 저장</button><button id="gKx" ${W.key?'':'disabled'}>키 지우기</button></div>
 <label class="sm" style="display:flex;align-items:center;gap:6px;margin-top:6px"><input type="checkbox" id="gKr" ${localStorage.getItem('ws.gkey')?'checked':''} ${cbx}>이 컴퓨터에 기억하기 (선생님 개인 컴퓨터에서만. 공용 컴퓨터는 체크하지 마세요. 체크 안 하면 창을 닫을 때 지워짐)</label>
 <h3 style="margin-top:16px">모델</h3><div class="row"><input id="gMo" list="gMl" value="${esc(W.model)}" style="flex:1 1 220px;width:auto"><datalist id="gMl">${W.models.map(m=>`<option value="${esc(m)}">`).join('')}</datalist><button id="gMs">모델 저장</button><button id="gMg" ${W.key?'':'disabled'}>모델 목록 불러오기</button><button id="gTe" ${W.key?'':'disabled'}>연결 시험</button></div>
 <p class="sm mut" style="margin:6px 0 0">기본값 gemini-flash-latest. 문제 만들기가 오래 걸리거나 한도에 자주 걸리면 목록에서 'flash-lite'가 들어간 모델을 골라 보세요(더 빠름). 한 번에 5문항 정도가 적당하다.${W.models.length?' 불러온 모델 '+W.models.length+'개.':''}</p>
 <h3 style="margin-top:16px">교과서 본문 (한 번만)</h3><p class="sm">교과서 폴더의 <b>과학2 Ⅷ_별과 우주 - 교과서PDF.md</b>를 고르면 쪽 표시대로 나눠 소단원별로 저장한다(선생님만 읽을 수 있음). AI로 만들 때 근거로 쓰고, 근거 문장·수를 검사할 때도 쓴다.</p>
 <input type="file" id="gSrc" accept=".md,.txt,text/markdown,text/plain"><p class="sm mut" style="margin:6px 0 0">지금 저장된 소단원: ${WS_IDS.filter(id=>W.src[id]).join(', ')||'(다른 소단원은 열어 볼 때 확인됨)'}</p>
 <h3 style="margin-top:16px">금지어</h3><p class="sm">성취기준 해설에서 다루지 않는 내용. 문제·보기·해설에 들어 있으면 빨강으로 표시되고 승인할 수 없다. 한 줄에 하나.</p>
 <textarea id="gBan" rows="5">${esc((W.ban||BAN_DEF).join('\n'))}</textarea><div class="row" style="margin-top:6px"><button id="gBs">금지어 저장</button></div>`}
/* ---- 고치는 창 ---- */
function wsOpen(id){const pl=W.pl,d=W.db[pl],it=id?d.items.find(x=>x.id===id):{id:wsNextId(pl,'t'),t:'mc',q:'',ch:['','','',''],a:0,ex:'',c:'',std:STD_OF(pl),lv:'중',ach:'',use:['monster'],src:{page:null,quote:''},calc:false,status:'draft',origin:'teacher',checks:[]};
 if(!it)return;W.ed=JSON.parse(JSON.stringify(it));W.edNew=!id;wsEdPaint();$('sheet').classList.add('on')}
function wsPv(e){return`<div class="q" style="margin:0"><b>${esc(e.q||'(문제)')}</b>${figHTML(e.fig)}${e.t==='ev'?evPvHTML(e):e.t==='mc'?`<div class="opts">${(e.ch||[]).map((c,j)=>`<button disabled class="${j===e.a?'pick':''}">${esc(c)}</button>`).join('')}</div>`:e.t==='ox'?`<div class="opts"><button disabled class="${e.a==='O'?'pick':''}">O</button><button disabled class="${e.a==='X'?'pick':''}">X</button></div>`:e.t==='blank'?'<input disabled placeholder="정답 입력" style="margin-top:10px">':`<div class="ord">${dshuf(e.items||[],e.id).map(x=>`<button disabled>${esc(x)}</button>`).join('')}</div>`}<p class="sm mut" style="margin:8px 0 0">정답: ${esc(ansText(e))}<br>해설: ${esc(e.ex)}</p></div>`}
function wsChk(e){const k=wsCheck(e,W.pl);return(k.red.length?`<p class="sm no" style="margin:4px 0"><b>고쳐야 승인 가능</b><br>${k.red.map(esc).join('<br>')}</p>`:'')+(k.yel.length?`<p class="sm" style="margin:4px 0;color:var(--gold)"><b>확인할 것</b><br>${k.yel.map(esc).join('<br>')}</p><label class="sm" style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="eOk" ${cbx}>노란 표시를 확인했고, 이대로 승인해도 된다</label>`:'')+(!k.red.length&&!k.yel.length?'<p class="sm ok" style="margin:4px 0">검사 통과</p>':'')}
function wsEdPaint(){const e=W.ed,lab=(t,h)=>`<label class="sm" style="display:block;margin-top:10px">${t}${h}</label>`;
 $('sheetIn').innerHTML=`<div class="row" style="justify-content:space-between"><span class="tag b">${esc(e.id)} · ${STT[e.status]} · ${esc(e.origin||'')}</span><button id="eX">닫기</button></div>
 ${lab('유형',`<select id="eT">${Object.entries(TYPE).map(([k,t])=>opt(k,e.t,t)).join('')}</select>`)}
 ${lab('문제'+(e.t==='blank'?' (빈칸 자리에 ( ) 넣기)':e.t==='ev'?' (상황·자료와 질문. 예: 별 A와 B 중 지구에서 더 가까운 별은?)':''),`<textarea id="eQ" rows="3">${esc(e.q)}</textarea>`)}
 ${e.t==='ev'?evEdHTML(e,lab):e.t==='mc'?lab('보기 (한 줄에 하나, 2~5개)',`<textarea id="eCh" rows="4">${esc((e.ch||[]).join('\n'))}</textarea>`)+lab('정답',`<select id="eA">${(e.ch||[]).map((c,i)=>opt(i,e.a,(i+1)+'번: '+String(c).slice(0,40))).join('')}${Number.isInteger(e.a)&&e.a>=0&&e.a<(e.ch||[]).length?'':opt(-1,-1,'(정답 고르기)')}</select>`)
 :e.t==='ox'?lab('정답',`<select id="eA">${opt('',e.a,'(고르기)')}${opt('O',e.a)}${opt('X',e.a)}</select>`)
 :e.t==='blank'?lab('인정할 답 (쉼표로 구분. 띄어쓰기는 무시하고 채점)',`<input id="eA" value="${esc((e.a||[]).join(', '))}">`)
 :lab('항목 (정답 순서대로 한 줄에 하나, 3~6개. 학생에게는 섞여서 나감)',`<textarea id="eIt" rows="5">${esc((e.items||[]).join('\n'))}</textarea>`)}
 ${figEdHTML(e,lab)}${lab('해설',`<textarea id="eEx" rows="3">${esc(e.ex)}</textarea>`)}
 <div class="grid3" style="gap:8px">${lab('개념',`<select id="eC">${opt('',e.c,'(고르기)')}${Object.entries(CON).map(([k,v])=>opt(k,e.c,v)).join('')}</select>`)}${lab('난이도',`<select id="eL">${opt('',e.lv,'(고르기)')}${['하','중','상'].map(v=>opt(v,e.lv)).join('')}</select>`)}${lab('성취수준 (선택)',`<input id="eAch" value="${esc(e.ach||'')}" placeholder="예: A~B">`)}</div>
 <p class="sm" style="margin:10px 0 4px">쓰임새</p><div class="row">${Object.entries(USE).map(([k,t])=>`<label class="sm"><input type="checkbox" data-eu="${k}" ${(e.use||[]).includes(k)?'checked':''} ${cbx}>${t}</label>`).join('')}<label class="sm"><input type="checkbox" id="eCalc" ${e.calc?'checked':''} ${cbx}>계산 문제</label></div>
 <div class="grid2" style="gap:8px;grid-template-columns:120px 1fr">${lab('교과서 쪽',`<input id="eP" type="number" min="277" max="312" value="${e.src&&e.src.page||''}">`)}${lab('근거 문장 (교과서에서 그대로)',`<textarea id="eS" rows="2">${esc(e.src&&e.src.quote||'')}</textarea>`)}</div>
 ${(e.checks||[]).length?`<div class="row sm" style="margin-top:6px"><span class="mut">확인 메모를 다 봤으면</span><button class="tbtn" id="eCk">메모 지우기</button></div>`:''}
 <div class="card" style="margin-top:12px"><b class="sm">검사</b><div id="eChk">${wsChk(e)}</div></div>
 <div class="card" style="margin-top:12px"><b class="sm">학생 화면 미리보기</b><div id="ePv" style="margin-top:8px">${wsPv(e)}</div></div>
 <div class="row" style="margin-top:12px"><button class="go" id="eApv">승인하고 저장</button><button id="eSv">초안으로 저장</button>${W.edNew?'':`<button id="eArc">보관</button>`}<button id="eX2">저장 안 하고 닫기</button></div>`;
 const sh=$('sheetIn'),cl=()=>{W.ed=null;$('sheet').classList.remove('on')};$('eX').onclick=cl;$('eX2').onclick=cl;
 sh.oninput=ev=>{if(ev.target.id==='eOk')return;wsEdRead();$('eChk').innerHTML=wsChk(W.ed);$('ePv').innerHTML=wsPv(W.ed)};
 sh.onchange=ev=>{const id=ev.target.id;if(id==='eOk')return;wsEdRead();if(id==='eT'){const x=W.ed;if(x.t==='mc'&&!Array.isArray(x.ch)){x.ch=['','','',''];x.a=-1}if(x.t==='ox'&&!['O','X'].includes(x.a))x.a='';if(x.t==='blank'&&!Array.isArray(x.a))x.a=[];if(x.t==='order'&&!Array.isArray(x.items))x.items=[];evTypeInit(x);if(x.t==='mc'&&!Number.isInteger(x.a))x.a=-1}
  if(id==='eT'||id==='eCh'||id==='eEvS'||id==='eEvCh')wsEdPaint();else{$('eChk').innerHTML=wsChk(W.ed);$('ePv').innerHTML=wsPv(W.ed)}};
 const ck=$('eCk');if(ck)ck.onclick=()=>{wsEdRead();W.ed.checks=[];wsEdPaint()};
 $('eSv').onclick=()=>wsEdSave(W.edNew?'draft':W.ed.status==='approved'?'draft':W.ed.status);$('eApv').onclick=()=>wsEdSave('approved');const ar=$('eArc');if(ar)ar.onclick=()=>wsEdSave('archived');figEdBind()}
function wsEdRead(){const e=W.ed;if(!e)return;const v=id=>{const x=$(id);return x?x.value:null},lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const t=v('eT');if(t&&t!==e.t)e.t=t;e.q=v('eQ')||'';e.ex=v('eEx')||'';e.c=v('eC')||'';e.lv=v('eL')||'';e.ach=(v('eAch')||'').trim();
 e.src={page:+v('eP')||null,quote:(v('eS')||'').trim()};e.calc=!!($('eCalc')&&$('eCalc').checked);e.use=[...document.querySelectorAll('#sheetIn [data-eu]')].filter(x=>x.checked).map(x=>x.dataset.eu);
 if(e.t==='mc'&&$('eCh')){e.ch=lines(v('eCh'));e.a=$('eA')?+v('eA'):-1}
 if(e.t==='ox'&&$('eA')&&$('eA').tagName==='SELECT'&&!$('eCh'))e.a=v('eA');
 if(e.t==='blank'&&$('eA')&&$('eA').tagName==='INPUT')e.a=String(v('eA')).split(/[,，]/).map(x=>x.trim()).filter(Boolean);
 if(e.t==='order'&&$('eIt'))e.items=lines(v('eIt'));evEdRead(e);figEdRead(e)}
async function wsEdSave(st){wsEdRead();const e=W.ed,pl=W.pl,k=wsCheck(e,pl);
 if(st==='approved'){if(k.red.length)return toast('빨간 항목을 먼저 고쳐 주세요');if(k.yel.length&&!($('eOk')&&$('eOk').checked))return toast('노란 표시를 확인했다는 칸을 체크해 주세요')}
 if(e.t!=='mc'&&e.t!=='ev'){delete e.ch}if(e.t!=='order')delete e.items;if(e.t==='order')delete e.a;if(e.t!=='ev'){delete e.s;delete e.bk}if(!e.fig)delete e.fig;
 e.status=st;const d=W.db[pl],i=d.items.findIndex(x=>x.id===e.id);if(i>=0)d.items[i]=e;else d.items.push(e);
 try{await wsSave(pl);toast(st==='approved'?'승인했어요. 출제를 눌러야 학생에게 나가요':st==='archived'?'보관함으로 옮겼어요':'저장했어요');W.ed=null;$('sheet').classList.remove('on');wsPaint()}catch(er){toast('저장하지 못했어요: '+(er.code||er.message))}}
/* ---- 버튼 연결 ---- */
function wsBind(el,pl,d){const on=(id,ev,f)=>{const x=el.querySelector('#'+id);if(x)x[ev]=f};
 on('wsPl','onchange',async e=>{W.pl=e.target.value;W.sel={};W.msg='';W.pubSure=0;await wsMount()});
 el.querySelectorAll('[data-ws]').forEach(b=>b.onclick=()=>{W.sub=b.dataset.ws;W.msg='';wsPaint()});
 on('wsPub','onclick',async e=>{if(!W.pubSure){W.pubSure=1;e.target.textContent='한 번 더 누르면 학생에게 나가요';setTimeout(()=>{if(W.pubSure){W.pubSure=0;wsPaint()}},6000);return}W.pubSure=0;e.target.disabled=true;
  try{const b=await wsPublish(pl);W.msg=`출제했어요: 메인 ${b.main.length}문항 · 몬스터 ${b.bank.length}문항 · 오개념 함정 ${b.tank.length}문항. 학생은 다음에 접속(새로 고침)할 때 바뀐 문제를 받아요.`}catch(er){W.msg='출제하지 못했어요: '+(er.code||er.message)}wsPaint()});
 if(!d)return;
 // 문제 목록
 const F2=(id,k)=>on(id,'onchange',e=>{W.f[k]=e.target.value;W.sel={};wsPaint()});F2('fSt','st');F2('fT','t');F2('fL','lv');F2('fU','u');F2('fQ','q');
 on('wsNew','onclick',()=>wsOpen(null));
 el.querySelectorAll('[data-wse]').forEach(b=>b.onclick=()=>wsOpen(b.dataset.wse));
 el.querySelectorAll('[data-wsc]').forEach(b=>b.onchange=()=>{W.sel[b.dataset.wsc]=b.checked;wsPaint()});
 on('wsAll','onclick',()=>{el.querySelectorAll('[data-wsc]').forEach(b=>W.sel[b.dataset.wsc]=true);wsPaint()});on('wsNone','onclick',()=>{W.sel={};wsPaint()});
 const bulk=async(fn,msg)=>{const ids=Object.keys(W.sel).filter(k=>W.sel[k]);let n=0,skip=0;d.items.forEach(it=>{if(!ids.includes(it.id))return;const r=fn(it);if(r)n++;else skip++});
  try{await wsSave(pl);W.sel={};W.msg=msg(n,skip)}catch(e){W.msg='저장하지 못했어요: '+(e.code||e.message)}wsPaint()};
 on('wsApv','onclick',()=>bulk(it=>{const k=wsCheck(it,pl);if(k.red.length||k.yel.length)return 0;it.status='approved';return 1},(n,s)=>`${n}문항 승인${s?` · ${s}문항은 빨강·노랑 표시가 있어 건너뜀(하나씩 열어 확인)`:''}. 출제를 눌러야 학생에게 나가요.`));
 on('wsDr','onclick',()=>bulk(it=>{it.status='draft';return 1},n=>`${n}문항을 초안으로 돌렸어요.`));
 on('wsArc','onclick',()=>bulk(it=>{it.status='archived';return 1},n=>`${n}문항을 보관함으로 옮겼어요. (보관함에서 다시 꺼낼 수 있음)`));
 on('wsDel','onclick',async e=>{if(e.target.dataset.sure!=='1'){e.target.dataset.sure='1';e.target.textContent='한 번 더 누르면 완전히 지움';return}
  const ids=Object.keys(W.sel).filter(k=>W.sel[k]);const before=d.items.length;d.items=d.items.filter(it=>!(ids.includes(it.id)&&it.status==='archived'));d.main=(d.main||[]).filter(id=>d.items.some(it=>it.id===id));
  try{await wsSave(pl);W.msg=(before-d.items.length)+'문항을 완전히 지웠어요.';W.sel={}}catch(er){W.msg='지우지 못했어요: '+(er.code||er.message)}wsPaint()});
 // AI로 만들기
 el.querySelectorAll('[data-gn]').forEach(i=>i.onchange=()=>{W.gen.n[i.dataset.gn]=Math.max(0,Math.min(15,Math.floor(+i.value||0)))});
 el.querySelectorAll('[data-gt]').forEach(i=>i.onchange=()=>{W.gen.t[i.dataset.gt]=i.checked?1:0});
 on('gFig','onchange',e=>{W.gen.fig=e.target.checked?1:0});on('gU','onchange',e=>{W.gen.u=e.target.value;if(W.gen.u==='tank'){W.gen.t={mc:0,ox:1,blank:0,order:0};wsPaint()}});on('gM','oninput',e=>{W.gen.more=e.target.value});
 on('wsGo','onclick',()=>wsGenerate(pl));
 // 메인 퀘스트
 const mSave=async m=>{d.main=m;try{await wsSave(pl)}catch(e){toast('저장하지 못했어요: '+(e.code||e.message))}wsPaint()};
 const okIds=()=>(d.main||[]).filter(id=>d.items.some(it=>it.id===id&&it.status==='approved'));
 on('wsQn','onchange',async e=>{d.n=e.target.value.trim();try{await wsSave(pl);toast('퀘스트 이름 저장')}catch(er){toast('저장하지 못했어요')}wsPaint()});
 el.querySelectorAll('[data-ma]').forEach(b=>b.onclick=()=>mSave(okIds().concat(b.dataset.ma)));
 el.querySelectorAll('[data-mx]').forEach(b=>b.onclick=()=>mSave(okIds().filter(x=>x!==b.dataset.mx)));
 const mv=(i,j)=>{const m=okIds();if(j<0||j>=m.length)return;[m[i],m[j]]=[m[j],m[i]];mSave(m)};
 el.querySelectorAll('[data-mu]').forEach(b=>b.onclick=()=>mv(+b.dataset.mu,+b.dataset.mu-1));el.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>mv(+b.dataset.md,+b.dataset.md+1));
 // 파일
 on('wsImp','onchange',async e=>{const fs=[...e.target.files];if(!fs.length)return;W.busy='가져오는 중…';wsPaint();try{const r=await wsImport(fs);W.msg=`${r.add}문항을 초안으로 가져왔어요${r.upd?` · 아직 초안이던 ${r.upd}문항은 새 파일 내용으로 바꿈`:''}${r.skip?` · 이미 승인·보관한 ${r.skip}문항은 건너뜀`:''}${r.bad?` · 읽지 못한 것 ${r.bad}개`:''}. 소단원을 바꿔 가며 확인하세요.`}catch(er){W.msg='가져오지 못했어요: '+(er.code||er.message)}W.busy='';wsPaint()});
 on('wsExJ','onclick',()=>wsDownload('question-bank-'+pl+'.json',JSON.stringify({format:'sci-rpg-bank/1',place:pl,std:STD_OF(pl),items:d.items},null,1)));
 on('wsExT','onclick',()=>{const t=$('wsT');t.hidden=false;t.value=wsTSV(pl);copyText(t.value,t)});
 // 설정
 on('gKs','onclick',()=>{const k=$('gK').value.trim();if(!k)return toast('키를 붙여 넣어 주세요');W.key=k;const r=$('gKr').checked;sessionStorage.setItem('ws.gkey',k);if(r)localStorage.setItem('ws.gkey',k);else localStorage.removeItem('ws.gkey');toast('키를 이 브라우저에 저장했어요');wsPaint()});
 on('gKr','onchange',e=>{if(!W.key)return;if(e.target.checked)localStorage.setItem('ws.gkey',W.key);else localStorage.removeItem('ws.gkey')});
 on('gKx','onclick',()=>{W.key='';sessionStorage.removeItem('ws.gkey');localStorage.removeItem('ws.gkey');toast('키를 지웠어요');wsPaint()});
 on('gMs','onclick',()=>{W.model=$('gMo').value.replace(/^models\//,'').trim()||'gemini-flash-latest';localStorage.setItem('ws.model',W.model);toast('모델: '+W.model)});
 on('gMg','onclick',async()=>{try{const j=await gem('models?pageSize=200');W.models=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace(/^models\//,'')).filter(n=>/gemini/.test(n));W.msg='모델 '+W.models.length+'개를 불러왔어요. 모델 칸을 눌러 고른 뒤 "모델 저장"을 누르세요.'}catch(e){W.msg='불러오지 못했어요: '+e.message}wsPaint()});
 on('gTe','onclick',async e=>{e.target.disabled=true;e.target.textContent='시험 중…';try{const j=await gem('models/'+wsModel()+':generateContent',{contents:[{role:'user',parts:[{text:'연결 시험입니다. "연결됨"이라고만 답하세요.'}]}]});const t=(((j.candidates||[])[0]||{}).content||{}).parts;W.msg='연결됨 ('+wsModel()+'): '+((t||[]).map(x=>x.text||'').join('').trim().slice(0,40)||'응답 받음')}catch(er){W.msg='연결 실패: '+er.message}wsPaint()});
 on('gSrc','onchange',async e=>{const f=e.target.files[0];if(!f)return;try{const n=await wsUploadMd(f);W.msg=`교과서 본문을 ${n}개 소단원으로 나눠 저장했어요.`}catch(er){W.msg='저장하지 못했어요: '+(er.code||er.message)}wsPaint()});
 on('gBs','onclick',async()=>{const list=$('gBan').value.split('\n').map(x=>x.trim()).filter(Boolean);try{await F.setDoc(D('config','workshop'),{ban:list});W.ban=list;BG.clear();toast('금지어 '+list.length+'개 저장')}catch(e){toast('저장하지 못했어요: '+(e.code||e.message))}wsPaint()})}
function figNorm(f){if(!f||typeof f!=='object')return null;const o={},src=String(f.img||'').trim(),cap=String(f.cap||'').trim(),alt=String(f.alt||'').trim();
 if(src)o.img=src;if(cap)o.cap=cap.slice(0,200);if(alt)o.alt=alt.slice(0,200);
 const rows=tbRows(f.tb).slice(0,15).map(r=>({c:r.slice(0,8).map(x=>String(x==null?'':x).slice(0,80))}));
 if(rows.length)o.tb={h:(f.tb&&Array.isArray(f.tb.h)?f.tb.h:[]).slice(0,8).map(x=>String(x).slice(0,80)),r:rows};
 return o.img||o.tb?o:null}
const figOf=it=>it&&it.fig?{fig:it.fig}:{};
const figTxt=f=>f?[f.cap||'',...((f.tb&&f.tb.h)||[]),...tbRows(f&&f.tb).flat()].map(String):[];
function figSize(o,what){const n=new Blob([JSON.stringify(o)]).size;if(n>950000)throw new Error(what+' 크기가 '+Math.round(n/1024)+'KB예요. 소단원 하나는 1MB를 넘을 수 없어요. 그림을 몇 개 빼거나 표로 바꿔 주세요')}
// 그림 파일을 작게 줄인다: 선 그림은 PNG, 사진은 JPEG. 약 150KB(글자 수 20만) 이하
async function figShrink(file){
 if(/svg/i.test(file.type)){if(file.size>150000)throw new Error('SVG 그림이 너무 커요(150KB까지)');return await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(new Error('그림 파일을 읽지 못했어요'));r.readAsDataURL(file)})}
 const url=URL.createObjectURL(file);
 try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('그림 파일을 열지 못했어요. 사진(jpg)·캡처(png) 파일인지 확인해 주세요'));i.src=url});
  const draw=w=>{const s=Math.min(1,w/im.naturalWidth),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c};
  const LIM=200000;let d=draw(900).toDataURL('image/png');if(d.length<=LIM)return d;
  for(const [w,q] of [[900,.82],[760,.72],[620,.62],[480,.55]]){d=draw(w).toDataURL('image/jpeg',q);if(d.length<=LIM)return d}
  throw new Error('그림이 너무 커서 줄이지 못했어요. 필요한 부분만 잘라서 올려 주세요')}finally{URL.revokeObjectURL(url)}}
const evRole=(it,j)=>{const b=(it.bk||[])[j];return b==='결론'||b==='근거'?b:(j?'근거':'결론')};
function evItem(it,x){if(it.t!=='ev')return;it.s=String(x.s||'').replace(/_{3,}/g,'(   )');it.ch=(x.ch||[]).map(String);
 it.a=[].concat(x.a==null?[]:x.a).map(v=>v==null||v===''||!Number.isInteger(+v)?-1:+v);it.bk=it.a.map((_,j)=>evRole({bk:x.bk},j))}
// 출제본(학생용, 정답 없음)과 정답표. 보기 순서는 문항 id로 정해진 순서로 섞는다
function evMain(it){const ord=dshuf(it.ch.map((_,i)=>i),it.id+'ev'),bk=it.a.map((_,j)=>evRole(it,j));
 return{main:Object.assign({t:'ev',id:it.id,q:it.q,s:it.s,c:it.c,ch:ord.map(i=>it.ch[i]),n:it.a.length,bk},figOf(it)),key:{t:'ev',id:it.id,a:it.a.map(x=>ord.indexOf(x)),bk,ex:it.ex}}}
function evCheck(it,red,yel,pl){const f=it.fig;
 if(f&&f.tb&&it.origin==='gemini'&&pl){const src=((W.src[pl]||'')+' '+(W.rev[pl]||'')).replace(/(\d),(\d)/g,'$1$2');if(src.trim()){const nums=figTxt(f).join(' ').match(/\d+(?:\.\d+)?/g)||[],miss=[...new Set(nums)].filter(x=>!(+x<=10&&!x.includes('.'))&&!src.includes(x));if(miss.length)yel.push('표에 교과서에 없는 수: '+miss.join(', '))}}
 if(f&&f.img&&!FIG_SRC(String(f.img)))red.push('그림 주소가 올바르지 않음 (https:// 주소나 올린 그림만)');
 if(f&&f.img&&String(f.img).length>270000)red.push('그림이 너무 큼(약 200KB 넘음). 그림을 다시 올려 주세요');
 if(it.t!=='ev')return;const n=evN(it.s),ch=(it.ch||[]).map(x=>String(x).trim()),a=it.a||[];
 if(!String(it.s||'').trim())red.push('답 문장 없음');else if(n<1||n>4)red.push('답 문장의 빈칸 ( )은 1~4개');
 if(ch.length<3||ch.length>8)red.push('보기 묶음은 3~8개');if(ch.some(x=>!x))red.push('빈 보기');if(new Set(ch).size!==ch.length)red.push('같은 보기가 있음');
 if(a.length!==n||a.some(k=>!(Number.isInteger(k)&&k>=0&&k<ch.length)))red.push('빈칸마다 정답 보기를 골라 주세요');else if(new Set(a).size!==a.length)red.push('한 보기를 두 빈칸의 정답으로 쓸 수 없음');
 if(n&&ch.length&&ch.length<=n)yel.push('보기가 빈칸 수보다 많아야 헷갈리는 오답이 생김');
 if(n>=2&&!a.map((_,j)=>evRole(it,j)).includes('결론'))yel.push('결론 빈칸이 없어 오개념 신호(결론은 맞고 근거는 틀림)를 모으지 않음');
 if(n>=2&&!a.map((_,j)=>evRole(it,j)).includes('근거'))yel.push('근거 빈칸이 없음');
 if((it.use||[]).some(u=>u!=='main'))yel.push('근거 빈칸은 메인 퀘스트에만 나감');
 const cr=ch.filter((x,k)=>a.includes(k)),chars=ch.map(x=>x.length),avg=chars.reduce((s,x)=>s+x,0)/(chars.length||1);
 if(cr.some(x=>x.length>avg*2.2&&x.length>14))yel.push('정답 보기만 유난히 길면 길이로 답이 보임')}
const evAns=it=>(it.a||[]).map((k,j)=>(CIRC[j]||'')+' '+((it.ch||[])[k]||'?')).join(' / ');
// 문제 공방 미리보기(정답을 채운 모습)
function evPvHTML(e){const ch=e.ch||[],parts=evParts(e.s);
 return`<div class="evs">${parts.map((p,j)=>esc(p)+(j<parts.length-1?`<span class="evb full">${esc(ch[(e.a||[])[j]]||CIRC[j]||'')}</span>`:'')).join('')}</div><div class="evc">${(ch.length>1?dshuf(ch,e.id+'ev'):ch).map(c=>`<button disabled class="evk">${esc(c)}</button>`).join('')}</div>`}
// 문제 공방 고치는 창: 근거 빈칸 칸
function evEdHTML(e,lab){const n=evN(e.s),ch=e.ch||[],a=e.a||[];
 return lab('답 문장 (빈칸 자리에 ( ) 넣기, 1~4개. 보통 첫 빈칸은 결론, 다음 빈칸은 근거)',`<textarea id="eEvS" rows="2" placeholder="지구로부터 더 가까운 별은 (   )이다. 그 까닭은 (   ) 때문이다.">${esc(e.s||'')}</textarea>`)
 +lab('보기 묶음 (한 줄에 하나, 3~8개. 정답 말과 흔한 오개념 말을 함께)',`<textarea id="eEvCh" rows="5">${esc(ch.join('\n'))}</textarea>`)
 +(n?`<div class="grid2" style="gap:8px">${Array.from({length:n},(_,j)=>lab(`빈칸 ${CIRC[j]||j+1} 정답`,`<select id="eEvA${j}">${opt(-1,Number.isInteger(a[j])&&a[j]>=0?a[j]:-1,'(고르기)')}${ch.map((c,k)=>opt(k,a[j],String(c).slice(0,40))).join('')}</select>`)+lab(`빈칸 ${CIRC[j]||j+1} 역할`,`<select id="eEvK${j}">${['결론','근거'].map(v=>opt(v,evRole(e,j))).join('')}</select>`)).join('')}</div>`:'<p class="sm no" style="margin:6px 0 0">답 문장에 빈칸 ( )을 넣으면 빈칸마다 정답을 고를 수 있어요.</p>')
 +'<p class="sm mut" style="margin:6px 0 0">보기 묶음을 고친 뒤에는 칸 밖을 한 번 누르면 정답 고르기 목록이 바뀌어요. 빈칸마다 따로 채점해 부분 점수를 줘요. 결론 빈칸은 맞고 근거 빈칸이 틀린 학생은 학급 현황의 오개념 신호에 모여요. 학생 화면에서는 보기 순서가 섞여 나가요. 메인 퀘스트에서만 나가요.</p>'}
function evEdRead(e){if(e.t!=='ev')return;const v=id=>{const x=$(id);return x?x.value:null};
 if($('eEvS'))e.s=v('eEvS')||'';if($('eEvCh'))e.ch=String(v('eEvCh')||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const n=evN(e.s),old=e.a||[],ob=e.bk||[];
 e.a=Array.from({length:n},(_,j)=>{const x=$('eEvA'+j),k=x?+x.value:old[j];return Number.isInteger(k)&&k>=0&&k<(e.ch||[]).length?k:-1});
 e.bk=Array.from({length:n},(_,j)=>{const x=$('eEvK'+j);return x?x.value:evRole({bk:ob},j)})}
function evTypeInit(x){if(x.t==='ev'){if(!x.s)x.s='(   )이다. 그 까닭은 (   ) 때문이다.';if(!Array.isArray(x.ch))x.ch=[];if(!Array.isArray(x.a)||x.a.some(v=>!Number.isInteger(v)))x.a=[];if(!(x.use||[]).length||(x.use||[]).some(u=>u!=='main'))x.use=['main']}
 if(x.t==='blank'&&Array.isArray(x.a)&&x.a.some(v=>typeof v!=='string'))x.a=[]}
// 문제 공방 고치는 창: 그림·표 칸
function figEdHTML(e,lab){const f=e.fig||{},tb=f.tb?[(f.tb.h||[]).join(' | ')].concat(tbRows(f.tb).map(r=>r.join(' | '))).join('\n'):'';
 return`<div class="card" style="margin-top:10px"><b class="sm">그림·표 (선택)</b>
 <div class="row" style="margin-top:6px;align-items:center">${f.img?`${FIG_SRC(String(f.img))?`<img src="${esc(f.img)}" alt="" style="max-height:90px;max-width:160px;background:#fff;border-radius:6px">`:''}<span class="sm mut">${Math.round(String(f.img).length*.75/1024)}KB</span><button type="button" class="tbtn" id="eImgX">그림 빼기</button>`:''}<label class="sm">${f.img?'다른 그림으로 바꾸기':'그림 올리기 (사진·화면 캡처·그래프)'}<input type="file" id="eImg" accept="image/*"></label></div>
 ${lab('표 (한 줄에 한 행, 칸은 | 로 나눔. 첫 줄은 제목 칸. 표가 필요 없으면 비워 두기)',`<textarea id="eTb" rows="3" placeholder="별 | 연주 시차(″)&#10;A | 0.5&#10;B | 1.0">${esc(tb)}</textarea>`)}
 ${lab('그림·표 설명 (선택, 학생 화면에 작게 나옴)',`<input id="eCap" value="${esc(f.cap||'')}" maxlength="200" placeholder="예: 표 1 별의 연주 시차">`)}
 <p class="sm mut" style="margin:6px 0 0">그림은 태블릿에서 빨리 열리도록 자동으로 줄여서 저장해요(한 장 150KB 이하). 한 소단원 문제 전체가 1MB를 넘을 수 없으니, 숫자 자료는 그림보다 표로 넣어 주세요.</p></div>`}
function figEdRead(e){const tbx=$('eTb');if(!tbx)return;const f=Object.assign({},e.fig||{});
 const L=String(tbx.value||'').split('\n').map(x=>x.trim().replace(/^\|+|\|+$/g,'')).filter(x=>x.trim()).map(l=>l.split(/[|\t]/).map(c=>c.trim()));
 if(L.length>=2)f.tb={h:L[0],r:L.slice(1).map(c=>({c}))};else delete f.tb;
 f.cap=($('eCap')||{}).value||'';const n=figNorm(f);if(n)e.fig=n;else delete e.fig}
function figEdBind(){const fi=$('eImg');if(fi)fi.onchange=async ev=>{ev.stopPropagation();const file=fi.files&&fi.files[0];if(!file)return;wsEdRead();
  try{const d=await figShrink(file);W.ed.fig=figNorm(Object.assign({},W.ed.fig||{},{img:d}));wsEdPaint();toast('그림을 넣었어요 ('+Math.round(d.length*.75/1024)+'KB)')}catch(er){toast(er.message)}};
 const x=$('eImgX');if(x)x.onclick=()=>{wsEdRead();if(W.ed.fig){delete W.ed.fig.img;const n=figNorm(W.ed.fig);if(n)W.ed.fig=n;else delete W.ed.fig}wsEdPaint()}}
// Gemini가 만든 표·간단한 SVG 그림을 문항에 붙인다. 그림은 <img>로만 보여 주므로 스크립트가 돌지 않지만, 위험한 태그는 지운다.
function figSvgClean(s){s=String(s||'').trim().replace(/^```(?:svg|xml)?\s*|```$/g,'').trim();if(!/^<svg[\s>]/i.test(s)||!/<\/svg>\s*$/i.test(s)||s.length>12000)return'';
 if(/<script|<foreignObject|<iframe|<image|javascript:|data:|@import|url\s*\(\s*['"]?http/i.test(s))return'';
 s=s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi,'');if(!/xmlns=/.test(s))s=s.replace(/^<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');
 return'data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(s)))}
function figGem(it,x){const head=(x.table_head||[]).map(String),rows=(x.table_rows||[]).map(r=>String(r).split(/\s*\|\s*/));const f={cap:x.figure_caption||''};let made='';
 if(rows.length&&rows.some(r=>r.join('').trim())){f.tb={h:head,r:rows};made='표'}
 const img=figSvgClean(x.figure_svg);if(img){f.img=img;f.alt=x.figure_caption||'AI가 그린 그림';made+=(made?'·':'')+'그림'}else if(String(x.figure_svg||'').trim())it.checks.push('AI가 만든 그림이 안전 검사를 통과하지 못해 뺐어요');
 const n=figNorm(f);if(n){it.fig=n;it.checks.push('AI가 만든 '+made+': 내용과 수치가 교과서와 맞는지 미리보기에서 확인')}}
