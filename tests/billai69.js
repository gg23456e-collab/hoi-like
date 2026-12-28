// 電腦還帳:划算才還,準備打仗或旁邊有強敵時不還
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(69);
 const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();
  const A=(tag,civ,mil,pr)=>{const N=N_(tag);N.cCiv=civ;N.cMil=mil;N.bill={d:pr*civ,mx:pr,mf:0};N.war=[];return N};const c=(N,th)=>{let b='不做',v=baCost(N,{},th)-BA.EDGE;for(let n=0;n<=6;n++)for(const belt of[0,1])if(n||belt){const x=baCost(N,{cut:n,belt},th);if(x<v){v=x;b='縮'+n+(belt?'勒':'')}}return b};
  const T=[];for(const[n,civ,mil,pr]of[['和平德國 1939 底',58,44,8],['和平德國 1941',65,50,15],['蘇聯 壓力 0.1',50,29,.1],['小國',7,5,.3],['小國帳重',10,12,8]])T.push(n+':'+[0,.3,.5,.75,1,1.5].map(th=>`威${th} ${c(A('GER',civ,mil,pr),th)}`).join(' | '));o.push(T.join('\n'));
  const N=A('GER',58,44,8);ok('正在準備打仗:不還',baWar(N)&&baBest(N)===null);
  N.focus.cur=null;N.focus.doneD={x:0};S.day=1500;N.plan=null;N.just=null;N.justDone=null;N.decUnl=[];ok('停下來很久:不算準備打仗',!baWar(N));o.push('威脅 '+baThreat(N).toFixed(2)+' → '+baBest(N));
  N.focus.doneD={x:1400};ok('國策之間的空檔:還是算準備打仗',baWar(N));
  S.day=1;baNear.d=null;const V=A('SOV',41,24,.3);o.push('開局蘇聯 威脅 '+baThreat(V).toFixed(2));ok('蘇聯隔著波蘭也看得到德國:不縮減',baBest(V)===null,[baThreat(V),baBest(V)]);
  {const W=A('POL',15,8,20);W.bill.d=473;W.bill.mf=10;billDay();const p0=billP(W);W._capN=S.day;billDay();ok('投降:帳單清空',p0>30&&W.bill.d===0&&W.bill.mf===0&&!hasSpirit(W,'bill'),[p0,W.bill]);ok('不算還清:沒有獎勵',!hasSpirit(W,'bill_free')&&!W.bill.clr);W.bill.d=50;billDay();ok('只清一次,之後的新帳照算',W.bill.d===50,W.bill);const X=A('ROM',15,8,20);billDay();ok('沒投降:不清',X.bill.d>=300,X.bill)}
  const F=A('SWE',12,9,0);ok('沒有帳:不動',baBest(F)===null);return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
