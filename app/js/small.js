// 小國試玩回報的小功能(0.79.1):不要了的省份、志願軍的位置和損失、最後通牒誰會參戰、援助等於幾天產量、撤港口提醒、手動指揮忘了交還、沒有生產線。
// 全部只和玩家有關,電腦的行為不變。
'use strict';
/* ---------- 這個省不要了:自動防禦不派兵、不留守、不自動收復。所有國家的玩家相同,電腦沒有這個設定 ---------- */
function skipDef(tag,p){if(tag!==S.player)return false;const N=N_(tag);return !!(N&&N.skipP&&N.skipP[p]&&p!==N.capital)}
function skipToggle(N,p){const M=N.skipP=N.skipP||{};if(M[p]){delete M[p];return`${pname(p)}恢復防守,自動防禦會照常派兵。`}M[p]=1;
  /* 自動防禦派來留守的師一起放回去 */for(const u of S.units)if(u.tag===N.tag&&u.og===p){u.og=null;u.ogk=null;u.gar=false}
  return`自動防禦不再派兵守${pname(p)},失守也不會自動收復。`}
function skipHTML(p){const N=S.player&&N_(S.player),q=S.prov[p];if(!N||!N.alive||!N.autoDef||p===N.capital||q.c!==N.tag&&q.o!==N.tag)return'';const on=skipDef(N.tag,p);if(!on&&q.c!==N.tag&&!atWar(N.tag,q.c))return'';
  return`<div class="btns"><button class="sm" data-act="pskip" title="自動防禦不派兵到這裡、不留守,失守也不自動收復。你自己下的命令照常。隨時可以改回來">${on?'恢復防守':'這個省不要了'}</button></div>${on?'<div class="small mut">自動防禦不派兵守這裡。</div>':''}`}
/* ---------- 志願軍:在哪裡、剩多少兵力、損失幾個師 ---------- */
function volLost(d){const M=S.volL=S.volL||{},k=d.vol+'>'+d.tag;M[k]=(M[k]||0)+1;if(d.vol===S.player)log(`派往${nm(d.tag)}的志願軍有一個師在${pname(d.p)}被殲滅。`,'bad','mil')}
/* 路線和送裝備同一套(aidRoute)。出發到抵達之間先算在本國;抵達那天路斷了、對方已經停戰,就留在國內 */
const volRouteOn=()=>!!S.exp&&window.CAPT!=='oldvolrt';
function volWait(f,t){return S.units.filter(u=>u.volGo&&!u.dead&&u.tag===f&&(!t||u.volGo.t===t))}
function volWay(r){return r.land?'走陸路':r.via!=null?`先坐船到${pname(r.via)},再走陸路`:'走海路'}
function volGoDay(){const by={};for(const u of S.units)if(u.volGo&&u.volGo.arr<=S.day)(by[u.tag+'|'+u.volGo.t]=by[u.tag+'|'+u.volGo.t]||[]).push(u);
  for(const k in by){const[f,t]=k.split('|'),us=by[k].filter(u=>!u.dead),N=N_(f);for(const u of by[k])delete u.volGo;if(!us.length||!N||!N.alive)continue;const see=f===S.player||t===S.player;
    const r=alive(t)?aidRoute(f,t):null,p=alive(t)?deployProv(N_(t)):-1,why=!alive(t)||!N_(t).war.length?`${nm(t)}已經不在作戰`:atWar(f,t)?'兩國已經開戰':N.war.length&&!S.scw?`${nm(f)}自己已經參戰`:!r.days?r.why:p<0?'目的地無法部署':'';
    if(why){if(see)log(`${nm(f)}派往${nm(t)}的 ${us.length} 個師志願軍沒有成行,留在國內:${why}。`,f===S.player?'warn':'','mil');continue}
    for(const u of us){if(u.cv)cvCancel(N,u);u.vol=f;u.tag=t;u.army=null;u.p=p;u.path=[];u.att=null;u.sea=null;u.hg=u.og=null}rebuildIndex();
    log(`${nm(f)}的 ${us.length} 個師志願軍抵達${nm(t)},部署在${pname(p)}。`,see?'good':'',see?'mil':undefined)}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{volGoDay()}catch(e){if(!window._volErr){window._volErr=1;console.error(e)}}return r}}
