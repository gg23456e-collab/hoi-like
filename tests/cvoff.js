// 改編還沒開放:玩家看不到按鈕,電腦和指令都不會改編(H=… APP=… node tests/cvoff.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};
 const go=()=>{newGame('GER',{exp:true});UI.started=true;computeSupply();rebuildIndex();refreshAll();computeAir();const N=N_('GER');for(const t of['arm1','mot1','arm2'])if(!has(N,t))N.done.push(t);N._m=null;aiTplGen(N,N.tpl.arm);for(const k in N.stock)N.stock[k]=5000;genSync(N);N.mp=900;const us=S.units.filter(u=>u.tag==='GER'&&u.type==='inf'&&!u.sea&&!cvWhy(u,'arm')).slice(0,3);UI.units=us;UI.selMore=true;renderSel();
  const has_=a=>document.documentElement.innerHTML.includes('data-act="'+a+'"');const c1=has_('cvt');UI.tab='army';for(const t of['tpl','army','units','design']){UI.tab=t;try{renderPane(true)}catch(e){}if(has_('cvtp'))break}return{N,us,c1,c2:has_('cvtp')}};
 let r=go();ok('選取部隊沒有改編按鈕',r.us.length===3&&!r.c1);ok('編制頁沒有改編按鈕',!r.c2);ok('指令不會開始改編',cvStart(r.N,r.us,'arm')===0&&!S.units.some(u=>u.cv));
 const mi=window.mobInfo;window.mobInfo=function(){return Object.assign({},mi.apply(this,arguments),{pen:.05})};const E=N_('ENG');E.war=['GER'];E._cvd=null;for(const k in E.stock)E.stock[k]=5000;for(const t of['arm1','mot1','arm2'])if(!has(E,t))E.done.push(t);aiConvert(E);ok('電腦不改編',!S.units.some(u=>u.cv));window.mobInfo=mi;
 window.CVTON=1;r=go();ok('打開開關後:按鈕和指令都會出現(對照)',r.c1&&cvStart(r.N,r.us,'arm')>0,[r.c1,r.c2]);window.CVTON=0;return R});
console.log(R.join('\n'));console.log('錯誤',JSON.stringify(er),'失敗',R.filter(x=>x.startsWith('錯')).length);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
