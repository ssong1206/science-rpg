/* js/boss.js — 보스전: 탱커 고치기·디버퍼 이유 2단, 무임승차 막기, 개인 성장 도장
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 재미 요소 2차 (6판, 2026-12-08): 보스의 틀린 설명 고치기 + 근거 크리티컬 + 개인 성장 표시 ----
   - 탱커: 보스가 오개념이 담긴 말을 하면 ① 틀린 부분을 누르고 ② 바르게 고친 말을 고른다. 둘 다 맞히면 '근거 크리티컬'(방어 2회).
     선생님이 문제 공방에서 출제한 오개념 함정(O/X)과 번갈아 나온다.
   - 디버퍼: 자료 해석 답을 고른 뒤 이유를 고른다. 둘 다 맞히면 '근거 크리티컬'(약화 12초).
   - 틀려도 깎이는 것은 없다. 보스전 보상(XP)은 예전처럼 승리 한 번만. 크리티컬은 보스전 안의 연출만 바꾼다.
   - 고치기 문제에서 틀린 것은 보스전이 끝날 때 함께 보내 오개념 신호 카드에 '보스' 장소로 모인다.
   - 개인 성장: 개념마다 정답 10·20·30개에 동·은·금 도장(스킬트리), 캐릭터 화면에 '지난주의 나' 카드.
   문항 근거: 교과서 『과학2 Ⅷ 별과 우주』 쪽수를 해설에 적었다. 계산 문제는 넣지 않았다. */
// [보스의 말(조각들), 틀린 조각 번호, 고칠 말 보기(첫 번째가 정답), 해설, 개념, 교과서 쪽]
const FIX=[
 {id:'F01',s:['밤하늘에서','더 밝게 보이는 별은','언제나 지구에 더 가깝다.'],b:2,f:['실제 밝기가 다르면 멀어도 더 밝게 보일 수 있다.','언제나 지구에서 더 멀다.','언제나 표면 온도가 더 낮다.'],ex:'별의 밝기가 다른 까닭은 실제 밝기가 다르거나 지구로부터의 거리가 다르기 때문이다.',c:'c3',pg:284},
 {id:'F02',s:['지구에서 멀리 있는 별일수록','연주 시차가','커진다.'],b:2,f:['작아진다.','변하지 않는다.','두 배가 된다.'],ex:'지구에서 멀리 있는 별일수록 연주 시차는 작아진다.',c:'c2',pg:282},
 {id:'F03',s:['연주 시차는','6개월 간격으로 관측한 별의 시차의','두 배이다.'],b:2,f:['절반(1/2)이다.','네 배이다.','같은 값이다.'],ex:'시차의 1/2을 연주 시차라고 한다.',c:'c2',pg:282},
 {id:'F04',s:['겉보기 등급의 숫자가','클수록','밝게 보이는 별이다.'],b:1,f:['작을수록','6에 가까울수록','소수점이 붙을수록'],ex:'등급의 숫자가 작을수록 밝은 별이다. 1 등급 별이 6 등급 별보다 밝다.',c:'c4',pg:286},
 {id:'F05',s:['1 등급인 별은','6 등급인 별보다','약 2.5배 밝다.'],b:2,f:['100배 밝다.','5배 밝다.','6배 밝다.'],ex:'1 등급인 별은 6 등급인 별보다 100배 밝다. 이웃한 등급 사이가 약 2.5배다.',c:'c4',pg:286},
 {id:'F06',s:['절대 등급은','모든 별이 1 pc 거리에 있다고 가정했을 때의','밝기로 정한 등급이다.'],b:1,f:['모든 별이 10 pc 거리에 있다고 가정했을 때의','지구에서 맨눈으로 보이는','별의 색을 기준으로 한'],ex:'모든 별이 10 pc의 거리에 있다고 가정했을 때의 밝기로 정한 등급이 절대 등급이다.',c:'c5',pg:286},
 {id:'F07',s:['태양은','겉보기 등급이 가장 작으므로','실제로도 가장 밝은 별이다.'],b:2,f:['지구에서 가장 가까워서 가장 밝게 보이는 별이다.','실제로 가장 어두운 별이다.','표면 온도가 가장 높은 별이다.'],ex:'태양이 가장 밝게 보이는 까닭은 지구에서 가장 가까운 별이기 때문이다. 태양의 절대 등급은 4.8 등급이다.',c:'c5',pg:286},
 {id:'F08',s:['10 pc보다 가까이 있는 별은','겉보기 등급이 절대 등급보다','크다.'],b:2,f:['작다.','항상 같다.','두 배이다.'],ex:'10 pc보다 가까운 시리우스는 겉보기 등급이 절대 등급보다 작다.',c:'c5',pg:287},
 {id:'F09',s:['청백색 별 리겔은','적색 별 베텔게우스보다','표면 온도가 낮다.'],b:2,f:['표면 온도가 높다.','표면 온도가 같다.','색과 상관없이 온도를 알 수 없다.'],ex:'적색을 띠는 베텔게우스의 표면 온도는 청백색을 띠는 리겔보다 낮다.',c:'c6',pg:288},
 {id:'F10',s:['표면 온도가 매우 높은 별은','적색을','띤다.'],b:1,f:['청색을','황색을','주황색을'],ex:'표면 온도가 매우 높은 별은 청색을 띠고, 온도가 낮아지면서 청백색, 백색, 황색, 적색을 띤다.',c:'c6',pg:289}];
