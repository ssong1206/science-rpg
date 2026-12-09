/* js/cards.js — 과학 개념 카드팩·도감
   index.html이 정해진 순서로 불러온다. 모든 파일은 이름을 함께 쓴다(한 파일에 있던 것을 나눈 것).
   고칠 때: game/online/README.md '파일 구조' 참고 */
/* ---- 과학 개념 카드팩: 수집·복습용 (악세사리 뽑기와 별개) ----
   카드 내용은 교과서 『과학 2』 Ⅷ 별과 우주(280~305쪽)와 성취기준 [9과15-01~04] 범위 안에서만 만든다 */
const RAR=['일반','희귀','영웅','전설'],RCOL={일반:'#c9cde0',희귀:'#6fd6ff',영웅:'#c79bff',전설:'#f1d690'};
const PACK={size:3,price:120,dayMax:2,pity:20,odds:{일반:70,희귀:22,영웅:7,전설:1}}; // 가격·확률·횟수는 임시값
const DUP={일반:{g:5,m:0},희귀:{g:10,m:1},영웅:{g:20,m:2},전설:{g:50,m:5}}; // 중복 전환(임시값)
const C=(id,n,r,c,p,g,col,t)=>({id,n,r,c,p,g,col,t});
const CARDS=[
 C('s01','시차','일반','c1','280','eye','#7fe3ff','관측 위치에 따라 물체의 방향이 달라 보일 때, 두 관측 지점과 물체가 이루는 각이다.'),
 C('s02','연주 시차','일반','c2','282','orbit','#7fe3ff','지구에서 6개월 간격으로 별을 관측해 측정한 시차의 1/2이다.'),
 C('s03','멀수록 작은 시차','희귀','c2','281~282','orbit','#38b6ff','지구에서 멀리 있는 별일수록 연주 시차가 작다.'),
 C('s04','광년','일반','c2','283','ruler','#7fe3ff','빛이 1년 동안 이동하는 거리로, 별까지의 거리를 나타낼 때 쓴다.'),
 C('s05','파섹(pc)','희귀','c2','283','ruler','#38b6ff','연주 시차가 1″인 별까지의 거리를 1 pc이라고 한다. 1 pc은 약 3.26광년이다.'),
 C('s06','밝기와 거리','희귀','c3','285','light','#ffe36b','광원에서 거리가 2배, 3배가 되면 같은 넓이에 들어오는 빛의 세기는 1/4배, 1/9배가 된다.'),
 C('s07','별의 등급','일반','c4','286','mag','#ffe36b','등급 숫자가 작을수록 밝은 별이다. 1등급 차이는 밝기가 약 2.5배다.'),
 C('s08','100배 차이','희귀','c4','286','mag','#ffd43b','1등급 별은 6등급 별보다 약 100배 밝다.'),
 C('s09','겉보기 등급','일반','c5','286','eye','#ffe36b','우리 눈에 보이는 별의 밝기를 기준으로 정한 등급이다.'),
 C('s10','절대 등급','희귀','c5','286','ruler10','#ffe36b','모든 별이 10 pc 거리에 있다고 가정했을 때의 밝기를 등급으로 나타낸 것이다.'),
 C('s11','거리 판별','영웅','c5','287','ruler10','#b05cff','겉보기 등급이 절대 등급보다 작으면 10 pc보다 가깝고, 크면 10 pc보다 멀다.'),
 C('s12','별의 색과 온도','일반','c6','288','band','#ff8a5c','표면 온도가 높은 별은 청색, 낮은 별은 적색을 띤다.'),
 C('s13','색의 순서','희귀','c6','289','band','#ff8a5c','청색, 청백색, 백색, 황백색, 황색, 주황색, 적색 순으로 표면 온도가 낮아진다.'),
 C('s14','태양','희귀','c6','286, 289','star','#ffd43b','표면 온도 약 6000 ℃의 황색 별. 겉보기 등급 −26.7, 절대 등급 4.8이다.'),
 C('s15','시리우스','영웅','c5','287, 289','star','#ffffff','백색 별. 겉보기 등급 −1.5, 절대 등급 1.4로 10 pc보다 가깝다.'),
 C('s16','베텔게우스','영웅','c6','287~288','star','#ff5a3c','오리온자리의 적색 별. 표면 온도는 낮지만 절대 등급 −5.9로 실제로 매우 밝다.'),
 C('s17','리겔','영웅','c6','288~289','star','#9fd8ff','오리온자리의 청백색 별. 베텔게우스보다 표면 온도가 높다.'),
 C('s18','히파르코스','전설','c4','286','person','#ffd43b','맨눈으로 보이는 별의 밝기를 1등급부터 6등급까지 처음 나눈 고대 그리스의 천문학자다.')];
