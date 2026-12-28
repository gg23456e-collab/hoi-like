// 南進:已經和美國交戰時,對美開戰準備不跳過
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(73);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));let A=[];const st=()=>{A=[];newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir()};window.ask=(t,ti,tx,op,d)=>{A.push([t,ti,tx]);op[d||0][1]()};
  const F=()=>FOCUS2.JAP().find(f=>f.id==='jap_usawar'),run=()=>F().fx.filter(x=>x[0]==='fn').forEach(x=>x[2](N_('JAP')));
  st();ok('沒和美國交戰:不跳過',!F().bypass.f());run();ok('沒和美國交戰:不問南方作戰',!A.some(a=>a[1]==='南方作戰'));
  declareWar('JAP','USA');for(const t of['ENG','NET'])if(atWar('JAP',t))makePeace('JAP',t);ok('被拖進對美戰爭:不跳過',!F().bypass.f());A=[];run();ok('問南方作戰',A.some(a=>a[0]==='JAP'&&a[1]==='南方作戰'),A);o.push(A.find(a=>a[1]==='南方作戰')[2]);ok('對英國和荷蘭開戰',atWar('JAP','ENG')&&atWar('JAP','NET'));ok('都開戰後:跳過',F().bypass.f());
  A=[];run();ok('不會再問',!A.some(a=>a[1]==='南方作戰'));return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
