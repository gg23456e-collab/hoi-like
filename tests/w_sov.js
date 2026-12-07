const {chromium}=require('playwright');const NR=+process.argv[2]||2;
(async()=>{const b=await chromium.launch();
for(let r=0;r<NR;r++){const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('POR');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('POR').ai=true;const out=[];const agg={};
 const rep=(tag,en)=>{const us=S.units.filter(u=>u.tag===tag&&!u.sea&&NB[u.p].some(q=>q<NL&&en.includes(S.prov[q].c)));if(!us.length)return tag+' 無';const av=f=>(us.reduce((s,u)=>s+f(u),0)/us.length).toFixed(2);
   const pr=new Map();for(const u of us)pr.set(u.p,(pr.get(u.p)||0)+1);const s0=unitStats(us[0]);
   return `${tag} 前線師${us.length}(${pr.size}省,最大${Math.max(...pr.values())}) org${av(u=>u.org)} str${av(u=>u.str)} 支援${av(u=>srate(u.tag,u.p))} 堆疊${av(u=>stackMult(u.tag,u.p))} 補給${av(u=>inSupply(u)?1-supPen(u.tag,u.p,false):.55)} 倍率守${av(u=>unitMult(u,u.p,false))} 攻${av(u=>unitMult(u,u.p,true))} 軟${av(u=>unitStats(u).soft)} 防${av(u=>unitStats(u).dfn)} 砲${av(u=>u.fl&&u.fl.art!=null?u.fl.art:1)} 世代${av(u=>u.eg?u.eg.inf:1)} 空${zoneMod(tag,us[0].p,1).toFixed(2)}`};
 let started=false;
 while(S.day<dayOf(1943,7,1)){step();UI.evq=[];
   for(const b of S.battles||[]){if(!b.c)continue;const k=b.at+'>'+b.dt;if(!['GER>SOV','SOV>GER'].includes(k))continue;const a=agg[k]=agg[k]||{n:0,r:0,nA:0,nD:0,arA:0,arD:0,dm:0};a.n++;a.r+=Math.min(5,b.r);a.nA+=b.nA;a.nD+=b.nD;a.arA+=b.c.arA;a.arD+=b.c.arD;a.dm+=b.c.dm}
   if(!started&&atWar('GER','SOV')){started=true;out.push('德蘇開戰 '+dstr(S.day))}
   const d=dateOf(S.day);if(d.d===1&&d.m%3===1&&started){const G=N_('GER'),V=N_('SOV');if(!V||!alive('SOV')){out.push(dstr(S.day)+' 蘇聯已亡');break}
     out.push(`${d.y}-${d.m} 蘇VP失${Math.round(V.vpLost/V.vpOwn*100)}% 蘇師${S.units.filter(u=>u.tag==='SOV').length} 德師${S.units.filter(u=>u.tag==='GER').length} 軸心東線盟友${['ROM','HUN','FIN','ITA','BUL'].map(t=>t+S.units.filter(u=>u.tag===t&&NB[u.p].some(q=>q<NL&&S.prov[q].c==='SOV')).length).join(' ')} 蘇工${V.cMil}/${V.cCiv} 德工${G.cMil}/${G.cCiv} 人力蘇${V.mp|0} 庫存蘇inf${V.stock.inf|0} art${V.stock.art|0} 大清洗${S.day<PURGE_END?'中':'過'}`);
     out.push('  '+rep('GER',['SOV']));out.push('  '+rep('SOV',['GER','ROM','HUN','FIN']));
     for(const[k,a]of Object.entries(agg))out.push(`   ${k} 戰鬥天數${a.n} r均${(a.r/a.n).toFixed(2)} 師${(a.nA/a.n).toFixed(1)}v${(a.nD/a.n).toFixed(1)} 甲A${(a.arA/a.n*100)|0}% 甲D${(a.arD/a.n*100)|0}% 地形÷${(a.dm/a.n).toFixed(2)}`);
     for(const k in agg)delete agg[k];
     const dl=(S.log||[]).filter(l=>/包圍殲滅|殲滅了/.test(l.msg)).length}}
 return out.join('\n')}));await p.close()}
await b.close()})();
