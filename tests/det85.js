/* 0.85:追小船時派小隊,主力留著 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(85);console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));window.showEvent=()=>{};window.ask=()=>{};
 const J=(x)=>JSON.stringify(x.ships),ng=()=>{newGame('SWI',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();S.fleets=S.fleets.filter(f=>f.tag!=='JAP'&&f.tag!=='CHI');declareWar('JAP','CHI',{force:true});const N=N_('JAP');N.homeZone=N.homeZone??P[N.capital].s[0];return N};
 const Z0=N=>N.homeZone,sum=()=>{const t={};for(const f of S.fleets)if(f.tag==='JAP')for(const k of SHIP_KEYS)t[k]=(t[k]||0)+f.ships[k];return JSON.stringify(t)};
 const jf=()=>S.fleets.filter(f=>f.tag==='JAP');
 let N=ng(),z=Z0(N),y=seaNb(z,'JAP')[0];const M=addFleet('JAP',z,{dd:197,cl:32,bb:11,cv:8,ss:0});const E=addFleet('CHI',y,{dd:5,cl:0,bb:0,cv:0,ss:0});const t0=sum();aiNavy(N);
 let g=jf().find(f=>f.det!=null);ok('派出小隊,主力留著',!!g&&M.z===z&&!M.path.length,g&&J(g)+' 戰力 '+Math.round(navStr(g))+' 對 '+Math.round(navStr(E))+',主力 '+Math.round(navStr(M)));ok('只用驅逐艦',g&&g.ships.dd>0&&!g.ships.cl&&!g.ships.bb&&!g.ships.cv);ok('船的總數不變',sum()===t0,sum());
 aiNavy(N);aiNavy(N);ok('同一個目標只派一支',jf().length===2);
 let d=0;while(E.ships.dd>0&&d<200){S.day++;d++;navalDay();aiNavy(N)}ok('小隊打贏',E.ships.dd===0,d+' 天');let k=0;while(jf().length>1&&k<60){S.day++;k++;navalDay();aiNavy(N)}ok('打完歸隊合併',jf().length===1&&jf()[0].det==null,k+' 天 '+sum());
 /* 目標跑掉 */N=ng();z=Z0(N);y=seaNb(z,'JAP')[0];addFleet('JAP',z,{dd:197,cl:32,bb:11,cv:8,ss:0});const E2=addFleet('CHI',y,{dd:5,cl:0,bb:0,cv:0,ss:0});aiNavy(N);S.fleets=S.fleets.filter(f=>f!==E2);k=0;while(jf().length>1&&k<60){S.day++;k++;navalDay();aiNavy(N)}ok('目標不見就回來',jf().length===1,k+' 天');
 /* 敵人夠強:整支去 */N=ng();z=Z0(N);y=seaNb(z,'JAP')[0];const M3=addFleet('JAP',z,{dd:20,cl:5,bb:2,cv:0,ss:0});addFleet('CHI',y,{dd:20,cl:0,bb:0,cv:0,ss:0});aiNavy(N);ok('需要三分之一以上就整支去',jf().length===1&&(M3.path.length>0||navStr(M3)<=navStr(S.fleets.find(f=>f.tag==='CHI'))*1.3),'出航 '+M3.path.length);
 /* 舊規則 */N=ng();window.CAPT='olddet';z=Z0(N);y=seaNb(z,'JAP')[0];addFleet('JAP',z,{dd:197,cl:32,bb:11,cv:8,ss:0});addFleet('CHI',y,{dd:5,cl:0,bb:0,cv:0,ss:0});aiNavy(N);ok('舊規則整支去',jf().length===1&&jf()[0].path.length>0);window.CAPT=undefined;
 return o.join('\n')}));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
