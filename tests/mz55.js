// 0.55:元帥負責戰區(H=… APP=… node tests/mz55.js [截圖])
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};const id=n=>P.findIndex((x,i)=>i<NL&&pname(i)===n);
 const nw=()=>{window.CAPT='';newGame('GER',{exp:true});computeSupply();rebuildIndex();refreshAll();computeAir();UI.started=true;UI.evq=[];UI.evOpen=false;UI.pauseList=null;document.querySelectorAll('.modal,#start').forEach(e=>e.hidden=true)};
 const zs={};for(let i=0;i<NL;i++)zs[mzOf(i)]=1;ok('每個省份都有戰區',Object.keys(zs).every(z=>MZ_ALL.includes(z))&&Object.keys(zs).length===MZ_ALL.length,Object.keys(zs).length);
 ok('分區抽查',['巴黎西歐','華沙東歐','羅馬南歐','開羅北非','馬爾他南歐','阿姆斯特丹西歐','東京東亞','昆明東亞','柏林中歐'].every(s=>{const i=id(s.slice(0,-2));return i<0||mzOf(i)===s.slice(-2)}));
 nw();const N=N_('GER');const all=S.units.filter(u=>u.tag==='GER');declareWar('GER','FRA',{force:true});declareWar('POL','GER',{force:true});S.units=S.units.filter(u=>u.tag!=='GER');N.armies=[];rebuildIndex();
 for(let k=0;k<30;k++)addUnit('GER','inf',id('埃森')>=0?id('埃森'):N.capital,1,1);for(let k=0;k<30;k++)addUnit('GER','inf',N.capital,1,1);rebuildIndex();
 const us=S.units.filter(u=>u.tag==='GER');N.armies=[];for(let k=0;k<6;k++){const A=newArmy(N,[]);for(const u of us.slice(k*10,k*10+10))u.army=A.id}organize(N);
 const mars=gensOf('GER').filter(g=>g.mar&&p2GenUsable(g)&&!N.armies.some(A=>A.gen===g.id));ok('有兩位以上元帥',mars.length>=2,mars.map(m=>m.n));const[a,c]=mars;
 N.armies.forEach((A,k)=>A.mar=k%2?a.id:c.id);const m0=N.armies.map(A=>A.mar).join();organize(N);ok('整編不會換掉已指派的元帥',N.armies.map(A=>A.mar).join()===m0);
 N.armies[0].mar=null;N.armies[0].noMar=1;organize(N);ok('不設元帥會保留',N.armies[0].mar==null);delete N.armies[0].noMar;organize(N);ok('沒有元帥的會補上',N.armies[0].mar!=null);
 N.armies.forEach((A,k)=>A.mar=k<3?a.id:c.id);
 /* 不限制:法國和波蘭都分得到;限制在西歐:三個集團軍只守法國 */
 N.mz={[a.id]:{z:'西歐',lock:1}};const r=autoDefense(N);const L=N.armies.filter(A=>A.mar===a.id);ok('限制在西歐:只在西歐',L.every(A=>A.front&&A.front.tgt==='FRA'&&planFront(N,A).length&&planFront(N,A).every(i=>mzFr(i,'西歐'))),[r.msg.slice(0,120),L.map(A=>[A.front,planFront(N,A).map(pname)])]);
 N.mz={[a.id]:{z:'中歐',lock:1}};autoDefense(N);const F=L.map(A=>planFront(N,A)).flat();ok('限制在中歐:守德國的邊境',F.length>0&&F.every(i=>mzFr(i,'中歐')),L.map(A=>A.front&&A.front.tgt));
 const O=N.armies.filter(A=>A.mar===c.id);ok('其他集團軍照常分配',O.some(A=>A.front),O.map(A=>A.front&&A.front.tgt));
 N.mz={[a.id]:{z:'北非',lock:1}};autoDefense(N);ok('戰區沒有前線:留在原地',L.every(A=>!A.front&&A.reserve));ok('不會被抽去駐守',!occGuardPool(N).some(u=>L.some(A=>A.id===u.army)));N.mz[a.id].lock=0;ok('取消後可以抽調',occGuardPool(N).some(u=>L.some(A=>A.id===u.army)));autoDefense(N);ok('取消後照常分配',L.some(A=>A.front));
 for(let k=0;k<20;k++)step();ok('推進 20 天元帥不變',L.filter(A=>N.armies.includes(A)).every(A=>A.mar===a.id));
 N.mz={[a.id]:{z:'中歐',lock:1}};a.gone=true;p2Handover(N,a,'測試');const nw2=L.map(A=>A.mar);ok('元帥離職:接手的人沿用戰區',!L.some(A=>A.mar===a.id)&&(nw2.every(x=>x==null)||nw2.some(x=>x!=null&&N.mz[x]&&N.mz[x].z==='中歐')),[nw2,N.mz]);a.gone=false;L.forEach(A=>{A.mar=a.id;delete A._hm});N.mz={[a.id]:{z:'中歐',lock:1}};
 UI.tab='army';renderPane(true);const pn=document.getElementById('pane');ok('陸軍頁照元帥分組',pn.querySelectorAll('.mzh').length>=2&&pn.textContent.includes('負責戰區'),pn.querySelectorAll('.mzh').length);pn.querySelector('[data-act="mzsel"]').click();ok('一鍵全選',UI.units.length>=20,UI.units.length);
 const s=pn.querySelector('[data-mz]');s.value='南歐';s.dispatchEvent(new Event('change',{bubbles:true}));ok('選戰區會記住並限制',Object.values(N.mz).some(m=>m.z==='南歐'&&m.lock));UI.units=[];renderPane(true);return R});console.log(R.join('\n'));
if(process.argv[2]){await p.evaluate(()=>document.querySelector('.mzh').scrollIntoView());await p.waitForTimeout(300);const bb=await(await p.$('.mzh')).boundingBox();await p.screenshot({path:process.argv[2],clip:{x:bb.x-10,y:Math.max(0,bb.y-5),width:bb.width+20,height:420}})}
if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,600));process.exit(1)})
