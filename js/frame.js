/* js/frame.js — 게임 틀: HUD·하단 탭·로비·내 탐험가 그림
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 모바일 게임 틀: HUD, 하단 탭, 로비 (세련된 판타지풍, 자체 디자인) ---- */
const ic=(d,w)=>`<svg viewBox="0 0 24 24"${w?` width="${w}" height="${w}"`:''} fill="none" stroke="#e8cc8c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={
 lobby:ic('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/><path d="M12 9.2l.8 1.7 1.8.2-1.3 1.2.4 1.8-1.7-.9-1.7.9.4-1.8-1.3-1.2 1.8-.2z" fill="#e8cc8c" stroke="none"/><path d="M10.5 19.5v-3.5h3v3.5"/>',30),
 map:ic('<path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z"/><path d="M9 4.5v13M15 6.5v13"/><circle cx="17.5" cy="9" r="1.2" fill="#8ee6ff" stroke="none"/>',30),
 hero:ic('<circle cx="12" cy="9" r="4.2"/><path d="M8 7.2c1.2-1 2.6-1.4 4-1.4s2.8.4 4 1.4"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/><path d="M15.6 4.2l.5 1 1.1.1-.8.7.2 1.1-1-.6-1 .6.2-1.1-.8-.7 1.1-.1z" fill="#e8cc8c" stroke="none"/>',30),
 bag:ic('<path d="M9 7V5.5a3 3 0 0 1 6 0V7"/><rect x="4.5" y="7" width="15" height="13" rx="2.5"/><path d="M4.5 12h15"/><rect x="10.5" y="10.5" width="3" height="3" rx=".6"/>',30),
 guild:ic('<path d="M12 3l7 2.6v5.6c0 4.6-3 7.8-7 9.3-4-1.5-7-4.7-7-9.3V5.6z"/><path d="M12 8l1.2 2.4 2.6.3-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.3z"/>',30),
 chest:ic('<path d="M4 11h16v8.5H4z"/><path d="M4 11c0-3.6 3.2-5.5 8-5.5s8 1.9 8 5.5"/><rect x="10.5" y="10" width="3" height="4" rx=".6"/><path d="M12 2.5v1.2M8 3.4l.6 1M16 3.4l-.6 1"/>'),
 well:ic('<path d="M12 3.5c3 3.8 4.6 6.4 4.6 8.6a4.6 4.6 0 0 1-9.2 0c0-2.2 1.6-4.8 4.6-8.6z"/><path d="M10.2 12.6a2 2 0 0 0 1.8 1.6"/><path d="M4 19c2.4 1.3 5.1 2 8 2s5.6-.7 8-2"/>'),
 book:ic('<path d="M4 5.5c2.6-.8 5.3-.6 8 .8 2.7-1.4 5.4-1.6 8-.8v13c-2.6-.8-5.3-.6-8 .8-2.7-1.4-5.4-1.6-8-.8z"/><path d="M12 6.3v13"/><path d="M7 9.5l.4.9 1 .1-.7.6.2 1-.9-.5-.9.5.2-1-.7-.6 1-.1z" fill="#e8cc8c" stroke="none"/>'),
 sword:ic('<path d="M19.5 4.5L10 14"/><path d="M19.5 4.5l-.6 3.4L10.7 16l-2.7-2.7 8.1-8.2z"/><path d="M6.5 12.5l5 5M8 16l-3.5 3.5"/>'),
 cards:ic('<rect x="7.5" y="4" width="11" height="15" rx="1.8" transform="rotate(10 13 11.5)"/><rect x="4.5" y="5" width="11" height="15" rx="1.8"/><path d="M10 9.5l.9 1.8 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.2z" fill="#e8cc8c" stroke="none"/>'),
 coin:'<svg viewBox="0 0 24 24" width="22" height="22"><defs><linearGradient id="gcn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e6b4"/><stop offset="1" stop-color="#b8924e"/></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#gcn)" stroke="#f6e2ac" stroke-width=".8"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#7a5a26" stroke-width=".7" opacity=".6"/><path d="M12 7.6l1.3 2.7 3 .3-2.2 2 .6 2.9L12 14l-2.7 1.5.6-2.9-2.2-2 3-.3z" fill="#fff6dc" opacity=".9"/></svg>',
 gem:'<svg viewBox="0 0 24 24" width="22" height="22"><defs><linearGradient id="ggm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8f7ff"/><stop offset="1" stop-color="#5cc4f0"/></linearGradient></defs><path d="M7 4h10l4 5.4L12 20.5 3 9.4z" fill="url(#ggm)" stroke="#e8f9ff" stroke-width=".8" stroke-linejoin="round"/><path d="M3 9.4h18M9.4 4L12 20.5 14.6 4" stroke="#2a6f96" stroke-width=".6" fill="none" opacity=".7"/></svg>'};
/* 내 탐험가: 이 게임만의 자체 캐릭터(별빛 관측 견습생). face=true면 아바타용 얼굴 확대 */
let _hid=0;
function heroArt(w,face){const k='h'+(++_hid);
 return`<svg viewBox="${face?'44 38 132 132':'0 0 220 290'}" width="${w}" ${face?'':'class="bob" '}role="img" aria-label="내 탐험가 캐릭터"><defs>
