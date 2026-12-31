/* 0.84:電腦的但澤在德波開戰那天併入德國 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(84);console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));window.showEvent=()=>{};window.ask=()=>{};const SH=[];window.ltrShow=(t,h,x)=>SH.push(h+x);
 const ng=me=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.pauseList=[];S.day=dayOf(1939,9,1);rebuildIndex();refreshAll();computeSupply();computeAir()};const c=N=>S.prov[563].c;
 const war=()=>declareWar('GER','POL',{force:true});
 ng('SWI');dzAuto();ok('開戰前不併入',alive('DAN'));war();const n=S.units.filter(u=>u.tag==='DAN').length;dzAuto();ok('開戰那天併入德國',!alive('DAN')&&S.prov[563].c==='GER'&&S.prov[563].o==='GER',cityLog(563).map(x=>x.s).join(';'));ok('部隊歸德國',!S.units.some(u=>u.tag==='DAN'),n+' 師');ok('編年史有寫',S.chron.some(x=>/但澤自由市宣布併入/.test(x.msg||x.m||JSON.stringify(x))));ok('不是德國就沒有信',!S.dza.x);
 ng('SWI');window.CAPT='olddan';war();dzAuto();ok('舊規則不併入',alive('DAN'));window.CAPT=undefined;S.day+=5;dzAuto();ok('已經打了幾天的存檔不補',alive('DAN'));
 ng('DAN');N_('DAN').ai=false;war();dzAuto();ok('玩家是但澤:由玩家決定',alive('DAN'));dzDay();ok('德國照樣來要',S.dz&&S.dz.ask);
 ng('SWI');N_('DAN').over='POL';war();dzAuto();ok('有宗主國就不併入',alive('DAN'));
 ng('SWI');N_('DAN').fac='AL';war();dzAuto();ok('在別的陣營就不併入',alive('DAN'));
 ng('POL');war();dzAuto();ok('玩波蘭也會發生',!alive('DAN'));
 const T=new Set();for(let s=1;s<30;s++){ng('GER');S.seed=s*37;war();dzAuto();T.add(S.dza.x)}ok('三句都抽得到',T.size===3&&!T.has(undefined));
 ng('GER');war();dzAuto();const x=S.dza.x;dzAuto();ok('當天不寄',!mailBox().some(q=>q.x===x));S.day+=5;dzAuto();const q=mailBox().find(q=>q.x===x);ok('五天後寄到',!!q&&q.c==='但澤',JSON.stringify(q));S.day+=9;dzAuto();ok('只寄一封',mailBox().filter(q=>q.x===x).length===1);
 ng('GER');war();dzAuto();const y=S.dza.x;S.prov[563].c='POL';S.day+=6;dzAuto();S.prov[563].c='GER';dzAuto();ok('但澤丟了就不寄',!mailBox().some(q=>q.x===y));
 ng('SWI');war();step();ok('實際推進一天會觸發',!alive('DAN'));
 return o.join('\n')}));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
