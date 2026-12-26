// 坦克工廠依實際缺口分配(H=… APP=… node tests/tankfac.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));
 newGame(null,{exp:true});computeSupply();rebuildIndex();const N=N_('SOV');S.day=2000;for(const t of['arm1','arm2'])if(!has(N,t))N.done.push(t);N._m=null;
 const old=JSON.parse(JSON.stringify(N.tpl.arm.b));aiTplGen(N,N.tpl.arm);const nw=Object.keys(tplStats(N,'arm').eq).find(k=>TANK_EQ[k]);ok('新範本用中坦',nw==='mtank',nw);
 N.tpl.arm_old={n:'輕坦師',b:{arm:4,inf:1,art:1}};const L=S.units.filter(u=>u.tag==='SOV').slice(0,10);for(const u of L){u.type='arm';u.tp='arm_old';u.str=1}rebuildIndex();
 const ks=['tank','mtank'];const set=(st,mst,u,f,pr)=>{N.stock.tank=st;N.stock.mtank=mst;N._tkU={d:S.day,u:{tank:u,mtank:0,htank:0},p:{tank:pr||0,mtank:0,htank:0}};N._tkF={};N._tkD=null;N.lines=N.lines.filter(l=>!TANK_EQ[l.eq]);N.lines.push({eq:'tank',f,eff:.5,g:0},{eq:'mtank',f:10-f,eff:.5,g:0})};
 set(700,0,.3,5);let o=tankSplit(N,10,ks);ok('輕坦庫存夠:減一半',o.tank<=3&&o.tank+o.mtank===10,o);
 for(let i=0;i<5;i++){N.lines.find(l=>l.eq==='tank').f=o.tank;S.day+=20;o=tankSplit(N,10,ks)}ok('一直夠用:最後只留 1 座',o.tank===1&&o.mtank===9,o);
 S.day+=5;const q=JSON.stringify(tankSplit(N,10,ks));ok('20 天內不重複調',q===JSON.stringify(o),q);
 set(0,0,3,1,.1);const lo=tankSplit(N,10,ks);ok('輕坦不夠:加回工廠,最多一半',lo.tank>1&&lo.tank<=5&&lo.tank+lo.mtank===10,lo);
 N._tkU=null;ok('還沒量過:照原本分法',tankSplit(N,10,ks)===null);
 set(1500,0,0,1);ok('輕坦 1500、中坦 0:不算夠',tankFull(N)===false);N.stock.mtank=1e5;ok('中坦夠了才算夠',tankFull(N)===true);
 {const b0=N.tpl.arm.b;N.tpl.arm.b={marm:4,mot:1,art:1};N._m=null;const T=tankTpl(N);set(1500,0,.3,5);const x=tankSplit(N,10,ks);ok('範本的步兵營也用輕坦時,主力仍是中坦',!T.tank||x&&x.mtank>x.tank,[T,x]);N.tpl.arm.b=b0;N._m=null}
 window.CAPT='oldtk';ok('舊規則開關',tankSplit(N,10,ks)===null&&!tkOn());window.CAPT=undefined;
 N._tkL=null;N._tkU=null;N._pTk={};N.stock.tank=500;tankUseTick(N);S.day+=20;N._pTk.tank=20;N.stock.tank=480;tankUseTick(N);ok('每天實際用量 = (庫存減少 + 產量) / 天數',Math.abs(N._tkU.u.tank-2)<1e-9,N._tkU.u);
 set(700,0,.3,5);N._tkL={d:S.day,s:{},p:{}};autoLinesGen(N,{tank:10});const f=k=>N.lines.filter(l=>l.eq===k).reduce((a,l)=>a+l.f,0);ok('實際產線合計不變',f('tank')+f('mtank')===10&&f('mtank')>f('tank'),[f('tank'),f('mtank')]);
 for(let i=0;i<30;i++)step();ok('推進 30 天沒有錯誤,用量有記錄',!!N_('GER')._tkL);const sv=JSON.stringify(N_('GER')._tkL);ok('紀錄是純資料',sv.length<300,sv.length);
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
