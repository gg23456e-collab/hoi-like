// 陶德曼調停:談成才有代價,談不成不加不減。用法:H=<repo>/tests/sim/h.js APP=<repo>/app node tests/tr.js
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(1);p.setDefaultTimeout(0);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);let pick=0,seen=[];window.ask=(t,ti,tx,o)=>{seen.push(ti+':'+tx);(o[pick]||o[0])[1]()};window.showEvent=(t,ti,tx,o)=>{seen.push(ti+':'+tx);(o[pick]||o[0])[1]()};
 const ng=me=>{newGame(me,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();N_('JAP').war.push('CHI');N_('CHI').war.push('JAP');S.warStart[pnKey('JAP','CHI')]=S.day;pnS();seen=[]};
 const v=()=>['JAP','CHI'].flatMap(t=>[N_(t).ws,N_(t).stab]),d=(a,c)=>a.map((x,i)=>Math.round((c[i]-x)*100)).join();
 for(const k of['restore','keep']){ng('CHI');pick=1;let a=v();trOffer(k);ok(d(a,v())==='0,0,0,0'&&S.pn.tr==='no'&&atWar('JAP','CHI'),k+' 拒絕:'+d(a,v()));
  ng('CHI');pick=0;a=v();trOffer(k);const w=k==='restore'?'-5,-3,-20,-10':'0,0,-20,-10';ok(d(a,v())===w&&!atWar('JAP','CHI'),k+' 接受:'+d(a,v()))}
 ng('JAP');{const a=v();trShut();ok(d(a,v())==='0,0,0,0'&&pnBar('JAP','CHI')===365,'中止:'+d(a,v())+' 禁談 '+pnBar('JAP','CHI')+' 天')}
 for(const[id,k]of[['traut1',2],['traut2',1]]){ng('JAP');pick=k;const a=v();EXP_EVENTS.find(e=>e.id===id).run();ok(d(a,v())==='0,0,0,0'&&S.pn.tr==='end',id+' 玩家中止');out.push(seen.join('\n'))}
 ng('CHI');pick=1;trOffer('restore');out.push(seen.join('\n'));ok(!/undefined|NaN/.test(out.join()),'文字完整');return out.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