function glyph(g,col){const o='stroke="rgba(255,248,230,.75)" stroke-width="1.6" stroke-linejoin="round"';switch(g){
 case'eye':return`<circle cx="50" cy="22" r="9" fill="${col}" ${o}/><path d="M14 80l36-58 36 58" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 6"/><circle cx="14" cy="80" r="9" fill="#fff" ${o}/><circle cx="86" cy="80" r="9" fill="#fff" ${o}/>`;
 case'orbit':return`<ellipse cx="50" cy="66" rx="40" ry="16" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/><circle cx="50" cy="66" r="9" fill="#ffd43b" ${o}/><circle cx="10" cy="66" r="6" fill="#38b6ff" ${o}/><circle cx="90" cy="66" r="6" fill="#38b6ff" ${o}/><circle cx="50" cy="16" r="8" fill="${col}" ${o}/>`;
 case'ruler':return`<rect x="8" y="58" width="84" height="20" rx="4" fill="${col}" ${o}/>${[20,32,44,56,68,80].map(x=>`<path d="M${x} 58v8" stroke="#0d1030" stroke-width="3"/>`).join('')}<circle cx="20" cy="30" r="9" fill="#38b6ff" ${o}/><path d="M50 14l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#fff" ${o}/>`;
 case'ruler10':return`<circle cx="50" cy="56" r="34" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><circle cx="50" cy="56" r="8" fill="#38b6ff" ${o}/><path d="M50 56h34" stroke="#ffd43b" stroke-width="4"/><text x="64" y="50" font-size="14" fill="#fff" font-family="Noto Serif KR">10pc</text><path d="M84 18l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="${col}" ${o}/>`;
 case'light':return`<circle cx="22" cy="50" r="12" fill="${col}" ${o}/><path d="M34 50l24-22v44zM58 28l30-14v72l-30-14" fill="rgba(255,227,107,.35)" stroke="#fff" stroke-width="3"/><rect x="56" y="26" width="5" height="48" fill="#fff" ${o}/><rect x="86" y="12" width="5" height="76" fill="#fff" ${o}/>`;
 case'mag':return[22,15,10,6,3].map((r,i)=>`<circle cx="${12+i*19}" cy="50" r="${r}" fill="${col}" ${o}/>`).join('')+`<text x="6" y="86" font-size="14" fill="#fff" font-family="Noto Serif KR">1등급 → 5등급</text>`;
 case'band':return['#4a7dff','#9fd8ff','#ffffff','#fff4c2','#ffd43b','#ff9a3c','#ff5a3c'].map((c,i)=>`<circle cx="${10+i*13.5}" cy="${30+i*7}" r="8" fill="${c}" ${o}/>`).join('')+`<text x="6" y="92" font-size="13" fill="#fff" font-family="Noto Serif KR">높다 → 낮다</text>`;
 case'star':return`<circle cx="50" cy="50" r="40" fill="${col}" opacity=".25"/><circle cx="50" cy="50" r="26" fill="${col}" ${o}/><path d="M38 40q8-8 18-6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
 case'person':return`<circle cx="50" cy="32" r="16" fill="#ffd9b8" ${o}/><path d="M34 28q16-22 32 0" fill="#e6ecff" ${o}/><path d="M20 92c2-22 14-34 30-34s28 12 30 34z" fill="#fff" ${o}/><path d="M36 64l14 28 14-28" fill="#ffd43b" ${o}/><path d="M80 12l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd43b" ${o}/>`}}
CARDS.push(
 C('u01','우리은하','일반','c7','295','galaxy','#c9b6ff','태양계가 속해 있는 은하. 위에서 보면 중심부에 막대 구조가 있고, 막대 끝에 소용돌이 모양의 나선팔이 있다.'),
 C('u02','옆에서 본 우리은하','희귀','c7','295','disk','#c9b6ff','옆에서 보면 중심부가 볼록한 원반 모양이다.'),
 C('u03','우리은하의 크기','희귀','c7','295','galaxy','#ffd43b','지름은 약 30000 pc이고, 태양계는 우리은하 중심에서 약 8500 pc 떨어진 나선팔에 있다.'),
 C('u04','은하수','일반','c7','295','disk','#ffffff','우리은하의 별들이 원반 면에 모여 있어 띠 모양으로 보인다. 북반구 여름철에 겨울철보다 두껍게 보인다.'),
 C('u05','성단','일반','c8','296','cluster','#9fd8ff','많은 수의 별이 좁은 공간에 모여 집단을 이루는 것이다.'),
 C('u06','산개 성단','희귀','c8','297','cluster','#4a9dff','수십~수만 개의 별이 일정한 모양 없이 모여 있다. 파란색의 젊은 별로 이루어져 있고 대부분 나선팔에 있다.'),
 C('u07','구상 성단','희귀','c8','297','globe','#ffb38a','수만~수십만 개의 별이 공 모양으로 빽빽하게 모여 있다. 붉은색의 늙은 별로 이루어져 있다.'),
 C('u08','성운','일반','c8','296','nebula','#c9b6ff','별과 별 사이의 기체와 먼지(성간 물질)가 모여 구름처럼 보이는 천체다.'),
 C('u09','방출 성운','희귀','c8','297','nebula','#ff5a6e','근처에 있는 고온의 별로부터 에너지를 받아 붉은빛을 낸다.'),
 C('u10','반사 성운','희귀','c8','297','nebula','#6fb6ff','주변의 별빛을 반사하여 파란빛을 낸다.'),
 C('u11','암흑 성운','영웅','c8','297','dark','#3a2b6e','뒤에서 오는 별빛을 가리기 때문에 검게 보인다.'),
 C('u12','팽창하는 우주','일반','c9','298~299','balloon','#ff8ac2','외부 은하들 사이의 거리가 멀어지는 것은 우주 공간이 팽창하고 있기 때문이다.'),
 C('u13','풍선 모형','희귀','c9','298~299','balloon','#ffb3d6','풍선 표면은 우주 공간, 붙임딱지는 은하에 비유한다. 풍선이 부풀수록 붙임딱지 사이가 멀어진다.'),
 C('u14','중심 없는 팽창','영웅','c9','299','balloon','#b05cff','팽창하는 풍선 표면에 중심이 없는 것처럼 팽창하는 우주에도 중심이 없다.'),
 C('u15','약 138억 년','영웅','c9','299','bang','#ffd43b','과학자들은 우주가 약 138억 년 전에 탄생하여 점점 팽창해 현재의 모습이 되었다고 설명한다.'),
 C('u16','허블','전설','c9','298','person','#ffd43b','우리은하 밖의 외부 은하를 관측하여 은하들 사이의 거리가 점점 멀어진다는 것을 알아낸 천문학자다.'),
 C('u17','우주 탐사의 의의','일반','c10','300~301','rocket','#ff8a5c','우주에 대한 지식과 이해를 넓히고, 탐사를 위해 발전한 기술을 활용해 생활을 편리하게 한다.'),
 C('u18','인공위성','일반','c10','302','sat','#7fe3ff','사용 목적에 따라 방송 통신 위성, 지구 관측 위성, 군사 위성 등이 있다.'),
 C('u19','생활 속 우주 기술','희귀','c10','301','tech','#58e07a','자기 공명 영상(MRI), 형상 기억 합금, 전자레인지, 기능성 옷감처럼 우주 탐사 기술이 생활에 쓰인다.'),
 C('u20','누리호','희귀','c10','303','rocket','#ffffff','2021년에 발사한 한국형 우주 발사체다.'),
 C('u21','허블 우주 망원경','영웅','c10','302','scope','#c9d2ff','대기권 밖에서 별, 성단과 성운, 외부 은하 등을 관측하였다.'),
 C('u22','국제 우주 정거장','영웅','c10','302','station','#c9d2ff','여러 나라가 협력하고 공동 연구하여 우주 탐사, 과학 연구, 기술 개발 등을 하는 곳이다.'),
 C('u23','퍼서비어런스','영웅','c10','303','robot','#ff8a5c','화성의 암석과 토양을 조사하고 샘플을 채취하는 탐사 로봇이다.'),
 C('u24','보이저 1호','전설','c10','303, 305','probe','#ffd43b','목성과 토성을 탐사한 탐사선. 인류의 메시지를 담은 \'골든 레코드\'를 싣고 있다.'),
 C('u25','다누리호','전설','c10','303','probe','#7fe3ff','2022년 달 궤도에 진입한 우리나라의 달 탐사선이다.'));
CARDS.forEach(k=>{k.set=k.id[0]==='s'?1:2;k.std=k.set===1?'9과15-01':{c7:'9과15-02',c8:'9과15-02',c9:'9과15-03',c10:'9과15-04'}[k.c]});
function glyph2(g,col){const o='stroke="rgba(255,248,230,.75)" stroke-width="1.6" stroke-linejoin="round"';switch(g){
 case'galaxy':return`<circle cx="50" cy="50" r="42" fill="${col}" opacity=".18"/><path d="M36 50h28" stroke="#fff4c2" stroke-width="8" stroke-linecap="round"/><path d="M64 50C86 46 84 14 54 12M36 50C14 54 16 86 46 88" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/><ellipse cx="50" cy="50" rx="10" ry="8" fill="#fff4c2" ${o}/>`;
 case'disk':return`<ellipse cx="50" cy="52" rx="44" ry="10" fill="${col}" opacity=".7" ${o}/><ellipse cx="50" cy="50" rx="14" ry="12" fill="#fff4c2" ${o}/>`;
 case'cluster':return[[30,30,7],[60,24,6],[44,52,8],[72,50,6],[26,68,5],[58,74,7],[80,78,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${o}/>`).join('');
 case'globe':{let s='';for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt(i)*5.6;s+=`<circle cx="${(50+r*Math.cos(a)).toFixed(1)}" cy="${(50+r*Math.sin(a)).toFixed(1)}" r="3" fill="${col}"/>`}return`<circle cx="50" cy="50" r="40" fill="${col}" opacity=".2"/>`+s}
 case'nebula':return`<path d="M18 60c-10-20 10-38 26-30 6-16 34-12 34 6 16 4 16 30-2 34-6 14-30 14-36 4-14 6-26-2-22-14z" fill="${col}" ${o}/><circle cx="50" cy="50" r="6" fill="#fff" ${o}/>`;
 case'dark':return`<rect x="8" y="8" width="84" height="84" rx="10" fill="#ff7a9a"/><path d="M24 92c0-30 8-44 22-48-4-10 2-20 12-20 8 0 12 8 10 16 10 6 14 22 14 52z" fill="#0d1030"/>`;
 case'balloon':return`<circle cx="50" cy="44" r="34" fill="${col}" ${o}/><path d="M50 78l-4 8h8z" fill="${col}" ${o}/><path d="M50 86q-6 6 0 12" stroke="#fff" stroke-width="3" fill="none"/>${[[36,30],[62,36],[44,56],[66,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff" ${o}/>`).join('')}`;
 case'bang':return`<path d="M50 6l9 26 27-6-18 21 22 15-27 3 4 27-17-21-17 21 4-27-27-3 22-15-18-21 27 6z" fill="${col}" ${o}/><circle cx="50" cy="50" r="8" fill="#fff"/>`;
 case'rocket':return`<path d="M50 6c14 12 18 34 14 58H36c-4-24 0-46 14-58z" fill="${col}" ${o}/><circle cx="50" cy="34" r="7" fill="#38b6ff" ${o}/><path d="M36 50l-12 18 12-2M64 50l12 18-12-2" fill="#ff4f63" ${o}/><path d="M42 68q8 22 16 0" fill="#ffd43b" ${o}/>`;
 case'sat':return`<rect x="38" y="38" width="24" height="24" rx="4" fill="#ffd43b" ${o}/><rect x="6" y="42" width="28" height="16" fill="${col}" ${o}/><rect x="66" y="42" width="28" height="16" fill="${col}" ${o}/><path d="M50 38V24" stroke="rgba(255,248,230,.75)" stroke-width="1.6"/><circle cx="50" cy="20" r="5" fill="#fff" ${o}/>`;
 case'tech':return`<path d="M22 58a28 28 0 0 1 56 0z" fill="#ffd43b" ${o}/><rect x="16" y="56" width="68" height="10" rx="4" fill="#ff8a5c" ${o}/><path d="M30 80h40" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
 case'scope':return`<rect x="14" y="36" width="60" height="26" rx="6" fill="${col}" transform="rotate(-18 44 49)" ${o}/><rect x="70" y="22" width="14" height="30" rx="3" fill="#fff" transform="rotate(-18 77 37)" ${o}/><rect x="20" y="66" width="34" height="12" fill="#38b6ff" ${o}/>`;
 case'station':return`<rect x="44" y="20" width="12" height="60" fill="#fff" ${o}/><rect x="10" y="28" width="26" height="14" fill="#38b6ff" ${o}/><rect x="64" y="28" width="26" height="14" fill="#38b6ff" ${o}/><rect x="10" y="58" width="26" height="14" fill="#38b6ff" ${o}/><rect x="64" y="58" width="26" height="14" fill="#38b6ff" ${o}/><path d="M36 35h8M56 35h8M36 65h8M56 65h8" stroke="rgba(255,248,230,.75)" stroke-width="1.6"/>`;
 case'robot':return`<rect x="24" y="36" width="52" height="26" rx="6" fill="${col}" ${o}/><rect x="54" y="16" width="16" height="14" rx="3" fill="#fff" ${o}/><path d="M62 30v6" stroke="rgba(255,248,230,.75)" stroke-width="1.6"/>${[30,50,70].map(x=>`<circle cx="${x}" cy="74" r="9" fill="#5d6dff" ${o}/>`).join('')}`;
 case'probe':return`<circle cx="50" cy="56" r="12" fill="${col}" ${o}/><path d="M26 30a26 26 0 0 1 48 0z" fill="#fff" ${o}/><path d="M50 30v14M38 64l-20 18M62 64l20 18" stroke="rgba(255,248,230,.75)" stroke-width="1.6"/><circle cx="18" cy="84" r="5" fill="#ffd43b" ${o}/><circle cx="82" cy="84" r="5" fill="#ffd43b" ${o}/>`}
 return glyph(g,col)}
