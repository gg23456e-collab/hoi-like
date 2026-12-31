// 0.87:重坦開線、重坦不夠先練中坦裝甲師、卡車夠了就不多做
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(87);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};
 const mk=(capt,f)=>{window.CAPT=undefined;newGame('SWI',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();window.CAPT=capt;const N=N_('SOV');for(const t of['arm1','arm2','arm3','mot1','art1','ftr1'])if(!has(N,t))N.done.push(t);aiTplGen(N,N.tpl.arm);N.cMil=60;N.mp=5000;N.train=[];
   for(const k of['inf','art','tank','mtank','mot'])N.stock[k]=0;genAdd(N,'inf',20000);genAdd(N,'tank',200);genAdd(N,'mtank',400);N.stock.mot=100;N.stock.htank=0;const sm=window.mobInfo;f(N);N.ai=true;N._tkU={d:S.day,u:{tank:.2,mtank:.2,htank:0},p:{tank:.5,mtank:.5,htank:0}};N._tkD=null;return N};
 const lines=N=>{const l={};for(const x of N.lines)l[x.eq]=(l[x.eq]||0)+x.f;return l};
 for(const c of['oldhv',undefined]){const N=mk(c,()=>{});autoLines(N);const k=c||'new';o[k]={l:lines(N),eq:tplStats(N,'arm').eq};N.stock.mot=9999;autoLines(N);o[k].mot2=lines(N).mot||0;
  const mi=mobInfo;try{mobInfo=()=>({pen:0,thr:.4,pop:1e5,sol:0,r:.1})}catch(e){}
  N.train=[];aiTrain(N);o[k].t=N.train.map(x=>x.t);genAdd(N,'htank',50);N.train=[];aiTrain(N);o[k].t2=N.train.map(x=>x.t);genTake(N,'htank',50);N.stock.htank=0;genTake(N,'mtank',330);N.stock.mtank=72;N.stock.tank=0;delete N.tpl.p_marm_m;N.tpl.arm.b.marm=6;N._m=null;N.train=[];aiTrain(N);o[k].t3=N.train.map(x=>x.t);delete N.tpl.p_marm_m;N.tpl.arm.b.marm=3;
  if(c===undefined){const id=marmTpl(N);o.id=id;o.st=tplStats(N,id);const u=addUnit('SOV',o.st.cat,N.capital,1,1,id);UT(u);o.type=u.type;o.same=marmTpl(N)===id;o.ueq=UT(u).eq.htank||0}
  try{mobInfo=mi}catch(e){}}
 {const N=mk('oldmot',()=>{});N.stock.mot=9999;autoLines(N);o.oldmot=lines(N).mot}
 {const N=mk(undefined,()=>{});N.stock.mot=0;autoLines(N);o.lowmot=lines(N).mot}
 window.CAPT=undefined;for(let i=0;i<30;i++)step();return o});
 ok(r.new.eq.htank===15,'範本要 15 輛重坦',r.new.eq);ok(!r.oldhv.l.htank&&r.new.l.htank>0,'重坦有產線',[r.oldhv.l,r.new.l]);
 ok(r.new.l.tank>=1,'舊師用的輕坦仍有產線',r.new.l);ok(!r.oldhv.t.length,'舊版:重坦 0 時什麼都不練',r.oldhv.t);ok(/^p_marm/.test(r.new.t[0]||''),'新版:先練中坦裝甲師',r.new.t);ok(r.new.t2[0]==='arm','有重坦:照原本範本',r.new.t2);ok(r.new.t3.length&&!/arm/.test(r.new.t3[0]),'坦克不夠:改練步兵',r.new.t3);
 ok(r.st.n==='裝甲師(中坦)'&&r.type==='arm'&&r.same&&r.ueq===0,'中坦範本是裝甲師',[r.id,r.st.n,r.type,r.ueq]);
 ok(r.new.mot2<=1&&r.oldmot>r.new.mot2,'卡車夠了就停',[r.oldmot,r.new.mot2]);ok(r.lowmot===r.oldmot,'卡車不夠照舊',[r.oldmot,r.lowmot]);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