<linearGradient id="${k}hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f86"/><stop offset="1" stop-color="#1b1d4a"/></linearGradient>
<linearGradient id="${k}cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f7fe0"/><stop offset="1" stop-color="#22306e"/></linearGradient>
<linearGradient id="${k}ct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset="1" stop-color="#e3d6b6"/></linearGradient>
<linearGradient id="${k}ey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a7a"/><stop offset=".55" stop-color="#3fa6d8"/><stop offset="1" stop-color="#9ef0ff"/></linearGradient>
<radialGradient id="${k}lg"><stop offset="0" stop-color="#fff7d6"/><stop offset=".4" stop-color="#ffe08a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
${face?'':`<ellipse cx="110" cy="276" rx="62" ry="9" fill="#000" opacity=".35"/>
<path d="M76 158c-14 30-26 70-30 104 22 8 46 10 64 8 18 2 42 0 64-8-4-34-16-74-30-104z" fill="url(#${k}cp)"/>
<path d="M46 262c22 8 46 10 64 8 18 2 42 0 64-8" fill="none" stroke="#e8cc8c" stroke-width="2"/>`}
<path d="M46 104c-4-48 26-74 64-74s68 26 64 74c-1 26 4 46 10 62-14 6-26 2-34-6H70c-8 8-20 12-34 6 6-16 11-36 10-62z" fill="url(#${k}hr)"/>
${face?'':`<rect x="90" y="236" width="15" height="28" rx="6" fill="#26285a"/><rect x="115" y="236" width="15" height="28" rx="6" fill="#26285a"/>
<path d="M86 262h22v8H84c0-5 1-8 2-8zM112 262h22c1 0 2 3 2 8h-24z" fill="#3a2f55" stroke="#e8cc8c" stroke-width="1"/>
<path d="M84 162c8-6 18-9 26-9s18 3 26 9l12 76c-12 6-24 8-38 8s-26-2-38-8z" fill="url(#${k}ct)" stroke="#c9a35a" stroke-width="2"/>
<path d="M110 156v88" stroke="#c9a35a" stroke-width="1.6"/><path d="M76 226c12 6 22 8 34 8s22-2 34-8" fill="none" stroke="#c9a35a" stroke-width="2.4"/>
<rect x="78" y="198" width="64" height="9" rx="3" fill="#2e3470"/><path d="M106 196h8v13h-8z" fill="#e8cc8c"/>
<circle cx="110" cy="176" r="2.4" fill="#e8cc8c"/><circle cx="110" cy="188" r="2.4" fill="#e8cc8c"/>
<path d="M96 158l14 14 14-14" fill="#fff" stroke="#c9a35a" stroke-width="1.6"/><path d="M106 170l4 10 4-10z" fill="#3f8fd8"/>
<path d="M86 168c-8 14-12 30-12 44" stroke="url(#${k}ct)" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M86 168c-8 14-12 30-12 44" stroke="#c9a35a" stroke-width="1.4" fill="none" opacity=".5"/>
<circle cx="74" cy="216" r="7" fill="#ffe7da"/>
<path d="M134 168c10 8 20 10 30 6" stroke="url(#${k}ct)" stroke-width="14" stroke-linecap="round" fill="none"/>
<circle cx="166" cy="172" r="7" fill="#ffe7da"/>
<circle cx="172" cy="196" r="30" fill="url(#${k}lg)" class="glow"/>
<path d="M172 166v12" stroke="#c9a35a" stroke-width="2"/>
<path d="M162 180h20l-3 30h-14z" fill="rgba(255,240,200,.25)" stroke="#e8cc8c" stroke-width="2"/><path d="M160 178h24M163 210h18" stroke="#e8cc8c" stroke-width="3" stroke-linecap="round"/>
<path d="M172 186l2.2 4.6 5 .5-3.8 3.4 1.1 5-4.5-2.6-4.5 2.6 1.1-5-3.8-3.4 5-.5z" fill="#fff4c4"/>
<rect x="102" y="146" width="16" height="14" rx="4" fill="#f6d7c8"/>`}
<ellipse cx="110" cy="104" rx="52" ry="50" fill="#ffe9de"/>
<ellipse cx="80" cy="126" rx="9" ry="5" fill="#ff9fb0" opacity=".45"/><ellipse cx="140" cy="126" rx="9" ry="5" fill="#ff9fb0" opacity=".45"/>
<g><ellipse cx="86" cy="112" rx="11" ry="14" fill="url(#${k}ey)"/><ellipse cx="134" cy="112" rx="11" ry="14" fill="url(#${k}ey)"/>
<ellipse cx="86" cy="113" rx="5" ry="7" fill="#13204a"/><ellipse cx="134" cy="113" rx="5" ry="7" fill="#13204a"/>
<circle cx="82" cy="106" r="4" fill="#fff"/><circle cx="130" cy="106" r="4" fill="#fff"/><circle cx="90" cy="119" r="1.8" fill="#fff" opacity=".9"/><circle cx="138" cy="119" r="1.8" fill="#fff" opacity=".9"/>
<path d="M74 98q12-7 23 0M123 98q11-7 23 0" stroke="#1b1d4a" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<path d="M104 133q6 4 12 0" stroke="#c76a72" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M56 104c-2-40 22-58 54-58s56 18 54 58c-6-12-14-20-22-24-2 10-8 16-14 18 2-8 0-16-4-20-6 10-16 16-26 18 4-6 4-12 2-16-8 8-18 12-26 12 2-4 2-8 2-10-8 6-14 14-20 22z" fill="url(#${k}hr)"/>
<path d="M78 64q14-12 34-12" stroke="#8d95e6" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
<path d="M108 32q-4-16 10-22" stroke="#2b2e6a" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M150 60l3.2 6.6 7.2.7-5.4 4.9 1.6 7.1-6.6-3.8-6.6 3.8 1.6-7.1-5.4-4.9 7.2-.7z" fill="#f1d690" stroke="#fff6dc" stroke-width="1"/>
<circle cx="164" cy="56" r="1.6" fill="#8ee6ff"/></svg>`}
const NAV=[['lobby','로비'],['map','탐험'],['hero','캐릭터'],['bag','가방'],['guild','길드']];
function chrome(){const l=lvl(S.xp);
 $('hud').innerHTML=`<a class="me" href="#hero"><span style="position:relative;flex:none"><span class="ava${S.set8?' gold':''}">${heroArt(50,1)}</span><span class="lvb"><span>${l.L}</span></span></span><span><span class="nm">${esc(S.me.nick)}<small>${title(l.L)}</small></span><span class="bar" title="${l.into}/${l.need} XP" style="display:block;margin-top:5px"><i style="width:${l.L>=20?100:l.into/l.need*100}%"></i></span></span></a>
 <span class="pill" title="골드">${IC.coin}${S.gold}</span><span class="pill" title="사냥 재료">${IC.gem}${S.mats}</span>${ROLE==='teacher'?'<a href="#teacher" style="text-decoration:none"><button class="tbtn" tabindex="-1">교사</button></a>':''}<button class="tbtn" id="lo">나가기</button>`;$('lo').onclick=logout;
 const cur=view==='boss'||view==='stars'?'map':view;
 $('nav').innerHTML=NAV.map(t=>`<a href="#${t[0]}" class="${cur===t[0]?'on':''}">${IC[t[0]]}<b>${t[1]}</b></a>`).join('')}
function nextPlace(){for(let i=0;i<PLACES.length;i++){const p=PLACES[i],st=pState(p,i);if(st==='open'&&(MAIN[p.id]||p.id==='8-1-B'))return i}return 0}
function vLobby(){const ni=nextPlace(),np=PLACES[ni],att=S.daily.d===today()&&S.daily.att,wr=S.wrong.length,L=lvl(S.xp).L;
 const mb=(attr,icon,b,s,badge)=>`<button ${attr}>${icon}<span><b>${b}</b><small>${s}</small></span>${badge?`<span class="badge">${badge}</span>`:''}</button>`;
 $('view').innerHTML=`<section class="lobby">
 <div class="stage">${heroArt(230)}<div class="plate"><b>${esc(S.me.nick)}</b><span class="sm mut">${S.set8?'별빛 감별사 · ':''}Lv.${L} ${title(L)} · 보스 역할 ${esc(S.role)}</span></div></div>
 <div class="menu">
 ${mb(`id="lAtt" ${att?'disabled':''}`,IC.chest,att?'출석 완료':'출석 상자','골드 5 · 재료 1',att?'':'!')}
 ${mb('data-go="stars"',IC.well,'오답의 샘','틀린 문제 다시 보기',wr||'')}
 ${mb('data-go="bag"',IC.cards,'개념 카드팩','카드 도감 · 팩 열기',S.packs||'')}
 ${mb('data-go="hero"',IC.sword,'스킬·능력치','개념 숙련도 확인','')}
 ${mb('data-go="guild"',IC.guild,'길드','모둠 협력 기록','')}
 ${mb('data-go="map"',IC.map,'성도(星圖)','학년별 대륙 지도','')}
 </div>
 <div class="road"><div class="row" style="justify-content:space-between"><b class="serif">별과 우주 · 탐험 여정</b><span class="sm mut">${PLACES.filter(p=>S.clear[p.id]).length}/${PLACES.length} 완료 · 오늘 추가 XP ${S.daily.x}/${XP.cap}</span></div><ol>${PLACES.map((p,i)=>`<li class="${S.clear[p.id]?'d':i===ni?'n':''}${p.boss?' bs':''}" title="${esc(p.n)}"></li>`).join('')}</ol></div>
 <button class="play" id="play">탐험 시작<small>${esc(np.n)} · ${esc(np.qn)}</small></button></section>
 <section class="band" style="padding-top:8px">${lesson()}</section>`;
 $('play').onclick=()=>{psel=ni;location.hash='stars'};
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.go});
 const a=$('lAtt');a.onclick=()=>{if(ROLE==='student')return ecoAct('att',{},'출석 보상 요청');if(S.daily.d!==today())S.daily={d:today(),x:0,att:0};S.daily.att=1;S.mats++;S.gold+=5;save();toast('출석 상자: 재료 1개 · 골드 5');render()};
 const la=$('att');if(la)la.onclick=a.onclick}