function cardFront(k,small){return`<div class="cf r-${k.r}"><div class="art"><svg viewBox="0 0 100 100">${glyph2(k.g,k.col)}</svg></div><b>${esc(k.n)}</b>${small?'':`<span class="rt">${k.r}</span>`}</div>`}
function cardBack(k){return`<div class="cb r-${k.r}"><b>${esc(k.n)}</b><p>${esc(k.t)}</p><span class="sm">교과서 ${esc(k.p)}쪽 · [${k.std}]</span></div>`}
const owned=()=>CARDS.filter(k=>S.cards[k.id]);
// 서버 자리: 팩 확률·천장·중복 전환은 서버에서 정한다
function rollRar(){let x=Math.random()*100;for(const r of RAR){x-=PACK.odds[r];if(x<0)return r}return'일반'}
function openPack(){if(ROLE==='student')return openPackS();if(S.packs<1)return null;S.packs--;S.pity++;let res=[];for(let i=0;i<PACK.size;i++){let r=rollRar();if(i===PACK.size-1&&S.pity>=PACK.pity&&!res.some(x=>x.r==='전설'))r='전설';res.push(pick(CARDS.filter(k=>k.r===r)))}
 if(res.some(k=>k.r==='전설'))S.pity=0;
 const out=res.map(k=>{const isNew=!S.cards[k.id];S.cards[k.id]=(S.cards[k.id]||0)+1;let conv=null;if(!isNew){conv=DUP[k.r];S.gold+=conv.g;S.mats+=conv.m}return{k,isNew,conv}});
 let done=false;if(!S.set8&&owned().length===CARDS.length){S.set8=1;done=true}
 S.log.unshift({questId:'pack-8',gameCode:S.me.code,answers:{cards:res.map(k=>k.id)},submittedAt:new Date().toISOString()});save();return{out,done}}
