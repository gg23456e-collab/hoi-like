// 首都丟了(0.113.0):首都失守、還沒投降時亮起的處境國策,四選一,當天生效;不花政治點數,不占正在做的國策。一場戰爭一次。
// 所有用通用國策、沒有後方首都的國家相同(玩家和電腦)。文字(使用者 2027-01-02 同意)。CAPT=nocapx 關閉
'use strict';
const CPX={DAYS:14/* 幾天內決定 */,NOWS:-.05,AWAY_ST:-.05,RES:.2,GROW:1.5,FLOOR:.15/* 投降後抵抗的底線也高這麼多 */,STAND:90,STAND_WS:-.1,ASK:180,ASK_P:15,ASK_WS:-.1,ASK_INV:-10,ASK_Y:1095,BACK_ST:.1,BACK_WS:.05};
const cpxOn=()=>!!S&&!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nocapx');
Object.assign(SPIRITS,{
  cpx_away:{n:'政府先走一步',d:'部長們只帶了一只皮箱。國庫的鑰匙也帶走了,雖然國庫沒有。',m:{capHalf:1},end:N=>!N.war.length,endTxt:'戰爭結束',txt:'首都失守時,投降計算的「首都」項目減半。之後如果投降,在盟友土地上的師、停在盟友海岸的軍艦換上盟友的旗繼續打'},
  cpx_hill:{n:'上山',d:'有人問要帶什麼。老獵人說,帶鹽。別的山上都有。',m:{wildDef:.15,milOut:-.25},end:N=>!N.war.length,endTxt:'戰爭結束',txt:'在本國的山地、丘陵、森林防守 +15%,被佔領的本土抵抗成長 +50%(投降後也還在),軍工產出 −25%'},
  cpx_stand:{n:'這裡也是首都',d:'政府搬進一間小學。黑板上的算術題沒有人擦,大家說,等他們回來再寫完。',m:{will:.2,allDef:.05},end:N=>!N.war.length,endTxt:'戰爭結束',txt:'投降門檻 +20,所有師團防禦 +5%;期間不能談和,期滿戰爭支持 −10%'},
  cpx_ask:{n:'先問對方要什麼',d:'使者出門前把白旗摺得很小,放在口袋裡。他說,先不要讓街上的人看到。',m:{},end:N=>!N.war.length,endTxt:'戰爭結束',txt:'對方考慮停戰時,評估 +15 分'},
});
const CPX_K={
  away:{n:'政府先走一步',fx:'首都失守的投降進度減半。之後如果投降,在盟友土地上的師、停在盟友海岸的軍艦換上盟友的旗繼續打',ct:'穩定度 −5%'},
  hill:{n:'上山',fx:'被佔領的本土抵抗 +20%,之後漲得快一半,投降後也還在。本國的山地、丘陵、森林防守 +15%',ct:'軍工產出 −25%'},
  stand:{n:'這裡也是首都',fx:'90 天內投降門檻 +20,全軍防守 +5%',ct:'這 90 天不能談和,期滿戰爭支持 −10%'},
  ask:{n:'先問對方要什麼',fx:'180 天內談和比較容易成功(對方評估 +15 分)',ct:'戰爭支持 −10%,現在的盟友三年內加入我國陣營的意願 −10'}};