Object.assign(window,{volGoDay,volWait,volRouteOn});
function volHTML(t){const me=S.player,us=S.units.filter(u=>u.vol===me&&u.tag===t),l=(S.volL||{})[me+'>'+t]||0;const w=volWait(me,t);if(!us.length&&!l&&!w.length)return'';const by={};for(const u of us){const k=u.sea?-1:u.p;(by[k]=by[k]||[]).push(u)}
  const L=Object.entries(by).map(([p,a])=>`${+p<0?'海上':pname(+p)} ${a.length} 個師(兵力 ${Math.round(a.reduce((s,u)=>s+u.str,0)/a.length*100)}%)`);
  return`<div class="small mut" style="flex-basis:100%">我國的志願軍:${L.length?L.join('、'):w.length?'':'已經沒有部隊在這裡'}${w.length?`${L.length?';':''}${w.length} 個師在路上,約 ${Math.max(1,Math.min(...w.map(u=>u.volGo.arr))-S.day)} 天後抵達`:''}${l?`;被殲滅 ${l} 個師`:''}</div>`}
/* ---------- 最後通牒:開戰的話誰會一起打(和宣戰時同一套規則) ---------- */
function ultNote(a,b){if(b!==S.player)return'';const p=callPlan(a,b),L=[...new Set(p.now.concat(p.es.filter(t=>atWar(t,a))))].filter(t=>t!==a&&t!==b&&alive(t)&&!allied(t,a));
  const o=p.opt.filter(t=>!L.includes(t));return`\n\n${L.length?`開戰的話,${L.slice(0,4).map(nm).join('、')}${L.length>4?` 等 ${L.length} 國`:''}會一起打${nm(a)}。`:`開戰的話,目前沒有國家會和我國一起打${nm(a)}。`}${o.length?`${o.slice(0,3).map(nm).join('、')}可能之後才參戰。`:''}`}
/* 要不要撐腰:我國的盟友哪些不會跟著打 */
function bkPalTxt(t,a,b){const f=factionOf(t);if(!f)return'';const now=callPlan(a,b).now,L=f.m.filter(x=>x!==t&&x!==b&&alive(x)&&N_(x).over!==t&&!now.includes(x)&&!atWar(x,a)&&!allied(x,a));return L.length?`\n・我國的盟友${L.slice(0,3).map(nm).join('、')}${L.length>3?` 等 ${L.length} 國`:''}不會自動一起參戰。`:''}
/* ---------- 送的裝備等於對方幾天的產量(算法和每日生產相同) ---------- */
function eqDay(N,k){const m=mods(N),b=(1-N.raid)*(1-N.bombDmg)*stabMult(N)*mobMult(N);let s=0;for(const l of N.lines||[])if(l.f&&l.eq===k)s+=l.f*l.eff*b*lineResMult(N,l.eq)*(1+(m.milOut||0)+(AIR_EQ[l.eq]?(m.airOut||0):(m.nonAirOut||0)))/eqCost(N,l.eq,m,l.g);return s}
function aidDayTxt(T,k,n){if(availMil(T)<1)return` · ${nm(T.tag)}沒有軍工廠,自己做不出來`;const d=eqDay(T,k);if(d<.01)return` · ${nm(T.tag)}現在沒有生產${EQ[k].n}`;
  const x=d<10?d.toFixed(1):Math.round(d);return` · ${nm(T.tag)}自己每天約做 ${x}${n>0?`,送 ${Math.floor(n)} 約等於它 ${Math.max(1,Math.round(n/d))} 天的產量`:''}`}
/* ---------- 把最後一個港口或唯一入口的守軍調走,而援助還在路上 ---------- */
function portLeave(us,to){const me=S.player;if(!S.aidQ||!N_(me).war.length)return'';const L=S.aidQ.filter(a=>a.t===me&&!(a.k==='fac'&&a.on)&&a.arr>S.day&&alive(a.f)&&!atWar(a.f,me));if(!L.length)return'';
  const own=[];for(let i=0;i<NL&&own.length<2;i++)if(S.prov[i].c===me&&P[i].s&&P[i].s.length)own.push(i);
  let g=own.length===1?own[0]:-1;if(!own.length){const G=[...new Set(L.map(a=>a.f))].map(f=>aidGates(f,me)).filter(Boolean);if(G.length&&G.every(x=>x.length===1&&x[0]===G[0][0]))g=G[0][0]}
  if(g<0||g===to||!us.some(u=>u.tag===me&&u.p===g&&(u.path.length||u.sea)))return'';
  if((S.at[g]||[]).some(u=>!u.sea&&!u.path.length&&(u.tag===me||allied(me,u.tag))))return'';
  return`${pname(g)}${own.length?'是我國最後一個港口':'是援助唯一的入口'},部隊走了就沒有人守。路上還有${aidOnWay(L)},都要從那裡進來。`}