function showPack(){const r=openPack();if(!r)return toast('카드팩이 없어요');let flipped=0;
 $('sheetIn').innerHTML=`<div class="row" style="justify-content:space-between"><h2>별과 우주 카드팩</h2><button id="x">닫기</button></div><p class="sm mut">카드를 눌러 뒤집어 보자.</p><div class="pack">${r.out.map((o,i)=>`<button class="flip" data-f="${i}" aria-label="카드 ${i+1} 뒤집기"><span class="in"><span class="face back"><svg viewBox="0 0 60 60" width="60"><path d="M30 4l7 18 19 1-15 12 5 19-16-11-16 11 5-19-15-12 19-1z" fill="none" stroke="#e8cc8c" stroke-width="2"/></svg></span><span class="face front">${cardFront(o.k)}<span class="nb">${o.isNew?'NEW':'중복 → 골드 '+o.conv.g+(o.conv.m?' · 재료 '+o.conv.m:'')}</span></span></span></button>`).join('')}</div>
 ${r.done?'<p class="card" style="margin-top:16px;text-align:center"><b>도감 완성!</b> 칭호 「별빛 감별사」와 금테 프로필을 얻었다.</p>':''}<div class="row" style="justify-content:center;margin-top:16px"><button id="all">모두 뒤집기</button><button class="go" id="again" ${S.packs?'':'disabled'}>하나 더 열기 (${S.packs})</button></div>`;
 $('sheet').classList.add('on');$('x').onclick=close;
 document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{if(!b.classList.contains('on')){b.classList.add('on');flipped++}});
 $('all').onclick=()=>document.querySelectorAll('[data-f]').forEach(b=>b.classList.add('on'));$('again').onclick=showPack;chrome()}
