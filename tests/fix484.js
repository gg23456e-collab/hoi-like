// 0.48.4 小修正(H=… APP=… node tests/fix484.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(3);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('USA',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();const J=N_('JAP'),F=N_('FRA'),U=N_('USA');
 p2LeaderCheck(J);p2LeaderCheck(F);ok('開局領袖',J.leader==='岡田啟介'&&F.leader==='賴伐爾',[J.leader,J.ltr,F.leader,F.ltr]);
 const lv=p2Adv('FRA').find(a=>a.id==='FRA_laval');ok('總理不能同時當顧問',p2AdvState(F,lv)==='hidden',p2AdvState(F,lv));
 const ff=focusList('USA').find(x=>x[0]==='u_fdr');ok('羅斯福連任開局不能推',!focusAvail(U,ff),0);
 S.day=dayOf(1936,1,24);p2LeaderCheck(F);ok('1/24 薩羅',F.leader==='薩羅'&&p2AdvState(F,lv)!=='hidden',F.leader);
 S.day=dayOf(1936,3,9);p2LeaderCheck(J);ok('3/9 廣田',J.leader==='廣田弘毅',J.leader);
 S.day=dayOf(1936,10,1);ok('10/1 起可以推',focusAvail(U,ff),dstr(S.day));
 const ic=focusOpt(focusList('ITA').find(x=>x[0]==='il_council'));ok('大議會不標非歷史,但電腦仍不會自己推',ic.alt&&ic.hh,[ic.alt,ic.hh]);
 const rm={n:'埃爾溫·隆美爾'};ok('沙漠之狐只有隆美爾',gtN(rm,'desert')==='沙漠之狐'&&gtN({n:'伯納德·蒙哥馬利'},'desert')==='沙漠作戰',0);
 return R});console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
