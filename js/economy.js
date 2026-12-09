/* js/economy.js — 경제(학생 쪽): 지갑 보기, 팩 열기, 요청 보내기. 실제 처리는 teacher/grader.js의 채점기
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
// 학생 화면: progress에서 보이는 값을 만든다(열어 보지 않은 팩의 카드는 아직 도감에 안 보임)
function ecoView(tell){if(ROLE!=='student'||!S||!P)return[];const old={g:S.gold||0,p:S.packs||0,i:(S.items||[]).length},got=[];
 S.items=(P.rw.items||[]).map((it,i)=>({k:it.k,used:P.iu&&P.iu[i]?1:0,at:it.at,why:it.why}));
 const w=P.w;if(!w){S.gold=P.rw.gold||0;S.mats=0;S.packs=0;S.cards={};S.pity=0;S.packDay={d:'',n:0};S.nickT={bought:0,have:0};S.nickSet=0;S.nickReq=null;S.set8=0;return got}
 S.gold=w.gold;S.mats=w.mats;S.pity=w.pity;S.packDay=w.pd||{d:'',n:0};S.nickT={bought:w.nb||0,have:w.nh||0};S.nickSet=w.ns||0;S.nickReq=P.nreq||null;S.set8=P.set8||0;
 if(!S.daily||S.daily.d!==today())S.daily={d:today(),x:0,att:0};S.daily.att=w.att===today()?1:0;
 const seen=S.pkSeen||0,un=(P.pk||[]).filter(x=>x.n>seen),cards=Object.assign({},P.cards||{});
 un.forEach(x=>x.c.forEach(c=>{cards[c.id]=(cards[c.id]||0)-1;if(cards[c.id]<=0)delete cards[c.id]}));S.cards=cards;S.packs=un.length;
 if(un.some(x=>x.done))S.set8=0; // 완성 팩을 열어 볼 때 축하
 if(tell){if(S.gold>old.g)got.push('골드 '+(S.gold-old.g));if(S.packs>old.p)got.push('카드팩 '+(S.packs-old.p)+'개');for(let i=old.i;i<S.items.length;i++)got.push(ITEMS[S.items[i].k]||'아이템')}
 return got}
// 학생 팩 열기: 선생님 채점기가 이미 뽑아 둔 결과를 차례로 보여 준다
function openPackS(){const seen=S.pkSeen||0,x=(P&&P.pk||[]).filter(p=>p.n>seen).sort((a,b)=>a.n-b.n)[0];if(!x)return null;
 S.pkSeen=x.n;save();ecoView(false);
 const out=x.c.map(c=>{const k=CARDS.find(z=>z.id===c.id);return k&&{k,isNew:!c.d,conv:c.d?DUP[k.r]:null}}).filter(Boolean);return{out,done:!!x.done}}
// 학생 요청 보내기: 같은 종류 요청은 하나씩. 선생님 화면이 켜져 있으면 몇 초 안에 처리된다
const PEND={};
async function ecoAct(q,ans,label){if(PEND[q])return toast('앞 요청을 처리하는 중이에요. 잠시만 기다려 주세요');PEND[q]=1;if(view!=='boss')render();
 const sid=await send(q,ans);if(!sid){delete PEND[q];if(view!=='boss')render();return}
 toast(label+' · 선생님 화면이 켜져 있으면 몇 초 안에 처리돼요');
 WAIT[sid]=r=>{delete PEND[q];if(r.msg)toast(r.msg);if(view!=='boss')render()}}