const cpxLost=N=>{const q=N.capital!=null&&S.prov[N.capital];return !!q&&q.c!==N.tag&&!allied(N.tag,q.c)};
const cpxFor=N=>!bigFocus2(N.tag)&&!CAP2[N.tag]&&!subjBound(N);
/* 還在打同一個敵人、首都還在的同陣營盟友 */
const cpxAlly=N=>Object.values(S.nations).filter(X=>X.alive&&X.tag!==N.tag&&N.fac&&X.fac===N.fac&&X.capital!=null&&S.prov[X.capital].c===X.tag&&X.war.some(e=>N.war.includes(e))).map(X=>X.tag);
function cpxCan(N,k){const c=N.cpx;if(!cpxOn()||!c||c.k||!cpxLost(N))return '現在不能選。';if(k==='away'&&!cpxAlly(N).length)return '沒有首都還在、也在打同一場仗的盟友。';if(k==='ask'&&N.over&&alive(N.over))return '附屬國不能自己談和。';return ''}
const cpxLeft=N=>N&&N.cpx&&!N.cpx.k&&cpxOn()&&cpxLost(N)?Math.max(0,CPX.DAYS-(S.day-N.cpx.d)):0;
function cpxLog(N,k){(S.cpxL=S.cpxL||[]).push([S.day,N.tag,k])}
function cpxPick(N,k){const w=cpxCan(N,k);if(w)return{ok:false,why:w};const t=N.tag,c=N.cpx;c.k=k;c.kd=S.day;cpxLog(N,k);
  if(k==='away'){FX.stab(N,CPX.AWAY_ST);addSpirit(N,'cpx_away')}
  else if(k==='hill'){addSpirit(N,'cpx_hill');const R=resArr();for(let i=0;i<NL;i++)if(P[i].tag===t&&occupiedForeign(i))R[i]=Math.min(1,(R[i]||0)+CPX.RES);(S.cpxH=S.cpxH||{})[t]=S.day}
  else if(k==='stand'){addSpirit(N,'cpx_stand',CPX.STAND)}
  else{addSpirit(N,'cpx_ask',CPX.ASK);FX.ws(N,CPX.ASK_WS);const o=S.cpxA=S.cpxA||{};const m=o[t]=o[t]||{};for(const X of Object.values(S.nations))if(X.alive&&X.tag!==t&&allied(t,X.tag))m[X.tag]=S.day}
  const D=SPIRITS['cpx_'+k];if(t===S.player){log(`${D.n}:${D.d}`,'big');if(typeof chron==='function')chron(`${pname(c.p)}失守後,${D.n}。${D.d}`,'dip')}else if(S.player&&(allied(S.player,t)||atWar(S.player,t)))log(`${nm(t)}首都失守後決定:${D.n}。`,'','dip');
  return{ok:true}}
/* 電腦看自己的處境挑一個,帶一點隨機 */
function cpxAI(N){const t=N.tag,V=[],r=k=>.8*rh('cpx',S.day,t,k),A=cpxAlly(N);if(A.length)V.push(['away',(A.some(a=>borders(t,a))?1.6:.5)+r('a')]);
  let w=0,n=0;for(let i=0;i<NL;i++)if(P[i].tag===t&&S.prov[i].c===t){n++;if(cpxWild(i))w++}if(n>1)V.push(['hill',2*w/n+r('h')]);
  if(!cpxCan(N,'ask')&&typeof pnBase==='function'){let b=-99;for(const e of N.war)if(alive(e)&&!pnBar(e,t))b=Math.max(b,pnSum(pnBase(e,t)));V.push(['ask',(b>=PN.OK-CPX.ASK_P?2:b>=10?.8:-1)+r('q')])}
  V.push(['stand',.9+r('s')]);return V.sort((a,b)=>b[1]-a[1])[0][0]}
const cpxWild=i=>PT[i]==='mountain'||PT[i]==='hills'||PT[i]==='forest';
function cpxBack(N){const c=N.cpx;for(const k of Object.keys(CPX_K))if(hasSpirit(N,'cpx_'+k))removeSpirit(N,'cpx_'+k,'首都收復');if(S.cpxH)delete S.cpxH[N.tag];if(c.b)return;c.b=S.day;FX.stab(N,CPX.BACK_ST);FX.ws(N,CPX.BACK_WS);cpxLog(N,'back');
  if(N.tag===S.player){const s=`我們回來了。${c.k==='stand'?'小學的黑板還沒有擦。':'門口的鑰匙還能用。'}`;log(`${pname(N.capital)}收復了:${s}穩定度 +10%,戰爭支持 +5%。`,'big');if(typeof chron==='function')chron(s,'hold')}}
