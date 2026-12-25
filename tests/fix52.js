/* 0.51:版本混檔、義大利換邊後不打希臘、美國動員國策、海運中的師算進動員率 */
const {open}=require(process.env.H||'./sim/h.js');const fs=require('fs'),path=require('path');const A=process.env.APP||path.join(__dirname,'../app');
(async()=>{let {b,p}=await open(692);const wait=()=>p.waitForFunction(()=>document.getElementById('verb').textContent!=='v?',{timeout:20000}).catch(()=>{});await wait();
 const h=fs.readFileSync(A+'/index.html','utf8'),v=await p.evaluate(()=>VERSION),ss=[...h.matchAll(/src="js\/[^"]+"/g)].map(m=>m[0]);
 const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!=null?' | '+x:''));ok('每個程式檔都帶目前版本號',ss.length>40&&ss.every(x=>x.endsWith('?v='+v+'"')),ss.length);ok('版本相同:正常啟動',await p.evaluate(()=>!!document.getElementById('verb').textContent.includes(VERSION)&&!document.getElementById('stalebtn')));
 console.log(await p.evaluate(()=>{window.showEvent=()=>{};aiWarWorth=()=>true;/* 只測事件條件,不測電腦覺得划不划算 */const o=[],ok=(n,c,x)=>o.push((c?'OK   ':'FAIL ')+n+(x!=null?' | '+x:''));
  const ng=t=>{newGame(t,{exp:true});rebuildIndex();computeSupply();computeAir()};
  const grc=f=>{ng('SWI');S.day=dayOf(1939,11,8);declareWar('ITA','ENG',{force:true});rebuildIndex();S.evReq={grc:S.day};f(N_('ITA'));runEvents();return atWar('ITA','GRE')};
  ok('沒換政府:照舊進攻希臘',grc(()=>{}));ok('大議會罷黜後不進攻',!grc(()=>{S.fired.itaDepose=true}));ok('決議停戰後不進攻',!grc(I=>{I.itaOut=1}));ok('加入同盟國後不進攻',!grc(I=>{I.fac='AL'}));ok('東非總督府不影響',grc(I=>{I.itaGov=1}));
  ng('USA');const U=N_('USA'),fo=id=>FOCUS2.USA().find(f=>f.id===id).avail.f(U);for(const id of['u_draft','u_arsenal']){const a=fo(id);declareWar('USA','JAP',{force:true});ok(id+' 和日本開戰後可推行',!a&&fo(id));N_('USA').war=[];N_('JAP').war=[]}
  const m0=mobInfo(U).sol,u=S.units.find(u=>u.tag==='USA');u.sea={};ok('上船後動員率不變',Math.abs(mobInfo(U).sol-m0)<1e-6);return o.join('\n')}).catch(e=>'FAIL '+String(e).slice(0,500)));
 console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));
 for(const[n,w]of[['線上已是新版','x'],['網頁和程式檔不同','y']]){const q=await b.newPage();await q.route('http://app.local/**',async r=>{const u=new URL(r.request().url());let f=A+(u.pathname==='/'?'/index.html':u.pathname),t=fs.readFileSync(f);if(u.pathname.endsWith('.html')&&w==='x'||u.pathname==='/'&&w==='y')t=String(t).replace(/PAGE_V='[^']*'/,"PAGE_V='9.9.9'");r.fulfill({status:200,contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':'text/html',body:t})});
  await q.goto('http://app.local/');const s=await q.waitForSelector('#stalebtn',{timeout:15000}).then(()=>true,()=>false);ok(n+':擋住並提示',s&&await q.evaluate(()=>typeof S==='undefined'||!S));if(process.env.SHOT&&w==='x')await q.screenshot({path:process.env.SHOT});await q.close()}
 await b.close()})()
