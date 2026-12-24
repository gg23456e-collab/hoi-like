// 法國與中國上空的戰鬥機、收到的援助:node fprobe.js <種子>,CAPT=開關
const {open}=require('./h.js');(async()=>{const seed=+process.argv[2];const{b,p}=await open(seed);
await p.evaluate(c=>{window.CAPT=c||undefined},process.env.CAPT||'');
const r=await p.evaluate(()=>{newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.showEvent=()=>{};
const zf=new Set(),zc=new Set();for(let i=0;i<NL;i++){if(['FRA','BEL','NET','LUX'].includes(P[i].tag)&&P[i].lat>42&&P[i].lon>-6&&P[i].lon<10)zf.add(PAZ[i]);if(P[i].tag==='CHI')zc.add(PAZ[i])}
const at=Z=>{const o={};for(const N of Object.values(S.nations))if(N.alive){let n=0;for(const z of Z)if(N.wing&&N.wing[z])n+=N.wing[z].ftr||0;if(n>=20)o[N.tag]=Math.round(n)}return o};
const ic=t=>{const o={};for(const f in S.aidOut||{}){const x=S.aidOut[f][t];if(x)o[f]=[Math.round(x.ic),Math.round(x.fd||0)]}return o};
const out=[];let fr=null;for(let k=0;k<2000;k++){step();const d=dateOf(S.day);if(!alive('FRA')&&!fr)fr=dstr(S.day);if(d.y>1941||d.y===1941&&d.m>2)break;if(d.d!==1)continue;
 if(d.y===1937&&d.m>8||d.y===1938)if(d.m%2===0)out.push([d.y+'/'+d.m,'CHN',at(zc),ic('CHI')]);if(d.y>=1940&&(alive('FRA')||d.m===12))out.push([d.y+'/'+d.m,'FRA',at(zf),ic('FRA'),surrenderInfo(N_('FRA')).total|0])}
return{fr,out}});console.log(JSON.stringify({seed,capt:process.env.CAPT||'',...r}));await b.close()})().catch(e=>console.log('ERR',e.message.slice(0,400)))
