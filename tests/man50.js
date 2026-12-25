/* 0.50:手動命令一直有效,可以從集團軍卡片全部交還 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);await p.waitForFunction(()=>document.getElementById('verb').textContent!=='v?',{timeout:20000}).catch(()=>{});console.log(await p.evaluate(()=>{window.showEvent=()=>{};const o=[],bt=document.getElementById('verb').textContent,ok=(n,c,x)=>o.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));const c=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i};
 const ng=t=>{newGame(t,{exp:true});rebuildIndex();computeSupply();computeAir();return N_(t)};
 let N;
 /* 手動 */N=ng('FRA');declareWar('GER','FRA',{force:true});rebuildIndex();const A=N.armies.slice().sort((a,b)=>armyUnits(N,b).length-armyUnits(N,a).length)[0];A.front={tgt:'GER'};A.obj=null;const u=armyUnits(N,A)[0],d=c('里昂');UI_.units=[u];const r=orderUnits([u],d);markManual([u]);for(let i=0;i<40&&u.path.length;i++)step();const at=u.p;N.autoDef=false;A.obj=c('薩爾布呂肯');for(let i=0;i<8;i++)step();ok('換目標後手動的師不被拉走',r.ok===1&&at===d&&u.man&&u.p===d,pname(u.p)+' man '+u.man);
 UI_.tab='army';UI_.started=true;renderPane(true);const x=document.querySelector(`#pane [data-act="unmana"][data-k="${A.id}"]`);if(x)x.click();ok('集團軍卡片可以全部交還',!!x&&!u.man,x?`man ${u.man} path ${u.path.length} att ${u.att} kp ${u.kp} spA ${u.spA}`:'沒有按鈕 '+N.armies.some(a=>a.id===A.id)+' '+u.army+' '+(document.querySelector('#pane')||{innerText:''}).innerText.slice(0,300));
 return o.join('\n')}).catch(e=>String(e).slice(0,700)));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()

