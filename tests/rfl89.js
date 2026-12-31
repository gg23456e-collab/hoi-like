// 0.89:先留步槍補損失再練步兵師;步槍工廠的下限只算補損失
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(89);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};
 const mk=(capt,war=true)=>{window.CAPT=undefined;newGame('SWI',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();window.CAPT=capt;const N=N_('SOV');N.ai=true;N.cMil=60;N.mp=9000;N.train=[];if(war){N.war=['GER'];N_('GER').war=['SOV']}N.stock.mtank=0;N.stock.tank=0;for(const u of S.units)if(u.tag==='SOV')u.str=1;genTake(N,'inf',N.stock.inf);N.stock.inf=0;return N};
 const mi=mobInfo;const free=()=>{mobInfo=()=>({pen:0,thr:.4,pop:1e5,sol:0,r:.1})};
 const tr=(N,st)=>{free();N.train=[];const c=N.stock.inf;if(st>c)genAdd(N,'inf',st-c);else genTake(N,'inf',c-st);N.stock.inf=st;aiTrain(N);mobInfo=mi;return N.train.length};
 let N=mk();N._infR=20;o.need=rflNeed(N);o.a=[tr(N,1250),tr(N,1350)];N._infR=0;o.zero=tr(N,150);
 {N._infR=20;const h=N.hLost;N.hLost=N.hOwn*.1;o.cr=[rflNeed(N),tr(N,450),tr(N,550)];N.hLost=h}
 {const us=S.units.filter(u=>u.tag==='SOV'&&UT(u).eq.inf).slice(0,10);let g=0;for(const u of us){u.str=.9;g+=UT(u).eq.inf*.1}N._infR=0;o.gap=[rflNeed(N),g]}
 N=mk('oldrsv');N._infR=20;o.old=tr(N,250);N=mk(undefined,false);N._infR=20;o.peace=tr(N,250);
 /* 記帳:補損失算、練新師不算 */N=mk();genAdd(N,'inf',1000);N.stock.inf=1000;N._rInf=0;const tp=tplStats(N,'inf');pay(N,tp,1,'tr');const x=N._rInf;pay(N,tp,.5,'re');o.bk=[x,N._rInf];
 /* 下限:同樣用掉 2000,全是練新師時下限較低 */const fl=(capt,re)=>{const N=mk(capt);N.stock.inf=100;N._infL={d:S.day-20,s:2100,p:0,r:0};N._pInf=400;N._rInf=re;N._infR=undefined;N._infN=0;autoLines(N);return +N._infN.toFixed(3)};
 o.fl=[fl('oldrfl',0),fl(undefined,0),fl(undefined,2000)];
 /* 舊存檔沒有 r */{const N=mk();N._infL={d:S.day-20,s:2100,p:0};N._pInf=400;autoLines(N);o.oldsave=[N._infR===undefined,N._infL.r===0,isFinite(N._infN)]}
 window.CAPT=undefined;for(let i=0;i<40;i++)step();return o});
 ok(r.need===1200,'要留 60 天',r.need);ok(r.a[0]===0&&r.a[1]===1,'不夠不練,夠了才練',r.a);ok(r.zero===1,'沒有損失時照練',r.zero);ok(r.cr[0]===400&&r.cr[1]===0&&r.cr[2]===1,'本土危急留 20 天',r.cr);ok(Math.abs(r.gap[0]-r.gap[1])<1e-6&&r.gap[0]>0,'缺額算進去',r.gap);
 ok(r.old===1,'舊規則照練',r.old);ok(r.peace===1,'和平時不變',r.peace);ok(r.bk[0]===0&&r.bk[1]===50,'只記補損失',r.bk);ok(r.fl[1]<r.fl[0]&&Math.abs(r.fl[2]-r.fl[0])<.002,'下限只算補損失',r.fl);ok(r.oldsave.every(x=>x),'舊存檔',r.oldsave);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
