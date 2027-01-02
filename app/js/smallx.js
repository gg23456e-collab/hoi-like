// 小國「戰後」(0.114.0):兩條規則(所有國家相同)+ 四組二選一的國策(用通用國策、打過仗的國家,玩家和電腦相同)。文字(使用者 2027-01-02 同意)。設計:docs/待辦.md。CAPT=nosmx 關閉
'use strict';
const SMX={PEACE:30,FADE:1095/* 停戰後丟地的穩定度懲罰幾天退完 */,FAST:3/* 「剩下的也是家」退得快幾倍 */,LOST:.1,HOME_ST:.05,GROW:1.25,RETAKE:.1,INV:-15,
  CIV:10/* 可用工廠幾座以上才開口 */,HELP:180,USE:3,GIVE:3,DEBT:365,NEED:20,RICH:25,FAR:5000,ASKD:60/* 請玩家幫忙:所有國家合計隔幾天 */,CONS:.15,OWN:365,ALONE_ST:.1,ALONE_PP:50,ALONE_D:730,PACT:2};
const smxOn=()=>!!S&&!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nosmx');
const smxFor=t=>smxOn()&&!bigFocus2(t);
function smxLog(t,k){(S.smxL=S.smxL||[]).push([S.day,t,k])}
/* 規則一:丟地的穩定度懲罰,停戰後 3 年內退完;再開戰恢復。N.smF = 已經退了幾天份 */
const smxFade=N=>smxOn()&&N.smF>0&&!N.war.length?Math.max(0,1-N.smF/SMX.FADE):1;
/* 規則二:只要還有民用工廠(扣掉民生和進口以後大於 0),至少有 1 座能拿來建造;再算派去幫忙、替別國做事的 */
function smxCiv(N,raw,v){if(!smxOn())return v;const J=S.smxJ;if(J&&J.length)for(const j of J){if(j.h===N.tag&&j.left>0)v-=SMX.USE;if(j.left<=0){if(j.t===N.tag)v-=1;if(j.h===N.tag)v+=1}}return raw>0&&v<1?1:v}
/* 丟掉的本土:現在由別國控制、不是盟友 */
function smxLost(t){const L=[];for(let i=0;i<NL;i++)if(P[i].tag===t&&!colonial(t,i)){const c=S.prov[i].c;if(c!==t&&!allied(t,c))L.push(i)}return L}
const smxHold=t=>[...new Set(smxLost(t).map(i=>S.prov[i].c))];
const smxOpen=N=>smxOn()&&!N.war.length&&postLastWar(N)!=null&&S.day-postLastWar(N)>=SMX.PEACE;
const SMX_L={f:smxOpen,t:`打過仗,而且沒有任何戰爭滿 ${SMX.PEACE} 天`,v:N=>N.war.length?'正在交戰':postLastWar(N)==null?'還沒打過仗':`停戰 ${S.day-postLastWar(N)} 天`};
const SMX_P={f:N=>smxOn()&&!N.war.length,t:'沒有戰爭'};
const SMX_LOST={f:N=>N.hOwn>0&&N.hLost/N.hOwn>=SMX.LOST,t:'失去一成以上的本土勝利點',v:N=>`目前 ${Math.round(100*N.hLost/Math.max(1,N.hOwn))}%`};
const smxAI=f=>({f:N=>!N.ai||f(N),t:''});
/* 電腦:佔著我國土地的國家正在打仗,或民眾還想打,就把地圖留著 */const smxMap=N=>(N.ws||0)>=.5||smxHold(N.tag).some(h=>N_(h)&&N_(h).war.length);
Object.assign(SPIRITS,{
  smx_map:{n:'地圖先不要收起來',d:'牆上還是那張舊地圖。有人說該換了,大家都說好,然後沒有人去拿梯子。',m:{retake:SMX.RETAKE},end:N=>!N.war.length&&!smxLost(N.tag).length,endTxt:'失去的土地都回來了',onEnd:N=>{if(S.smxG)delete S.smxG[N.tag]},txt:'收復本國領土時進攻 +10%;丟掉的本土抵抗成長 +25%'},
  smx_own:{n:'自己慢慢修',d:'先修麵包店。有人問為什麼不是市政廳。沒有人回答,因為麵包出爐了。',m:{cons:SMX.CONS},end:N=>N.war.length>0,endTxt:'再次開戰'},
});
/* ---- 二、丟掉的地 ---- */
function smxHome(N){FX.stab(N,SMX.HOME_ST);(S.smxG=S.smxG||{})[N.tag]='home';smxLog(N.tag,'home')}
function smxKeep(N){addSpirit(N,'smx_map');(S.smxG=S.smxG||{})[N.tag]='map';smxLog(N.tag,'map')}
/* 抵抗成長:剩下的也是家 → 不再增加(又和佔領國開戰時照常);地圖先不要收起來 → +25% */
function smxGrow(core,c){const g=smxOn()&&S.smxG&&S.smxG[core];return!g?1:g==='home'?(N_(core)&&N_(core).alive&&atWar(core,c)?1:0):SMX.GROW}
/* 陣營邀請:佔著我國土地的國家,和把地圖留著的國家互相不想結盟;幫過忙的另外算在 aidB */
function smxInv(t,f){if(!smxOn()||!S.smxG)return[];const o=[];const l=f.m.filter(m=>S.smxG[m]==='map'&&smxHold(m).includes(t));if(l.length)o.push([`${l.slice(0,2).map(nm).join('、')}還掛著舊地圖`,SMX.INV]);if(S.smxG[t]==='map'){const H=smxHold(t).filter(h=>f.m.includes(h));if(H.length)o.push([`${H.slice(0,2).map(nm).join('、')}佔著它的土地`,SMX.INV])}return o}
/* ---- 三、請別國幫忙 ---- */
const smxBusy=h=>(S.smxJ||[]).some(j=>j.h===h&&j.left>0);
/* 對方肯不肯:逐項列出 */
function smxRows(N,H){const t=N.tag,h=H.tag,r=[];if(N.over===h||H.over===t)r.push(['宗主國和附屬國',30]);else if(allied(t,h))r.push(['同陣營',30]);if(H.ideo===N.ideo)r.push(['意識形態相同',15]);if(H.guar.includes(t))r.push(['保證過我國',10]);
  if(borders(t,h))r.push(['鄰國',10]);if(!N.fac&&!N.over&&H.fac&&S.fac[H.fac])r.push(['想拉近關係',10]);if(consCiv(H)>=SMX.RICH)r.push(['工廠很多',10]);if(km(H.capital,N.capital)>SMX.FAR)r.push(['離得很遠',-10]);if(H.war.length)r.push(['自己還在打仗',-20]);
  const d=(S.peaceT||{})[pnKey(t,h)];if(d!=null&&S.day-d<1825)r.push(['五年內打過仗',-30]);if(smxHold(t).includes(h)&&S.smxG&&S.smxG[t]==='map')r.push(['知道我國還掛著舊地圖',SMX.INV]);return r}
