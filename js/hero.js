/* js/hero.js — 캐릭터 화면·스킬트리·닉네임(학생 쪽)
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 캐릭터 ---- */
function radar(){const k=Object.keys(STAT),mx=Math.max(60,...k.map(x=>S.stat[x]||0)),cx=170,cy=150,R=105;const pt=(i,r)=>[cx+r*Math.sin(i/6*2*Math.PI),cy-r*Math.cos(i/6*2*Math.PI)];
 const ring=f=>k.map((_,i)=>pt(i,R*f).join(',')).join(' ');const poly=k.map((x,i)=>pt(i,R*(S.stat[x]||0)/mx).join(',')).join(' ');
 return`<svg viewBox="0 0 340 300" role="img" aria-label="영역 스탯 레이더">${[.33,.66,1].map(f=>`<polygon points="${ring(f)}" fill="none" stroke="#2a3870"/>`).join('')}${k.map((_,i)=>`<line x1="${cx}" y1="${cy}" x2="${pt(i,R)[0]}" y2="${pt(i,R)[1]}" stroke="#2a3870"/>`).join('')}<polygon points="${poly}" fill="rgba(143,211,255,.3)" stroke="#8fd3ff" stroke-width="2.5"/>${k.map((x,i)=>{const p=pt(i,R+26);return`<text x="${p[0]}" y="${p[1]+5}" fill="#eef1ff" font-size="14" text-anchor="middle">${STAT[x]} ${S.stat[x]||0}</text>`}).join('')}</svg>`}
function tree(){const pos={c1:[12,14],c2:[38,14],c3:[12,52],c4:[38,52],c5:[64,33],c6:[12,90],c7:[88,8],c8:[88,36],c9:[88,64],c10:[88,92]};const W=760,H=380;const L=[['c1','c2'],['c3','c4'],['c2','c5'],['c4','c5'],['c7','c8'],['c7','c9']];
 const P=c=>[pos[c][0]*W/100,pos[c][1]*H/100+10];
 return`<svg viewBox="0 0 ${W} ${H+20}" role="img" aria-label="별과 우주 스킬트리"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5 0 10z" fill="#56659e"/></marker></defs>${L.map(([a,b])=>{const p=P(a),q=P(b),dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);return`<line x1="${p[0]+dx/d*62}" y1="${p[1]+dy/d*26}" x2="${q[0]-dx/d*66}" y2="${q[1]-dy/d*28}" stroke="#56659e" stroke-width="2" marker-end="url(#ar)"/>`}).join('')}
 ${Object.keys(CON).map(c=>{const p=P(c),v=mast(c),on=v>=80;return`<g><rect x="${p[0]-62}" y="${p[1]-26}" width="124" height="52" rx="14" fill="${on?'#63e0bd':v?'#1d3170':'#141b33'}" stroke="${on?'#63e0bd':v?'#8fd3ff':'#2a3870'}" stroke-width="2"/><text x="${p[0]}" y="${p[1]-3}" text-anchor="middle" font-size="14" fill="${on?'#06261d':'#eef1ff'}">${CON[c]}</text><text x="${p[0]}" y="${p[1]+16}" text-anchor="middle" font-size="13" fill="${on?'#06261d':'#aab4dc'}">${on?(SKILL[c]||'해금'):v+'%'}</text>${tierSvg(c,p)}</g>`}).join('')}</svg>`}
/* ---- 닉네임: 첫 설정은 무료, 이후 변경은 변경권 필요. 모든 설정·변경은 교사 승인 뒤 반영 ---- */
const NICK_PRICE=150,NICK_MAX=2; // 변경권 가격은 임시값
const BAN=['바보','멍청','병신','씨발','시발','개새','존나','좆','fuck','shit','sex','섹스','죽어','꺼져','찐따','장애','틀딱','한남','김치녀','일베','선생','교사','관리자','admin']; // 견본 금칙어
function nickCheck(v){const t=v.trim(),low=t.toLowerCase().replace(/\s/g,'');
 if(t.length<2||t.length>8)return'2~8자로 지어 주세요';
 if(!/^[가-힣A-Za-z0-9]+$/.test(t))return'한글, 영문, 숫자만 쓸 수 있어요';
 if(/\d{4,}/.test(t))return'숫자는 3자리까지만 쓸 수 있어요 (학번 금지)';
 if(BAN.concat(S.ban||[]).some(w=>low.includes(w.toLowerCase())))return'쓸 수 없는 낱말이 들어 있어요';
 if(t===S.me.nick)return'지금 닉네임과 같아요';return''}
