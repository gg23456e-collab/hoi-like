// 完整驗證:中日(勝利點失守比例、投降、單月最大殲滅)+ 歐洲(投降順序)
const {chromium}=require('playwright');const NR=+process.argv[2]||3,Y=+process.argv[3]||1943;
(async()=>{const b=await chromium.launch();
for(let r=0;r<NR;r++){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate((Y)=>{window.DIAG=true;newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
 const C=N_('CHI');const vp={};let maxLoss=0,maxAt='',lastLost=0,mk=-1,capDay=null;
 while(S.day<dayOf(Y,1,1)){step();UI.evq=[];const d=dateOf(S.day);

  if(d.m*100+d.y!==mk){mk=d.m*100+d.y;const L=C.stat.lostDiv;if(L-lastLost>maxLoss){maxLoss=L-lastLost;maxAt=d.y+'-'+d.m}lastLost=L}
  for(const y of[1937,1938,1939,1940,1941,1942])if(!(y in vp)&&S.day>=dayOf(y,12,31))vp[y]=alive('CHI')?Math.round(C.vpLost/Math.max(1,C.vpOwn)*100)+'%':'亡'}
 const key=['中華民國','法國','德國','蘇聯','英國','義大利','日本'];
 const caps=S.log.filter(l=>/投降了/.test(l.msg)&&key.some(k=>l.msg.startsWith(k))).reverse().map(l=>dstr(l.d).replace(/日$/,'')+' '+l.msg.replace(/投降了.*/,'')).join(' | ');
 return `中國勝利點失守 ${Object.entries(vp).map(([y,v])=>y+':'+v).join(' ')} | 單月最多被殲 ${maxLoss}師@${maxAt}\n   投降順序: ${caps}\n   撤退次數 CHI ${(S.pkLog||[]).filter(x=>x.startsWith('CHI')).length} 其他 ${(S.pkLog||[]).filter(x=>!x.startsWith('CHI')).length} ${(S.pkLog||[]).filter(x=>!x.startsWith('CHI')).slice(0,4).join(' ')}`},Y));
if(errs.length)console.log('ERR '+errs.slice(0,2).join(' / '));await p.close()}
await b.close()})();
