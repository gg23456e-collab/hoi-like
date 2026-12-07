const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;const out=[];
 for(const [y,m] of [[1939,1],[1941,1],[1941,10],[1942,4],[1942,10]]){while(S.day<dayOf(y,m,1)){step();UI.evq=[]}
   for(const t of ['SOV','GER']){const N=N_(t);if(!N)continue;const mult=1;
     const lines=(N.lines||[]).filter(l=>l.f).map(l=>`${EQ[l.eq].n}:${l.f}廠 eff${l.eff.toFixed(2)} 日產${(l.f*l.eff*lineResMult(N,l.eq)/EQ[l.eq].cost).toFixed(1)}`).join(' | ');
     const tr=N.train.length,us=S.units.filter(u=>u.tag===t);const need=eqDeficit(N);
     out.push(`${y}-${m} ${t} 軍工${availMil(N)}/${N.cMil} 師${us.length} 訓練中${tr} 庫存inf${N.stock.inf|0} art${N.stock.art|0} tank${N.stock.tank|0} 缺inf${need.inf|0} art${need.art|0} 人力${N.mp|0}\n    ${lines}`)}}
 return out.join('\n')}));await b.close()})();