function nickCard(){const r=S.nickReq,t=S.nickT,locked=S.nickSet&&!t.have;
 return`<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3>닉네임</h3><span class="sm mut">지금: <b style="color:var(--ink)">${esc(S.me.nick)}</b>${S.me.nick===S.me.autoNick?' (자동)':''}</span></div>
 <p class="sm" style="margin:6px 0 10px">실명, 학번, 친구 이름은 쓸 수 없어요. 신청하면 선생님이 확인한 뒤 바뀌어요.${S.nickSet?'':' <b>처음 한 번은 무료</b>이고, 그 뒤에는 바꿀 수 없어요.'}</p>
 ${r?`<p>승인 대기 중: <b>${esc(r.name)}</b> <span class="tag">${r.kind==='set'?'첫 설정':'변경권 사용'}</span></p><button id="nCancel">신청 취소</button>`:
 locked?`<p class="sm mut">닉네임이 정해져 잠겨 있어요. 바꾸려면 변경권이 필요해요.</p>`:
 `<div class="row"><input id="nIn" maxlength="8" placeholder="2~8자 · 한글/영문/숫자" style="flex:1 1 200px;width:auto"><button class="go" id="nReq">${S.nickSet?'변경권으로 신청':'승인 신청'}</button></div><p class="sm no" id="nErr" style="min-height:1.4em;margin:6px 0 0"></p>`}
 <div class="row" style="margin-top:12px;justify-content:space-between;border-top:1px solid var(--line);padding-top:12px"><span class="sm">닉네임 변경권 <b>${NICK_PRICE} 골드</b> <span class="mut">(임시 가격)</span> · 산 횟수 ${t.bought}/${NICK_MAX} · 가진 변경권 ${t.have}장</span>
 <button id="nBuy" ${!S.nickSet||t.have||t.bought>=NICK_MAX||S.gold<NICK_PRICE?'disabled':''}>${t.bought>=NICK_MAX?'구매 한도 도달':!S.nickSet?'첫 설정 뒤 구매 가능':t.have?'이미 가지고 있음':S.gold<NICK_PRICE?'골드 부족':'변경권 사기'}</button></div></div>`}
function bindNick(){const q=$('nReq');if(q)q.onclick=()=>{const v=$('nIn').value.trim(),e=nickCheck(v);if(e){$('nErr').textContent=e;return}
  if(ROLE==='student')return ecoAct('nick-req',{name:v},'닉네임 신청');S.nickReq={name:v,kind:S.nickSet?'change':'set',at:today()};save();toast('선생님께 승인 신청을 보냈어요');render()};
 const c=$('nCancel');if(c)c.onclick=()=>{if(ROLE==='student')return ecoAct('nick-req',{cancel:1},'신청 취소');S.nickReq=null;save();render()};
 const b=$('nBuy');if(b)b.onclick=()=>{if(ROLE==='student')return ecoAct('shop-nick',{},'변경권 구매 요청');if(S.gold<NICK_PRICE||S.nickT.bought>=NICK_MAX)return;S.gold-=NICK_PRICE;S.nickT.bought++;S.nickT.have++;S.log.unshift({questId:'shop-nick',gameCode:S.me.code,answers:{item:'닉네임 변경권',gold:-NICK_PRICE},submittedAt:new Date().toISOString()});save();toast('닉네임 변경권을 샀어요');render()}}
// 서버 자리: 교사 승인·반려·되돌리기
const Nick={approve(){const r=S.nickReq;if(!r)return;if(r.kind==='change'){if(!S.nickT.have)return toast('변경권이 없어 승인할 수 없다');S.nickT.have--}S.me.nick=r.name;S.nickSet=1;S.nickReq=null;save()},
 reject(){S.nickReq=null;save()},
 revert(){S.me.nick=S.me.autoNick;S.nickSet=0;S.nickReq=null;save()}};
