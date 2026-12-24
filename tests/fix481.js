// 0.48.1:每省留守預設 1、和談視窗預告還給原主的省份。用法:H=.../tests/sim/h.js APP=.../app node tests/fix481.js [截圖路徑]
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const R=[],ok=(c,t)=>R.push((c?'過 ':'錯 ')+t);const ask0=window.ask;window.ask=()=>{};const se=window.showEvent;window.showEvent=()=>{};
 const ng=t=>{newGame(t,{exp:true});UI.started=true;const s=document.getElementById('start');if(s)s.hidden=true;rebuildIndex();refreshAll();computeSupply();computeAir();return N_(t)};
 /* 留守 */let N=ng('GER');const A=newArmy(N,[]);ok(armyKeep(N,A)===1,'玩家沒設定過:1');A.keep=0;ok(armyKeep(N,A)===0,'設成 0 不變');A.keep=3;ok(armyKeep(N,A)===3,'設成 3 不變');A.keep=true;ok(armyKeep(N,A)===1,'舊存檔的 true:1');organize(N);ok(N.armies.includes(A),'舊存檔手動編成的集團軍保留');delete A.keep;A.stay=true;organize(N);ok(N.armies.includes(A),'新的手動集團軍保留(留守設 0 也不會消失)');A.keep=0;organize(N);ok(N.armies.includes(A),'留守 0 仍保留');ok(armyKeep(N_('FRA'),{})===0,'電腦照舊 0');
 /* 進攻:德國打波蘭,只用一個省份 */
 const run=(n,keep)=>{N=ng('GER');declareWar('GER','POL',{force:true,silent:true});let q=-1,e=-1;for(let i=0;i<NL&&q<0;i++)if(S.prov[i].c==='GER'&&P[i].lon<18.5)for(const y of NB[i])if(y<NL&&S.prov[y].c==='POL'&&PT[y]==='plains'){q=i;e=y;break}
  if(q<0)for(let i=0;i<NL&&q<0;i++)if(S.prov[i].c==='GER'&&P[i].lon<18.5)for(const y of NB[i])if(y<NL&&S.prov[y].c==='POL'){q=i;e=y;break}
  S.units=S.units.filter(u=>u.tag!=='GER'&&u.tag!=='POL');N.armies=[];const L=[];for(let i=0;i<n;i++)L.push(addUnit('GER','inf',q,1,1));rebuildIndex();refreshAll();computeSupply();const A=newArmy(N,L);if(keep!=null)A.keep=keep;A.front={tgt:'POL'};A.obj=e;A.mode='man';for(let i=0;i<3;i++){for(const u of L){if(u.att==null){u.org=1;u.path=[]}}armyPlanTick(N,A)}return{A,L,att:L.filter(u=>u.att!=null||u.path.length&&u.path[u.path.length-1]===e).length}};
 if(typeof armyPlanTick!=='function')R.push('沒有 armyPlanTick:'+Object.keys(window).filter(k=>/army|plan/i.test(k)).join());else{let r=run(3);ok(r.att===2,'3 師預設:2 師進攻、1 師留守('+r.att+')');r=run(3,0);ok(r.att===3,'設 0:3 師都進攻('+r.att+')');r=run(1);ok(r.att===0&&r.A._why&&r.A._why.kept>0,'只有 1 師:不進攻,而且記下原因 '+JSON.stringify(r.A._why))}
 /* 還給原主:日本吞併荷屬東印度後和美國打 */
 N=ng('USA');const ps=[];for(let i=0;i<NL&&ps.length<4;i++)if(P[i].tag==='NET'&&P[i].lon>90)ps.push(i);for(const i of ps){S.prov[i].o='JAP';S.prov[i].c='JAP'}declareWar('JAP','USA',{force:true,silent:true});S.prov[ps[0]].c='USA';const t=pnBackTxt('USA','JAP');ok(new RegExp('荷蘭 '+ps.length+' 省').test(t)&&/現在佔著 1 省/.test(t),t);
 const pred=[];for(let i=0;i<NL;i++){const X=confBackTo('JAP',i,'USA');if(X)pred.push([i,X])}
 let got='';window.showEvent=(a,b2,c,d,v)=>{got=(v&&v.html||'')+c};pnOffer('JAP','USA','keep');ok(/不會在和會拍賣/.test(got)&&/荷蘭/.test(got),'電腦提議的視窗有寫');window.showEvent=()=>{};
 capitulate('JAP','USA');ok(pred.length>=ps.length&&pred.every(([i,X])=>S.prov[i].o===X&&S.prov[i].c===X),'真的投降時,預告的 '+pred.length+' 省都還給原主');
 N=ng('USA');declareWar('JAP','USA',{force:true,silent:true});ok(!/荷蘭/.test(pnBackTxt('USA','JAP')),'沒有這種省份時不提荷蘭:'+(pnBackTxt('USA','JAP')||'(空)'));
 for(const i of ps){S.prov[i].o='JAP';S.prov[i].c='JAP'}for(const y of N.war.slice())if(y!=='JAP')makePeace('USA',y);refreshAll();window.ask=ask0;window.showEvent=se;pnOffer('JAP','USA','keep');return R.join('\n')}));
await p.waitForTimeout(500);if(process.argv[2]){await p.waitForTimeout(6000);await p.screenshot({path:process.argv[2]})}
console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
