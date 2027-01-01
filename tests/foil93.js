// 0.93 艦隊缺油會變弱
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(93);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};window.CAPT=undefined;
 newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();
 for(const t of['GER','ITA','JAP']){const f=S.fleets.find(f=>f.tag===t&&surfStr(f)>0),N=N_(t),k=N.rr;const at=x=>{N.rr=Object.assign({},k,{oil:x});return[navStr(f),surfStr(f)]};const a=at(1),h=at(.5),z=at(0);const tx=fleetOilTxt(f);window.CAPT='oldfoil';const c=at(0),tc=fleetOilTxt(f);window.CAPT=undefined;const c1=seaControl(t,f.z).mine;at(1);const c2=seaControl(t,f.z).mine,t1=fleetOilTxt(f);N.rr=k;o[t]={h:[h[0]/a[0],h[1]/a[1]],z:[z[0]/a[0],z[1]/a[1]],c:c[0]/a[0],tx,tc,t1,sea:c1<c2}}
 {const N=N_('GER'),k=N.rr;N.rr=undefined;o.n=fleetOil(N);N.rr=Object.assign({},k,{oil:0});UI.pane='navy';const f=S.fleets.find(f=>f.tag==='GER'&&surfStr(f)>0);o.card=fleetOilTxt(f);N.rr=k}
 {const N=N_('JAP'),k=N.rr;N.rr=Object.assign({},k,{oil:1});const a=fuelNeed(N);N.rr=Object.assign({},k,{oil:0});const b=fuelNeed(N);N.rr=k;o.need=[a,b]}
 o.none=fleetOil(undefined);for(let i=0;i<15;i++)step();return o});
 const e=(a,b)=>Math.abs(a-b)<1e-9;
 for(const t of['GER','ITA','JAP']){const x=r[t];ok(e(x.h[0],.875)&&e(x.h[1],.875),t+' 油剩一半 ×0.875',x.h);ok(e(x.z[0],.75)&&e(x.z[1],.75),t+' 沒有油 ×0.75',x.z);ok(e(x.c,1)&&!x.tc,t+' 開關',x.c);ok(x.sea,t+' 制海權跟著變');ok(/25%/.test(x.tx)&&!x.t1,t+' 說明',[x.tx,x.t1])}
 ok(r.need[0]>0&&e(r.need[0],r.need[1]),'缺油時要用的油不變',r.need);
 ok(r.n===1&&r.none===1,'沒有資料時不影響');ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