const smxYes=(N,H)=>pnSum(smxRows(N,H))>=SMX.NEED;
function smxHelpers(N){const t=N.tag;return Object.values(S.nations).filter(H=>H.alive&&H.tag!==t&&(!H.over||H.over===t)&&!H.war.some(e=>e===t||allied(t,e))&&!(H.war.length&&!allied(t,H.tag)&&N.over!==H.tag)&&!smxBusy(H.tag)&&consCiv(H)>=SMX.CIV).map(H=>({t:H.tag,v:pnSum(smxRows(N,H)),c:consCiv(H)})).sort((a,b)=>b.v-a.v||b.c-a.c)}
const SMX_ASK={f:N=>{const L=smxHelpers(N);return L.some(x=>x.v>=SMX.NEED||x.t===S.player&&!N_(x.t).ai&&N.ai)},t:`有國家願意幫忙(沒在打仗或同陣營,可投入建造的民用工廠 ${SMX.CIV} 座以上)`};
function smxBegin(N,h){const H=N_(h);if(smxBusy(h)||!H||!H.alive)return false;N.smAsk=0;(S.smxJ=S.smxJ||[]).push({t:N.tag,h,left:SMX.HELP});smxLog(N.tag,'help:'+h);
  if(N.tag===S.player)log(`${nm(h)}答應了。他們派來的工程師${pwSame(N.tag,h)?'說話有口音':'不會說我們的話'}。第一天他指著地上,我們也指著地上,就開工了。`,'good');
  else if(h===S.player)log(`我國派人去${nm(N.tag)}幫忙蓋工廠,${SMX.HELP} 天,期間我國可用的民用工廠 −${SMX.USE}。`,'good','dip');return true}
