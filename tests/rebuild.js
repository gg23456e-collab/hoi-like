// 重建城市、援助重建(H=… APP=… node tests/rebuild.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};const id=n=>P.findIndex((x,i)=>i<NL&&pname(i)===n);
 const nw=(t,L)=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;S.day=1700;for(const N of Object.values(S.nations)){N.war=[];N.pp=0}S.warStart={};const N=N_(t);N.lastWar=S.day-40;for(const n of L){S.prov[id(n)].capD=1200;S.prov[id(n)].capBy='GER'}S.chron=[];rebuildIndex();refreshAll();computeSupply();computeAir();return N};
 const days=(n)=>{for(let i=0;i<n;i++){S.day++;rbDay()}};
 {const N=nw('FRA',['巴黎','里昂','馬賽']);N.pp=200;const pa=String(id('巴黎')),ly=String(id('里昂'));const L=rbCities(N);ok('名單:曾被佔領的本土大城',L.includes(pa)&&L[0]===pa,L.map(i=>pname(+i)));
  N.lastWar=S.day-10;ok('停戰不到 30 天不行',!decCheck(N,'rb_city',pa).ok,decCheck(N,'rb_city',pa).why);N.lastWar=S.day-40;
  const q=S.prov[pa],c0=q.civ;q.sl=q.civ+q.mil+q.dock;const s0=q.sl;ok('執行',execDecision(N,'rb_city',pa)===true&&N.pp===150);const w=decCheck(N,'rb_city',ly);ok('一次一座',!w.ok,w.why);ok('同一座只能一次',decCheck(N,'rb_city',pa).why==='已經執行過');
  UI.tab='overview';renderPane(true);const h=document.getElementById('pane').textContent;ok('畫面有進度與說明',h.includes('每座城市只能重建一次')&&h.includes('正在重建巴黎,還要 90 天')&&h.includes('加入陣營的 +10 分不會疊加')===(rbLands(N).length>0));
  days(50);N.war=['GER'];days(30);ok('交戰中暫停',N.rb.c.left===40&&rbTxt(N,'c').includes('暫停'),rbTxt(N,'c'));N.war=[];days(39);ok('還沒完工',q.civ===c0);days(1);ok('90 個和平日後完工',q.civ===c0+1&&q.sl===s0+1&&!N.rb.c);ok('回憶錄',S.chron.some(l=>l.msg==='巴黎的重建完工了。工廠的煙囪又開始冒煙。'),S.chron.map(l=>l.msg));
  N.lastWar=S.day-40;execDecision(N,'rb_city',ly);days(90);ok('第二座只寫一句',S.chron.some(l=>l.msg==='里昂的重建完工了。'));
  const ma=String(id('馬賽'));execDecision(N,'rb_city',ma);const pp=N.pp;S.prov[ma].o='ITA';S.prov[ma].c='ITA';days(1);ok('割讓就取消並退點',N.pp===pp+50&&!N.rb.c&&!N.decDone.includes('rb_city:'+ma))}
 {const N=nw('ENG',['華沙','巴黎']);N.pp=300;N.fac=N.fac;const L=rbLands(N);ok('援助名單',L.includes('POL')&&L.includes('FRA'),L);N_('POL').war=['ENG'];ok('和我國交戰的不算',!rbLands(N).includes('POL'));N_('POL').war=[];
  const civ=()=>S.prov.reduce((a,q,i)=>a+(i<NL&&q.c==='POL'?q.civ:0),0),c0=civ();ok('執行援助',execDecision(N,'rb_aid','POL')===true);ok('一次一國',!decCheck(N,'rb_aid','FRA').ok,decCheck(N,'rb_aid','FRA').why);days(90);ok('對方工廠 +1、記下援助',civ()===c0+1&&N.aidB.POL===S.day,S.chron.map(l=>l.msg));ok('同一國只能一次',decCheck(N,'rb_aid','POL').why==='已經執行過');
  N.aidB.FRA=1000;ok('國策援助過的寫明不再加分',DECISIONS.rb_aid.note('FRA',N).includes('不會再加')&&!fxText(decFx(DECISIONS.rb_aid,'FRA')).includes('+10'));execDecision(N,'rb_aid','FRA');days(90);ok('不重複加分',N.aidB.FRA===1000);
  }
 {const N=nw('USA',['南京','巴黎']);const C=N_('CHI'),F=N_('FRA');C.pp=200;C.lastWar=S.day-40;F.lastWar=S.day-40;aiDecisions(C);ok('電腦用同一套規則',!!(C.rb&&C.rb.c),C.rb&&C.rb.c&&pname(C.rb.c.p));C.lastWar=S.day-10;const X=N_('POL');F.pp=140;aiDecisions(F);ok('電腦 150 點以上才用',!(F.rb&&F.rb.c));N_('GER').war=['POL'];F.pp=300;aiDecisions(F);ok('還有大國交戰時電腦不做',!(F.rb&&F.rb.c));N_('GER').war=[];
  C.rb={c:{p:id('南京'),left:1}};S.player='CHI';days(1);ok('南京只寫一句',S.chron.some(l=>l.msg==='南京的重建完工了。'),S.chron.map(l=>l.msg))}
 {window.CAPT='norebuild';const N=nw('FRA',['巴黎']);ok('可以關閉',!decList(N).some(x=>x.id.startsWith('rb_')));window.CAPT='';ok('開局沒有這兩張',(newGame('FRA',{exp:true}),!decListUI(N_('FRA')).some(x=>x.id.startsWith('rb_'))))}
 return R});console.log(R.join('\n'));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,600));process.exit(1)})
