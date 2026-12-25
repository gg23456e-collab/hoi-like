/* 開戰前先集結:電腦日本在盧溝橋事變前 40 天開始準備,玩家日本不會;準備目標旁邊的省份比重 3 倍 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);await p.waitForFunction(()=>document.getElementById('verb').textContent!=='v?',{timeout:20000}).catch(()=>{});console.log(await p.evaluate(()=>{window.showEvent=()=>{};window.ask=()=>{};const o=[],ok=(n,c,x)=>o.push((c?'OK   ':'FAIL ')+n+(x!=null?' | '+x:''));
 const ng=(t,d)=>{newGame(t,{exp:true});rebuildIndex();computeSupply();computeAir();S.day=d;return N_('JAP')},d0=dayOf(1937,7,7);let J;
 J=ng('SWI',d0-41);runEvents();ok('41 天前還沒準備',!J.plan);
 S.day=d0-40;runEvents();ok('40 天前開始準備',J.plan&&J.plan.t==='CHI');
 S.fired.marco=true;S.day=d0+1;runEvents();ok('就地解決後取消',!J.plan);
 J=ng('JAP',d0-20);runEvents();ok('玩家日本不受影響',!J.plan);
 J=ng('SWI',d0-20);J.altPeace=1;runEvents();ok('和平派內閣不準備',!J.plan,eventBlocked('marco'));
 const cd=provByCity('承德'),cnt=pl=>{J=ng('SWI',d0-20);if(pl)J.plan={t:'CHI',d:S.day};const m=S.units.filter(u=>u.tag==='JAP'&&!u.sea&&u.hg==null),bd=new Set();for(let i=0;i<NL;i++)if(['JAP','MAN'].includes(S.prov[i].c)&&NB[i].some(q=>q<NL&&S.prov[q].c==='CHI'))bd.add(i);
  aiPeacetime(J,m,u=>!u.path.length&&u.att==null&&!u.sea);return m.filter(u=>bd.has(u.path.length?u.path[u.path.length-1]:u.p)).length};
 const a=cnt(0),b1=cnt(1);ok('準備時中國邊境的師變多',b1>a,a+'→'+b1);
 return o.join('\n')}).catch(e=>String(e).slice(0,700)));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
