// 電腦使用改編(H=… APP=… node tests/cvtai.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.evaluate(()=>{window.CVTON=1});const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};
 const mk=()=>{newGame(null,{exp:true});computeSupply();rebuildIndex();refreshAll();computeAir();const N=N_('ENG');for(const t of['arm1','mot1','arm2'])if(!has(N,t))N.done.push(t);N._m=null;aiTplGen(N,N.tpl.arm);for(const u of S.units)if(u.tag==='ENG'){u.str=1;u.path=[];u.gar=false}for(const k of['tank','mtank','htank','inf','mot','art'])N.stock[k]=2000;genSync(N);N.mp=500;N._cvd=null;N.train=[];N.war=['GER'];N_('GER').war=['ENG'];return N};
 const cv=()=>S.units.filter(u=>u.tag==='ENG'&&u.cv),inf=()=>cv().filter(u=>u.type==='inf').length,arm=()=>cv().filter(u=>u.type==='arm').length;
 const mi=window.mobInfo,ct=window.capThreat,hd=window.homeDanger;const full=v=>{window.mobInfo=function(){const m=mi.apply(this,arguments);return Object.assign({},m,{pen:v})}};
 const lim=N=>Math.max(1,Math.round(S.units.filter(u=>u.tag==='ENG').length*.03));
 {const N=mk();for(const u of S.units)if(u.tag==='ENG'&&u.type==='arm'){u.type='inf';u.tp='inf'}full(.05);aiConvert(N);ok('動員滿:後方步兵改裝甲,一次最多全軍 3%',inf()>=1&&inf()<=lim(N),[inf(),lim(N)]);const n=inf();aiConvert(N);ok('10 天內不重複',inf()===n);
  for(let i=0;i<60;i++){N._cvd=null;aiConvert(N)}const tot=S.units.filter(u=>u.tag==='ENG').length;ok('換到養得起的數量就停(不是固定兩成)',inf()>0&&tankCarry(N,'arm')<inf()+1,[inf(),tankCarry(N,'arm'),tot]);
  window.capThreat=()=>true;N._cvd=null;const s=N.stock.mtank,pd=cv().reduce((a,u)=>a+u.cv.pd.mtank[0],0);aiConvert(N);ok('首都受威脅:全部停下,裝備退回',cv().length===0&&Math.abs(N.stock.mtank-s-pd)<1e-6);window.capThreat=ct}
 {const N=mk();for(const u of S.units)if(u.tag==='ENG'&&u.type==='arm'){u.type='inf';u.tp='inf'}N.war=[];N_('GER').war=[];full(.05);aiConvert(N);ok('和平時期:不拿步兵換',inf()===0,inf());N.war=['GER'];N_('GER').war=['ENG'];N._cvd=null;aiConvert(N);ok('同樣的狀況,開戰後才換',inf()>0,inf())}
 {const N=mk();full(0);aiConvert(N);ok('還能練新師:不拿步兵換',inf()===0,inf())}
 {const N=mk();for(const u of S.units)if(u.tag==='ENG'&&u.type==='arm'){u.type='inf';u.tp='inf'}full(.05);window.homeDanger=()=>true;aiConvert(N);ok('本土危急:不拿步兵換',inf()===0);window.homeDanger=hd}
 {const N=mk();full(.05);const L=S.units.filter(u=>u.tag==='ENG'&&!u.sea&&!disbandWhy(u));for(const u of L.slice(0,8)){u.type='arm';u.tp='o'}N.tpl.o={n:'舊',b:{arm:4,inf:1,art:1}};for(const u of L.slice(8))if(u.type==='arm'){u.type='inf';u.tp='inf'}window.homeDanger=()=>true;aiConvert(N);ok('後方輕坦師換中坦',arm()>=1,arm());window.homeDanger=hd;
  const u=cv()[0],old=JSON.stringify(N.tpl.arm.b);N.done.push('mech1','arm3');N._m=null;aiTplGen(N,N.tpl.arm);ok('改編中範本又更新:照當初那一版完成',u.cv.t!=='arm'&&JSON.stringify(N.tpl[u.cv.t].b)===old,u.cv.t);const t=u.cv.t;u.cv.d=0;cvTick();ok('完成',u.tp===t&&!u.cv)}
 {const N=mk();N.tpl.o={n:'舊',b:{arm:4,inf:1,art:1}};const L=S.units.filter(u=>u.tag==='ENG'&&!u.sea&&!disbandWhy(u));for(const u of S.units)if(u.tag==='ENG'){u.type='inf';u.tp='inf'}for(const u of L.slice(0,1)){u.type='arm';u.tp='o'}
  full(0);aiConvert(N);ok('還練得出新裝甲師:舊的先不換',arm()===0,arm());N._cvd=null;N.war=[];full(.05);aiConvert(N);ok('和平時期裝甲師還不夠:也不換',arm()===0,arm());
  N.war=['GER'];for(const u of L.slice(1,8)){u.type='arm';u.tp='o'}N._cvd=null;full(0);aiConvert(N);ok('裝甲師夠了:才換舊的',arm()>=1,arm())}
 {const N=mk();full(.05);for(const u of S.units)if(u.tag==='ENG'&&u.type==='arm'){u.type='inf';u.tp='inf'}for(const k of['tank','mtank','htank'])N.stock[k]=10;genSync(N);aiConvert(N);ok('坦克不夠一個師:不改',cv().length===0)}
 {const N=mk();for(const u of S.units)if(u.tag==='ENG'&&u.type==='arm'){u.type='inf';u.tp='inf'}full(.05);N.stock.mtank=360;N._tkU={d:0,u:{},p:{mtank:0}};ok('養得起 = 庫存 ÷ (6 × 12)',tankCarry(N,'arm')===5,tankCarry(N,'arm'));N._tkU.p.mtank=2;ok('加上 12 個月產量',tankCarry(N,'arm')===15,tankCarry(N,'arm'));N.stock.tank=9999;ok('輕坦庫存不算',tankCarry(N,'arm')===15);N._tkW={e:0,x:12};ok('自己損失更重時,養得起的變少',tankCarry(N,'arm')===7,tankCarry(N,'arm'));
  N._tkW={e:0,x:0};N._tkU.p.mtank=0;N.stock.mtank=71;aiConvert(N);ok('倉庫夠換一個師、但養不起:不換',inf()===0,inf())}
 {const N=mk();const A=S.units.filter(u=>u.tag==='ENG'&&!u.sea).slice(0,4);for(const u of S.units)if(u.tag==='ENG'){u.type='inf';u.tp='inf'}for(const u of A){u.type='arm';u.tp='arm';u.str=1}N._tkW=undefined;const e=tkOf(UT(A[0]).eq);S.day=1000;tankWearTick();S.day=1020;tankWearTick();ok('沒有損失:0',N._tkW.e===0,N._tkW);
  A[0].str=.5;S.day=1040;tankWearTick();const w=e*.5/4/20*30*.25;ok('兵力減少算損失(平滑)',Math.abs(N._tkW.e-w)<1e-6,[N._tkW.e,w]);
  A[0].str=1;N._tkW.r=e*.5;S.day=1060;tankWearTick();ok('補滿不重複算',Math.abs(N._tkW.e-w*.75)<1e-6&&Math.abs(N._tkW.x-w)<1e-6,N._tkW.e);
  N._tkW.e=0;S.units=S.units.filter(u=>u!==A[1]);S.day=1080;tankWearTick();const d=e/3.5/20*30*.25;ok('整師被殲滅算全部',Math.abs(N._tkW.e-d)<1e-6,[N._tkW.e,d]);
  N._tkW.e=0;disbandUnits(N,[A[2]]);S.day=1100;tankWearTick();ok('自己解散的不算',N._tkW.e===0||S.units.includes(A[2]),[N._tkW.e,S.units.includes(A[2])])}
 window.mobInfo=mi;return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
