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
 // ---- 美國報告七項 ----
 const ng=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir()};const core=t=>[...Array(NL).keys()].filter(i=>P[i].tag===t);
 ng('USA');const A=N_('USA'),ev=id=>EXP_EVENTS.find(e=>e.id===id);let op=null;window.ask=(t,ti,tx,o)=>{op=o;op.tx=tx};
 S.day=dayOf(1940,11,5);ev('usa_elec').run();op[1][1]();p2LeaderCheck(A);ok('選威爾基,隔天還是他',A.leader==='威爾基',A.leader);
 S.day=dayOf(1944,11,7);ev('usa_elec44').run();ok('1944:威爾基病逝,換杜魯門出來選',/杜魯門/.test(op.tx),op.map(x=>x[0]));op[0][1]();p2LeaderCheck(A);ok('杜魯門當選',A.leader==='杜魯門',A.leader);
 ng('USA');const B=N_('USA');S.day=dayOf(1944,11,7);const w0=B.ws,s0=B.stab;ev('usa_elec44').run();op[0][1]();p2LeaderCheck(B);ok('羅斯福四任:特質還在',B.leader==='羅斯福'&&B.ltr==='爐邊談話',[B.ws-w0,B.stab-s0]);op[1][1]();p2LeaderCheck(B);ok('杜威當選',B.leader==='杜威',B.leader);
 ng('ENG');const D=core('DEN'),cap=MAP.caps.DEN;for(const i of D)S.prov[i].o=S.prov[i].c='ENG';N_('DEN').alive=false;refreshAll();ok('丹麥可以復國',retDead('ENG').includes('DEN')&&retList('ENG','DEN').length===D.length&&!retWhy('ENG','DEN'),D.length);
 ok('沒有連首都還就不行',!retLand('ENG','DEN',D.filter(i=>i!==cap)).ok&&!alive('DEN'),retLand('ENG','DEN',D.filter(i=>i!==cap)).why);
 const q=retLand('ENG','DEN',D);ok('一起還就復國並加入同盟國',q.ok&&alive('DEN')&&N_('DEN').fac===N_('ENG').fac&&S.prov[cap].o==='DEN'&&N_('DEN').capital===cap&&!retDead('ENG').includes('DEN'),[q.n,N_('DEN').fac]);
 for(let k=0;k<3;k++)step();ok('復國後照常跑',alive('DEN'),1);
 S.prov[cap].o=S.prov[cap].c='GER';N_('DEN').alive=false;ok('首都不在手上就不列',!retDead('ENG').includes('DEN'),0);
 ng('ENG');const F2=S.fac[N_('ENG').fac];S.warStart=S.warStart||{};S.warStart['BEL-ITA']=10;S.warStart['ENG-ITA']=5;S.warStart['ENG-JAP']=5;if(N_('ITA').fac)leaveFaction('ITA');ok('沒倒戈:照舊擋',foughtWith('BEL','ITA'),1);
 F2.m.push('ITA');N_('ITA').fac=N_('ENG').fac;ok('義大利倒戈進同盟國:不再擋比利時',!foughtWith('BEL','ITA'),1);ok('英國自己不算倒戈,日本照舊被擋',foughtWith('JAP','ENG'),1);
 return R});console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
