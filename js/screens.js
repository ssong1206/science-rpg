/* js/screens.js — 화면: 로비·탐험 지도·별과 우주·메인 퀘스트 활동지(내장판)
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ================= 5. 화면 ================= */
const TABS=[['lobby','로비'],['map','탐험'],['stars','별과 우주'],['hero','캐릭터'],['bag','가방'],['guild','길드'],['teacher','교사 모드']];
let view='lobby',cont=1,wsel=7,psel=1;
function lesson(){const att=S.daily.d===today()&&S.daily.att;return`<div class="steps" style="margin:16px 0 20px"><div class="step ${att?'':'now'}"><b>시작</b><span class="sm mut">접속·출석 보상</span><div style="margin-top:6px">${att?'<span class="tag m">받음</span>':'<button class="go" id="att">출석 보상 받기</button>'}</div></div><div class="step ${att?'now':''}"><b>메인</b><span class="sm mut">오늘의 메인 퀘스트</span></div><div class="step"><b>자유</b><span class="sm mut">몬스터 사냥·오답의 샘</span><div class="sm" style="margin-top:6px">추가 XP ${S.daily.d===today()?S.daily.x:0}/${XP.cap}</div></div><div class="step"><b>마무리</b><span class="sm mut">레벨업·반 현황 확인</span></div></div>`}
function vMap(){const w=WORLD[cont];const nodes=w.units.map((u,i)=>({t:u[0],s:STAT[u[1]],ic:i+1,st:w.g===2&&i===7?'open':'lock'}));
 const u=w.units[wsel]||w.units[0];const live=w.g===2&&wsel===7;
 $('view').innerHTML=`<section class="band"><div class="row" style="justify-content:space-between"><h1>탐험 지도</h1><div class="tabs">${WORLD.map((x,i)=>`<button data-c="${i}" class="${i===cont?'on':''}">${x.g}학년 대륙</button>`).join('')}</div></div>${lesson()}
 <div class="grid2"><div><div class="route" id="rt"></div><p class="sm mut">${esc(w.name)} · 대단원 순서는 2022 개정 교육과정 영역 순서이며, 학교 교과서 목차에 맞춰 바꿀 수 있다.</p></div>
 <aside class="card"><span class="tag b">${STAT[u[1]]}</span><h2 style="margin:10px 0 6px">${esc(u[0])}</h2>
 ${u[2]?`<p>지역: <b>${esc(u[2])}</b><br>단원 보스: <b>${esc(u[3])}</b></p>`:'<p class="mut">지역 이름과 보스는 이 단원을 설계할 때 정한다.</p>'}
 ${live?`<p>중단원 2곳, 장소 6곳, 보스 3마리. 지금 플레이할 수 있는 첫 단원이다.</p><button class="go" onclick="location.hash='stars'">지역 들어가기</button>`:`<p class="mut">${w.g===1?'1학년 지역은 계획안의 단원 지도대로 열린다. 진도보다 한 단원 앞서 활동지와 보스전을 만든다.':'콘텐츠 제작 예정. 진도에 맞춰 한 단원씩 열린다.'}</p>`}</aside></div></section>`;
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cont=+b.dataset.c;wsel=cont===1?7:0;render()});
 const att=$('att');if(att)att.onclick=()=>{if(ROLE==='student')return ecoAct('att',{},'출석 보상 요청');if(S.daily.d!==today())S.daily={d:today(),x:0,att:0};S.daily.att=1;S.mats++;S.gold+=5;save();toast('출석 보상: 사냥 재료 1개 · 골드 5');render()};
 const n=w.units.length;route($('rt'),nodes,zig(n,9,91),vzig(n),wsel,i=>{wsel=i;vMap()})}
