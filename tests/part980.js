// 0.98.0:船隊損失看敵艦有多少(H=… APP=… node tests/part980.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x)),near=(a,b)=>Math.abs(a-b)<.006;
 newGame('ENG',{exp:true});UI.started=true;UI.evq=[];window.ask=(tag,h,x,op,d)=>op[d||0][1]();window.showEvent=()=>{};rebuildIndex();refreshAll();computeSupply();computeAir();
 for(const X of Object.values(S.nations))X.war=[];declareWar('ENG','GER',{force:true});S.log=[];
 const from=provByCity('倫敦'),G=S.fleets.find(f=>f.tag==='GER');S.fleets=[G];let dst=-1,rt=null;for(let i=0;i<NL;i++)if(S.prov[i].c==='ENG'&&P[i].s.length&&i!==from){const q=seaRoute(from,i,'ENG');if(q&&q.length>=3&&q.length<7){dst=i;rt=q;break}}
 const z=rt[1];const set=o=>{for(const k of SHIP_KEYS){G.ships[k]=o[k]||0;G.dmg[k]=0}G.z=z;G.path=[];G.oil=1};const m=()=>seaEnemyAt('ENG',z);
 set({dd:1});const e1=m();ok('1 艘驅逐艦損失很小',near(seaHit('ENG',z),.5*e1/30)&&seaHit('ENG',z)<.05,[e1,seaHit('ENG',z)]);ok('1 艘不會折返',!routeBack('ENG',rt));ok('文字寫敵艦不多',/敵艦不多,戰力約/.test(routeWorstTxt('ENG',rt)),routeWorstTxt('ENG',rt));
 set({dd:5});ok('5 艘約 17%',near(seaHit('ENG',z),.5*m()/30),seaHit('ENG',z));set({ss:10});ok('10 艘潛艇',near(seaHit('ENG',z),.5*Math.min(1,m()/30)),seaHit('ENG',z));
 set({dd:60});ok('大艦隊照舊 50%',seaHit('ENG',z)===.5&&routeBack('ENG',rt));ok('大艦隊不寫不多',!/敵艦不多/.test(routeWorstTxt('ENG',rt)));const big=seaHit('ENG',z);
 window.CAPT='oldcvsz';set({dd:1});ok('對照開關恢復舊規則',seaHit('ENG',z)===.5&&routeBack('ENG',rt));window.CAPT=undefined;
 /* 結算和預估同一條算式 */const go=(o,inv)=>{set(o);const u=S.units.find(x=>x.tag==='ENG'&&!x.sea);u.p=from;u.str=1;u.sea={dst,days:1,inv,from,route:rt,d0:S.day-3};rebuildIndex();const q=routeLoss('ENG',rt);S.log=[];seaMoves();const r=[1-u.str,q,u.p===from];u.sea=null;return r};
 {const r=go({dd:1});ok('1 艘:結算等於預估',near(r[0],r[1])&&r[0]<.05&&!r[2],r);ok('戰報',S.log.some(l=>/遭到敵方艦隊攻擊.*敵艦不多/.test(l.msg)),S.log.map(l=>l.msg).slice(0,2))}
 {const r=go({dd:60});ok('60 艘:少一半',near(r[0],r[1])&&r[0]>.3,r)}
 {const r=go({dd:60},true);ok('大艦隊逼登陸折返',r[2],S.log.map(l=>l.msg).slice(0,2))}
 /* 有護航時照比例 */S.fleets.push({...G,id:999999,tag:'ENG',ships:{dd:2,cl:0,bb:0,cv:0,ss:0},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},z,path:[]});set({dd:5});const w=routeWorst('ENG',rt);ok('有護航也照比例',w.ls>0&&w.ls<.2&&near(w.ls,(.25+.25*Math.min(1,w.r-1))*Math.min(1,seaEnemyAt('ENG',w.z)/30)),w);set({dd:1});ok('護航比較強就沒有損失',routeLoss('ENG',rt)===0);
 return R.join('\n')}));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
