// 0.100.0:打沉船不用先累積滿一整艘的血(H=… APP=… node tests/part1000.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));newGame('SWI',{exp:true});const Z={dd:0,cl:0,bb:0,cv:0,ss:0};
 const run=(sh,d,arm)=>{window.CAPT=arm;S.day=100;const R={},X={};let neg=0;for(let t=0;t<60;t++){const g={id:9000+t,tag:'ENG',z:NL+5,path:[],ships:{...Z,...sh},dmg:{...Z}};for(let k=0;k<90;k++){S.day++;const tot=fleetHP(g);if(!tot)break;for(const q of SHIP_KEYS)X[q]=(X[q]||0)+Math.min(d,tot)*g.ships[q]*SHIPS[q].hp/tot;applyNavDmg(g,d,null);for(const q of SHIP_KEYS){if(g.dmg[q]<0||g.ships[q]<0)neg++;g.dmg[q]*=.98}}for(const q of SHIP_KEYS)R[q]=(R[q]||0)+((sh[q]||0)-g.ships[q])*SHIPS[q].hp}window.CAPT=undefined;return{r:Object.fromEntries(SHIP_KEYS.filter(q=>X[q]).map(q=>[q,+(R[q]/X[q]).toFixed(2)])),neg}};
 const sh={dd:60,cl:25,bb:10,cv:6};const a=run(sh,12),o=run(sh,12,'oldbig');
 ok('大艦隊:每種船約一半的傷害變成沉沒',SHIP_KEYS.filter(q=>sh[q]).every(q=>a.r[q]>.35&&a.r[q]<.7),a.r);ok('對照:舊規則戰艦航母沉得比較少',o.r.bb<a.r.bb*.8&&o.r.cv<a.r.cv*.8,o.r);ok('傷勢和船數不會變負',!a.neg&&!o.neg);
 const g={id:1,tag:'ENG',z:NL+5,path:[],ships:{...Z,bb:1},dmg:{...Z}};applyNavDmg(g,200,null);ok('傷害超過一艘就沉',g.ships.bb===0&&g.dmg.bb>=0,g.dmg.bb);
 const h={id:2,tag:'ENG',z:NL+5,path:[],ships:{...Z,bb:10},dmg:{...Z}};applyNavDmg(h,.01,null);ok('極小的傷害幾乎不會沉',h.ships.bb===10);
 {const g={id:4,tag:'ENG',z:NL+5,path:[],ships:{...Z,dd:60,cl:20,bb:8,cv:4},dmg:{...Z}},H=fleetHP(g);let x=0;for(let i=0;i<40;i++){S.day++;applyNavDmg(g,15,null);x+=15}const left=SHIP_KEYS.reduce((a,q)=>a+g.dmg[q],0);ok('傷害守恆',Math.abs(H-fleetHP(g)+left-x)<.01,[H-fleetHP(g),left,x])}
 const w={id:3,tag:'ENG',z:NL+5,path:[],ships:{...Z,dd:3,bb:2},dmg:{...Z}};applyNavDmg(w,5000,null);ok('傷害夠大全滅',!SHIP_KEYS.some(q=>w.ships[q]>0));
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})()
