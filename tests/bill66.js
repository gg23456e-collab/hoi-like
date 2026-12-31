// 擴軍的帳單:欠帳、還帳、暫停、三個決議與回報、梅福券
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(66);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();const N=N_('GER'),U=N_('USA'),near=(a,b)=>Math.abs(a-b)<1e-6;
  billMonth(N);billMonth(U);ok('德國開局每月多欠:軍工 − 民用×0.6',near(N.bill.d,N.cMil-.6*N.cCiv),N.bill);ok('美國不欠',U.bill.d===0);
  N.bill.d=N.cCiv*8;billSync(N);const m0=mods(N);N.spirits=N.spirits.filter(s=>s.id!=='bill');N._m=null;const m1=mods(N);ok('壓力 8:民生 +8%、穩定度 −4%',near(m0.consumer-(m1.consumer||0),.08)&&near((m0.stab||0)-(m1.stab||0),-.04),[m0.consumer,m1.consumer,m0.stab,m1.stab]);
  billSync(N);const d=N.bill.d;const f0=billFlow(N);addSpirit(N,'bill_belt',365);ok('勒緊褲帶:每月少欠民用×0.2',near(f0-billFlow(N),.2*N.cCiv));removeSpirit(N,'bill_belt');
  const c0=N.cCiv,a0=N.cMil;N.pp=200;const e=execDecision(N,'bill_cut');ok('縮減軍備:3 座改民用',N.cMil===a0-3&&N.cCiv===c0+3,[e,a0,N.cMil,c0,N.cCiv]);ok('90 天內不能再按',!decCheck(N,'bill_cut').ok);ok('一次改一成、最少 3 座',billCutN(133)===13&&billCutN(68)===7&&billCutN(10)===3,[billCutN(133),billCutN(10)]);
  ok('中國算大國',N_('CHI').major);declareWar('GER','FRA',{silent:true});billMonth(N);billSync(N);ok('和大國交戰:不增不減、效果停',N.bill.d===d&&!hasSpirit(N,'bill'),N.bill);ok('交戰中不能按',!decCheck(N,'bill_belt').ok);
  const J=N_('ITA');J.war=['ETH'].filter(alive);J.bill={d:0,mx:0,mf:0};billMonth(J);ok('只和小國交戰:照算',J.bill.d>0);
  J.war=[];J.bill={d:1,mx:6,mf:0};const s0=S.prov.map(q=>q.mil);S.prov.forEach(q=>{if(q.c==='ITA')q.mil=0});refreshAll();billMonth(J);ok('還清而且壓力到過 5:有回報',hasSpirit(J,'bill_free')&&J.bill.d===0,J.bill);
  U.bill={d:0,mx:3,mf:0};billMonth(U);ok('沒到 5:沒有回報',!hasSpirit(U,'bill_free'));S.prov.forEach((q,i)=>q.mil=s0[i]);refreshAll();
  const P=N_('POL');P.bill={d:0,mx:0,mf:0};addSpirit(P,'ger_mefo',2);billMonth(P);const mf=P.bill.mf;ok('梅福券先記著',near(mf,P.cMil*.15)&&P.bill.mf>0);const pd=P.bill.d;removeSpirit(P,'ger_mefo');billDay();ok('到期算進帳單,沒有舊的懲罰',near(P.bill.d,pd+mf)&&!hasSpirit(P,'ger_mefo_due')&&!SPIRITS.ger_mefo.then,P.bill);
  S.player='POL';UI.evOpen=false;let h='';for(const b of [...document.querySelectorAll('[data-tab]')].map(x=>x.dataset.tab)){const e=document.querySelector(`[data-tab="${b}"]`);if(!e)continue;e.click();renderPane(true);const x=document.body.textContent;if(x.includes('國家精神')&&x.includes('擴軍的帳單')){h=x.slice(x.indexOf('擴軍的帳單')-5);break}}ok('畫面:壓力與每月收支',h.includes('擴軍的帳單')&&h.includes('壓力 ')&&/每月(多欠|還|不增)/.test(h),h.slice(0,300));ok('決議看得到',h.includes('勒緊褲帶')&&h.includes('縮減軍備'));
  window.CAPT='nobill';ok('關閉後梅福券照舊',!!SPIRITS.ger_mefo.then);const x=P.bill.d;billDay();ok('關閉後不算',P.bill.d===x);window.CAPT='';
  o.push('畫面文字 '+h.slice(0,230));return o.join('\n')});console.log(R+'\n'+JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
