// 一起守:保證過獨立(或替它撐過腰)的兩國,和同一個敵國交戰時,部隊可以進入對方領土、補給、從那裡進攻。
// 所有國家同一條規則。設計:docs/待辦.md「一起守」。CAPT=nocoop 關閉
'use strict';
const coopOn=()=>!!(S&&S.exp&&window.CAPT!=='nocoop');
/* S.coop[a][b]=開始的日子(兩邊都記);每天和宣戰時重算。S.coopB:撐過腰的紀錄 [撐腰的, 被撐腰的] */
function coop(a,b){const m=S.coop&&S.coop[a];return !!m&&m[b]!=null}
/* 部隊可不可以互相通行:同陣營,或正在一起守 */
function withus(a,b){return allied(a,b)||coop(a,b)}
const coopFoe=(a,b)=>N_(a).war.filter(e=>atWar(b,e)&&alive(e));
function coopPair(a,b){return a!==b&&alive(a)&&alive(b)&&!atWar(a,b)&&!allied(a,b)&&coopFoe(a,b).length>0}
function coopCalc(){const old=S.coop||{},now={},me=S.player;
  if(coopOn()){const add=(a,b)=>{if(!coopPair(a,b))return;const d=old[a]&&old[a][b]!=null?old[a][b]:S.day;(now[a]=now[a]||{})[b]=d;(now[b]=now[b]||{})[a]=d};
    for(const N of Object.values(S.nations))if(N.alive&&N.war.length)for(const t of N.guar||[])add(N.tag,t);
    for(const[a,b]of S.coopB||[])add(a,b)}
  let end=false;const go=[],off=[];
  for(const a in old)for(const b in old[a])if(!(now[a]&&now[a][b]!=null)){if(!alive(a)||!alive(b)||!allied(a,b))end=true;if(a===me&&alive(b)&&!allied(a,b))off.push(b)}
  for(const b in now[me]||{})if(!(old[me]&&old[me][b]!=null))go.push(b);
  if(Object.keys(now).length)S.coop=now;else delete S.coop;
  for(const b of go)log(`我國和${nm(b)}一起對${coopFoe(me,b).slice(0,3).map(nm).join('、')}作戰:兩國的部隊現在可以進入對方領土、在那裡補給、從那裡進攻。`,'big','mil');
  for(const b of off)log(`我國和${nm(b)}不再有共同的敵人,或保證已經結束:兩國的部隊不能再留在對方領土。`,'warn','mil');
  if(end)evictStranded()}
/* 撐腰成真:記下來,直到其中一國滅亡或兩國開戰 */
function coopBack(t,b){if(!coopOn())return;const L=S.coopB=(S.coopB||[]).filter(x=>alive(x[0])&&alive(x[1])&&!atWar(x[0],x[1]));if(!L.some(x=>x[0]===t&&x[1]===b))L.push([t,b])}
{const o=window.declareWar;window.declareWar=function(){const r=o.apply(this,arguments);if(coopOn())coopCalc();return r}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{if(coopOn()||S.coop)coopCalc()}catch(e){if(!window._coopErr){window._coopErr=1;console.error(e)}}return r}}
Object.assign(window,{coop,withus,coopCalc,coopBack,coopOn});