function cpxDay(){if(!S||!S.exp)return;for(const N of Object.values(S.nations)){if(!N.alive||!N.war.length){if(N.cpx)delete N.cpx;if(N.alive&&S.cpxH&&S.cpxH[N.tag])delete S.cpxH[N.tag];continue}if(!cpxOn())continue;const c=N.cpx,L=cpxLost(N);
  if(!c){if(L&&cpxFor(N)){N.cpx={d:S.day,p:N.capital};if(N.ai)cpxPick(N,cpxAI(N));else if(N.tag===S.player&&typeof window!=='undefined'&&window.cpxShow)window.cpxShow(1)}continue}
  if(!L){if(!c.out){c.out=1;cpxBack(N)}continue}c.out=0;
  if(c.k==='stand'&&!c.e&&S.day-c.kd>=CPX.STAND){c.e=1;if(!c.b)FX.ws(N,CPX.STAND_WS);if(N.tag===S.player&&!c.b)log('「這裡也是首都」滿 90 天,戰爭支持 −10%。','warn')}
  if(!c.k&&S.day-c.d>=CPX.DAYS){c.k='none';cpxLog(N,'none');FX.ws(N,CPX.NOWS);if(N.tag===S.player){const s='會開了十四天。最後一天,大家發現議程上還是第一項。';log(`${s}戰爭支持 −5%。`,'big');if(typeof chron==='function')chron(s,'dip')}}}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{cpxDay()}catch(e){if(!window._cpxErr){window._cpxErr=1;console.error(e)}}return r}}
/* 掛在別的規則上的小函式 */
function cpxGrow(core){return cpxOn()&&S.cpxH&&S.cpxH[core]!=null?CPX.GROW:1}
function cpxFloor(core){return cpxOn()&&S.cpxH&&S.cpxH[core]!=null?CPX.FLOOR:0}
/* 「這裡也是首都」期間不能談和:還要幾天 */
function cpxShut(a,b){let d=0;if(cpxOn())for(const t of[a,b]){const N=N_(t),s=N&&N.spirits&&N.spirits.find(x=>x.id==='cpx_stand');if(s)d=Math.max(d,s.until-S.day)}return d}
/* x 考慮和 y 停戰:y 先派人來問過 */
function cpxPn(x,y){return cpxOn()&&hasSpirit(N_(y),'cpx_ask')?[[`${nm(y)}先派人來問條件`,CPX.ASK_P]]:[]}
function cpxInv(t,f){if(!cpxOn()||!S.cpxA)return[];const l=f.m.filter(m=>S.cpxA[m]&&S.cpxA[m][t]!=null&&S.day-S.cpxA[m][t]<CPX.ASK_Y);return l.length?[[`${l.slice(0,2).map(nm).join('、')}當年先去問了敵人的條件`,CPX.ASK_INV]]:[]}
/* 投降當下:在盟友土地上的師、停在盟友海岸的軍艦換上盟友的旗(要在退出陣營之前) */
function cpxFlag(t){const N=N_(t);if(!cpxOn()||!hasSpirit(N,'cpx_away'))return;const A=new Set(cpxAlly(N).concat(Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&allied(t,X.tag)&&X.war.some(e=>N.war.includes(e))).map(X=>X.tag))),g={};
  for(const u of S.units)if(u.tag===t&&!u.dead&&!u.sea&&!u.vol&&A.has(S.prov[u.p].c)){const a=S.prov[u.p].c;u.tag=a;u.army=null;u.path=[];u.att=null;u.hg=u.og=null;u.gar=null;const r=g[a]=g[a]||{d:0,s:0};r.d++}
  const nv={};for(const f of S.fleets)nv[f.tag]=(nv[f.tag]||0)+surfStr(f);/* 同一片海有好幾個盟友:交給海軍最強的 */
  const Z={};for(let i=0;i<NL;i++)if(A.has(S.prov[i].c))for(const z of P[i].s||[])(Z[z]=Z[z]||{})[S.prov[i].c]=nv[S.prov[i].c]||0;
  for(const f of S.fleets)if(f.tag===t&&Z[f.z]){const a=Object.entries(Z[f.z]).sort((x,y)=>y[1]-x[1])[0][0];f.tag=a;f.path=[];const r=g[a]=g[a]||{d:0,s:0};r.s+=Object.values(f.ships).reduce((x,y)=>x+y,0)}
  const E=Object.entries(g);if(E.length){rebuildIndex();cpxLog(N,'flag:'+E.map(([a,r])=>a+r.d+'/'+r.s).join(','));const s=E.map(([a,r])=>`${[r.d?`${r.d} 個師`:'',r.s?`${r.s} 艘軍艦`:''].filter(Boolean).join('、')}換上${nm(a)}的旗`).join(',');if(S.player&&(t===S.player||A.has(S.player)||atWar(S.player,t)))log(`${nm(t)}投降了,但是${s},繼續作戰。`,'big')}}