function showCard(id){const k=CARDS.find(x=>x.id===id);$('sheetIn').innerHTML=`<div class="row" style="justify-content:space-between"><h2>${esc(k.n)}</h2><button id="x">닫기</button></div><div class="pack" style="grid-template-columns:repeat(2,minmax(0,200px));justify-content:center"><div class="flip on" style="cursor:default"><span class="in" style="transform:none"><span class="face front" style="transform:none">${cardFront(k)}</span></span></div><div class="flip on" style="cursor:default"><span class="in" style="transform:none"><span class="face front" style="transform:none">${cardBack(k)}</span></span></div></div><p class="sm mut" style="text-align:center">가진 장수 ${S.cards[id]} · 보스전 개념 문제에서 힌트로 1회 쓸 수 있다.</p>`;$('sheet').classList.add('on');$('x').onclick=close}
function packPanel(){const bought=S.packDay.d===today()?S.packDay.n:0;const have=owned().length;
 return`<div class="card"><div class="row" style="justify-content:space-between"><h3>과학 개념 카드팩</h3><span class="pill">${IC.chest.replace('<svg ','<svg width="28" height="28" ')}${S.packs}팩</span></div>
 <p class="sm" style="margin:8px 0">소단원 메인 퀘스트를 클리어하면 별과 우주 카드팩 1개. 팩마다 카드 ${PACK.size}장.</p>
 <div class="row"><button class="go" id="openP" ${S.packs?'':'disabled'}>팩 열기</button><button id="buyP" ${S.gold<PACK.price||bought>=PACK.dayMax?'disabled':''}>골드로 사기 ${PACK.price} <span class="sm">(오늘 ${bought}/${PACK.dayMax})</span></button></div>
 <table style="margin-top:12px"><tr><th>등급</th><th>카드 1장 확률</th><th>중복 전환</th></tr>${RAR.map(r=>`<tr><td><span class="tag" style="border-color:${RCOL[r]};color:${RCOL[r]}">${r}</span></td><td>${PACK.odds[r]}%</td><td class="sm">골드 ${DUP[r].g}${DUP[r].m?' · 재료 '+DUP[r].m:''}</td></tr>`).join('')}</table>
 <p class="sm" style="margin:8px 0 0">천장: ${PACK.pity}팩 안에 전설이 없으면 ${PACK.pity}번째 팩에 전설 확정 · <b>남은 팩 ${PACK.pity-S.pity}</b></p><p class="sm mut" style="margin:4px 0 0">가격, 확률, 하루 구매 횟수는 임시값이다.</p></div>`}