/* ---------- 手動指揮的師停在原地 30 天:提醒一次。刻意留守的不算;交還或再下令以後重新算 ---------- */
const MAN_IDLE=30,MAN_MIN=3;
function manIdleDay(){const me=S.player,N=me&&N_(me);if(!N||!N.alive||N.ai)return;const M=S.manI=S.manI||{},seen={},hit=[];
  for(const u of S.units){if(u.tag!==me||!u.man||u.cv||u.kp!=null||u.put||u.ck!=null||u.spA!=null||u.gar||u.sea||u.path.length||u.att!=null)continue;const k=u.id,x=M[k];seen[k]=1;
    if(!x||x.p!==u.p)M[k]={p:u.p,d:S.day};else if(!x.w&&S.day-x.d>=MAN_IDLE)hit.push(u)}
  for(const k in M)if(!seen[k])delete M[k];
  if(hit.length<MAN_MIN||!N.war.length||!N.autoDef)return;for(const u of hit)M[u.id].w=1;const w=[...new Set(hit.map(u=>u.p))];
  log(`有 ${hit.length} 個師還由你手動指揮,在${w.slice(0,3).map(pname).join('、')}${w.length>3?'等地':''}停了 ${MAN_IDLE} 天,自動防禦不會調動它們。要交還的話,選取後按「交還集團軍」。`,'warn','mil')}
/* ---------- 有了軍工廠,卻沒有生產線 ---------- */
function noLine(N){if(N._noL||N.autoFac||(N.lines||[]).some(l=>l.f>0))return;N._noL=1;log('軍工廠蓋好了,但是還沒有生產線。到生產頁新增一條,它才會開始做裝備。','warn','eco')}
/* ---------- 信和台詞 ---------- */
/* 說同一種話的兩國(中國各地方軍也算);國共之間一起作戰夠久時,專用的一句,一局一次 */
const CP_TR='兩邊說的是同一種話。翻譯官還是來了,他負責翻譯「原則上同意」。';
const cpPair=(a,b)=>a==='CHI'&&b==='PRC'||a==='PRC'&&b==='CHI';
const cnTongue=t=>t==='CHI'||t==='PRC'||typeof WL_SAY!=='undefined'&&t in WL_SAY;
const sameTongue=(a,b)=>cnTongue(a)&&cnTongue(b)||typeof afSame==='function'&&afSame(a,b);
/* 直接寄出的一封:放進信箱、寫進回憶錄,依設定跳出來 */
function smMail(t,ti,x,w,city){mailAdd(t,ti,x,w,city||null);chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(window.ltrShow)window.ltrShow(t,ti,`${x}\n\n(${w})`)}
/* 工廠很少的國家第一次蓋好工廠:佇列空了寫工頭,還有別的工地寫試車。走國內來信的額度 */
const FAC_FEW=10,FAC_WAIT=[3,60];
function facNote(N,p){if(N.major||S.smFac)return;let n=0;for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag)n+=S.prov[i].civ+S.prov[i].mil;if(n<=FAC_FEW)S.smFac={d:S.day,p}}
function facLetter(){const q=S.smFac;if(!q)return null;const k=S.day-q.d;if(k<FAC_WAIT[0]||k>FAC_WAIT[1]||S.prov[q.p].c!==S.player||q.s)return null;
  const x=N_(S.player).cons.length?'工廠蓋好了。試車的時候,全鎮的狗都叫了。':'工廠蓋好了。工頭站在門口,不知道明天要去哪裡。',H=hmS();if(H.cat.fac!=null)return null;return[x,pname(q.p),`${ltrYm(q.d)},${pname(q.p)}的工廠完工。`]}
