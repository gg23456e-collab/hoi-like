const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;const out=[];let n=0;const agg={};
 while(S.day<dayOf(1940,11,1)){step();UI.evq=[];
   for(const b of S.battles||[]){if(!b.c)continue;const k=b.at+'>'+b.dt;if(!['GER>FRA','FRA>GER','GER>POL','GER>ENG','ENG>GER','SOV>GER','GER>SOV','POL>GER','CZE>GER','GER>CZE'].includes(k))continue;const a=agg[k]=agg[k]||{n:0,r:0,fa:0,db:0,fd:0,ab:0,nA:0,nD:0,arA:0,dm:0};a.n++;a.r+=Math.min(5,b.r);a.fa+=b.c.fa;a.db+=b.c.db;a.fd+=b.c.fd;a.ab+=b.c.ab;a.nA+=b.nA;a.nD+=b.nD;a.arA+=b.c.arA;a.dm+=b.c.dm}
   if(alive('GER')){const occ={};S.prov.forEach(q=>{if(q.o==='GER'&&q.c!=='GER'&&!allied('GER',q.c))occ[q.c]=(occ[q.c]||0)+1});window._k=JSON.stringify(occ)+' 德軍'+S.units.filter(u=>u.tag==='GER').length}
   const d=dateOf(S.day);if(d.d===1&&d.m%2===1){out.push('  德國本土被占:'+window._k);const G=N_('GER');const gu=S.units.filter(u=>u.tag==='GER');const s=gu[0]?unitStats(gu.find(u=>u.type==='arm')||gu[0]):{};
     out.push(`${d.y}-${d.m} GER師${gu.length}(裝甲${gu.filter(u=>u.type==='arm').length}) FRA師${S.units.filter(u=>u.tag==='FRA').length} 戰爭[${G.war.join(',')}] FRA存${alive('FRA')}`);
     for(const[k,a]of Object.entries(agg))out.push(`   ${k} 天數${a.n} r均${(a.r/a.n).toFixed(2)} 師${(a.nA/a.n).toFixed(1)}v${(a.nD/a.n).toFixed(1)} 攻火${(a.fa/a.n)|0}/守防${(a.db/a.n)|0} 守火${(a.fd/a.n)|0}/攻突${(a.ab/a.n)|0} 裝甲生效${(a.arA/a.n*100)|0}% 地形÷${(a.dm/a.n).toFixed(2)}`);
     for(const k in agg)delete agg[k]}}
 return out.join('\n')}));await b.close()})();
