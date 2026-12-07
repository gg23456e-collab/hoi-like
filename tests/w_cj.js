const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{window.DIAG=true;newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;const out=[];const agg={};const CN=new Set(['CHI','PRC','SHX','GXC','YUN','XSM']);
 while(S.day<dayOf(1939,1,1)){step();UI.evq=[];
   for(const b of S.battles||[]){if(!b.c)continue;const k=(b.at==='JAP'?'JAP':CN.has(b.at)?'CHN':b.at)+'>'+(b.dt==='JAP'?'JAP':CN.has(b.dt)?'CHN':b.dt);if(!['JAP>CHN','CHN>JAP'].includes(k))continue;const a=agg[k]=agg[k]||{n:0,r:0,fa:0,db:0,fd:0,ab:0,nA:0,nD:0,arA:0,arD:0,dm:0,am:0,dmA:0};a.n++;a.r+=Math.min(5,b.r);a.fa+=b.c.fa;a.db+=b.c.db;a.fd+=b.c.fd;a.ab+=b.c.ab;a.nA+=b.nA;a.nD+=b.nD;a.arA+=b.c.arA;a.arD+=b.c.arD;a.dm+=b.c.dm;a.am+=b.amA}
   const d=dateOf(S.day);if(d.d===1&&d.m%3===1&&S.day>dayOf(1937,7,1)){const dg=S.dg||{};const rat=(dg.rat||[]).slice();rat.sort((x,y)=>x-y);
     out.push(`${d.y}-${d.m} JAP攻擊評估 ${rat.length} 次, odds 中位 ${rat.length?rat[rat.length>>1].toFixed(2):'-'}, >1.15 的 ${rat.filter(x=>x>1.15).length} 次 · CHI失守 ${Math.round(N_('CHI').vpLost/N_('CHI').vpOwn*100)}%`);if(S.dg)S.dg.rat=[];
     const ju=S.units.filter(u=>u.tag==='JAP'&&!u.sea),cu=S.units.filter(u=>u.tag==='CHI'&&!u.sea);const av=(l,f)=>l.length?(l.reduce((s,u)=>s+f(u),0)/l.length).toFixed(2):'-';
     out.push(`   日 str${av(ju,u=>u.str)} org${av(ju,u=>u.org)} 砲${av(ju,u=>u.fl&&u.fl.art!=null?u.fl.art:1)} | 中 str${av(cu,u=>u.str)} org${av(cu,u=>u.org)} 砲${av(cu,u=>u.fl&&u.fl.art!=null?u.fl.art:1)} 庫存inf ${N_('CHI').stock.inf|0} 繳獲JAP ${JSON.stringify(N_('JAP').capt||{}).slice(0,60)}`);
     for(const[k,a]of Object.entries(agg))out.push(`   ${k} 天數${a.n} r均${(a.r/a.n).toFixed(2)} 師${(a.nA/a.n).toFixed(1)}v${(a.nD/a.n).toFixed(1)} 攻火${(a.fa/a.n)|0}/守防${(a.db/a.n)|0} 守火${(a.fd/a.n)|0}/攻突${(a.ab/a.n)|0} 甲A${(a.arA/a.n*100)|0}% 甲D${(a.arD/a.n*100)|0}% 地形÷${(a.dm/a.n).toFixed(2)} 空${(a.am/a.n).toFixed(2)}`);
     for(const k in agg)delete agg[k]}}
 return out.join('\n')}));await b.close()})();