/* 偷盟友的科技被抓:對方寄來一封,一局一次 */
function spyTea(t){if(!allied(S.player,t)||S.smTea||!ltrOn())return;S.smTea=1;smMail(t,`${nm(t)}來信`,'我們在檔案室找到貴國的一位同志。他說他迷路了。我們給了他一杯茶。他說不急著回去。',`我國派去${nm(t)}竊取科技的特工被發現了。`)}
/* 盟友又多一個敵人:開頭多兩封電報,一局一次。方向看新敵人的首都在盟友的哪一邊;兩國不相鄰就不寫方向 */
function twoWire(a,bs){if(S.smWire)return'';const b=bs.find(b=>allied(S.player,b)&&N_(b).war.some(e=>e!==a&&alive(e)));if(!b)return'';const A=P[N_(a).capital],B=P[N_(b).capital];if(!A||!B)return'';S.smWire=1;
  const dx=((A.lon-B.lon+540)%360-180)*Math.cos(B.lat*Math.PI/180),dy=A.lat-B.lat,w=Math.abs(dx)>=Math.abs(dy)?(dx>0?'東邊':'西邊'):dy>0?'北邊':'南邊';let near=false;for(let i=0;i<NL&&!near;i++)if(S.prov[i].c===b)near=NB[i].some(q=>q<NL&&S.prov[q].c===a);
  return`${nm(b)}的電報今天來了兩封。第一封說${near?w+'也打起來了':'又多了一個敵人'},第二封只問:你們還在嗎?\n\n`}
/* 巴多格里奧辭職:照義大利在希臘實際打成什麼樣子說 */
function badoLine(){if(!atWar('ITA','GRE'))return'';for(let i=0;i<NL;i++)if(P[i].tag==='ALB'&&(S.prov[i].c==='GRE'))return'巴多格里奧辭職。前線本來在希臘,今天看地圖,要往回翻一頁。';
  const gr=i=>P[i]&&P[i].tag==='GRE';let went=!!S.smGre||(S.btLog||[]).some(b=>b.at==='ITA'&&gr(b.E));for(let i=0;i<NL&&!went;i++)if(gr(i)&&S.prov[i].c==='ITA')went=true;
  return went?'巴多格里奧辭職。希臘的山,比羅馬的地圖上難走得多。':'巴多格里奧辭職。和希臘打了三個月,羅馬還有人在問,部隊什麼時候出發。'}
/* 投降以後,飛到英國的飛行員來信。投降前一天還有 PLT_MIN 架以上、首都離倫敦夠近、英國還在打同一個敵人才有;要按「繼續玩」才收得到 */
const PLT_MIN=10,PLT_KM=2600,PLT_WAIT=14,PLT_KEYS=['ftr','cas','bmb','nav'];
function pltFit(foes){return alive('ENG')&&S.prov[provByCity('倫敦')].c==='ENG'&&foes.some(e=>atWar('ENG',e))}
function pltWatch(){const me=S.player,N=me&&N_(me);if(!N||N.ai)return null;return N.alive?{n:PLT_KEYS.reduce((s,k)=>s+Math.floor(N.stock[k]||0),0),f:N.war.slice(),c:N.capital}:null}
function pltDay(b){const me=S.player,N=me&&N_(me);if(!N||N.alive)return;
  if(b&&!S.smPlt){const lon=provByCity('倫敦');if(b.n>=PLT_MIN&&b.f.length&&me!=='ENG'&&me!=='IRE'&&!(typeof afSame==='function'&&afSame(me,'ENG'))&&b.c!=null&&km(b.c,lon)<=PLT_KM&&pltFit(b.f))S.smPlt={d:S.day+PLT_WAIT,f:b.f}}
  const q=S.smPlt;if(!q||q.s||S.day<q.d||typeof UI!=='undefined'&&UI.evOpen)return;q.s=1;if(!pltFit(q.f))return;
  smMail(me,'英國來信','我們飛到英國了。這裡的人聽不懂我們說的話,但聽得懂引擎的聲音。',`我國投降以後,一部分飛行員到了英國。英國還在和${q.f.filter(e=>atWar('ENG',e)).slice(0,2).map(nm).join('、')}作戰。`,'倫敦')}
{const o=window.step;window.step=function(){let b=null;try{b=pltWatch()}catch(e){}const r=o.apply(this,arguments);try{manIdleDay();pltDay(b);if(S.player==='ITA'&&!S.smGre&&(S.battles||[]).some(x=>x.at==='ITA'&&P[x.E]&&P[x.E].tag==='GRE'))S.smGre=1}catch(e){if(!window._smErr){window._smErr=1;console.error(e)}}return r}}
