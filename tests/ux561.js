// 只留沒有命令的師、上不了船的提醒(H=… APP=… node tests/ux561.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};newGame('GER',{exp:true});UI.started=true;computeSupply();rebuildIndex();refreshAll();computeAir();const N=N_('GER');
 const by={};for(const u of S.units)if(u.tag==='GER'&&!u.sea)(by[u.p]=by[u.p]||[]).push(u);const p0=+Object.keys(by).sort((a,b)=>by[b].length-by[a].length)[0],us=by[p0],d=NB[p0].find(q=>q<NL&&S.prov[q].c==='GER'),d2=NB[p0].filter(q=>q<NL&&S.prov[q].c==='GER')[1];for(const u of us)u.path=[];
 UI.units=us.slice();renderSel();const H=()=>document.documentElement.innerHTML;ok('都沒有命令:不顯示',!H().includes('data-act="selfree"'));
 orderUnits(us.slice(0,2),d);UI.units=us.slice();renderSel();ok('有的已有命令:寫出師數和目的地',H().includes('其中 2 師已經有命令')&&H().includes(pname(d)),us.length);
 document.querySelector('[data-act="selfree"]').click();ok('只留沒有命令的',UI.units.length===us.length-2&&UI.units.every(u=>!u.path.length),UI.units.length);
 orderUnits(UI.units,d2);ok('第一道命令沒被改掉',us.slice(0,2).every(u=>u.path[u.path.length-1]===d));UI.units=us.slice();renderSel();ok('全部都有命令:不顯示',!H().includes('data-act="selfree"'));
 const port=[...Array(NL).keys()].find(q=>P[q].s.length&&S.prov[q].c==='GER'),u=us[0];u.p=port;u.path=[];u.att=null;const far=[...Array(NL).keys()].find(q=>P[q].s.length&&S.prov[q].c==='JAP');u.ths={port,dst:far};rebuildIndex();embarkTick();
 const t=todoItems(N).filter(x=>x[0]==='emb');ok('上不了船:出現在提醒,寫出原因',t.length===1&&t[0][1].includes(pname(port))&&t[0][1].includes(pname(far)),t.map(x=>x[1]));
 UI.units=[];UI.todoAll=true;renderTop();const b=document.querySelector('[data-todo="emb"]');if(b)b.click();ok('點提醒就選取那些師',!!b&&UI.units.length===1&&UI.units[0]===u);
 const ap=JSON.parse(JSON.stringify(S.embF));ok('可以存檔',ap.length===1);u.path=[NB[port].find(q=>q<NL)];ok('有新命令就不再提醒',!todoItems(N).some(x=>x[0]==='emb'));embClean();ok('紀錄自動清掉',!S.embF);
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
