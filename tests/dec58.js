// 平時與戰時的六個決議(H=… APP=… node tests/dec58.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};
 const nw=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;for(const N of Object.values(S.nations))N.pp=0;rebuildIndex();refreshAll();computeSupply();computeAir();const N=N_(t);N.pp=500;return N},near=(a,b)=>Math.abs(a-b)<1e-6;
 const pane=()=>{UI.tab='overview';renderPane(true);return document.getElementById('pane').textContent},sp=N=>spiritDay(N);
 {const N=nw('ENG');const L=decList(N).map(x=>x.id);ok('平時有平時三個、沒有戰時三個',['d8_works','d8_study','d8_visit'].every(k=>L.includes(k))&&!L.some(k=>/d8_(rest|convoy|occ)/.test(k)));
  let m=mods(N),c=m.cons,u=m.consumer||0;ok('公共工程',execDecision(N,'d8_works')===true&&N.pp===450&&near(mods(N).cons,c+.1)&&near(mods(N).consumer,u+.03));ok('冷卻 180 天',decCheck(N,'d8_works').why==='冷卻中,還要 180 天',decCheck(N,'d8_works').why);
  c=mods(N).res;const F=N_('FRA'),f0=mods(F).res;ok('學術交流',execDecision(N,'d8_study','FRA')===true&&near(mods(N).res,c+.05)&&near(mods(F).res,f0+.05));ok('一國一份',!decCheck(N,'d8_study','USA').ok&&!decCheck(N_('USA'),'d8_study','FRA').ok,[decCheck(N,'d8_study','USA').why,decCheck(N_('USA'),'d8_study','FRA').why]);
  F.war=['GER'];F._m=null;sp(F);sp(N);ok('一國開戰兩邊都結束',!hasSpirit(N,'d8_study')&&!hasSpirit(F,'d8_study')&&!N.xch&&!F.xch&&near(mods(N).res,c));F.war=[];
  const h=pane();ok('畫面',h.includes('公共工程')&&h.includes('學術交流')&&h.includes('國事訪問')&&h.includes('現在的加入意願'));
  const s0=inviteScore('TUR',N.fac).s,s1=inviteScore('SWE',N.fac).s;ok('國事訪問 +5',execDecision(N,'d8_visit','TUR')===true&&inviteScore('TUR',N.fac).s===s0+5,[s0,inviteScore('TUR',N.fac).s]);ok('180 天後才能再訪',!decCheck(N,'d8_visit','SWE').ok,decCheck(N,'d8_visit','SWE').why);
  S.day+=180;ok('換一國,上一國就結束',execDecision(N,'d8_visit','SWE')===true&&inviteScore('SWE',N.fac).s===s1+5&&inviteScore('TUR',N.fac).s===s0);S.day+=365;ok('一年到期',inviteScore('SWE',N.fac).s===s1);
  execDecision(N,'d8_works');N.war=['GER'];N._m=null;sp(N);ok('開戰公共工程結束',!hasSpirit(N,'d8_works'))}
 {const N=nw('USA');ok('沒有陣營就沒有國事訪問',!!N.fac||!decList(N).some(x=>x.id==='d8_visit'))}
 {const N=nw('JAP');N.war=['CHI'];N_('CHI').war=['JAP'];N._m=null;refreshAll();const L=()=>decList(N).map(x=>x.id);ok('戰時換成戰時的',!L().includes('d8_works')&&L().includes('d8_rest')&&L().includes('d8_convoy'));
  const id=P.findIndex((x,i)=>i<NL&&pname(i)==='北平');S.prov[id].c='JAP';refreshAll();ok('有佔領區才有安撫',L().includes('d8_occ'));N._m=null;const a=mods(N),o=a.org,mo=a.milOut||0,r=a.raidDef||0,sh=a.shipOut||0,oc=a.occRes||0,oo=a.occOut||0;
  execDecision(N,'d8_rest');execDecision(N,'d8_convoy');execDecision(N,'d8_occ');const z=mods(N);ok('三個效果和代價',near(z.org,o+.1)&&near(z.milOut,mo-.05)&&near(z.raidDef,r+.15)&&near(z.shipOut,sh-.1)&&near(z.occRes,oc-.1)&&near(z.occOut,oo-.1));
  S.day+=90;sp(N);ok('輪休 90 天到期',!hasSpirit(N,'d8_rest')&&hasSpirit(N,'d8_convoy'));N.war=[];N._m=null;sp(N);ok('和平後結束',!hasSpirit(N,'d8_convoy')&&!hasSpirit(N,'d8_occ'));ok('沒有造船廠不能護航',!condOK(DECISIONS.d8_convoy.avail,{war:['X'],cDock:0}))}
 {const N=nw('GER');N.ai=true;N.pp=100;const w=[];N.adv=p2Adv('GER').map(a=>a.id);ok('有想做的事就先存著',(()=>{const D=DECISIONS.calm.ai,s=N.stab;N.stab=.3;const y=d8Hold(N);N.stab=s;return y&&N.pp===100})());
  const T=N_('GER');T.raid=.1;T.cMil=80;T.cDock=10;T.ships=[{d:5}];ok('護航:減產多就用',d8WantConvoy(T),d8RaidGain(T));T.raid=0;ok('護航:沒被破壞不用',!d8WantConvoy(T));T.raid=.02;T.cMil=10;T.ships=[{d:10}];ok('護航:不划算不用',!d8WantConvoy(T),d8RaidGain(T));
  ok('學術交流不找要對付自己的',(()=>{N_('ITA').plan={t:'GER'};const y=d8WantStudy(T,'ITA');N_('ITA').plan=null;return !y&&d8WantStudy(T,'ITA')===(T.res.length>0&&(N_('ITA').ideo===T.ideo||allied('GER','ITA')))})());
  ok('公共工程要有東西在蓋',(()=>{const k=T.cons;T.cons=[];const y=d8WantWorks(T);T.cons=k;return !y})())}
 {const N=nw('ENG');window.CAPT='nodec58';ok('可以關閉',!decList(N).some(x=>x.id.startsWith('d8_')));window.CAPT=''}
 return R});console.log(R.join('\n'));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,600));process.exit(1)})
