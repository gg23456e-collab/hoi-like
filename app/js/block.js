// 海上封鎖(0.90):走海路的進口,本國外海有幾成被敵方水面艦隊控制就少幾成,最多少 MAX。陸路不受影響。所有國家同一條規則。設計:docs/待辦.md「石油」。CAPT=oldblk 關閉
'use strict';
const BLK={MAX:.75,LOG:.25,CD:60};/* LOG 玩家的日誌從幾成起提醒;CD 兩次提醒至少隔幾天 */
const blkOn=()=>!!S.exp&&window.CAPT!=='oldblk';
/* 本國外海:自己本土(不含殖民地、佔領地)還在手上的沿海省份旁邊的海域。本土海岸全被敵人佔走時算最高 */
function blkInfo(N){const r={b:[],n:0,v:0};if(!blkOn()||!N||!N.alive||!N.war.length)return r;const Z=new Set();let lost=0;
  for(let i=0;i<NL;i++){if(!P[i].s.length)continue;const q=S.prov[i];if(q.o!==N.tag||colonial(N.tag,i))continue;if(q.c===N.tag)for(const z of P[i].s)Z.add(z);else if(atWar(N.tag,q.c))lost++}
  r.n=Z.size;if(!r.n){r.v=lost?BLK.MAX:0;r.lost=lost;return r}
  for(const z of Z){const c=seaControl(N.tag,z);if(c.en>c.mine)r.b.push(z)}
  r.v=Math.min(BLK.MAX,r.b.length/r.n);return r}
/* 每 5 天算一次(resTick 一天會跑很多次);開戰或停戰當天就更新 */
function blkOf(N){if(!blkOn()||!N.war.length){N._blk=null;return 0}const k=Math.floor(S.day/5)+'|'+N.war.length;if(!N._blk||N._blk.k!==k){const r=blkInfo(N);N._blk={k,v:r.v}}return N._blk.v}
/* 這筆合約到貨幾成 */
const blkGot=(N,t)=>{const v=blkOf(N);return v>0&&roadTo(N.tag,t.from)===0?1-v:1};
function blkTxt(N){const r=blkInfo(N);if(!r.v)return'';const pc=x=>Math.round(x*100)+'%',sea=(N.trade||[]).filter(t=>roadTo(N.tag,t.from)===0);
  const w=r.lost?'本土的海岸全被敵軍佔領':`本國外海 ${r.n} 片中有 ${r.b.length} 片被敵方水面艦隊控制(${r.b.slice(0,4).map(z=>SEA(z).name).join('、')}${r.b.length>4?` 等 ${r.b.length} 片`:''})`;
  const g={};for(const t of sea)g[t.r]=(g[t.r]||0)+t.amt*(1-(N.raid||0))*r.v;const L=RES_KEYS.filter(k=>g[k]>=.05).map(k=>`${RES[k]} −${g[k].toFixed(1)}`);
  return `海上封鎖:${w},走海路的進口少 ${pc(r.v)}(最多 ${pc(BLK.MAX)})。${L.length?`現在少收到:${L.join('、')}。`:'目前沒有走海路的進口。'}陸路不受影響;${r.lost?'收復本土的海岸,外海又沒有被敵方控制,就能恢復':'派水面艦隊奪回外海的控制就能恢復'}。`}
/* 玩家:封鎖加重時寫進日誌,不暫停 */
function blkDay(){const N=N_(S.player);if(!N||!N.alive||!blkOn()||S.day%5)return;const v=blkOf(N);if(v<BLK.LOG||!(N.trade||[]).some(t=>roadTo(N.tag,t.from)===0)||N.blkL!=null&&S.day-N.blkL<BLK.CD&&v<=(N.blkV||0)+.2)return;N.blkL=S.day;N.blkV=v;log(blkTxt(N),'warn','eco')}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{blkDay()}catch(e){if(!window._blkErr){window._blkErr=1;console.error(e)}}return r}}
