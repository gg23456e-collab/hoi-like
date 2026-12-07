// 診斷:日本兵力分布
const {chromium}=require('playwright');const NR=+process.argv[2]||3;
(async()=>{const b=await chromium.launch();
for(let r=0;r<NR;r++){const p=await b.newPage();await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
 const CN=new Set(['CHI','PRC','SHX','GXC','YUN','XSM']);const out=[];const J=N_('JAP');
 const seen=new Set();
 while(S.day<dayOf(1939,7,1)){step();UI.evq=[];const d=dateOf(S.day);
   if(d.d===1&&[1,4,7,10].includes(d.m)){const k=d.y+'-'+d.m;if(seen.has(k))continue;seen.add(k);
     const us=S.units.filter(u=>u.tag==='JAP');const loc={};const add=(g)=>loc[g]=(loc[g]||0)+1;
     for(const u of us){if(u.sea){add('海上');continue}const ot=P[u.p].tag;const g=CN.has(ot)?'中國':ot==='JAP'?'本土':ot;add(g+(u.hg!=null?'(守備)':'')+(hostileAdj('JAP',u.p)?'(前線)':''))}
     const types={};for(const u of us)types[u.type]=(types[u.type]||0)+1;
     const fr=[];for(let i=0;i<NL;i++)if(friendly('JAP',i)&&NB[i].some(q=>atWar('JAP',S.prov[q].c)))fr.push(i);
     const frC=fr.filter(i=>S.prov[i].c==='JAP').length;
     const avgStr=us.length?(us.reduce((a,u)=>a+u.str,0)/us.length).toFixed(2):0;
     out.push(`${k} 總${us.length} 戰爭[${J.war.join(',')}] 前線省${fr.length}(自控${frC}) 平均兵力${avgStr} 類型${JSON.stringify(types)}\n   分布${JSON.stringify(loc)}\n   生產${JSON.stringify((J.lines||[]).map(l=>l.k||l.type||l.t))} 人力${Math.round(J.mp||J.manpower||0)} 庫存${JSON.stringify(J.eq||J.stock||{}).slice(0,150)}`)}}
 return out.join('\n')}));await p.close()}
await b.close()})();
