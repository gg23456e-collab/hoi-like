// 檢測:哪段程式把部隊送到盟友領土(只量不改)。每次下移動命令(陸路 path 或海運)時,若目的地是盟友(不是自己、不是附屬國)控制的省份,記下呼叫堆疊的位置;每月統計各國在盟友領土上的師是哪段程式送去的
const fs=require('fs');const [,,OUT,SEED,Y,M]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,M,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const KN=['ENG','FRA','USA','SOV','GER','ITA','JAP','CHI'];const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];
  const g=t=>CN.includes(t)?'CHI':t;
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const allyDest=(tag,d)=>{if(d==null||d>=NL)return false;const c=S.prov[d].c;if(!c||c===tag)return false;const C=N_(c);if(C&&C.over===tag)return false;if(CN.includes(tag)&&CN.includes(c))return false;return allied(tag,c)};
  const lab=()=>{const st=String(new Error().stack).split('\n');const fr=[];for(const l of st){const m=l.match(/at (\S+) .*js\/(ai|game|army)\.js:(\d+)/);if(m&&!/allyDest|lab|set/.test(m[1]))fr.push(m[1]+'@'+m[2]+':'+m[3]);if(fr.length>=3)break}return fr.join('<')};
  const ORIG=new WeakMap();const EVM={};
  const rec=(u,d)=>{if(!KN.includes(g(u.tag))||!allyDest(u.tag,d))return;const l=lab();ORIG.set(u,l);const k=g(u.tag)+'|'+l;EVM[k]=(EVM[k]||0)+1};
  const inst=u=>{if(u.__pi)return;let v=u.path;Object.defineProperty(u,'__pi',{value:1,enumerable:false});
    Object.defineProperty(u,'path',{get(){return v},set(x){v=x;if(x&&x.length)try{rec(u,x[x.length-1])}catch(e){}},enumerable:true,configurable:true})};
  for(const u of S.units)inst(u);const _au=window.addUnit;window.addUnit=function(){const u=_au.apply(this,arguments);if(u)inst(u);return u};
  const _os=window.orderSea;window.orderSea=orderSea=function(u,dest){const r=_os.apply(this,arguments);if(r===true)try{rec(u,dest)}catch(e){}return r};
  const snaps=[];let lastM=-1;
  const snap=()=>{const o={d:ym(),loc:{},ev:Object.assign({},EVM),tot:{}};for(const k in EVM)delete EVM[k];
    for(const u of S.units){const t=g(u.tag);if(!KN.includes(t))continue;o.tot[t]=(o.tot[t]||0)+1;if(u.sea){if(allyDest(u.tag,u.sea.dst)){const k=t+'|sea>'+(ORIG.get(u)||'none');o.loc[k]=(o.loc[k]||0)+1}continue}
      if(!allyDest(u.tag,u.p))continue;const k=t+'|'+(ORIG.get(u)||'none')+'|in:'+g(S.prov[u.p].c);o.loc[k]=(o.loc[k]||0)+1}
    snaps.push(o)};
  const dl=dayOf(Y,M,1);
  while(S.day<dl){step();UI.evq=[];const m=dateOf(S.day).m;if(m!==lastM){lastM=m;snap()}}
  snap();return {snaps}}
let r;try{r=G.run(`(${sim})(${Y},${M},${SEED})`)}catch(e){r={error:String(e&&e.stack||e)}}
fs.writeFileSync(OUT,JSON.stringify(r));
