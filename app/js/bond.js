// 一起打過的仗(0.94.0):國民政府和地方軍(含延安)的交情,算進「邀請加入國民政府」的意願。五個地方軍規則相同;光是時間過去不加分。CAPT=oldbond 關閉
'use strict';
/* DD:每 100 師·月前線兵力;CITY:每座一起收復的城市;AID:每 500 工廠日援助;SEA:渡海並肩作戰(一次);LOSS/HALF:在中國以外被殲滅的師(同一場我方也丟了師時減半) */
const BOND={DD:2,DDM:10,CITY:2,CITYM:8,AID:1,AIDM:4,SEA:3,LOSS:-1,HALF:-.5,MIN:-10,MAX:20,DAYS:30,OLD:5};
const BOND_T=['SHX','GXC','YUN','XSM','PRC'];
const bondOn=()=>!!(S&&S.exp)&&!(typeof window!=='undefined'&&window.CAPT==='oldbond');
const bondRec=t=>{const B=S.bond=S.bond||{};return B[t]=B[t]||{c:[],s:0,l:[]}};
/* 中國的土地:開局屬於國民政府、地方軍或滿洲國 */
const bondHome=p=>{const t=P[p].tag0;return t==='CHI'||t==='MAN'||BOND_T.includes(t)};
/* 陸塊(不算海峽):和重慶不在同一塊就是渡過海 */
let _bondM=null;
function bondMain(){if(_bondM&&_bondM.P===P)return _bondM.s;const a=provByCity('重慶'),s=new Set([a]),q=[a];for(let i=0;i<q.length;i++)for(const y of P[q[i]].n)if(y<NL&&!s.has(y)){s.add(y);q.push(y)}_bondM={P,s};return s}
/* 一起收復的城市:兩邊都打過這裡的守軍,或一方打、另一方進城。要在清掉這個省份的戰鬥紀錄以前呼叫;同一座城市只算一次 */
function bondCity(p,tag,old){if(!bondOn()||!P[p].c.length||!bondHome(p)||BOND_T.includes(old)||old==='CHI')return;const D=S.pdmg&&S.pdmg[p]||{},on=t=>t===tag||D[t]>0;if(!on('CHI'))return;
  for(const t of BOND_T)if(on(t)&&alive(t)&&allied('CHI',t)&&atWar('CHI',old)&&atWar(t,old)){const r=bondRec(t);if(!r.c.includes(p))r.c.push(p)}}
/* 師在中國以外被殲滅 */
function bondLoss(d){if(!bondOn()||d.vol||bondHome(d.p))return;const B=S.bond||{};
  if(d.tag==='CHI'){(S.bondC=S.bondC||{})[d.p]=S.day;for(const t in B)for(const x of B[t].l)if(x[0]===d.p&&S.day-x[1]<=BOND.DAYS)x[2]=1;return}
  if(!BOND_T.includes(d.tag)||!allied('CHI',d.tag))return;const c=S.bondC&&S.bondC[d.p];bondRec(d.tag).l.push([d.p,S.day,c!=null&&S.day-c<=BOND.DAYS?1:0])}
/* 渡海並肩作戰:在海的另一邊,他和國民政府的師都面對共同的敵人 */
function bondDay(){if(!bondOn()||S.day%5||!alive('CHI'))return;const L=BOND_T.filter(t=>alive(t)&&allied('CHI',t)&&!(S.bond&&S.bond[t]&&S.bond[t].s));if(!L.length)return;const M=bondMain(),F={};
  for(const u of S.units){if(u.sea||u.dead||u.vol||M.has(u.p)||u.tag!=='CHI'&&!L.includes(u.tag))continue;for(const y of[u.p,...NB[u.p]]){if(y>=NL)continue;const c=S.prov[y].c;if(c&&atWar(u.tag,c))(F[u.tag]=F[u.tag]||new Set()).add(c)}}
  if(F.CHI)for(const t of L)if(F[t]&&[...F[t]].some(e=>F.CHI.has(e)))bondRec(t).s=S.day}
/* 和會、談和會清掉對這個敵人的戰爭貢獻(S.ctb);清掉以前先把一起作戰的師·月記下來。who:要清掉誰的(不寫 = 全部)。
   dd:已經記下的師·月;o[敵]:還留在 S.ctb 裡、但已經記過的部分,避免算兩次 */
