// 船會帶傷、受傷變弱、用造船廠修(0.91)。所有國家同一條規則。設計:docs/待辦.md「修船」。CAPT=oldship 恢復舊規則
'use strict';
const SHP={SINK:.5,WEAK:.5,FREE:.01,MAX:.03,COST:.25};/* SINK 傷害有幾成拿來打沉船,其餘留在船上;WEAK 傷 100% 時少幾成戰力;FREE 不用造船廠每天修好幾成的傷,MAX 造船廠夠時;COST 修理的工時是同樣血量新船造價的幾成 */
const shpOn=()=>!!S.exp&&window.CAPT!=='oldship';
/* 某艦種平均傷幾成 */
const shipHurt=(f,k)=>f.ships[k]>0&&f.dmg?Math.min(1,(f.dmg[k]||0)/(f.ships[k]*SHIPS[k].hp)):0;
const shipMul=(f,k)=>shpOn()?1-SHP.WEAK*shipHurt(f,k):1;
/* 這次的傷害 x(已經加進 g.dmg)要打沉幾艘:一半的傷害拿來打沉,傷得越重的船越容易沉。零頭用固定亂數取整 */
function sinkQuota(g,k,x){const r=Math.min(.95,shipHurt(g,k));return Math.floor(x*SHP.SINK/(SHIPS[k].hp*(1-r))+rh('sink',S.day,g.id,k,Math.round(g.dmg[k]*1000)))}
const repNear=f=>SEA(f.z).p.some(p=>{const c=S.prov[p].c;return c===f.tag||!!c&&allied(f.tag,c)});
/* 每天修船:當天交戰的艦隊不修;要在自己或盟友的海岸旁。先用閒置的造船廠,不夠時最多再借一半 */
function shipRepair(fought){const G={};for(const f of S.fleets){if(!SHIP_KEYS.some(k=>f.dmg[k]>0)||fought.has(f.id)||!repNear(f))continue;const g=G[f.tag]=G[f.tag]||{l:[],n:0};g.l.push(f);for(const k of SHIP_KEYS)g.n+=f.dmg[k]*SHIPS[k].cost/SHIPS[k].hp}
  for(const N of Object.values(S.nations)){const g=G[N.tag];if(!g){if(N.repD||N.repR){N.repD=0;N.repR=0}continue}
    const need=g.n*(SHP.MAX-SHP.FREE)*SHP.COST,dk=N.cDock||0,used=Math.min(dk,N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0)),use=Math.min(need,Math.min(dk,dk-used+Math.floor(dk/2)));
    N.repD=use;N.repR=SHP.FREE+(SHP.MAX-SHP.FREE)*(need>0?use/need:0);
    for(const f of g.l)for(const k of SHIP_KEYS){f.dmg[k]*=1-N.repR;if(f.dmg[k]<.05)f.dmg[k]=0}}}
/* 介面:這支艦隊的傷勢和修理 */
function shipHurtTxt(f){if(!shpOn())return'';const hp=fleetHP(f),d=SHIP_KEYS.reduce((a,k)=>a+(f.dmg[k]||0),0),r=hp?d/hp:0;if(r<.005)return'';const N=N_(f.tag),raw=SHIP_KEYS.reduce((a,k)=>a+f.ships[k]*SHIPS[k].pow,0),now=SHIP_KEYS.reduce((a,k)=>a+f.ships[k]*SHIPS[k].pow*shipMul(f,k),0);
  const nb=S.navB&&S.navB[f.z],fight=nb&&nb.seen===S.day&&nb.tags.includes(f.tag);
  return `受傷 ${Math.round(r*100)}%(戰力少 ${Math.round((1-now/Math.max(.01,raw))*100)}%),${fight?'交戰當天不能修':!repNear(f)?'附近沒有自己或盟友的海岸,不能修':`每天修好傷勢的 ${((N.repR||SHP.FREE)*100).toFixed(1)}%`}`}
const repYardTxt=N=>shpOn()&&N.repD>=.5?`修船使用 ${Math.round(N.repD)} 座(先用閒置的,不夠時最多從造艦借走一半)。`:'';
