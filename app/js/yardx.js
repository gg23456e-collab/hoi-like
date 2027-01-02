// 電腦的造船廠(0.111.0,所有電腦國家相同):船塢全部開工、每造完一艘重新決定、看需要挑船種。CAPT=olddock 恢復
const YD={STEP:10/* 幾天調整一次開工的座數 */,UP:5,OK:.98/* 鋼、鉻的供應滿幾成才多開 */,MAXD:730/* 這條船塢兩年內造不完的船不造 */,W:1.5};
const ydOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='olddock');
/* 各國的水面戰力(同一天只算一次) */let _ydC={};
function ydSurf(){const k=S.day+'|'+S.seed+'|'+S.fleets.length;if(_ydC.k===k)return _ydC.v;const v={};for(const f of S.fleets)v[f.tag]=(v[f.tag]||0)+surfStr(f);_ydC={k,v};return v}
/* 現在的處境:raid 商船被打的程度(0–1);r 我方(含一起作戰的盟友)水面戰力是敵方的幾倍;room 敵國的商船還能被打多少(0–1) */
function ydSea(N){const v=ydSurf(),foe=N.war.filter(alive);let en=0,me=v[N.tag]||0,E=null;for(const e of foe){en+=v[e]||0;const X=N_(e);if(X.cDock>0&&(!E||X.vp>E.vp))E=X}
  for(const t in v)if(t!==N.tag&&alive(t)&&allied(N.tag,t)&&N_(t).war.length)me+=v[t];return{war:foe.length>0,raid:Math.min(1,(N.raid||0)/.25),r:en>0?me/en:9,room:E?1-Math.min(1,(E.raid||0)/.25):0}}
/* 照自己艦隊現在的大小艦比例(每種多算 1 艘,沒有的船種也有機會) */
function ydMix(N,keys){const o={};for(const k of keys)o[k]=1;for(const f of S.fleets)if(f.tag===N.tag)for(const k of keys)o[k]+=f.ships[k]||0;return o}
/* 每一種船的機率。用途的比重以船塢計算,所以除以造價:便宜的船造得快,抽到的次數要多 */
function ydOdds(N,d){const can=SHIP_KEYS.filter(k=>has(N,SHIPS[k].tech)&&SHIPS[k].cost/Math.max(1,d)<=YD.MAXD);if(!can.length)return null;const q=ydSea(N),o={};
  if(!q.war)return ydMix(N,can);const sf=can.filter(k=>k!=='ss');const add=(w,m)=>{const ks=Object.keys(m),n=ks.reduce((a,k)=>a+m[k],0);if(!n||w<=0)return;const avg=ks.reduce((a,k)=>a+m[k]*SHIPS[k].cost,0)/n;for(const k of ks)o[k]=(o[k]||0)+w/avg*m[k]/n};
  if(can.includes('dd'))add(YD.W*q.raid,{dd:1});if(sf.length)add(Math.max(.25,Math.min(YD.W,YD.W-q.r)),ydMix(N,sf));if(can.includes('ss'))add(YD.W*Math.max(0,1-q.r)*q.room,{ss:1});return Object.keys(o).length?o:ydMix(N,can)}
function ydPick(N,d){const o=ydOdds(N,d);if(!o)return null;N._ydN=(N._ydN||0)+1;const ks=Object.keys(o);let x=rh('yard',N.tag,S.day,N._ydN)*ks.reduce((a,k)=>a+o[k],0);for(const k of ks){x-=o[k];if(x<=0)return k}return ks[ks.length-1]}
/* 開幾座:鋼和鉻夠就多開,不夠就少開,最少和原本一樣(10 座);陸軍的生產線和造船廠分同一批鋼 */
function ydCap(N){const lo=Math.min(10,N.cDock),now=N.ships.reduce((a,s)=>a+(s.d||5),0);if(N.ydC==null){N.ydC=Math.max(lo,Math.min(N.cDock,now));N.ydD=S.day}
  else if(S.day-N.ydD>=YD.STEP){N.ydD=S.day;const r=N.rr?Math.min(...Object.keys(DOCK_NEED).map(k=>N.rr[k]==null?1:N.rr[k])):1;N.ydC+=r>=YD.OK?YD.UP:-Math.ceil(N.ydC*.1)}
  return N.ydC=Math.max(lo,Math.min(N.cDock,N.ydC))}
function aiYard(N){if(N.cDock<=0)return;let c=ydCap(N);const L=N.ships,need=Math.ceil(c/10);while(L.length>need){let w=0;for(let i=1;i<L.length;i++)if(L[i].prog/SHIPS[L[i].t].cost<L[w].prog/SHIPS[L[w].t].cost)w=i;L.splice(w,1)}
  for(let i=0;i<need;i++){const d=Math.min(10,c);c-=d;if(L[i]){L[i].d=d;L[i].rep=true;delete L[i].d0;continue}const t=ydPick(N,d);if(!t)return;L.push({t,prog:0,d,rep:true})}}
/* 造完一艘:重新決定下一艘(多出來的進度留給下一艘) */
function ydNext(N,s){if(!N.ai||!ydOn())return;const t=ydPick(N,s.d||5);if(t)s.t=t}