// 디버퍼 이유 보기(DEBUFF와 같은 순서, 첫 번째가 정답)
const DEB_WHY=[['겉보기 등급이 가장 작아서','절대 등급이 가장 작아서','백색이라서'],
 ['절대 등급이 가장 작아서','겉보기 등급이 가장 작아서','청백색이라서'],
 ['겉보기 등급이 절대 등급보다 작아서','겉보기 등급이 절대 등급보다 커서','절대 등급이 가장 작아서'],
 ['셋 중 가장 청색 쪽(청백색)이라서','절대 등급이 가장 작아서','겉보기 등급이 가장 작아서'],
 ['셋 중 적색이라서','겉보기 등급이 가장 커서','절대 등급이 가장 커서']];
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// 탱커·디버퍼 문제를 2단으로 낸다. 딜러·서포터는 원래대로
function nextQ2(){if(B&&B.end)return bossEnd();const r=S.role;if(r!=='탱커'&&r!=='디버퍼')return nextQ();
 B.fx=B.fx||[];B.tn=(B.tn||0)+1;
 if(r==='탱커'&&B.tn%2===0&&TANK.length)return nextQ(); // 짝수 번째는 선생님이 출제한 O/X 함정
 let q;
 if(r==='탱커'){const it=pick(FIX);q={kind:'fix',it,line:it.s,bad:it.b,opts:mix(it.f.map((t,i)=>({t,ok:i===0}))),ex:it.ex+` (교과서 ${it.pg}쪽)`}}
 else{const k=Math.floor(Math.random()*DEBUFF.length),d=DEBUFF[k];q={kind:'why',k,q:d[0],a:d[1],opts:mix(DEB_WHY[k].map((t,i)=>({t,ok:i===0}))),ex:'자료: '+DATA}}
 B.q=q;paint2(0)}
