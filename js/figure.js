/* js/figure.js — 그림·표와 근거 빈칸 문제(학생 화면)
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 그림·표 + 근거 빈칸 문제 (8판, 2026-12-09) ----
   1) 그림·표: 모든 유형의 문항에 fig를 붙일 수 있다. 메인 퀘스트·몬스터 사냥·보스전 딜러 문제에 함께 나온다.
      fig = {img:'data:image/…' 또는 'https://…', tb:{h:[제목 칸], r:[{c:[칸…]}…]}, cap:'설명', alt:'그림 설명(화면 읽기용)'}
      표는 글자로 그려서 저사양 태블릿에서도 가볍다. 그림은 문제 공방에서 올릴 때 약 150KB 이하로 줄여 저장한다
      (Firestore 문서 한 개는 1MB까지라서). 표 줄은 Firestore가 '배열 안 배열'을 못 받아서 {c:[…]} 모양으로 둔다.
   2) 근거 빈칸(ev): 상황·질문(q) + 답 문장(s, 빈칸 '(   )' 1~4개) + 보기 묶음(ch).
      학생은 보기를 빈칸으로 끌어다 놓거나, 빈칸을 누르고 보기를 눌러 채운다(태블릿용).
      정답(a: 빈칸마다 보기 번호)은 정답표(keys)에만 있고 학생 화면에는 없다. 학생 화면에는 보기 순서를 섞어 내보낸다.
      빈칸마다 따로 채점해 부분 점수를 준다. 결론 빈칸은 맞고 근거 빈칸이 틀리면 progress.cf['E|장소~문항']에 모아
      교사 학급 현황의 '오개념 신호'에 보여 준다. 메인 퀘스트에서만 나간다(서버 채점). */
const FIG_SRC=s=>/^data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]/i.test(s)||/^https:\/\/[^\s"'<>()]+$/i.test(s);
const tbRows=t=>(t&&Array.isArray(t.r)?t.r:[]).map(r=>Array.isArray(r)?r:r&&Array.isArray(r.c)?r.c:[]).filter(r=>r.length);
const CIRC='①②③④⑤⑥⑦⑧';
function figHTML(f){if(!f||typeof f!=='object')return'';let h='';const src=String(f.img||'');
 if(src&&FIG_SRC(src))h+=`<img class="figi" src="${esc(src)}" alt="${esc(f.alt||f.cap||'문제 그림')}">`;
 const rows=tbRows(f.tb),hd=f.tb&&Array.isArray(f.tb.h)?f.tb.h:[];
 if(rows.length)h+=`<div class="scroll"><table class="figt">${hd.some(x=>String(x).trim())?`<tr>${hd.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>`:''}${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
 return h?`<figure class="fig">${h}${f.cap?`<figcaption class="sm mut">${esc(f.cap)}</figcaption>`:''}</figure>`:''}

/* 근거 빈칸 */
const EV_RE=/\(\s*\)/g;
const evN=s=>(String(s||'').match(EV_RE)||[]).length;
const evParts=s=>String(s||'').split(EV_RE);
// 학생 화면
const EVS={}; // 문항마다 지금 고른 빈칸
const evInit=q=>Array(q.n||evN(q.s)).fill(null);
function evHTML(q,i,a){a=a||[];const parts=evParts(q.s),sel=EVS[i];let s='';
 parts.forEach((p,j)=>{s+=esc(p);if(j<parts.length-1){const v=a[j],full=v!=null&&q.ch[v]!=null;
  s+=`<button type="button" class="evb${full?' full':''}${sel===j?' sel':''}" data-eb="${i}" data-j="${j}" aria-label="빈칸 ${j+1}${full?': '+esc(q.ch[v])+' (누르면 비움)':''}">${full?esc(q.ch[v]):`<span class="mut">${CIRC[j]||''} ${esc((q.bk||[])[j]||'')}</span>`}</button>`}});
 return`<div class="evs">${s}</div><p class="sm mut" style="margin:8px 0 4px">보기를 빈칸으로 끌어다 놓거나, 빈칸을 누른 뒤 보기를 누르세요. 채운 빈칸을 누르면 비워져요.</p><div class="evc">${q.ch.map((c,k)=>`<button type="button" class="evk" data-ek="${i}" data-k="${k}" ${a.includes(k)?'disabled':''}>${esc(c)}</button>`).join('')}</div>`}
function evBind(ans,paint){
 const put=(i,j,k)=>{const a=ans[i];const was=a.indexOf(k);if(was>=0)a[was]=null;a[j]=k;const nx=a.findIndex(v=>v==null);EVS[i]=nx>=0?nx:undefined;paint()};
 const clr=()=>document.querySelectorAll('.evb.over').forEach(z=>z.classList.remove('over'));
 document.querySelectorAll('#sheetIn [data-eb]').forEach(b=>b.onclick=()=>{const i=+b.dataset.eb,j=+b.dataset.j;if(ans[i][j]!=null){ans[i][j]=null;EVS[i]=j}else EVS[i]=EVS[i]===j?undefined:j;paint()});
 document.querySelectorAll('#sheetIn [data-ek]').forEach(b=>{const i=+b.dataset.ek,k=+b.dataset.k;
  b.onclick=()=>{if(b._drag)return;const a=ans[i];let j=EVS[i];if(j==null||a[j]!=null)j=a.findIndex(v=>v==null);if(j<0)return toast('빈칸이 모두 찼어요. 바꿀 빈칸을 눌러 비운 뒤 고르세요');put(i,j,k)};
  b.onpointerdown=e=>{if(b.disabled||(e.button||0)>0)return;const x0=e.clientX,y0=e.clientY;let g=null;b._drag=0;
   const at=ev=>{const t=document.elementFromPoint(ev.clientX,ev.clientY),bl=t&&t.closest&&t.closest('[data-eb]');return bl&&+bl.dataset.eb===i?bl:null};
   const mv=ev=>{if(!g&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<8)return;ev.preventDefault();
    if(!g){g=b.cloneNode(true);g.className='evk evg';g.removeAttribute('data-ek');document.body.appendChild(g);b._drag=1}
    g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';clr();const bl=at(ev);if(bl)bl.classList.add('over')};
   const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!g)return;g.remove();clr();
    setTimeout(()=>{b._drag=0},0);const bl=ev.type==='pointerup'&&at(ev);if(bl)put(i,+bl.dataset.j,k)};
   addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}})}
function evRes(q,r,i){const b=r.bl&&r.bl[i];if(!b||q.t!=='ev')return'';
 return`<div class="sm" style="margin:2px 0">${[...b].map((x,j)=>`${CIRC[j]||''} ${esc((q.bk||[])[j]||'빈칸')} <b class="${x==='1'?'ok':'no'}">${x==='1'?'○':'×'}</b>`).join(' · ')}</div>`}
