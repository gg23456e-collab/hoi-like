const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{window.DIAG2='GER';newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;
 while(S.day<dayOf(1940,6,1)){step();UI.evq=[]}const l=S.d2||[];return l.filter(x=>+(x.match(/=(\d+)/)||[0,0])[1]>30).slice(-30).join('\n')}));await b.close()})();
