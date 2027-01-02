// 一起守:保證或撐腰的兩國打同一個敵國時可以互相通行(H=… APP=… node tests/part1020.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.ask=(t,ti,tx,o,d)=>{try{(o[d||0]||o[0])[1]()}catch(e){}};window.autoPauseHit=()=>{};
 const start=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir()};
 const cz=()=>[...Array(NL).keys()].filter(i=>S.prov[i].c==='CZE'),K=provByCity('科希策');
 start('ROM');ok('和平時不能進去',!canEnter('ROM',K));N_('ROM').guar=['CZE'];ok('只有保證、沒有戰爭:不能進去',(coopCalc(),!canEnter('ROM',K)));
 declareWar('GER','CZE',{force:true});ok('保證參戰後可以互相進入',atWar('ROM','GER')&&coop('ROM','CZE')&&coop('CZE','ROM')&&canEnter('ROM',K)&&canEnter('CZE',N_('ROM').capital));
 computeSupply();ok('在它那裡有補給',S.sup.ROM[K]>0,S.sup.ROM[K]);ok('不是同陣營',!allied('ROM','CZE'));
 /* 進攻、收復交還 */
 const u=S.units.find(u=>u.tag==='ROM'&&!u.sea);u.p=K;u.path=[];rebuildIndex();const bd=cz().find(i=>NB[i].some(q=>q<NL&&S.prov[q].c==='GER')),g=NB[bd].find(q=>q<NL&&S.prov[q].c==='GER');ok('可以從那裡進攻',canStrike('ROM',bd,g));
 S.prov[bd].c='GER';capture(bd,'ROM');ok('打回來的省份還給它',S.prov[bd].c==='CZE'&&S.prov[bd].o==='CZE',[S.prov[bd].c]);
 const sg=S.units.find(x=>x.tag==='GER'&&!x.sea);ok('第三國沒有跟著可以進去',!canEnter('HUN',K)&&!coop('ROM','FRA'));
 /* 存檔 */
 {const s=JSON.stringify(S);applySaveText(s);ok('存檔讀檔後照舊',coop('ROM','CZE')&&canEnter('ROM',K))}
 /* 跑三天,部隊還在 */
 {const v=S.units.find(u=>u.tag==='ROM'&&u.p===K);for(let i=0;i<3;i++)step();ok('跑三天,部隊沒有被送走',!!v&&!v.dead&&canEnter('ROM',v.p),pname(v.p))}
 /* 沒有共同敵人:送回 */
 {let w=S.units.find(u=>u.tag==='ROM'&&S.prov[u.p].c==='CZE');if(!w){w=S.units.find(u=>u.tag==='ROM'&&!u.sea);w.p=K;w.path=[];rebuildIndex()}for(const e of N_('ROM').war.slice())makePeace('ROM',e);coopCalc();ok('停戰後部隊撤走',!coop('ROM','CZE')&&S.prov[w.p].c!=='CZE',pname(w.p))}
 /* 撐腰 */
 start('ROM');S.coopB=undefined;coopBack('ROM','CZE');declareWar('GER','CZE',{force:true});ok('撐腰但還沒參戰:不算',!coop('ROM','CZE'));declareWar('ROM','GER',{force:true});ok('撐腰參戰後也可以',coop('ROM','CZE'));
 /* 它投降:在它境內的部隊照盟友投降的規則處理 */
 {const us=S.units.filter(u=>u.tag==='ROM'&&!u.sea).slice(0,3);for(const u of us){u.p=K;u.path=[]}rebuildIndex();let e='';try{capitulate('CZE')}catch(x){e=x.message}for(let i=0;i<2;i++)step();ok('它投降後沒有部隊卡在原地',!e&&S.units.every(u=>u.tag!=='ROM'||u.sea||canEnter('ROM',u.p)),e)}
 /* 關閉 */
 start('ROM');window.CAPT='nocoop';N_('ROM').guar=['CZE'];declareWar('GER','CZE',{force:true});ok('關掉規則就不能進去',!canEnter('ROM',K));window.CAPT=undefined;
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
