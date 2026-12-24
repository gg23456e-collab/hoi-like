// 0.48.3 起義復國:佔領國的敵軍在 300 公里內才會發生
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);const a=await p.evaluate(()=>{window.showEvent=()=>{};window.ask=()=>{};window.autoPauseHit=()=>{};
 const go=(near,capt)=>{window.CAPT=capt||'';newGame('USA',{exp:true});rebuildIndex();refreshAll();computeSupply();computeAir();const ps=[...Array(NL).keys()].filter(i=>P[i].tag==='LIT');annex('GER','LIT','');for(const i of ps){S.prov[i].c='GER';S.prov[i].o='GER';S.prov[i].capD=0}
  declareWar('GER','SOV');S.units=S.units.filter(u=>!ps.includes(u.p));const c=ps[0];let k=0;for(const u of S.units)if(atWar('GER',u.tag)&&km(u.p,c)<900){u.p=provByCity('海參崴')}
  if(near){const q=[...Array(NL).keys()].find(i=>!ps.includes(i)&&km(i,c)<250&&km(i,c)>100);S.units.find(u=>u.tag==='SOV').p=q}
  rebuildIndex();refreshAll();N_('GER').vpLost=N_('GER').vpOwn*.5;let n=0;for(let d=0;d<400&&!alive('LIT');d+=5){S.day+=5;const R=resArr();for(const i of ps)R[i]=.95;N_('GER').vpLost=N_('GER').vpOwn*.5;occTick();n++}
  return[alive('LIT'),n,ps.length,!!(S.revived||{}).LIT]};
 return[go(false),go(true),go(false,'oldup')]});
const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));ok('附近沒有友軍:不起義,機會留著',!a[0][0]&&!a[0][3],a[0]);ok('友軍在 300 公里內:起義',a[1][0],a[1]);ok('舊規則:孤軍也起義',a[2][0],a[2]);
console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
