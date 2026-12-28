// 被拿走領土的記恨:某國拿走別國的領土(割讓、逼降、和約),原主三年內比較不願意加入有它在的陣營,慢慢消退。所有國家同一條規則。CAPT=notook 關閉
// 拿回自己原本的領土、替流亡政府代管,都不算。N.takB[原主]=最近一次拿走的日子
'use strict';
const TOOK_V=-20,TOOK_D=1095;
let _TKO={s:null,o:null};
function takDay(){if(!S||!S.exp||window.CAPT==='notook')return;const Q=S.prov;if(_TKO.s!==S){_TKO={s:S,o:Q.map(q=>q.o)};return}
  for(let i=0;i<NL;i++){const a=_TKO.o[i],q=Q[i],b=q.o;if(a===b)continue;_TKO.o[i]=b;if(!a||!b||q.adm||P[i].tag===b)continue;const A=N_(a),B=N_(b);if(!A||!A.alive||!B)continue;(B.takB=B.takB||{})[a]=S.day}}
/* 對這個陣營的加入意願:取記恨最深的一次,不累加 */
function takInv(t,f){if(window.CAPT==='notook')return [];const L=f.m.filter(m=>N_(m).takB&&N_(m).takB[t]!=null).map(m=>[m,TOOK_V*(1-(S.day-N_(m).takB[t])/TOOK_D)]).filter(x=>x[1]<=-.5).sort((a,b)=>a[1]-b[1]);
  return L.length?[[`${L.slice(0,2).map(x=>nm(x[0])).join('、')}拿走過它的領土(慢慢消退)`,Math.round(L[0][1])]]:[]}
{const o=window.step;window.step=function(){if(_TKO.s!==S)takDay();const r=o.apply(this,arguments);try{takDay()}catch(e){if(!window._takErr){window._takErr=1;console.error(e)}}return r}}
Object.assign(window,{takDay,takInv});