function dexPanel(){const have=owned().length;
 return`<div class="card"><div class="row" style="justify-content:space-between"><h3>도감 · 별과 우주 ${have}/${CARDS.length}</h3>${S.set8?'<span class="tag m">완성 · 별빛 감별사</span>':`<span class="sm mut">완성 보상: 칭호 「별빛 감별사」 + 금테 프로필</span>`}</div>
 <div class="bar" style="width:100%;margin:10px 0"><i style="width:${have/CARDS.length*100}%"></i></div>
 ${[[1,'1. 별'],[2,'2. 우주']].map(([n,t])=>{const L=CARDS.filter(k=>k.set===n);return`<p class="sm" style="margin:${n===1?'0':'14px'} 0 8px"><b>${t}</b> <span class="mut">${L.filter(k=>S.cards[k.id]).length}/${L.length}</span></p><div class="dex">${L.map(k=>S.cards[k.id]?`<button class="mini" data-card="${k.id}">${cardFront(k,1)}${S.cards[k.id]>1?`<span class="badge">${S.cards[k.id]}</span>`:''}</button>`:`<div class="lockc r-${k.r}"><span>?</span><small>${k.r}</small></div>`).join('')}</div>`}).join('')}</div></div>`}
function bindPack(){const o=$('openP');if(o)o.onclick=showPack;const b=$('buyP');if(b)b.onclick=()=>{if(ROLE==='student')return ecoAct('shop-pack',{},'카드팩 구매 요청');if(S.packDay.d!==today())S.packDay={d:today(),n:0};if(S.gold<PACK.price||S.packDay.n>=PACK.dayMax)return;S.gold-=PACK.price;S.packDay.n++;S.packs++;save();toast('카드팩 1개를 샀어요');render()};
 document.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>showCard(b.dataset.card))}