/* 電腦開口:照意願高低一個一個問;玩家合計 60 天內最多被問一次 */
function smxAskAI(N){for(const x of smxHelpers(N)){const H=N_(x.t);if(H.ai){if(x.v>=SMX.NEED)return smxBegin(N,x.t);continue}
    if(x.t!==S.player||x.v<0||S.smxPD!=null&&S.day-S.smxPD<SMX.ASKD||S.aidAskPl!=null&&S.day-S.aidAskPl<30)continue;S.smxPD=S.day;const t=N.tag;N.smAsk=1;
    ask(x.t,`${nm(t)}想請我國幫忙`,`${nm(t)}的代表來了。他說,廠房的地基還在,只是上面沒有東西了。\n\n他們希望我國派人去蓋工廠。\n・我國可用的民用工廠 −${SMX.USE},${SMX.HELP} 天\n・完工後${nm(t)}民用工廠 +${SMX.GIVE};一年內它有 1 座工廠替我國做事,加入我國陣營的意願 +10`,[
      ['派人過去',()=>{const X=N_(t);if(X.alive&&!atWar(t,S.player))smxBegin(X,S.player)}],['現在抽不出人手',()=>{const X=N_(t);X.smAsk=0;const o=smxHelpers(X).find(y=>N_(y.t).ai&&y.v>=SMX.NEED);if(o)smxBegin(X,o.t);else smxAlone(X)}]],0);return true}
  smxAlone(N);return false}
/* 沒有人肯來:自己蓋 1 座 */
function smxAlone(N){N.smAsk=0;postBuild(N,1);refreshAll();if(N.tag===S.player)log('沒有國家抽得出人手。我們先自己蓋了一座。','');smxLog(N.tag,'self')}
function smxHelp(N){if(N.ai){smxAskAI(N);return}N.smAsk=1;if(N.tag===S.player&&typeof window!=='undefined'&&window.smxShow)window.smxShow()}
function smxOwn(N){postBuild(N,1);refreshAll();addSpirit(N,'smx_own',SMX.OWN);smxLog(N.tag,'own')}
function smxJobs(){const J=S.smxJ;if(!J||!J.length)return;let ch=false;for(const j of J){const T=N_(j.t),H=N_(j.h);if(j.left>0){
      if(!T||!T.alive||!H||!H.alive||atWar(j.t,j.h)){const n=Math.floor(SMX.GIVE*(1-j.left/SMX.HELP));if(T&&T.alive&&n>0){postBuild(T,n);ch=true}j.x=1;if([j.t,j.h].includes(S.player))log(`${nm(j.h)}幫${nm(j.t)}蓋工廠的工程停了${n>0?`,已經蓋好 ${n} 座`:''}。`,'warn','dip');continue}
      if(T.war.length)continue;/* 受幫忙的國家在打仗:暫停 */if(--j.left<=0){postBuild(T,SMX.GIVE);ch=true;j.e=S.day+SMX.DEBT;H.aidB=H.aidB||{};if(H.aidB[j.t]==null)H.aidB[j.t]=S.day;smxLog(j.t,'done:'+j.h);
        if([j.t,j.h].includes(S.player)){const m=`${nm(j.h)}幫${nm(j.t)}蓋的工廠完工了:民用工廠 +${SMX.GIVE}。一年內其中 1 座替${nm(j.h)}做事。`;log(m,'good','dip');if(typeof chron==='function')chron(m,'aid')}}}
    else if(S.day>=j.e||!T||!T.alive||!H||!H.alive||atWar(j.t,j.h))j.x=1}
  S.smxJ=J.filter(j=>!j.x);if(ch)refreshAll()}
