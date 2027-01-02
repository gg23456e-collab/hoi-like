// 志願軍走和送裝備相同的路線(H=… APP=… node tests/part1030.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.ask=(t,ti,tx,o,d)=>{try{(o[d||0]||o[0])[1]()}catch(e){}};window.autoPauseHit=()=>{};window.askYes=m=>{window._m=m;return Promise.resolve(true)};
 const start=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir()},vs=(f,t)=>S.units.filter(u=>u.vol===f&&u.tag===t).length,noSea=t=>{for(let i=0;i<NL;i++)if(S.prov[i].c===t&&P[i].s.length)S.prov[i].c='BUL'};
 start('ROM');declareWar('JAP','CHI',{force:true});const r=aidRoute('ROM','CHI');ok('有港口時有路線',r.days>=20,r);
 ok('派得出去,當天還沒到',volunteers('ROM','CHI',2)===true&&vs('ROM','CHI')===0&&volWait('ROM','CHI').length===2);ok('上限連路上的一起算',volunteers('ROM','CHI',9)===true&&volWait('ROM').length===4&&typeof volunteers('ROM','CHI',1)==='string');
 ok('外交頁寫在路上',volHTML('CHI').includes('4 個師在路上'),volHTML('CHI'));{applySaveText(JSON.stringify(S));ok('存檔讀檔後還在路上',volWait('ROM','CHI').length===4)}
 for(let i=0;i<r.days-1;i++)step();ok('前一天還沒到',vs('ROM','CHI')===0);step();step();ok('時間到就抵達',vs('ROM','CHI')===4&&!volWait('ROM').length,[vs('ROM','CHI')]);
 /* 路斷了 */
 start('ROM');declareWar('JAP','CHI',{force:true});volunteers('ROM','CHI',2);noSea('ROM');refreshAll();for(const u of S.units)if(u.volGo)u.volGo.arr=S.day+1;step();step();ok('抵達那天路斷了:留在國內',vs('ROM','CHI')===0&&!volWait('ROM').length);
 const w=volunteers('ROM','CHI',2);ok('內陸又沒有友方港口:派不出去,寫原因',typeof w==='string'&&w.includes('到不了'),w);
 UI.dipSel='CHI';UI.tab='dip';renderPane(true);{const x=document.getElementById('pane').innerHTML;ok('按鈕變灰並寫原因',x.includes('志願軍到不了')&&!x.includes('data-act="vol"'))}
 /* 停戰 */
 start('ROM');declareWar('JAP','CHI',{force:true});volunteers('ROM','CHI',2);N_('CHI').war=[];N_('JAP').war=[];for(const u of S.units)if(u.volGo)u.volGo.arr=S.day;volGoDay();ok('對方停戰:不成行',vs('ROM','CHI')===0&&!volWait('ROM').length);
 /* 西班牙內戰照樣派 */
 start('ROM');for(let i=0;i<300;i++)step();ok('電腦在西班牙內戰派得到',S.units.filter(u=>u.vol).length>=3,S.units.filter(u=>u.vol).map(u=>u.vol+'>'+u.tag));
 /* 舊規則 */
 start('ROM');window.CAPT='oldvolrt';declareWar('JAP','CHI',{force:true});volunteers('ROM','CHI',2);ok('關掉規則:當天到',vs('ROM','CHI')===2);window.CAPT=undefined;
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
