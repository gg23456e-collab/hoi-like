// 0.48.2:戰鬥機上限與支援盟軍、首都閒置師分散、參戰後援助被侵略的國家
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(async()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));window.ask=()=>{};window.showEvent=()=>{};
 newGame('USA',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 const E=N_('ENG'),K=N_('CHI');
 // 援助:英國和德國交戰、中國遭日本攻擊
 declareWar('JAP','CHI');declareWar('GER','ENG');
 ok('英國在打仗,仍可援助被日本攻擊的中國',E.war.includes('GER')&&!E.war.includes('JAP')&&aidOK('ENG','CHI'),[E.war,aidWhy(E,K)]);
 window.CAPT='oldvic';ok('關掉新規則就不行',!aidOK('ENG','CHI'));window.CAPT='';
 ok('不能援助侵略的一方',!aidOK('ENG','JAP'),aidWhy(E,N_('JAP')));
 // 首都分散
 const S0=N_('SOV');S0.ai=true;const c=S0.capital;const free=S.units.filter(u=>u.tag==='SOV'&&!u.sea).slice(0,24);for(const u of free){u.p=c;u.path=[];u.hg=null;u.og=null;u.gar=0;u.att=null}rebuildIndex();
 const n0=(S.at[c]||[]).filter(u=>u.tag==='SOV'&&!u.path.length).length;S0._cspT=0;capSpread(S0);ok('剛到首都的師不派走',free.every(u=>!u.path.length));for(let i=0;i<9;i++){S.day+=7;S0._cspT=0;if(i<8){capSpread(S0);if(i<7&&free.some(u=>u.path.length))R.push('錯 不到 60 天就派走 '+i*7)}}for(const u of free)u.path=[];S0._cspT=0;capSpread(S0);const mv=free.filter(u=>u.path.length),n1=(S.at[c]||[]).filter(u=>u.tag==='SOV'&&!u.path.length).length;
 ok('首都閒置師往外派(一次最多 6 個)',mv.length>0&&mv.length<=6&&n1<n0,[n0,n1,mv.map(u=>pname(u.path[u.path.length-1]))]);
 for(let i=0;i<20;i++){S0._cspT=0;capSpread(S0)}const n2=(S.at[c]||[]).filter(u=>u.tag==='SOV'&&!u.path.length&&u.hg==null).length;ok('首都至少留 4 個',n2>=4,n2);
 S0.ai=false;for(const u of free)u.path=[];S0._cspT=0;capSpread(S0);ok('玩家的師不會被移動',free.every(u=>!u.path.length));S0.ai=true;
 // 戰鬥機
 const J=N_('JAP');J.stock.ftr=2000;K.stock.ftr=20;K.stock.cas=K.stock.bmb=0;aiAir(K);aiAir(J);const sum=W=>Object.values(W).reduce((a,w)=>a+(w.ftr||0),0);
 const a=sum(J.wing);window.CAPT='oldftr';aiAir(J);const o=sum(J.wing);window.CAPT='';ok('飛機總數不變(只差捨去)',a<=2000&&a>1980&&o<=2000,[a,o]);
 aiAir(J);const hm=Object.entries(J.wing).filter(([z])=>J.airWhy[z]&&J.airWhy[z].home).reduce((s,[z,w])=>s+w.ftr,0);ok('敵機很少時多數留在後方',hm>a*.5,[Math.round(hm),a]);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