/* ---- 四、以後靠誰 ---- */
function smxNear(N){const t=N.tag;return Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&!X.major&&!X.fac&&!(X.over&&alive(X.over))&&!X.war.length&&!OVERLORD[X.tag]&&borders(t,X.tag)&&!demandsOn(X.tag,t)&&!demandsOn(t,X.tag)&&!facLock(X)&&!(X.guar.includes(t)&&N.guar.includes(X.tag))).sort((a,b)=>b.vp-a.vp||(a.tag<b.tag?-1:1)).map(X=>X.tag)}
const SMX_FREE={f:N=>!N.fac&&!(N.over&&alive(N.over)),t:'沒有加入陣營,也不是附屬國'};
const SMX_NEAR={f:N=>smxNear(N).length>0&&!facLock(N),get t(){const N=typeof S!=='undefined'&&S.player&&N_(S.player),L=N&&N.alive?smxNear(N):[];return `有接壤、沒有加入陣營的小國(${L.length?'目前:'+L.slice(0,4).map(nm).join('、'):'目前沒有'})`}};
/* 附近有意識形態不同的大國 */const smxFear=N=>Object.values(S.nations).some(X=>X.alive&&X.major&&X.ideo!==N.ideo&&borders(N.tag,X.tag));
function smxPair(a,b){for(const[x,y]of[[a,b],[b,a]]){const X=N_(x);if(!X.guar.includes(y))X.guar.push(y);if(X.guarB)delete X.guarB[y]}smxLog(a,'pact:'+b);if([a,b].includes(S.player)){const o=a===S.player?b:a,m=`我國和${nm(o)}說好,互相保證獨立。`;log(m,'good','dip');if(typeof chron==='function')chron(m,'dip')}}
function smxPact(N){const a=N.tag,L=smxNear(N).slice(0,SMX.PACT);if(!L.length&&a===S.player)log('現在沒有可以說好的鄰國。','warn','dip');for(const b of L){const X=N_(b);if(X.ai){smxPair(a,b);continue}
    ask(b,`${nm(a)}想和我國說好`,`${nm(a)}派人來了。約定只有一頁。最後一行寫著:晚上打電話也可以。\n\n・兩國互相保證獨立:${nm(a)}被攻擊時,我國一定參戰;我國被攻擊時,它也會來`,[['簽名',()=>{if(alive(a)&&!atWar(a,b))smxPair(a,b)}],['先不要',()=>{log(`我國沒有簽${nm(a)}帶來的約定。`,'','dip')}]],0)}}
