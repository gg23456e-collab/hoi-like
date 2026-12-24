// 盟友駐軍的城(0.47):H=tests/sim/h.js APP=app node tests/guest.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 newGame('SOV',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();const g=S.prov.findIndex((q,i)=>P[i].tag==='POL'&&NB[i].some(x=>x<NL&&P[x].tag==='SOV')),s=NB[g].find(x=>x<NL&&P[x].tag==='SOV');
 S.units=S.units.filter(u=>u.p!==g);joinFaction('GER','AX');joinFaction('POL','AX');declareWar('SOV','POL');N_('SOV').war=['POL'];N_('GER').war=[];for(const N of Object.values(S.nations))if(N.tag!=='SOV'&&N.tag!=='POL')N.war=N.war.filter(x=>x!=='SOV');
 rebuildIndex();ok(canEnter('SOV',g),'沒有駐軍:可以進入');addUnit('GER','inf',g,1,1);rebuildIndex();ok(canEnter('SOV',g),'德軍 1 師:可以');addUnit('GER','inf',g,1,1);rebuildIndex();ok(!canEnter('SOV',g),'德軍 2 師:'+enterWhy('SOV',g));
 addUnit('SOV','inf',s,1,1);const u=S.units[S.units.length-1];u.gar=true;S.log=[];rebuildIndex();u.path=[g];moveUnits();ok(u.p===s&&!u.path.length&&/駐軍.*移動已取消/.test(S.log.map(l=>l.msg).join()),'走進去:停在原地');
 ok(canEnter('GER',g)&&canEnter('POL',g),'同陣營照常');window.CAPT='oldguest';ok(canEnter('SOV',g),'開關恢復舊規則');window.CAPT='';
 N_('SOV').war.push('GER');N_('GER').war.push('SOV');ok(canEnter('SOV',g),'對德宣戰後:可以(照常作戰)');
 return out.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
