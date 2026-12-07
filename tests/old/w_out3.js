const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
p.on('pageerror',e=>console.log('PE '+e.message));
await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
const Y=+process.argv[2]||1943,NR=+process.argv[3]||3;
for(let run=0;run<NR;run++){
const r=await p.evaluate((Y)=>{window.DIAG=true;newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;let killer='';
  while(S.day<dayOf(Y,1,1)){const wasG=alive('GER');
    if(wasG&&S.day%3===0){const occ={};S.prov.forEach(q=>{if(q.o==='GER'&&q.c!=='GER'&&!allied('GER',q.c))occ[q.c]=(occ[q.c]||0)+1});killer=JSON.stringify(occ)}
    step();UI.evq=[]}
  const key=['中華民國','法國','德國','蘇聯','英國','義大利','日本'];
  return S.log.filter(l=>/投降了/.test(l.msg)&&key.some(k=>l.msg.startsWith(k))).reverse().map(l=>dstr(l.d).replace(/日$/,'')+' '+l.msg.replace(/投降了.*/,'')).join(' | ')+'\n  登陸: '+(S.invLog||[]).join(' ; ')},Y);
console.log('RUN',run,r)}
await b.close()})();