function smxSit(N){FX.stab(N,SMX.ALONE_ST);FX.pp(N,SMX.ALONE_PP);N.smAl=S.day+SMX.ALONE_D;smxLog(N.tag,'alone')}
/* 「這次誰也不靠」:還要幾天才能加入陣營 */
const smxShut=t=>{const N=N_(t);return smxOn()&&N&&N.smAl!=null?Math.max(0,N.smAl-S.day):0};
const SMX_AND=(...a)=>({f:N=>a.every(c=>c.f(N)),get t(){return a.map(c=>c.t).filter(Boolean).join(',')}});
const SMX_TREE=()=>[
  {id:'post_home',n:'讓他們回家',branch:'pol',tier:'s',x:0,y:100,excl:['post_army'],avail:SMX_L,ai:200,d:'車站的公告欄換了內容。以前貼的是名單,現在貼的是班次。',fx:[['fn',EFX.spirit.t('post_home',POST_DAYS)+';結束戰時動員的精神,加成和代價都沒有了',postHome]]},
  {id:'post_army',n:'留下常備軍',branch:'mil',tier:'s',x:1,y:100,excl:['post_home'],avail:SMX_L,ai:201,d:'操場的燈還是每天五點亮。只是沒有人再問,今天會不會出發。',fx:[['spirit','post_army',POST_DAYS]]},
  {id:'smx_home',n:'剩下的也是家',branch:'pol',tier:'s',x:2,y:100,excl:['smx_map'],avail:SMX_AND(SMX_L,SMX_LOST,smxAI(N=>!smxMap(N))),ai:198,d:'地理課本重印了。新的比較薄。老師說,這樣書包也比較輕。',fx:[['fn',`穩定度 +5%;失去勝利點的穩定度懲罰退得快 ${SMX.FAST} 倍(一年退完);丟掉的本土抵抗不再增加`,smxHome]]},
  {id:'smx_map',n:'地圖先不要收起來',branch:'pol',tier:'s',x:3,y:100,excl:['smx_home'],avail:SMX_AND(SMX_L,SMX_LOST,smxAI(smxMap)),ai:199,d:SPIRITS.smx_map.d,fx:[['fn','丟掉的本土抵抗成長 +25%;收復本國領土時進攻 +10%。代價:失去勝利點的懲罰照樣三年才退完,我國和佔著那些地的國家互相不想結盟(−15)',smxKeep]]},
  {id:'smx_help',n:'請別國幫忙',branch:'dip',tier:'m',x:0,y:101,reqAny:['post_home','post_army'],excl:['smx_own'],avail:SMX_AND(SMX_P,SMX_ASK),ai:202,d:'他們派來的工程師不會說我們的話。第一天他指著地上,我們也指著地上,就開工了。',fx:[['fn',`挑一個國家派人來蓋,${SMX.HELP} 天後民用工廠 +${SMX.GIVE}。代價:完工後一年有 1 座替它做事,加入它陣營的意願 +10`,smxHelp]]},
  {id:'smx_own',n:'自己慢慢修',branch:'ind',tier:'m',x:1,y:101,reqAny:['post_home','post_army'],excl:['smx_help'],avail:SMX_P,ai:203,d:SPIRITS.smx_own.d,fx:[['fn','民用工廠 +1;'+EFX.spirit.t('smx_own',SMX.OWN),smxOwn]]},
  {id:'smx_pact',n:'和鄰居說好',branch:'dip',tier:'s',x:0,y:102,reqAny:['smx_help','smx_own'],excl:['smx_alone'],avail:SMX_AND(SMX_P,SMX_FREE,SMX_NEAR,smxAI(smxFear)),ai:204,d:'約定只有一頁。最後一行寫著:晚上打電話也可以。',fx:[['fn',`和最多 ${SMX.PACT} 個接壤、沒有加入陣營的小國互相保證獨立。代價:它們被攻擊時,我國一定參戰`,smxPact]]},
  {id:'smx_alone',n:'這次誰也不靠',branch:'pol',tier:'s',x:1,y:102,reqAny:['smx_help','smx_own'],excl:['smx_pact'],avail:SMX_AND(SMX_P,SMX_FREE),ai:205,d:'大使們都來問我們站哪一邊。外交部長說,站累了,先坐一下。',fx:[['fn','穩定度 +10%,政治點數 +50。代價:兩年內不能加入陣營',smxSit]]},
];
const SMX_C={};
function smxFoc(t){return SMX_C[t]||(SMX_C[t]=SMX_TREE().map(f=>{const o={days:TIER_DAYS[f.tier],tier:f.tier,late:0,post:1,branch:f.branch,flavor:f.d,ai:f.ai,cond:()=>condOK(f.avail,N_(t))};Object.defineProperty(o,'cx',{value:f.avail,configurable:true});Object.defineProperty(o,'ct',{get:()=>condText(f.avail,N_(t)),configurable:true});
  return[f.id,f.n,fxText(f.fx),f.x,f.y,f.reqAny?[f.reqAny]:[],f.excl,N=>fxRun(N,f.fx),o]}))}
/* 打過仗以後,通用國策多一頁「戰後」 */
{const o=window.focusList,C=new WeakMap();window.focusList=function(t){const L=o(t);if(!smxFor(t)||!N_(t)||!N_(t).smW)return L;let m=C.get(L);if(!m)C.set(L,m={});return m[t]||(m[t]=L.concat(smxFoc(t)))}}
/* 兩年內不能加入陣營:靠攏的三條國策也先不能選 */
{const o=window.focusAvail;window.focusAvail=function(N,f){return !(smxShut(N.tag)&&(f[0]==='n_ax'||f[0]==='n_al'||f[0]==='n_com'))&&o(N,f)}}
function smxDay(){if(!smxOn())return;for(const N of Object.values(S.nations)){if(!N.alive)continue;if(N.war.length){N.smW=1;if(N.smF)N.smF=0;continue}
    if(N.smW==null)N.smW=postLastWar(N)!=null?1:0;if(N.vpLost>0&&N.smW){const g=S.smxG&&S.smxG[N.tag]==='home';N.smF=Math.min(SMX.FADE,(N.smF||0)+(g?SMX.FAST:1))}}smxJobs()}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{smxDay()}catch(e){if(!window._smxErr){window._smxErr=1;console.error(e)}}return r}}