function bondKeep(e,who){if(!bondOn()||e==='CHI'||BOND_T.includes(e))return;const E=S.ctb&&S.ctb[e];if(!E)return;const c=E.CHI&&E.CHI[CTB_DD]>0;
  for(const t of BOND_T){if(!E[t])continue;const r=S.bond&&S.bond[t],o=r&&r.o&&r.o[e]||0,v=E[t][CTB_DD];if(c&&v>o){const R=bondRec(t);R.dd=(R.dd||0)+v-o;(R.o=R.o||{})[e]=v}if(!who||who.includes(t)){const R=S.bond&&S.bond[t];if(R&&R.o)delete R.o[e]}}}
/* 0.95.3 以前的存檔:打完的仗已經被清掉。兩邊都出席過同一個敵人的和會時,用一起打的月數 × OLD 師補回(取最長的一場)。每份存檔只做一次 */
function bondFix(){if(!bondOn()||S.bondV)return;S.bondV=1;for(const t of BOND_T){let m=0;for(const c of S.confs||[]){if(!c.parts||!c.parts.includes('CHI')||!c.parts.includes(t)||c.t==='CHI'||BOND_T.includes(c.t))continue;const w=x=>(S.warStart||{})[[x,c.t].sort().join('-')],a=w('CHI'),b=w(t);if(a!=null&&b!=null)m=Math.max(m,(c.d-Math.max(a,b))/30)}
  if(m>0){const r=bondRec(t);r.dd=(r.dd||0)+m*BOND.OLD;r.est=1}}}
/* 分數(0~100 的尺度,可以是負的)和每一條的說明 */
function bondOf(t){const o={v:0,L:[]};if(!bondOn()||!BOND_T.includes(t))return o;bondFix();const r=S.bond&&S.bond[t]||{c:[],s:0,l:[]},add=(n,v)=>{v=Math.round(v*10)/10;if(v){o.v+=v;o.L.push([n,v])}};
  let dd=r.dd||0;for(const e in S.ctb||{}){if(e==='CHI'||BOND_T.includes(e))continue;const E=S.ctb[e];if(E[t]&&E.CHI&&E.CHI[CTB_DD]>0)dd+=Math.max(0,E[t][CTB_DD]-(r.o&&r.o[e]||0))}
  add(`在前線一起作戰${r.est?'約':''} ${Math.round(dd)} 師·月`,Math.min(BOND.DDM,dd/100*BOND.DD));
  if(r.c.length)add(`一起收復${r.c.slice(0,3).map(p=>P[p].c[0][0]).join('、')}${r.c.length>3?`等 ${r.c.length} 座城市`:''}`,Math.min(BOND.CITYM,r.c.length*BOND.CITY));
  const a=S.aidOut&&S.aidOut.CHI&&S.aidOut.CHI[t],ic=a?a.ic+a.fd:0;add(`援助對方 ${Math.round(ic)} 工廠日`,Math.min(BOND.AIDM,ic/500*BOND.AID));
  if(r.s)add('一起渡海作戰',BOND.SEA);
  if(r.l.length){const h=r.l.filter(x=>x[2]).length;add(`在中國以外損失 ${r.l.length} 個師${h?`(其中 ${h} 個是和我方在同一場仗裡損失的)`:''}`,(r.l.length-h)*BOND.LOSS+h*BOND.HALF)}
  o.v=Math.round(Math.max(BOND.MIN,Math.min(BOND.MAX,o.v))*10)/10;return o}
const bondN=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
function bondTxt(t){if(!bondOn())return'';const b=bondOf(t);return b.L.length?`一起打過的仗 ${bondN(b.v)}:${b.L.map(x=>x[0]+' '+bondN(x[1])).join('、')}(最多 +${BOND.MAX},最少 −${-BOND.MIN})`:'一起打過的仗:還沒有'}
{const o=window.step;window.step=function(){try{bondFix()}catch(e){}const r=o.apply(this,arguments);try{bondDay()}catch(e){if(!window._bondErr){window._bondErr=1;console.error(e)}}return r}}
