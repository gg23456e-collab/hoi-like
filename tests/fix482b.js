// 0.48.2:南進與中國國策的條件、戰鬥機戰況倍數
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(async()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));let Q=[];window.showEvent=(t,ti,tx,o)=>Q.push([t,ti,tx,o]);
 newGame('CHI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 let K=N_('CHI');const F=id=>FOCUS2.CHI().find(f=>f.id===id),av=id=>F(id).avail.f(K);const G=['chi_survival','chi_reloc','chi_guerrilla','chi_league','chi_burma'];
 ok('和平時都不能點',G.every(i=>!av(i)));S.wt=45;ok('緊張度 45% 只開放滇緬公路',G.filter(av).join()==='chi_burma');S.wt=10;
 declareWar('SOV','CHI');ok('和蘇聯交戰五個都能點',G.every(av));ok('美援要滿 365 天',!av('chi_usaid'));S.day+=365;const U=N_('USA');U.spirits=U.spirits.filter(s=>s.id!=='usa_neutral');ok('滿 365 天可以點美援',av('chi_usaid'));
 ok('蘇聯軍援仍只看日本',!av('chi_sov'));Q=[];chiLeague(K);ok('申訴譴責蘇聯',hasSpirit(N_('SOV'),'jap_condemn')&&!hasSpirit(N_('JAP'),'jap_condemn'));
 declareWar('JAP','CHI');ok('和日本交戰時對象是日本',chiFoe(K)==='JAP');chiLeague(K);ok('譴責日本',hasSpirit(N_('JAP'),'jap_condemn'));
 const ev=EVENTS.find(e=>e.id==='indo1');newGame('JAP',{exp:true});rebuildIndex();const J=N_('JAP');K=N_('CHI');S.nations.VIC={...N_('FRA'),tag:'VIC',alive:true};ok('沒和中國交戰也能進駐北部',DECISIONS.jap_indo_n.avail.f(J)&&ev.cond());
 // 戰況
 const E=(S.prov.findIndex((q,i)=>i<NL&&q.c==='CHI'));const z=PAZ[E];const go=(r,days)=>{J.abt=undefined;K.abt=undefined;for(let i=0;i<days;i++){S.battles=[{E,at:'JAP',dt:'CHI',r,nAall:8,nDall:6,us:[],ds:[]}];airBatDay()}return[airBatF(J,z),airBatF(K,z)]};
 ok('勢均力敵:雙方 ×1.5',go(1,10).join()==='1.5,1.5',go(1,10));ok('攻方穩贏:攻 ×0.7、守 ×1.5',go(3,10).join()==='0.7,1.5');ok('進攻沒希望:攻不加、守 ×0.7',go(.3,10).join()==='1,0.7',go(.3,10));
 go(3,20);S.battles=[{E,at:'JAP',dt:'CHI',r:1,nAall:8,nDall:6,us:[],ds:[]}];airBatDay();ok('只有一天變化,倍數不跳',airBatF(J,z)===.7);
 S.battles=[];for(let i=0;i<40;i++)airBatDay();ok('沒戰鬥後紀錄清掉',!J.abt&&!K.abt);
 const t0=performance.now();for(let i=0;i<20;i++)airCoreZ('CHI');ok('計算夠快',performance.now()-t0<400,Math.round(performance.now()-t0));
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
