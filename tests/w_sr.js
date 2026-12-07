const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;const out=[];
 const show=(lbl,tags)=>{const rows=[];for(const t of tags){const sc=S.scap[t]||{};const ent=Object.entries(sc).filter(([z,v])=>v[1]>=3).sort((a,b)=>b[1][1]-a[1][1]).slice(0,5);
   rows.push(t+': '+ent.map(([z,v])=>`${AZ[z].name} ${Math.round(v[0])}/${Math.round(v[1])}=${Math.round(S.srate[t][z]*100)}%`).join(' ; '))}out.push(lbl+'\n  '+rows.join('\n  '))};
 for(const[y,m]of[[1936,2],[1938,1],[1939,10],[1941,8]]){while(S.day<dayOf(y,m,1)){step();UI.evq=[]}show(`${y}-${m}`,['CHI','JAP','GER','FRA','SOV','ENG'])}
 return out.join('\n')}));console.log(errs.slice(0,3).join('\n'));await b.close()})();
