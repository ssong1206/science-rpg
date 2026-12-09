/* js/content.js — 출제본(문제 공방에서 내보낸 문제)을 불러와 메인 퀘스트·몬스터 문제·오개념 함정을 바꾼다. 오답의 샘 문항 찾기
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ================= 6. 문제 공방 (교사 전용: 문제 은행 · Gemini로 만들기 · 편집 · 출제) =================
   bank/{장소}    : 교사 전용 전체 문항(정답·해설·교과서 근거). 학생은 읽을 수 없다.
   sources/{장소} : 교과서 본문(md 파일을 쪽 표시로 나눠 저장). 교사 전용.
   content/{장소} : 학생에게 나가는 출제본. 메인 퀘스트는 정답 없이, 몬스터 문제는 연습용(정답 포함, XP 상한 있음).
   keys/{장소}    : 메인 퀘스트 정답표(교사 전용). 출제할 때 함께 바뀐다.
   Gemini API 키는 선생님 브라우저에만 둔다. 서버(Firestore)·학생 화면에는 저장하지 않는다. */
const MAIN0=JSON.parse(JSON.stringify(MAIN)),BANK0=JSON.parse(JSON.stringify(BANK)),TANK0=TANK.slice(),QN0=Object.fromEntries(PLACES.map(p=>[p.id,p.qn]));
let CONTENT={};
function applyContent(id,c){const p=PLACES.find(x=>x.id===id);if(!p||!c)return;CONTENT[id]=c;
 const m=Array.isArray(c.main)&&c.main.length?c.main:MAIN0[id];if(m)MAIN[id]=m;else delete MAIN[id];
 const b=Array.isArray(c.bank)&&c.bank.length?c.bank:BANK0[id];if(b)BANK[id]=b;else delete BANK[id];
 p.qn=c.n||QN0[id];
 TANK.splice(0,TANK.length,...TANK0,...Object.values(CONTENT).flatMap(x=>(x.tank||[]).filter(t=>t&&t.q).map(t=>[t.q,t.o?1:0,t.ex||''])))}
async function loadContent(){try{const sn=await F.getDocs(COL('content'));sn.forEach(d=>applyContent(d.id,d.data()))}catch(e){console.warn('content',e)}}
// 오답의 샘: 새 기록은 문항 id로, 옛 기록(번호)은 원래 문제 글로 찾는다
function wrongQ(p,w,bank){if(w.id)return bank.find(b=>b.id===w.id);const o=(BANK0[p.id]||[])[w.i];return o?bank.find(b=>b.q===o.q):bank[w.i]}
