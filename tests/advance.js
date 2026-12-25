// 推進疲勞(H=… APP=… node tests/advance.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('GER',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','POL',{force:true});
 const u=S.units.find(x=>x.tag==='GER'&&!x.sea&&x.type==='inf');u.path=[];u.att=null;const m=mods(N_('GER'));const rec=n=>{u.adv=n;return +(orgRec(u,m)).toFixed(6)};const b0=rec(0);
 ok('0~7 省的恢復倍率',JSON.stringify([0,1,2,3,4,5,6,7].map(n=>Math.round(rec(n)/b0*100)))==='[100,100,100,85,70,55,40,40]',[0,1,2,3,4,5,6,7].map(n=>Math.round(rec(n)/b0*100)));
 const pw=n=>{u.adv=n;return unitPow(u,u.p,true)};ok('不扣戰力',pw(0)===pw(6),1);window.CAPT='oldadv';ok('可以關閉',rec(6)===b0&&!advProv('GER',N_('POL').capital),1);window.CAPT='';
 const w=N_('POL').capital,own=N_('GER').capital;ok('敵國的省算',advProv('GER',w),pname(w));ok('自己的省不算',!advProv('GER',own),1);
 S.prov[own].c='POL';ok('收復自己的土地不算',!advProv('GER',own),1);S.prov[own].c='GER';
 /* 走進去 */const a=[...Array(NL).keys()].find(i=>S.prov[i].c==='GER'&&NB[i].some(q=>q<NL&&S.prov[q].c==='POL')),t=NB[a].find(q=>q<NL&&S.prov[q].c==='POL');for(const x of (S.at[t]||[]))x.p=w;
 const us=S.units.filter(x=>x.tag==='GER'&&!x.sea&&x.type==='inf').slice(0,3);for(const x of us){x.p=a;x.path=[t];x.att=null;x.prog=99;x.adv=0;x.org=1}rebuildIndex();moveUnits();ok('一起走進去的師都算 1 省',us.every(x=>x.p===t&&x.adv===1),us.map(x=>x.adv));
 for(const x of us){x.p=a;x.path=[];x.adv=1}S.prov[t].c='POL';S.prov[t].capD=null;rebuildIndex();advanceInto(t,us);ok('打贏後跟進也算',us.every(x=>x.p===t&&x.adv===2),us.map(x=>x.adv));
 const x=us[0];x.adv=6;x.advR=0;x.path=[];x.att=null;for(let i=0;i<8;i++)advRest(x);ok('休整 8 天減 1 省',x.adv===5,x.adv);x.att=w;for(let i=0;i<20;i++)advRest(x);ok('進攻時不減',x.adv===5,x.adv);x.att=null;ok('畫面天數',advDays(x)===40,advDays(x));for(let i=0;i<40;i++)advRest(x);ok('48 天全消',x.adv===0,x.adv);
 u.adv=5;u.advR=0;u.org=.5;u.str=1;UI.units=[u];UI.selMore=false;renderSel();const h0=document.getElementById('selbar').textContent;ok('主面板直接看得到',/連續推進 5 省:恢復 −45%/.test(h0),h0.match(/連續推進.{0,20}/)?.[0]);UI.selMore=true;renderSel();const h=document.getElementById('selbar').textContent;ok('部隊狀況寫出來',/連續推進 5 省,組織恢復 −45%/.test(h)&&/約 24 天後/.test(h),h.match(/連續推進.{0,50}/)?.[0]);ok('存檔記得',JSON.parse(serialize()).units.some(x=>x.adv===5),1);
 for(let i=0;i<20;i++)step();ok('照常推進',true,S.units.filter(x=>x.tag==='GER'&&x.adv).length);document.getElementById('start').hidden=true;u.adv=5;UI.units=[u];UI.selMore=false;renderSel();return R});if(process.argv[2]){await p.setViewportSize({width:1280,height:760});await p.waitForTimeout(400);await p.screenshot({path:process.argv[2]})}
console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