function paint2(step,first){const q=B.q;let h='';
 if(q.kind==='fix'){
  h=`<span class="tag r">오개념 방어 · 보스의 틀린 설명 고치기</span><p class="sm mut" style="margin:8px 0 4px">가면 쓴 별이 말한다:</p>
  <p class="bossline">"${q.line.map((t,i)=>step===0?`<button class="seg" data-seg="${i}">${esc(t)}</button>`:`<span class="seg${i===q.bad?' bad':''}">${esc(t)}</span>`).join(' ')}"</p>
  ${step===0?'<p class="sm"><b>① 틀린 부분을 누르세요.</b></p>':`<p class="sm"><b>② 어떻게 고쳐야 맞을까요?</b>${first?' <span class="ok">틀린 곳을 정확히 찾았다!</span>':' <span class="no">틀린 곳은 표시한 부분이에요.</span>'}</p><div class="opts">${q.opts.map((o,j)=>`<button data-fx="${j}">${esc(o.t)}</button>`).join('')}</div>`}`}
 else{h=`<span class="tag">자료 해석 · 답과 이유</span><p class="sm">${esc(DATA)}</p><p><b>${esc(q.q)}</b></p>
  ${step===0?`<div class="opts">${STARS.map((c,j)=>`<button data-st="${j}">${esc(c)}</button>`).join('')}</div>`:`<p class="sm">답: <b>${esc(STARS[q.pick])}</b> · <b>② 왜 그럴까요?</b></p><div class="opts">${q.opts.map((o,j)=>`<button data-fx="${j}">${esc(o.t)}</button>`).join('')}</div>`}`}
 $('bq').innerHTML=`<div class="q">${h}</div>`;
 document.querySelectorAll('#bq [data-seg]').forEach(b=>b.onclick=()=>{q.s1=+b.dataset.seg===q.bad;paint2(1,q.s1)});
 document.querySelectorAll('#bq [data-st]').forEach(b=>b.onclick=()=>{q.pick=+b.dataset.st;q.s1=q.pick===q.a;paint2(1,q.s1)});
 document.querySelectorAll('#bq [data-fx]').forEach(b=>b.onclick=()=>answer2(q.opts[+b.dataset.fx].ok))}
function answer2(s2){const q=B.q,both=q.s1&&s2;let m;
 if(q.kind==='fix'){
  if(both){B.block+=2;B.me+=35;m='근거 크리티컬! 틀린 곳과 바른 설명을 모두 찾아 오개념 공격 2회 방어 준비'}
  else if(s2){B.block++;B.me+=20;m='바르게 고쳤다! 오개념 공격 1회 방어 준비'}
  else{const t=q.line.join(' ');B.miss[t]=(B.miss[t]||0)+1;m='보스의 말에 속았다'}
  if(!both)B.fx.push({id:q.it.id,s1:q.s1?1:0,s2:s2?1:0})}
 else{
  if(both){B.deb=15;B.me+=35;m='근거 크리티컬! 3문제 동안 보스 방어력 약화 (데미지 ×1.5)'}
  else if(q.s1){B.deb=10;B.me+=25;m='보스 방어력 약화! 2문제 동안 데미지 ×1.5 · 이유는 다시 확인해 보자'}
  else m='자료를 다시 보자'}
 B.log.unshift(m);const right=q.kind==='fix'?q.opts.find(o=>o.ok).t:STARS[q.a]+' · '+q.opts.find(o=>o.ok).t;
 $('bq').innerHTML=`<div class="q"><p class="${both?'ok':s2||q.s1?'':'no'}"><b>${esc(m)}</b></p><p class="sm">바른 답: ${esc(right)}</p><p class="sm mut">${esc(q.ex)}</p><button class="go" id="nb">다음 문제</button></div>`;$('nb').onclick=nextQ2;bossStep(q.kind==='fix'?{t:'f',id:q.it.id}:{t:'w',k:q.k},both||(q.kind==='fix'?s2:q.s1),both)}