const pState=(p,i)=>{if(S.clear[p.id])return'done';if(ROLE==='teacher')return'open';return S.open&&S.open[p.id]?'open':'lock'}; // 장소는 선생님이 학급별로 연다(교사 모드 > 장소 열기)
function vStars(){const nodes=PLACES.map((p,i)=>({t:p.n,s:p.boss?p.qn:p.s,ic:p.boss?'보스':i<4?i+1:i-3,st:pState(p,i),boss:p.boss}));const p=PLACES[psel],st=nodes[psel].st,bank=BANK[p.id]||[];
 const wrong=S.wrong.filter(w=>w.p===p.id).length;
 $('view').innerHTML=`<section class="band"><div class="row" style="justify-content:space-between"><div><span class="tag">2학년 Ⅷ</span> <span class="tag b">지구력</span><h1 style="margin-top:8px">별과 우주</h1></div><div class="sm mut">1. 별 → 별빛 관측소 · 2. 우주 → 은하 항로 · 최종 → 우주의 끝</div></div>
 <div class="route" id="rt" style="margin-top:16px"></div>
 <div class="grid2" style="margin-top:20px"><div class="card">
 <div class="row"><span class="tag ${p.boss?'r':'b'}">${esc(p.s)}</span>${p.std?`<span class="tag">[${p.std}]</span>`:''}${st==='done'?'<span class="tag m">클리어</span>':st==='lock'?'<span class="tag">잠김 · 선생님이 열어 줘요</span>':''}</div>
 <h2 style="margin:10px 0 4px">${esc(p.n)}</h2><p class="mut" style="margin:0 0 14px">${p.boss?'보스전':'메인 퀘스트'}: <b style="color:var(--ink)">${esc(p.qn)}</b></p>
 ${p.boss?bossPanel(p,st):placePanel(p,st,bank,wrong)}</div>
 <div class="card"><h3>오늘 이 장소에서</h3>${p.boss?'<p class="sm">반 전체가 함께 보스 HP를 깎는다. 역할마다 풀 문제가 다르다.</p><ul class="sm"><li>딜러: 개념 문제로 데미지</li><li>탱커: 오개념 함정 막기</li><li>디버퍼: 별 자료표 해석으로 방어력 낮추기</li><li>서포터: 친구에게 힌트를 써 주고 팀 회복</li></ul>':`<p class="sm">1) 메인 퀘스트 활동지를 풀어 80% 이상이면 클리어.<br>2) 남는 시간에 몬스터 사냥(하루 추가 XP ${XP.cap} 상한).<br>3) 틀린 문제는 오답의 샘에서 다시 풀면 회복 물약.</p>`}
 <p class="sm mut">관련 개념: ${p.boss?'중단원 전체':[...new Set((MAIN[p.id]||[]).map(q=>CON[q.c]))].join(', ')||'설계 계획안 참고'}</p></div></div></section>`;
 route($('rt'),nodes,[[8,68],[19,32],[30,68],[41,28],[52,68],[63,32],[74,68],[83,30],[92,66]],vzig(9),psel,i=>{psel=i;vStars()},.42,[[0,46.5,'1. 별 · 별빛 관측소','rgba(143,211,255,.06)'],[46.5,87.5,'2. 우주 · 은하 항로','rgba(99,224,189,.05)'],[87.5,100,'최종','rgba(255,107,94,.08)']]);
 document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act,p))}
function placePanel(p,st,bank,wrong){const live=!!MAIN[p.id];if(!live)return`<p>활동지: ${esc(p.qn)}<br>가상 실험·보고서: ${esc(p.exp)}</p><p class="mut sm">이 장소의 활동지와 문제 은행은 제작 예정이다. 별 중단원 보스를 물리치면 은하 항로가 열린다.</p>`;
 return`<div class="grid3" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
 <div><b>메인 퀘스트</b><p class="sm mut" style="margin:4px 0 8px">${MAIN[p.id].some(q=>q.t==='ev')?'빈칸·퀴즈·근거 빈칸':'빈칸·퀴즈·순서 매기기'} ${MAIN[p.id].length}문항 · +${XP.main} XP</p><button class="go" data-act="main" ${st==='lock'?'disabled':''}>${S.clear[p.id]?'다시 풀기':'퀘스트 시작'}</button></div>
 <div><b>가상 실험·보고서</b><p class="sm mut" style="margin:4px 0 8px">${esc(p.exp)} · 별도 HTML 활동지 연결 · +${XP.report} XP</p><button data-act="exp" ${st==='lock'?'disabled':''}>결과 형식 시험 제출</button></div>
 <div><b>몬스터 사냥</b><p class="sm mut" style="margin:4px 0 8px">${esc(p.mon)} · 문제 은행 ${bank.length}/20~30문항 · +${XP.monster} XP${fireHub()}</p><button data-act="hunt" ${st==='lock'||!bank.length?'disabled':''}>사냥하기</button></div>
 <div><b>오답의 샘</b><p class="sm mut" style="margin:4px 0 8px">다시 풀 문제 ${wrong}개 · 맞히면 회복 물약</p><button data-act="well" ${wrong?'':'disabled'}>다시 도전</button></div></div>`}
function bossPanel(p,st){if(p.id!=='8-1-B')return`<p class="mut">${p.id==='8-F'?'두 중단원 보스를 모두 물리치면 열린다. 한 차시 전체를 쓰는 최종 보스전.':'은하 항로 세 장소를 클리어하면 열린다.'}</p>`;
 return`<div class="mon">${bossArt()}<div><p>학급 인원 × 100 = HP 2,700. 반 전체 협동전, 15~20분.</p><label class="sm mut" for="role">이번 보스전 내 역할</label><select id="role">${['딜러','탱커','디버퍼','서포터'].map(r=>`<option ${S.role===r?'selected':''}>${r}</option>`).join('')}</select>
 <div class="row" style="margin-top:10px"><button class="boss" data-act="boss">${st==='lock'?'미리 체험하기':'보스전 입장'}</button>${st==='lock'?'<span class="sm mut">색의 용광로까지 클리어하면 정식으로 열린다</span>':''}</div></div></div>`}
