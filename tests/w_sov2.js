const {chromium}=require('playwright');const NR=+process.argv[2]||4;
(async()=>{const b=await chromium.launch();
for(let r=0;r<NR;r++){const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log('RUN',r,await p.evaluate(()=>{window.DIAG=true;newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;const out=[];let last='';
 while(S.day<dayOf(1944,1,1)){step();UI.evq=[];const V=N_('SOV');
   if(alive('SOV')&&S.day%3===0){const occ={};S.prov.forEach(q=>{if(q.o==='SOV'&&q.c!=='SOV'&&!allied('SOV',q.c))occ[q.c]=(occ[q.c]||0)+1});last=`${dstr(S.day)} VP失${Math.round(V.vpLost/V.vpOwn*100)}% 占領${JSON.stringify(occ)} 戰爭[${V.war.join(',')}] 蘇師${S.units.filter(u=>u.tag==='SOV').length} 首都${pname(V.capital)}(${S.prov[V.capital].c})`}
   const d=dateOf(S.day);if(d.d===1&&(d.m===1||(S.day>dayOf(1941,6,1)&&d.m%3===1))&&alive('SOV')){const dl=(S.deathLog||[]).filter(x=>x[1]==='SOV').length,dg=(S.deathLog||[]).filter(x=>x[1]==='GER').length;out.push('  '+last+` 累計殲滅 蘇${dl} 德${dg} 德師${S.units.filter(u=>u.tag==='GER').length} 穩定${(V.stab||0).toFixed(2)}`)}
   if(!alive('SOV')){out.push('  亡前: '+last);out.push('  '+S.log.filter(l=>/蘇聯/.test(l.msg)).slice(-4).map(l=>dstr(l.d)+' '+l.msg).join(' / '));break}}
 return '\n'+out.join('\n')}));await p.close()}
await b.close()})();
