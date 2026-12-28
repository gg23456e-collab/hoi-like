// 石油儲備:會用完的存量。每天只補當天的缺口,用完就沒了。設計:docs/待辦.md「推力二」
'use strict';
const OIL={DAY:8,DAYS:365,WARN:[180,60]};/* 總量 = DAY × DAYS;剩幾天時提醒玩家 */
/* 今天要從儲備補多少(resTick 算供應時呼叫;可能一天算好幾次,所以這裡不扣) */
function oilDraw(N,sup){N.oilUse=N.oilStk>0?Math.min(N.oilStk,Math.max(0,N.rd.oil-sup)):0;return N.oilUse}
const oilLeft=N=>N.oilStk>0?(N.oilUse>.01?Math.max(1,Math.floor(N.oilStk/N.oilUse)):Infinity):0;
function oilGive(N,v){N.oilStk=(N.oilStk||0)+v;N.oilW=OIL.WARN.length;addSpirit(N,'jap_oilres');resTick()}
function oilDay(){for(const N of Object.values(S.nations)){
  /* 舊存檔:原本每天 +8 的精神,換成剩下天數的存量 */
  if(!(N.oilStk>0)){if(hasSpirit(N,'jap_oilres')){const s=N.spirits.find(x=>x.id==='jap_oilres');if(s.until>S.day){const d=s.until-S.day;s.until=0;N.oilStk=OIL.DAY*d;N.oilW=OIL.WARN.filter(w=>w<d).length;N._m=null}}continue}
  if(!N.alive){N.oilStk=0;continue}
  N.oilStk=Math.max(0,N.oilStk-(N.oilUse||0));const me=N.tag===S.player;
  if(N.oilStk<=.01){N.oilStk=0;N.oilUse=0;removeSpirit(N,'jap_oilres','用完了');if(me)log('石油儲備用完了。從今天起,石油缺口沒有東西能補。','big');continue}
  /* 每個提醒只出現一次 */
  const d=oilLeft(N);let k=N.oilW==null?OIL.WARN.length:N.oilW,hit=0;while(k>0&&d<=OIL.WARN[OIL.WARN.length-k]){k--;hit=1}N.oilW=k;
  if(hit&&me)log(`石油儲備照現在的用量還能撐 ${d} 天(每天補 ${N.oilUse.toFixed(1)})。`,'warn')}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{oilDay()}catch(e){if(!window._oilErr){window._oilErr=1;console.error(e)}}return r}}
const oilTxt=N=>{if(!(N.oilStk>0))return '';const d=oilLeft(N);return d===Infinity?`石油儲備:剩 ${Math.round(N.oilStk)},現在不缺油,沒有動用`:`石油儲備:還能撐 ${d} 天(剩 ${Math.round(N.oilStk)},每天補 ${N.oilUse.toFixed(1)})`};
Object.assign(window,{oilDraw,oilGive,oilDay,oilTxt,oilLeft});
