// 師團改編:只補差額、退回、天數、期間不動、暫停、取消、存檔(H=… APP=… node tests/cvt.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.evaluate(()=>{window.CVTON=1});const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));const near=(a,b,e)=>Math.abs(a-b)<(e||1e-3);
 const mk=()=>{newGame('SOV',{exp:true});window.ask=()=>{};window.autoPauseHit=()=>{};const N=N_('SOV');for(const t of['arm1','mot1','arm2','mech1','eng1'])if(TECH[t]&&!has(N,t))N.done.push(t);N._m=null;N.tpl.o={n:'輕坦師',b:{arm:4,inf:1,art:1}};N.tpl.w={n:'新裝甲師',b:{marm:4,mech:2,art:1}};N.tpl.e={n:'工兵步兵師',b:{inf:5,art:1,eng:1}};N.tpl.q={n:'中坦師',b:{marm:4,inf:1,art:1}};
  computeSupply();rebuildIndex();const L=S.units.filter(u=>u.tag==='SOV'&&!u.sea&&!disbandWhy(u)).slice(0,6);for(const u of L){u.type='arm';u.tp='o';u.str=1;u.org=.9;u.path=[];u.man=false;genU(u,'inf')}rebuildIndex();Object.assign(N.stock,{mtank:1000,tank:0,inf:5000,mot:500,art:500});genSync(N);N.mp=1000;return{N,L}};
 let{N,L}=mk();ok('可以改編',L.length===6&&L.every(u=>cvWhy(u,'w')===''),L.map(u=>cvWhy(u,'w')));
 ok('天數:加工兵 7、輕坦換中坦約 20、換新裝甲師約 33、步兵換裝甲約 47',cvDays(N,{tp:'inf'},'e')===7&&near(cvDays(N,L[0],'q'),20,2)&&near(cvDays(N,L[0],'w'),33,2)&&near(cvDays(N,{tp:'inf'},'w'),47,2),[cvDays(N,{tp:'inf'},'e'),cvDays(N,L[0],'q'),cvDays(N,L[0],'w'),cvDays(N,{tp:'inf'},'w')]);
 N.stock.mtank=73;genSync(N);let P0=cvPlan(N,L,'w');ok('中坦 73 只夠 1 個師',P0.n===1&&P0.need.mtank===360&&P0.go.length===1,[P0.n,P0.need,P0.back]);N.stock.mtank=1000;genSync(N);
 const mp0=N.mp,inf0=N.stock.inf,a=UT(L[0]),b=tplStats(N,'w');const id=L[0].id,ar=L[0].army;const n=cvStart(N,L.slice(0,2),'w');ok('開始:扣新裝備,只扣差額',n===2&&near(N.stock.mtank,1000-2*b.eq.mtank)&&near(N.stock.inf,inf0-2*(b.eq.inf-a.eq.inf))&&near(N.mp,mp0-2*(b.mp-a.mp)),[N.stock.mtank,N.stock.inf-inf0,N.mp-mp0]);
 ok('舊裝備還沒退',N.stock.tank===0);ok('組織度最高 50%',L[0].org<=.5);ok('不能重複改編',cvWhy(L[0],'o')==='已經在改編');
 L[0].path=[NB[L[0].p][0]];L[0].att=NB[L[0].p][0];cvHold();ok('不能移動和進攻',!L[0].path.length&&L[0].att==null);ok('下令移動被擋',(orderUnits([L[0]],NB[L[0].p][0]).bad||[]).includes(L[0]));
 const d0=L[0].cv.d;L[0]._bt=S.day;cvTick();ok('挨打時暫停',L[0].cv.d===d0&&L[1].cv.d<d0,[L[0].cv.d,L[1].cv.d]);L[0]._bt=-9;
 const tk0=N.stock.tank;let k=0;while(L[1].cv&&k++<90)cvTick();ok('完成:換成新編制、退回輕坦',L[1].tp==='w'&&L[1].type==='arm'&&!L[1].cv&&near(N.stock.tank-tk0,a.eq.tank-(b.eq.tank||0),1),[k,L[1].tp,N.stock.tank]);
 ok('師和集團軍不變、不再是手動',L[0].id===id&&L[0].army===ar&&!L[1].man);ok('有戰報',S.log.some(l=>JSON.stringify(l).includes('改編完成')));
 const m1=N.stock.mtank,mp1=N.mp;cvStart(N,[L[2]],'w');cvCancel(N,L[2]);ok('取消:全部退回、編制不變',near(N.stock.mtank,m1)&&near(N.mp,mp1)&&L[2].tp==='o'&&!L[2].cv&&!L[2].man,[N.stock.mtank-m1]);
 {/* 裝備守恆:中途損失兩成 */const tot=k=>N.stock[k]+UT(L[3]).eq[k]*L[3].str+((L[3].cv&&L[3].cv.pd[k]||[0])[0]);cvStart(N,[L[3]],'w');L[3].str=.8;const t0=tot('mtank')||0,s=N.stock.mtank+(L[3].cv.pd.mtank[0]);const i0=N.stock.inf+UT(L[3]).eq.inf*.8+L[3].cv.pd.inf[0];L[3].cv.d=0;cvTick();ok('中途受損:多付的退回,裝備不多不少',near(N.stock.mtank+UT(L[3]).eq.mtank*L[3].str,s)&&near(N.stock.inf+UT(L[3]).eq.inf*L[3].str,i0)&&near(L[3].str,.8),[s,i0])}
 {L[4].str=.5;cvStart(N,[L[4]],'w');L[4].str=1;N.stock.mtank=0;genSync(N);L[4].cv.d=0;cvTick();ok('期間補滿、中坦卻沒有了:兵力照拿得到的裝備算',L[4].str<=.51&&L[4].tp==='w',L[4].str)}
 N.stock.mtank=1000;genSync(N);cvStart(N,[L[5]],'w');ok('編制被改編使用中,不能刪',tplInUse(N,'w'));const tx=JSON.stringify(L[5].cv);ok('存檔是純資料',tx.length<200,tx);const c=L[5].cv;disbandUnits(N,[L[5]]);ok('改編中解散:已付的退回',near(N.stock.mtank,1000),N.stock.mtank);
 {const s=mk();cvStart(s.N,s.L.slice(0,1),'w');const id=s.L[0].id,j=JSON.stringify(s.L[0].cv);const okL=applySaveText(serialize());const u=S.units.find(x=>x.id===id);ok('存檔讀回:改編還在、讀回後能完成',okL!==false&&JSON.stringify(u.cv)===j&&(u.cv.d=0,cvTick(),u.tp==='w'&&!u.cv),u.tp)}
 {const s=mk();cvStart(s.N,s.L,'w');for(let i=0;i<45;i++)step();ok('推進 45 天:沒有錯誤、都改好',s.L.filter(u=>!u.dead).every(u=>!u.cv&&u.tp==='w'),s.L.map(u=>[u.tp,u.cv?u.cv.d:0]))}
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
