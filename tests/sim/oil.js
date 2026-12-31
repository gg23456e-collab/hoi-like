// 統計(只記錄,不改遊戲):各國石油供應比例、需求來源、艦隊受傷程度。用法:H=… APP=… node oil.js <種子> [天數]
const {open}=require(process.env.H);const seed=+process.argv[2],days=+process.argv[3]||2922;
(async()=>{const{b,p}=await open(seed);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.evaluate(()=>{newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window._O=[];
 window._oilDay=()=>{if(S.day%30)return;for(const N of Object.values(S.nations)){if(!N.alive||!N.rr)continue;let arm=0,mot=0;for(const u of S.units)if(u.tag===N.tag){if(u.type==='arm')arm++;else if((UT(u).eq.mot||0)>0)mot++}let pl=0;for(const k of AIR_KEYS)pl+=deployed(N,k);let nv=0,hp=0,dm=0,near=0;for(const f of S.fleets)if(f.tag===N.tag){nv+=navStr(f);for(const k of SHIP_KEYS){hp+=f.ships[k]*SHIPS[k].hp;dm+=f.dmg[k]||0}if(SEA(f.z).p.some(q=>S.prov[q].c===N.tag))near+=navStr(f)}
   if(arm+pl+nv<=0)continue;_O.push([S.day,N.tag,N.war.length?1:0,+N.rr.oil.toFixed(3),+(N.rp?N.rp.oil:0).toFixed(1),+((N.ri&&N.ri.oil)||0).toFixed(1),+((N.rx&&N.rx.oil)||0).toFixed(1),+(N.rd?N.rd.oil:0).toFixed(1),arm,mot,Math.round(pl),Math.round(nv),hp?+(dm/hp).toFixed(3):0,nv?+(near/nv).toFixed(2):0])}};
 const os=window.step;window.step=function(){const r=os.apply(this,arguments);_oilDay();return r}});
for(;;){const d=await p.evaluate(e=>{const t=performance.now();while(S.day<e&&performance.now()-t<8000)step();return S.day},days);if(d>=days)break}
console.log(JSON.stringify({seed,errs:er,O:await p.evaluate(()=>_O)}));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
