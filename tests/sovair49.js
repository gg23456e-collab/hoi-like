const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  newGame('CHI',{exp:true});computeSupply();rebuildIndex();computeAir();const C=N_('CHI'),V=N_('SOV');declareWar('JAP','CHI',{force:true});
  const go=n=>{for(let i=0;i<n;i++){S.day++;sovAirTick()}};C.stock.ftr=0;V.stock.ftr=500;go(40);ok('沒援助就不送',C.stock.ftr===0);
  S.sovAid=1;S.sovAidC=1;S.sovAirD=S.day;go(90);ok('90 天送 30 架',C.stock.ftr===30&&V.stock.ftr===470,C.stock.ftr+' '+V.stock.ftr);
  V.stock.ftr=4;go(30);ok('不夠就少給',C.stock.ftr===34&&V.stock.ftr===0);go(30);ok('沒有就不送',C.stock.ftr===34&&V.stock.ftr===0);
  V.stock.ftr=500;S.sovAid=0;go(60);ok('援助停止就停',C.stock.ftr===34);S.sovAid=1;S.sovAirD=S.day;V.war=['GER'];go(60);ok('蘇聯自己打大國就停',C.stock.ftr===34);return out});
 console.log(R.join('\n'));console.log('errs',JSON.stringify(p._errs));await b.close()})();