function act(a,p){
 if(a==='main')openQuest(p);
 if(a==='exp'){send(p.id+'-exp',{table:[[1,'0.8″'],[2,'0.4″']],conclusion:'별이 멀수록 시차가 작아진다.'}).then(id=>{if(id)toast('보고서 제출 · 채점 후 +'+XP.report+' XP, 서술형은 선생님 확인 뒤 +'+XP.reportOk+' XP')})}
 if(a==='hunt')hunt(p);
 if(a==='well'){const w=S.wrong.find(x=>x.p===p.id);hunt(p,w)}
 if(a==='boss'){S.role=$('role').value;save();location.hash='boss'}}
/* ---- 퀘스트 활동지(내장판) ---- */
function openQuest(p){const qs=MAIN[p.id],ans=qs.map(q=>q.t==='order'?[]:q.t==='ev'?evInit(q):null);Object.keys(EVS).forEach(k=>delete EVS[k]);
 const body=()=>qs.map((q,i)=>`<div class="q"><b>${i+1}. ${esc(q.q)}</b>${figHTML(q.fig)}${q.t==='ev'?evHTML(q,i,ans[i]):q.t==='mc'?`<div class="opts">${q.ch.map((c,j)=>`<button data-q="${i}" data-v="${j}" class="${ans[i]===j?'pick':''}">${esc(c)}</button>`).join('')}</div>`:q.t==='blank'?`<input id="b${i}" placeholder="정답 입력" style="margin-top:10px" value="${esc(ans[i]||'')}">`:`<div class="sm mut" style="margin-top:6px">내 순서: ${ans[i].length?ans[i].map(esc).join(' → '):'아직 없음'}</div><div class="ord">${shufCache[i].map(it=>`<button data-o="${i}" data-v="${esc(it)}" ${ans[i].includes(it)?'disabled':''}>${esc(it)}</button>`).join('')}<button data-r="${i}">다시</button></div>`}</div>`).join('');
 const shufCache=qs.map(q=>q.t==='order'?shuf(q.items):null);
 const paint=()=>{qs.forEach((q,i)=>{const e=$('b'+i);if(e)ans[i]=e.value});$('sheetIn').innerHTML=`<div class="row" style="justify-content:space-between"><span class="tag b">${esc(p.id)} · ${esc(p.s)}</span><button id="x">닫기</button></div><h2 style="margin:10px 0">${esc(p.qn)}</h2><p class="sm mut">80% 이상 맞히면 클리어. 틀려도 해설을 보고 다시 도전할 수 있고 XP는 깎이지 않는다.</p>${body()}<button class="go" id="sub" style="width:100%;margin-top:10px">제출하기</button>`;
  $('x').onclick=close;$('sub').onclick=submit;
  document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ans[+b.dataset.q]=+b.dataset.v;paint()});
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ans[+b.dataset.o].push(b.dataset.v);paint()});
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ans[+b.dataset.r]=[];paint()});evBind(ans,paint)};
 const submit=async()=>{qs.forEach((q,i)=>{const e=$('b'+i);if(e)ans[i]=e.value});
  $('sheetIn').innerHTML='<h2>답안을 보내는 중…</h2><p class="sm mut">잠시만 기다려 주세요.</p>';
  const sid=await send(p.id,ans.slice());if(!sid){paint();return}
  const show=r=>{$('sheetIn').innerHTML=`<h2>${r.ok?'퀘스트 클리어!':'조금만 더!'}</h2><p style="font-size:44px;font-family:'Noto Serif KR',serif;margin:8px 0" class="${r.ok?'ok':'no'}">${r.score}점</p><p>${r.ok?(r.pack?`+${r.xp} XP${r.retry?' (다시 풀어 통과)':''} · 골드 20 · 별과 우주 카드팩 1개`:'이미 클리어한 퀘스트라 XP는 한 번만 받는다.'):'80% 이상이면 클리어. 해설을 보고 다시 도전하자.'}</p>${qs.map((q,i)=>`<div class="q"><span class="${r.detail[i]?'ok':'no'}">${r.detail[i]?'○':r.bl&&r.bl[i]&&r.bl[i].includes('1')?'△':'×'}</span> ${esc(q.q)}${evRes(q,r,i)}<div class="sm mut">${esc((r.ex||[])[i]||'')}</div></div>`).join('')}<div class="row"><button class="go" id="again">${r.ok?'지도로':'다시 도전'}</button></div>`;
   $('again').onclick=()=>{if(r.ok){close();render()}else openQuest(p)}};
  $('sheetIn').innerHTML='<h2>제출 완료! 채점 중…</h2><p class="sm">선생님 화면의 자동 채점기가 켜져 있으면 몇 초 안에 결과가 나와요.</p><p class="sm mut">창을 닫아도 괜찮아요. 채점되면 XP와 보상이 자동으로 들어와요.</p><button id="x">닫기</button>';$('x').onclick=close;
  WAIT[sid]=r=>{if($('sheet').classList.contains('on')&&$('x'))show(r);else toast(p.qn+' 채점 완료 · '+r.score+'점')}};
 $('sheet').classList.add('on');paint()}
function close(){$('sheet').classList.remove('on');flushMon();render()}
