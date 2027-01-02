// 0.105.0:電腦的反戰車步兵師(H=… APP=… node tests/part1050.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.autoPauseHit=()=>{};window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
 newGame('BRA',{exp:true});UI.started=true;UI.evq=[];declareWar('GER','FRA');rebuildIndex();computeSupply();const F=N_('FRA'),G=N_('GER');for(const N of[F,G]){if(!N.done.includes('at1'))N.done.push('at1');if(!N.done.includes('arm1'))N.done.push('arm1');N.stock.art=5e3;N.stock.inf=5e4;N.mp=3000}
 const pr=[];for(let p=0;p<NL;p++)if(S.prov[p].c==='FRA'&&P[p].tag==='FRA'&&NB[p].some(q=>q<NL&&S.prov[q].c==='GER'))pr.push(p);const A=pr[0],E=NB[A].find(q=>q<NL&&S.prov[q].c==='GER');
 const fu=S.units.filter(u=>u.tag==='FRA'&&!u.sea&&u.type==='inf'&&S.prov[u.p].c==='FRA'&&P[u.p].tag==='FRA');for(const u of S.units)if(u.tag==='GER'&&u.type==='arm'){u.type='inf';u.tp='inf'}rebuildIndex();
 const at=()=>{AT_D.clear();return atFront(F)};ok('對面沒有裝甲師:不要',!aiWantAt(F)&&at().sum===0,at().sum);
 for(const u of fu.slice(0,8)){u.p=A;u.path=[]}const gu=S.units.filter(u=>u.tag==='GER'&&!u.sea);const put=n=>{gu.forEach((u,i)=>{if(i<8){u.p=E;u.path=[];u.type=i<n?'arm':'inf';u.tp=u.type;u.org=1}});rebuildIndex();return at().need[A]||0};
 const n2=put(2),n6=put(6);ok('對面裝甲師越多要得越多',n2>0&&n6>n2,[n2,n6]);ok('不會整省都改',n6<8,n6);ok('要新練或改編',(AT_D.clear(),aiWantAt(F)));
 const rear=fu.slice(8).filter(u=>cvRear(u,'p_at'));F._cvd=null;AT_D.clear();aiConvert(F);const c=S.units.filter(u=>u.tag==='FRA'&&u.cv&&u.cv.t==='p_at');ok('後方步兵師開始改編',c.length>0&&c.length<=Math.max(1,Math.round(S.units.filter(u=>u.tag==='FRA').length*.03)),[c.length,rear.length]);ok('前線的師不動',c.every(u=>u.p!==A));
 const x=c[0];cvDone(F,x);x.man=false;ok('改完打得穿輕坦',UT(x).ap>=tplStats(G,'arm').arml,[UT(x).ap,tplStats(G,'arm').arml]);
 F.done=F.done.filter(d=>d!=='at1');AT_D.clear();ok('沒研究不做',!aiWantAt(F));F.done.push('at1');window.CAPT='noatai';ok('開關有效',!aiWantAt(F));window.CAPT=undefined;S.player='FRA';AT_D.clear();ok('玩家的國家不自動改',!aiWantAt(F));S.player='BRA';
 for(let i=0;i<60;i++)step();const k=S.units.filter(u=>u.tag==='FRA'&&u.tp==='p_at');ok('跑 60 天後法國有反戰車師',k.length>0,[k.length,k.filter(u=>hostileAdj('FRA',u.p)).length]);
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
