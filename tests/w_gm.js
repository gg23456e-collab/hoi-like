const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;const out=[];
 const rep=(tag,en)=>{const us=S.units.filter(u=>u.tag===tag&&!u.sea&&NB[u.p].some(q=>q<NL&&en.includes(S.prov[q].c)));if(!us.length)return tag+' 無';const av=f=>(us.reduce((s,u)=>s+f(u),0)/us.length).toFixed(2);
   const pr=new Map();for(const u of us)pr.set(u.p,(pr.get(u.p)||0)+1);
   return `${tag} 前線師${us.length}(${pr.size}省,最大堆疊${Math.max(...pr.values())}) org${av(u=>u.org)} str${av(u=>u.str)} 支援率${av(u=>srate(u.tag,u.p))} 堆疊${av(u=>stackMult(u.tag,u.p))} 補給${av(u=>inSupply(u)?1-supPen(u.tag,u.p,false):.55)} 倍率${av(u=>unitMult(u,u.p,false))} 軟攻${av(u=>unitStats(u).soft)} 砲${av(u=>u.fl&&u.fl.art!=null?u.fl.art:1)} 空${zoneMod(tag,us[0].p,1).toFixed(2)}`};
 const W=['FRA','ENG','BEL','NET','LUX'];
 for(const [y,m] of [[1939,11],[1940,1],[1940,3],[1940,5],[1940,7]]){while(S.day<dayOf(y,m,1)){step();UI.evq=[]}
   out.push(dstr(S.day));out.push('  '+rep('GER',W));out.push('  '+rep('FRA',['GER']));out.push('  '+rep('ENG',['GER']));
   const G=N_('GER');const all=S.units.filter(u=>u.tag==='GER'&&!u.sea);const near=t=>all.filter(u=>NB[u.p].some(q=>q<NL&&S.prov[q].c===t)).length;
   out.push(`  德軍分布: 總${all.length} 西線${all.filter(u=>NB[u.p].some(q=>q<NL&&W.includes(S.prov[q].c))).length} 對蘇${near('SOV')} 對波${near('POL')} 守備${all.filter(u=>u.hg!=null).length} VP失${Math.round(G.vpLost/G.vpOwn*100)}%`)}
 return out.join('\n')}));await b.close()})();