// 개인 성장: 주간 정답 수(채점기, 몬스터 정답마다)
function weekOf(day){const d=new Date(day+'T00:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const TIER=[[30,'금','#f2c94c'],[20,'은','#c9d1e0'],[10,'동','#c98a4f']];
const tierOf=c=>{const n=(S.m[c]||{}).c||0;return TIER.find(t=>n>=t[0])||null};
function tierSvg(c,p){const t=tierOf(c);return t?`<circle cx="${p[0]+56}" cy="${p[1]-22}" r="13" fill="${t[2]}" stroke="#0b1024" stroke-width="2"/><text x="${p[0]+56}" y="${p[1]-17}" text-anchor="middle" font-size="12" font-weight="700" fill="#0b1024">${t[1]}</text>`:''}
function growthCard(){const wk=P&&P.wk,now=today(),me=wk&&wk.id===weekOf(now)?wk:null,n=me?me.n:0,prev=me?me.prev:(wk&&wk.id===weekOf(dayOf(new Date(Date.now()-7*864e5)))?wk.n:0),best=P&&P.w&&P.w.sb||0;
 const msg=!prev?(n?'이번 주 기록을 쌓는 중이에요.':'이번 주 첫 몬스터를 잡아 보세요.'):n>prev?`지난주의 나보다 ${n-prev}개 더 맞혔어요!`:n===prev?'지난주의 나와 같아요. 하나만 더!':`지난주의 나까지 ${prev-n}개 남았어요.`;
 const rows=Object.keys(CON).map(c=>{const k=(S.m[c]||{}).c||0,t=tierOf(c),nx=[10,20,30].find(x=>k<x);return k?`<div class="rbar"><span>${esc(CON[c])}</span><div class="bar"><i style="width:${Math.min(100,k/30*100)}%"></i></div><span class="nw sm">${t?`<b style="color:${t[2]}">${t[1]}</b> · `:''}${nx?`${nx-k}개 더`:'완성'}</span></div>`:''}).join('');
 return`<div class="card" style="margin-top:16px"><h3>성장 기록 · 지난주의 나</h3><p class="sm mut" style="margin:4px 0 10px">다른 친구와 비교하지 않고, 나의 지난 기록과만 비교해요.</p>
 <div class="grid3"><div><b style="font-size:22px">${n}</b><div class="sm mut">이번 주 몬스터 정답 (지난주 ${prev})</div></div><div><b style="font-size:22px">${best}</b><div class="sm mut">최고 연속 정답</div></div><div><b>${esc(msg)}</b></div></div>
 <h3 style="margin-top:14px;font-size:15px">개념 도장 <span class="sm mut">정답 10개 동 · 20개 은 · 30개 금 · 오른쪽 숫자는 다음 도장까지 남은 정답</span></h3>${rows||'<p class="sm mut">아직 맞힌 개념이 없어요.</p>'}</div>`}

/* ---- 보스전 무임승차 막기 (7판, 2026-12-09) ----
   혼자 하는 보스전(연습 로봇 동료와 함께)은 그대로 두고:
   - 시간이 아니라 '내가 푼 문제'로 전투가 흘러간다. 한 문제 = 5턴(보스 HP 2000). 가만히 있으면 보스 HP가 줄지 않는다.
   - 보스전 XP는 참여 문제 BOSS_MIN개 이상일 때만. 맞힌 수는 따지지 않는다(성적 무관). 채점기가 기록(lg)을 문제 은행과 맞춰 센다.
   - 끝난 뒤 순위 대신 '내 기여'만 보여 준다. 교사 학급 현황에 보스 참여 문제 수(progress.bp).
   실제 반 친구들끼리 싸우는 전투는 나중에 만드는 길드 레이드(왼쪽 플레이어, 오른쪽 레이드 몬스터 화면). */
const BOSS_MIN=5,BOSS_TURN=5;
// 한 문제를 풀 때마다: 기록을 남기고 전투를 5턴 진행한다. 보스가 쓰러져도 해설을 읽고 '결과 보기'로 넘어간다
function bossStep(rec,ok,crit){if(!B||B.end)return;B.lg=B.lg||[];B.n=(B.n||0)+1;if(ok)B.ok=(B.ok||0)+1;if(crit)B.crit=(B.crit||0)+1;
 B.lg.push(rec);B.lg=B.lg.slice(-60);B.defer=1;for(let i=0;i<BOSS_TURN&&!B.end;i++)tick();B.defer=0;
 const nb=$('nb');if(B.end&&nb)nb.textContent='결과 보기';const c=$('bossN');if(c)c.innerHTML=bossCount()}
function bossCount(){const n=B&&B.n||0;return n>=BOSS_MIN?`푼 문제 <b>${n}</b>개 · 보상 조건 달성`:`푼 문제 <b>${n}</b> / ${BOSS_MIN}개 · ${BOSS_MIN}개 이상 풀어야 승리 보상을 받아요`}

/* ---- 보스전 (반 전체 협동, 반 친구 행동은 시뮬레이션) ---- */
let B=null,timer=null;
function vBoss(){if(!B){const mates=NAMES.map((n,i)=>({n,g:GUILDS[i%6],r:['딜러','탱커','디버퍼','서포터'][i%4],v:0}));B={max:2000,hp:2000,team:100,deb:0,block:0,t:0,me:0,mates,miss:{},log:['보스 "가면 쓴 별"이 나타났다!'],end:0,q:null}}
 const skills=Object.keys(SKILL).filter(c=>mast(c)>=80);
 $('view').innerHTML=`<section class="band"><div class="row" style="justify-content:space-between"><h1>보스전 · 가면 쓴 별</h1><button id="out">지역으로 돌아가기</button></div>
 <div class="grid2" style="margin-top:16px"><div class="card"><div class="mon" style="grid-template-columns:150px minmax(0,1fr)">${bossArt()}<div><div class="row" style="justify-content:space-between"><b>보스 HP</b><span class="sm nw" id="hpT"></span></div><div class="hp"><i id="hpB"></i></div><div class="row" style="justify-content:space-between;margin-top:10px"><b>팀 체력</b><span class="sm nw" id="tmT"></span></div><div class="hp team"><i id="tmB"></i></div><p class="sm" id="state" style="margin:10px 0 0"></p></div></div><div id="bq"></div></div>
 <div class="card"><h3>내 역할: ${esc(S.role)}</h3><p class="sm" id="bossN" style="margin:4px 0">${bossCount()}</p><p class="sm mut" style="margin:0 0 6px">함께 싸우는 반 친구들은 연습 로봇이에요. 내가 한 문제를 풀 때마다 함께 움직여요.</p><p class="sm mut">보스 기술(해금 스킬): ${skills.length?skills.map(c=>SKILL[c]).join(', ')+' · 데미지 +'+skills.length*10+'%':'아직 없음. 스킬트리 80% 이상이면 해금'}</p><div id="blog" class="sm" style="max-height:300px;overflow:auto"></div></div></div></section>`;
 $('out').onclick=()=>{stopBoss();location.hash='stars'};
 if(B.end)return bossEnd();nextQ2();B.defer=1;tick();B.defer=0;clearInterval(timer);timer=null}
function stopBoss(){clearInterval(timer);timer=null;B=null}
const mast=c=>{const r=S.m[c];return r&&r.n>=3?Math.round(r.c/r.n*100):0};
function hit(n,who,role){const mult=(B.deb>0?1.5:1)*(who==='me'?1+Object.keys(SKILL).filter(c=>mast(c)>=80).length*.1:1);const d=Math.round(n*mult);B.hp=Math.max(0,B.hp-d);if(who==='me')B.me+=d;else who.v+=d;return d}
function tick(){if(!B||B.end)return;B.t++;if(B.deb>0)B.deb--;
 B.mates.forEach(m=>{if(Math.random()<.11){if(m.r==='딜러')hit(pick([10,20,30]),m);else if(m.r==='디버퍼'){if(Math.random()<.3)B.deb=Math.max(B.deb,6);m.v+=10}else if(m.r==='탱커'){if(Math.random()<.7)B.block++;else{const t=pick(TANK)[0];B.miss[t]=(B.miss[t]||0)+1}m.v+=8}else{B.team=Math.min(100,B.team+1);m.v+=6}}});
 if(B.t%9===0){if(B.block>0){B.block--;B.log.unshift('오개념 공격! 탱커가 막아 냈다.')}else{B.team=Math.max(0,B.team-15);const t=pick(TANK)[0];B.miss[t]=(B.miss[t]||0)+1;B.log.unshift(`오개념 공격 "${t}" 팀 체력 −15`)}}
 if(B.hp<=0||B.team<=0){B.end=B.hp<=0?1:2;clearInterval(timer);if(!B.defer)bossEnd();return}
 $('hpT').textContent=B.hp.toLocaleString()+' / '+B.max.toLocaleString();$('hpB').style.width=B.hp/B.max*100+'%';$('tmT').textContent=B.team+' / 100';$('tmB').style.width=B.team+'%';
 $('state').textContent=B.deb>0?`방어력 약화 중! 데미지 ×1.5 (${Math.ceil(B.deb/BOSS_TURN)}문제 남음)`:`막아 둔 공격 ${B.block}회 · 다음 오개념 공격까지 ${Math.ceil((9-B.t%9)/BOSS_TURN)}문제`;
 $('blog').innerHTML=B.log.slice(0,14).map(l=>`<div style="padding:4px 0;border-bottom:1px solid var(--line)">${esc(l)}</div>`).join('')}
function nextQ(){const r=S.role;let html='';
 if(r==='딜러'){const all=Object.entries(BANK).flatMap(([k,v])=>v);const q=pick(all);B.q={q:q.q,ch:q.ch,a:q.a,ex:q.ex,c:q.c,p:{하:1,중:2,상:3}[q.lv]};html=`<span class="tag b">개념 문제 · 난이도 ${q.lv}</span>${figHTML(q.fig)}`}
 else if(r==='탱커'){const t=pick(TANK);B.q={q:'오개념 함정! 맞으면 O, 틀리면 X: '+t[0],ch:['O','X'],a:t[1]?0:1,ex:t[2],trap:t[0]};html='<span class="tag r">오개념 방어</span>'}
 else if(r==='디버퍼'){const d=pick(DEBUFF);B.q={q:d[0],ch:STARS,a:d[1],ex:'자료: '+DATA};html=`<span class="tag">자료 해석</span><p class="sm">${esc(DATA)}</p>`}
 else{const t=pick(TANK);B.q={sup:1,mate:pick(NAMES),trap:t[0],ex:t[2]}}
 const q=B.q;$('bq').innerHTML=q.sup?`<div class="q"><span class="tag m">서포터</span><p><b>${esc(q.mate)}</b> 학생이 "${esc(q.trap)}"를 O로 골라 틀렸다. 왜 틀렸는지 힌트를 써 주자.</p><textarea id="tip" rows="3" placeholder="예: 연주 시차는 가까운 별일수록 크게 나타나."></textarea><button class="go" id="send" style="margin-top:8px">힌트 보내기</button></div>`:
 `<div class="q">${html}<p><b>${esc(q.q)}</b></p><div class="opts">${q.ch.map((c,j)=>`<button data-b="${j}">${esc(c)}</button>`).join('')}</div>${q.c?`<div class="row" style="margin-top:10px"><button id="cardH" ${B.cardUsed?'disabled':''}>${B.cardUsed?'카드 힌트 사용함':'카드 힌트 (보스전 1회)'}</button></div><div id="cardHint"></div>`:''}</div>`;
 const ch=$('cardH');if(ch)ch.onclick=()=>{const k=CARDS.find(x=>x.c===q.c&&S.cards[x.id]);if(!k)return toast('이 개념의 카드가 아직 없어요: '+CON[q.c]);B.cardUsed=1;ch.disabled=true;ch.textContent='카드 힌트 사용함';$('cardHint').innerHTML=`<p class="card sm" style="margin-top:10px"><b>${esc(k.n)} 카드</b> · ${esc(k.t)}</p>`};
 document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>answerB(+b.dataset.b));
 const s=$('send');if(s)s.onclick=()=>{const t=$('tip').value.trim();if(t.length<10)return toast('힌트를 조금 더 자세히 (10자 이상)');B.team=Math.min(100,B.team+10);B.me+=30;B.log.unshift('내 힌트로 팀 체력 +10');S.grants.unshift({at:today(),code:S.me.code,unit:'별과 우주',item:'서포터 해설',why:t});save();bossStep({t:'s',h:t.slice(0,100)},1);nextQ2()}}
function answerB(v){const q=B.q,ok=v===q.a;let m;
 if(S.role==='딜러')m=ok?`내 공격! ${hit(30*q.p,'me')} 데미지`:'빗나갔다';
 else if(S.role==='탱커'){if(ok){B.block++;B.me+=20;m='오개념 공격 1회 방어 준비'}else{B.miss[q.trap]=(B.miss[q.trap]||0)+1;m='함정에 빠졌다'}}
 else{if(ok){B.deb=10;B.me+=25;m='보스 방어력 약화! 2문제 동안 데미지 ×1.5'}else m='자료를 다시 보자'}
 B.log.unshift(m);$('bq').innerHTML=`<div class="q"><p class="${ok?'ok':'no'}"><b>${esc(m)}</b></p><p class="sm mut">${esc(q.ex)}</p><button class="go" id="nb">다음 문제</button></div>`;$('nb').onclick=nextQ2;bossStep(S.role==='딜러'?{t:'d',q:String(q.q).slice(0,80)}:{t:'x',q:String(q.trap||'').slice(0,80)},ok)}
function bossEnd(){clearInterval(timer);const win=B.end===1;const all=[...B.mates,{n:S.me.nick+'(나)',g:S.me.guild,r:S.role,v:B.me}];
 const mvp=['딜러','탱커','디버퍼','서포터'].map(r=>[r,all.filter(m=>m.r===r).sort((a,b)=>b.v-a.v)[0]]);
 const gs=GUILDS.map(g=>[g,all.filter(m=>m.g===g).reduce((s,m)=>s+m.v,0)]).sort((a,b)=>b[1]-a[1]);const gmax=gs[0][1]||1;
 const mis=Object.entries(B.miss).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const nB=B.n||0,okB=nB>=BOSS_MIN;
 if(!B.paid&&nB){B.paid=1;if(win&&okB)S.clear['8-1-B']=1;send('8-1-B',{role:S.role,contribution:B.me,win:win?1:0,fx:(B.fx||[]).slice(0,20),lg:(B.lg||[]).slice(-60)});save();if(win)toast(okB?'보스전 승리! 채점 후 +'+XP.boss+' XP':'보스는 쓰러졌지만 참여 문제가 '+BOSS_MIN+'개보다 적어 보상이 없어요')}
 $('bq').innerHTML=`<h2 style="margin:12px 0 6px">${win?'가면 쓴 별 격파!':'후퇴! 다음 시간에 재도전'}</h2><p class="sm mut">${win?(okB?'은하 항로가 열렸다.':'다음에는 '+BOSS_MIN+'문제 이상 풀어 승리 보상을 받자.'):'XP는 깎이지 않는다. 오개념을 복습하고 다시 도전하자.'}</p>
 <h3 style="margin-top:14px">내 기여</h3><div class="grid3"><div><b style="font-size:22px">${nB}</b><div class="sm mut">푼 문제</div></div><div><b style="font-size:22px">${B.ok||0}</b><div class="sm mut">맞힌 문제</div></div><div><b style="font-size:22px">${B.crit||0}</b><div class="sm mut">근거 크리티컬</div></div></div>
 <h3 style="margin-top:14px">역할별 MVP <span class="sm mut">(연습 로봇 포함)</span></h3><table>${mvp.map(([r,m])=>`<tr><td>${r}</td><td>${esc(m?m.n:'-')}</td><td class="nw">${m?m.v:0}</td></tr>`).join('')}</table>
 <h3 style="margin-top:14px">길드별 기여도</h3>${gs.map(([g,v])=>`<div class="rbar"><span>${g}</span><div class="bar"><i style="width:${v/gmax*100}%"></i></div><span class="nw">${v}</span></div>`).join('')}
 <h3 style="margin-top:14px">이번 전투에서 많이 나온 오개념</h3><ol class="sm">${mis.map(([t,n])=>`<li>${esc(t)} <span class="mut">(${n}회)</span></li>`).join('')||'<li>없음</li>'}</ol><p class="sm mut">다음 수업 도입 자료로 쓴다.</p>
 <div class="row"><button class="go" id="fin">지역으로</button>${win?'':'<button id="re">재도전</button>'}</div>`;
 $('fin').onclick=()=>{stopBoss();location.hash='stars'};const re=$('re');if(re)re.onclick=()=>{B=null;vBoss()}}
