// 開新局玩 DAN,自己打造到 1939/2,看德波戰爭
const L=require('../vm789/lib.js');const fs=require('fs');
L((G,ev,w)=>{const seed=+process.argv[2],t0=Date.now();
console.log(ev(`__reseed(${seed});newGame('DAN',{exp:true});S.seed=${seed};N_('DAN').ai=true;computeSupply();rebuildIndex();computeAir();UI.started=true;window.showEvent=()=>{};window.autoPauseHit=()=>{};N_('DAN').autoDef=true;JSON.stringify([S.player,dstr(S.day),N_('DAN').capital,pname(N_('DAN').capital),S.units.filter(u=>u.tag==='DAN').length,NB[563],P[563]])`));
for(let i=0;i<1500;i++){ev('step();if(S.conf&&S.conf.wait)S.conf=null');const d=ev('dstr(S.day)');
 if(d==='1939年2月7日')fs.writeFileSync(`/tmp/dan_${seed}_a.json`,ev('JSON.stringify(S)')),console.log('存',d);
 if(ev("atWar('GER','POL')")){console.log('開戰',d,ev(`JSON.stringify({al:S.fac.AL&&S.fac.AL.m,facs:Object.entries(S.fac).map(([k,f])=>k+':'+f.n+':'+f.m.join(',')),pol:[N_('POL').fac,N_('POL').war],ger:N_('GER').war,dan:[N_('DAN').fac,N_('DAN').ws,N_('DAN').stab,N_('DAN').war,S.units.filter(u=>u.tag==='DAN').length]})`));fs.writeFileSync(`/tmp/dan_${seed}_w.json`,ev('JSON.stringify(S)'));break}}
console.log(ev('dstr(S.day)'),(Date.now()-t0)/1000+'s')},+process.argv[2])
