// 守住南京之後(0.48)。用法:H=.../tests/sim/h.js APP=.../app node tests/nanjing.js [截圖路徑]
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const R=[],ok=(c,t)=>R.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 const ng=()=>{newGame('CHI',{exp:true});UI.started=true;const s=document.getElementById('start');if(s)s.hidden=true;rebuildIndex();refreshAll();computeSupply();computeAir();return N_('CHI')};
 const F=id=>focusById('CHI',id),nj=provByCity('南京'),war=(N,d)=>{declareWar('JAP','CHI',{force:true});S.warStart['CHI-JAP']=S.day-d};
 const fin=(N,id)=>{const f=F(id);f[7](N);N.focus.done.push(id);N._m=null};
 let N=ng();N.focus=N.focus||{cur:null,prog:0,done:[]};ok(!focusAvail(N,F('chi_nanjing')),'沒開戰不能選');war(N,364);ok(!focusAvail(N,F('chi_nanjing')),'開戰 364 天不能選');S.warStart['CHI-JAP']=S.day-365;ok(focusAvail(N,F('chi_nanjing')),'開戰 365 天可以選');ok(focusAvail(N,F('chi_cq')),'也還能選重慶');ok(focusDays(F('chi_nanjing'),N)===focusDays(F('chi_cq'),N),'天數和重慶相同:'+focusDays(F('chi_nanjing'),N));
 S.prov[nj].capD=S.day-100;ok(!focusAvail(N,F('chi_nanjing')),'曾經失守又收復:不能選');S.prov[nj].capD=null;
 const w0=N.ws,w1=mods(N).will||0,s1=mods(N).stab||0;fin(N,'chi_nanjing');ok(Math.abs(N.ws-w0-.1)<1e-9||N.ws===1,'戰爭支持 '+w0.toFixed(2)+' → '+N.ws.toFixed(2));ok(hasSpirit(N,'chi_nanjing')&&Math.abs(mods(N).will-w1-.1)<1e-9&&Math.abs((mods(N).stab||0)-s1-.1)<1e-9,'抗戰意志 +10%、穩定度 +10%');
 ok(!focusAvail(N,F('chi_cq')),'選了以後重慶鎖定');declareWar('JAP','ENG',{force:true});ok(focusAvail(N,F('chi_cairo')),'開羅會議能選');{const o=focusOpt(F('cl_war'));ok(!o.cond||o.cond(),'持久抗戰能直接進')}
 for(let i=0;i<3;i++)step();ok(hasSpirit(N,'chi_nanjing'),'南京還在:精神留著');S.prov[nj].c='JAP';const b0=N.stab,b1=mods(N).stab||0;spiritDay(N);N._m=null;ok(!hasSpirit(N,'chi_nanjing')&&Math.abs(b0-N.stab-.1)<1e-9&&Math.abs(b1-(mods(N).stab||0)-.1)<1e-9,'南京失守:精神消失,穩定度再 −10%');const b2=N.stab;spiritDay(N);ok(N.stab===b2,'只扣一次');S.prov[nj].c='CHI';spiritDay(N);ok(!hasSpirit(N,'chi_nanjing'),'收復後不會自己回來');
 N=ng();war(N,400);S.prov[nj].c='JAP';const c0=N.stab;fin(N,'chi_nanjing');spiritDay(N);ok(!hasSpirit(N,'chi_nanjing')&&N.stab===c0,'進行中失守:沒有精神,也不扣穩定度');
 N=ng();war(N,400);fin(N,'chi_cq');ok(!focusAvail(N,F('chi_nanjing')),'選了重慶,守住南京鎖定');
 N=ng();war(N,400);S.player='JAP';N.focus.cur=null;const all=focusList('CHI').filter(f=>!['chi_nanjing'].includes(f[0])&&!focusOpt(f).alt);let bad=0;for(let i=0;i<200;i++){N.focus.cur=null;aiFocus(N);if(N.focus.cur==='chi_nanjing')bad++;if(!N.focus.cur)break;N.focus.done.push(N.focus.cur)}ok(!bad&&N.focus.done.includes('chi_cq'),'電腦會選重慶,不選守住南京('+N.focus.done.length+' 個國策)');
 N=ng();war(N,400);N.focus={cur:null,prog:0,done:['chi_newlife']};return R.join('\n')}));
await p.evaluate(()=>{document.querySelectorAll('.tab,[data-tab]')[0].click()});await p.waitForTimeout(300);await p.evaluate(()=>{const b=document.querySelector('[data-act="focus"]');if(b)b.click()});await p.waitForTimeout(300);if(process.argv[2]){const e=await p.$('#f_chi_nanjing');if(e){await e.scrollIntoViewIfNeeded();await e.hover()}await p.screenshot({path:process.argv[2]})}
await b.close();console.log('errs',JSON.stringify(er))})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