function fix(s){s.me.autoNick=s.me.autoNick||'베가-17';if(s.gold==null)s.gold=260;s.nickT=s.nickT||{bought:0,have:0};if(s.nickSet==null)s.nickSet=0;if(s.nickReq===undefined)s.nickReq=null;s.ban=s.ban||[];s.cards=s.cards||{s01:1,s02:1};if(s.packs==null)s.packs=2;if(s.pity==null)s.pity=0;s.packDay=s.packDay||{d:'',n:0};if(s.shard==null)s.shard=0;return s}
function vHero(){const l=lvl(S.xp),nt=nextTitle(l.L);const g2=WORLD[1].units;
 $('view').innerHTML=`<section class="band"><h1>캐릭터</h1><div class="grid3" style="margin-top:16px">
 <div class="card"><div class="row"><span class="ava" style="width:84px;height:84px">${heroArt(84,1)}</span><div><h2>${esc(S.me.nick)}</h2><div class="mut sm">${esc(S.me.cls)}반 · 게임 코드 ${esc(S.me.code)} · 길드 ${esc(S.me.guild)}</div></div></div>
 <p style="margin:14px 0 4px"><span class="lv">Lv.${l.L}</span> <b>${title(l.L)}</b></p><div class="bar" style="width:100%"><i style="width:${l.into/l.need*100}%"></i></div><p class="sm mut">누적 ${S.xp} XP · 다음 레벨까지 ${l.need-l.into} XP${nt?` · Lv.${nt[0]} ${nt[1]}`:''}</p>
 <p class="sm">전직(Lv.10): ${l.L>=10?['실험가','이론가','탐험가'].map(j=>`<button data-job="${j}" class="${S.job===j?'go':''}">${j}</button>`).join(' '):'<span class="mut">실험가 · 이론가 · 탐험가 중 선택 (잠김)</span>'}</p>
 <p class="sm mut">레벨 구간: 견습 1 → 조수 5 → 정식 10 → 선임 15 → 수석 20. 초반에 빨리 오른다.</p></div>
 <div class="card"><h3>영역 스탯</h3><div class="fig">${radar()}</div><p class="sm mut">1학년 기록이 이어진 견본 값</p></div>
 <div class="card"><h3>단원 스탯 · 2학년</h3>${g2.map((u,i)=>{const v=i===7?S.unit['2-8']||0:0;return`<div class="rbar"><span>${u[0]}</span><div class="bar"><i style="width:${Math.min(100,v)}%"></i></div><span class="nw">Lv.${1+Math.floor(v/30)}</span></div>`}).join('')}</div></div>
 ${nickCard()}${growthCard()}<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3>별과 우주 스킬트리</h3><span class="sm mut">개념 숙련도 80% 이상이면 해금 → 보스전 기술</span></div><div class="fig scroll"><div style="min-width:700px;max-width:860px">${tree()}</div></div><p class="sm mut">화살표는 먼저 익혀야 할 개념. 겉보기·절대 등급은 연주 시차와 등급을 모두 익혀야 열린다. 우주 중단원 연결은 설계 확인 필요.</p></div></section>`;
 document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{S.job=b.dataset.job;save();render()});bindNick()}
function vBag(){$('view').innerHTML=`<section class="band"><h1>가방 · 도감</h1><div class="grid2" style="margin-top:16px"><div>${dexPanel()}</div><div style="display:grid;gap:18px">${packPanel()}<div class="card"><h3>아이템 카드</h3><p class="sm mut">물건보다 특권. 실물 특권은 선생님이 확인 후 처리한다.</p><table>${S.items.map((it,i)=>`<tr><td><b>${ITEMS[it.k]}</b><div class="sm mut">${esc(it.why)} · ${esc(it.at)}</div></td><td style="text-align:right">${it.used?'<span class="tag">사용함</span>':`<button data-use="${i}">사용</button>`}</td></tr>`).join('')}</table><p class="sm">사냥 재료 <b>${S.mats}</b>개 · 카드팩 조각 <b>${S.shard}</b>/5</p></div></div></div></section>`;
 bindPack();
 document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{if(ROLE==='student')return ecoAct('item-use',{i:+b.dataset.use},'사용 요청');const it=S.items[+b.dataset.use];it.used=1;S.log.unshift({questId:'item-use',gameCode:S.me.code,answers:{item:ITEMS[it.k]},submittedAt:new Date().toISOString()});save();toast(ITEMS[it.k]+' 사용 처리 · 선생님 화면에 기록됨');render()})}
function vGuild(){const mem=[S.me.nick+'(나)',...NAMES.filter((_,i)=>i%6===0)];const xs=[S.xp,164,140,201,118];const tot=xs.reduce((a,b)=>a+b,0);
 $('view').innerHTML=`<section class="band"><h1>길드 · ${esc(S.me.guild)}</h1><div class="grid2" style="margin-top:16px"><div class="card"><div class="row" style="justify-content:space-between"><h3>길드 레벨 ${1+Math.floor(tot/300)}</h3><span class="sm mut">길드원 XP 합 ${tot}</span></div><div class="bar" style="width:100%;margin:8px 0 14px"><i style="width:${tot%300/3}%"></i></div>
 <table><tr><th>길드원</th><th>이번 보스 역할</th><th>형성평가</th></tr>${mem.map((m,i)=>`<tr><td>${esc(m)}</td><td>${['딜러','탱커','디버퍼','서포터','딜러'][i]}</td><td>${i<4||S.clear['8-1-03']?'<span class="ok">통과</span>':'<span class="mut">미통과</span>'}</td></tr>`).join('')}</table>
 <p class="sm">전원 통과하면 길드 보너스 XP. 보스마다 역할을 바꿔 1년 동안 네 역할을 모두 맡는다.</p></div>
 <div class="card"><h3>대항 이벤트</h3><p class="sm">결과는 길드 XP로만 준다. 개인 간 격차를 키우지 않는다.</p><ul class="sm"><li>가상 실험 정확도 대결</li><li>개념 설명 릴레이</li><li>우주 탐사 계획서 공모 (2-03, 모둠 수행평가)</li><li>학기 1~2회 학년 학급 대항</li></ul><p class="sm mut">길드 레벨이 오르면 길드 깃발·전용 칭호가 열린다.</p></div></div></section>`}
const SAMPLE=['B3TX-9KQ2','H7MP-4RWD','Q2ZN-8CFL','W9KD-3HTA','M4RJ-7XPB','T6CV-2NQE','F8LA-5JMU'];
