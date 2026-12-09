/* js/monster.js — 몬스터 사냥·오답의 샘(정답 연속 불꽃, 확신 걸기 포함)
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
const fireLv=n=>n>=5?3:n>=3?2:n>=2?1:0;
const fireBonus=n=>n===3?2:(n>=5&&n%5===0)?3:0;
// 학생 화면: 오늘 불꽃 수(기기 값이 없으면 서버 값)
function fireNow(){if(!S.daily||S.daily.d!==today())S.daily={d:today(),x:0,att:0};
 if(S.daily.f==null){const st=P&&P.w&&P.w.st;S.daily.f=st&&st.d===today()?st.n:0}return S.daily.f}
function fireTag(n,up){const L=fireLv(n);return`<span id="fireT" class="fire f${L}${up?' up':''}">${L?'🔥'.repeat(L)+' '+n+'연속':'연속 정답 '+n}</span>`}
function fireHub(){const n=fireNow(),best=P&&P.w&&P.w.sb||0;return` · 오늘 연속 정답 ${n}${best?' · 최고 '+best:''}`}
/* ---- 몬스터 사냥 / 오답의 샘 (불꽃·확신 포함) ---- */
function hunt(p,w){const bank=BANK[p.id]||[];if(!bank.length)return toast('이 장소에는 아직 몬스터 문제가 없어요');const q=w?wrongQ(p,w,bank):pick(bank);if(!q){S.wrong=S.wrong.filter(x=>x!==w);save();close();return toast('선생님이 바꾼 문제라 오답 목록에서 뺐어요')}const qi=bank.indexOf(q),f0=fireNow();
 $('sheetIn').innerHTML=`<div class="row" style="justify-content:space-between"><span class="tag ${w?'m':'b'}">${w?'오답의 샘':'몬스터 사냥'} · 난이도 ${q.lv}</span><span class="row">${fireTag(f0)}<button id="x">닫기</button></span></div><div class="mon" style="margin-top:12px">${monster(p.col)}<div><h3>${esc(p.mon)}</h3><p>${esc(q.q)}</p></div></div>${figHTML(q.fig)}<div class="opts">${q.ch.map((c,j)=>`<button data-v="${j}">${esc(c)}</button>`).join('')}</div>
 <div id="cfb" class="cfb" hidden><p class="sm" style="margin:0 0 8px"><b>이 답, 얼마나 확신해요?</b></p><div class="row"><button class="go" data-cf="1">확신해요</button><button data-cf="0">잘 모르겠어요</button></div><p class="sm mut" style="margin:8px 0 0">확신하고 맞히면 골드 +1. 틀려도 아무것도 깎이지 않아요. 답을 바꾸려면 다른 보기를 누르세요.</p></div><div id="fb"></div>`;
 $('x').onclick=close;$('sheet').classList.add('on');let sel=-1;
 const decide=(v,cf)=>{const ok=v===q.a;Server.mastery(q.c,ok);const st=ROLE==='student';let msg='',more=[];
  document.querySelectorAll('#sheetIn [data-v],#sheetIn [data-cf]').forEach(x=>x.disabled=true);$('cfb').hidden=true;
  let f=f0;if(w){if(ok)f=Math.max(f0,2)}else f=ok?f0+1:0;S.daily.f=f;
  if(ok){if(w){S.wrong=S.wrong.filter(x=>x!==w);if(!st)S.items.push({k:'potion',used:0,at:today(),why:'오답의 샘 정답'});msg=st?'오답 교정 성공! 채점 후 회복 물약이 들어와요':'오답 교정 성공! 회복 물약 획득';if(f>f0)more.push('🔥 불꽃이 다시 켜졌어요 ('+f+'연속부터)')}
   else{const gd={하:2,중:3,상:5}[q.lv]||2,fb=fireBonus(f),cg=cf?1:0;if(!st){S.gold+=gd+fb+cg;S.mats++}
    msg=st?`처치! 골드 ${gd} · 재료 1개 · XP는 채점 후 반영(하루 한도 안에서)`:`처치! 재료 1개 · 골드 ${gd}`;
    if(cf)more.push('확신 적중! 골드 +1');if(fb)more.push(`🔥 ${f}연속! 불꽃 보너스 골드 +${fb}`);else if(fireLv(f)>fireLv(f0))more.push(`🔥 불꽃 ${fireLv(f)}단계!`)}}
  else{if(!S.wrong.some(x=>x.p===p.id&&(q.id?x.id===q.id:x.i===qi)))S.wrong.push(q.id?{p:p.id,i:qi,id:q.id}:{p:p.id,i:qi});msg='놓쳤다. 오답의 샘에 저장됨';
   if(cf)more.push('확신했는데 놓친 문제예요. 이런 문제가 진짜 공부거리예요. 해설을 꼭 읽어 보세요.');if(!w&&f0>=2)more.push('불꽃이 꺼졌어요. 오답의 샘에서 맞히면 다시 켜져요.')}
  queueMon(p.id,{q:qi,id:q.id||'',pick:v,well:w?1:0,cf:cf?1:0});save();
  const t=$('fireT');if(t)t.outerHTML=fireTag(f,fireLv(f)>fireLv(f0));
  $('fb').innerHTML=`<p class="${ok?'ok':'no'}"><b>${msg}</b></p>${more.map(m=>`<p class="sm" style="margin:4px 0">${esc(m)}</p>`).join('')}<p class="sm mut">${esc(q.ex)}</p><div class="row"><button class="go" id="nx">${w?'닫기':'다음 몬스터'}</button></div>`;
  $('nx').onclick=()=>w?close():hunt(p);chrome()};
 document.querySelectorAll('#sheetIn [data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;if(w)return decide(v,0);sel=v;
  document.querySelectorAll('#sheetIn [data-v]').forEach(x=>x.classList.toggle('pick',x===b));$('cfb').hidden=false});
 document.querySelectorAll('#sheetIn [data-cf]').forEach(b=>b.onclick=()=>{if(sel>=0)decide(sel,b.dataset.cf==='1')})}
