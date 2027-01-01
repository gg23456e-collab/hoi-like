// 0.99.0:海軍轟炸機的防空損失、派去哪裡划算(H=… APP=… node tests/part990.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));
 newGame('ENG',{exp:true});UI.started=true;UI.evq=[];window.ask=(tag,h,x,op,d)=>op[d||0][1]();window.showEvent=()=>{};rebuildIndex();refreshAll();computeSupply();computeAir();
 for(const X of Object.values(S.nations))X.war=[];declareWar('ENG','GER',{force:true});const N=N_('ENG'),G=S.fleets.find(f=>f.tag==='GER'),z=SAZ[G.z-NL],sea=G.z;
 const mk=(...L)=>{S.fleets=L.map((o,i)=>({...G,id:900000+i,z:sea,path:[],ships:Object.fromEntries(SHIP_KEYS.map(k=>[k,o[k]||0])),dmg:Object.fromEntries(SHIP_KEYS.map(k=>[k,0]))}))};
 const day=(n,...L)=>{mk(...L);N.stock.nav=n;for(const X of Object.values(S.nations))X.wing={};N.wing={[z]:{ftr:0,cas:0,bmb:0,nav:n,trp:0}};computeAir();airDay();return n-N.stock.nav};
 const big={dd:60,cl:20,bb:8,cv:6};const a=day(200,big);ok('大艦隊每天最多 0.7%',Math.abs(a-1.4)<.01,a);
 const h={dd:30,cl:10,bb:4,cv:3},b2=day(200,h,h);ok('分成兩支艦隊損失一樣',Math.abs(b2-1.4)<.01,b2);ok('小艦隊損失照防空值',Math.abs(day(200,{dd:10})-.15)<.01);ok('潛艇不還手',day(200,{ss:20})===0);
 window.CAPT='oldnvl';const c=day(200,h,h);ok('對照開關恢復舊損失',Math.abs(c-3.06)<.01,c);window.CAPT=undefined;
 mk({ss:20});N.wing={[z]:{ftr:0,cas:0,bmb:0,nav:200,trp:0}};computeAir();ok('炸潛艇划算',navWorth(N,z,200)>0,navWorth(N,z,200));mk({dd:10});ok('炸小艦隊划算',navWorth(N,z,200)>0,navWorth(N,z,200));
 const o=supAt;supAt=()=>.95;mk(big);const hi=navWorth(N,z,200);supAt=()=>.1;const lo=navWorth(N,z,200);ok('制空權高才值得炸大艦隊',hi>0&&lo<0,[hi,lo]);
 N.airAuto=true;N.airLock={};N.stock.nav=200;const at=()=>{aiAir(N);return (N.wing[z]||{}).nav||0};const hmz=new Set(S.prov.map((x,i)=>x.c==='ENG'?PAZ[i]:-1));supAt=()=>.95;const n1=at();supAt=()=>.1;const n2=at();ok('自動部署:划算才去',n1===200&&(n2<200),[n1,n2,hmz.has(z)]);mk({ss:20});supAt=()=>.3;ok('制空權 30% 也去炸潛艇',at()===200);supAt=o;
 N.stock.nav=0;let e='';try{aiAir(N)}catch(x){e=x.message}ok('沒有飛機不出錯',!e,e);

 {/* 電腦的潛艇躲飛機 */const T=N_('GER');T.ai=true;const tz=new Set();S.prov.forEach((q,i)=>{if(atWar('GER',q.c))for(const y of P[i].s)tz.add(y)});const d0=navBmbDay,en0=seaControl;
 const go=(bad)=>{const s=[...tz].find(y=>y!==T.homeZone&&seaNb(y,'GER').some(w=>tz.has(w)));S.fleets=[{...G,id:900100,z:s,path:[],ships:{dd:0,cl:0,bb:0,cv:0,ss:20},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0}}];navBmbDay=(t,y)=>bad(y,s)?50:0;aiNavy(T);navBmbDay=d0;const f=S.fleets[0];return{s,to:f.path.length?f.path[f.path.length-1]:f.z}};
 let q=go(()=>false);ok('沒有敵機就留著',q.to===q.s,q);q=go((y,s)=>y===s);ok('敵機多就換一片敵國沿海',q.to!==q.s&&tz.has(q.to),q);q=go(()=>true);ok('到處都有敵機就回母港',q.to===T.homeZone,[q,T.homeZone]);
 window.CAPT='oldsubair';q=go(()=>true);ok('開關關掉就不躲',q.to===q.s,q);window.CAPT=undefined}
 return R.join('\n')}));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
