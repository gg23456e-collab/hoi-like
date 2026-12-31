// 坦克工廠跟著需要走(電腦,所有國家相同)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(600);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x??''));
  const run=(tag,foe,{gapT=0,st=0,infStr=1,infSt=50000,capt,n=8,war=true,burn=0,foeArm=40}={})=>{newGame('SWI',{exp:true});window.CAPT=capt;UI.started=true;const N=N_(tag);N.cMil=60;for(const t of['arm1','arm2','mot1','art1','ftr1','bmb1','cas1'])if(!has(N,t))N.done.push(t);
    if(war){N.war=[foe];N_(foe).war=[tag]}
    const i=N.capital;for(let k=0;k<n;k++){const u=addUnit(tag,'arm',i,1,1)||S.units[S.units.length-1];u.str=1-gapT}
    S.units=S.units.filter(u=>u.tag!==foe||u.type!=='arm');for(let k=0;k<foeArm;k++)addUnit(foe,'arm',N_(foe).capital,1,1);for(const u of S.units)if(u.tag===tag&&u.type==='inf')u.str=infStr;
    N.stock.inf=infSt;N.stock.ftr=3000;N_(foe).stock.ftr=0;N.stock.art=5000;for(const k in TANK_EQ)N.stock[k]=st;const main=Object.keys(tankTpl(N))[0];N._tkU={d:S.day,u:{[main]:.5},p:{[main]:.2}};
    for(let k=0;k<8;k++){S.day+=20;N.stock.inf=Math.max(0,N.stock.inf-burn*20);N._rInf=(N._rInf||0)+burn*20;/* 0.89:這裡用掉的都是補損失 */N._tkU.d=S.day;autoLines(N)}const s={inf:0,tk:0,ftr:0,tot:0};for(const l of N.lines){s.tot+=l.f;if(l.eq==='inf')s.inf+=l.f;else if(TANK_EQ[l.eq])s.tk+=l.f;else if(l.eq==='ftr')s.ftr+=l.f}window.CAPT=undefined;s.T=+(N._tkT||0).toFixed(2);s.I=+(N._infT||0).toFixed(2);s.N=+(N._infN||0).toFixed(2);s.st=N.stock.inf;s.K=+(N._tkK??1).toFixed(2);return s};
  const old=run('SOV','GER',{gapT:.6,capt:'oldtkw'}),nw=run('SOV','GER',{gapT:.6});ok('缺坦克時工廠變多',nw.tk>old.tk+3,[old,nw]);ok('合計不超過 75%',nw.inf+nw.tk<=nw.tot*.75+2,nw);
  const f1=run('SOV','GER',{gapT:0,st:20000}),f0=run('SOV','GER',{gapT:0,st:20000,capt:'oldtkw'});ok('坦克夠用時和原本一樣',f1.tk===f0.tk&&f1.inf===f0.inf,[f0,f1]);
  const b0=run('SOV','GER',{gapT:.6,infStr:.5,infSt:0,capt:'oldtkw'}),b1=run('SOV','GER',{gapT:.6,infStr:.5,infSt:0});ok('兩者都缺:坦克分到,步兵裝備也留著',b1.tk>b0.tk+5&&b1.inf>=b1.tk&&Math.abs(b1.ftr-b0.ftr)<=2,[b0,b1]);
  const x0=run('SOV','GER',{gapT:0,infStr:.5,infSt:0,capt:'oldtkw'}),x1=run('SOV','GER',{gapT:0,infStr:.5,infSt:0});ok('步兵裝備不夠:不為新裝甲師搶工廠',x1.inf>=x0.inf-8&&x1.inf>x1.tk*2.5,[x0,x1]);
  const p1=run('SOV','GER',{gapT:.6,war:false}),p0=run('SOV','GER',{gapT:.6,war:false,capt:'oldtkw'});ok('和平時不變',p1.tk===p0.tk,[p0,p1]);
  const g=run('GER','SOV',{gapT:.6}),g0=run('GER','SOV',{gapT:.6,capt:'oldtkw'});ok('德國也是同一條規則',g.tk>g0.tk,[g0,g]);
  /* 庫存還多但消耗很快:撐不到 180 天就先保留步兵裝備工廠(原本會降到接近 0,庫存用光才補) */
  const u1=run('SOV','GER',{gapT:.6,infSt:26000,burn:90}),u2=run('SOV','GER',{gapT:.6,infSt:200000,burn:90});ok('庫存撐不到 180 天:保留步兵裝備工廠',u1.N>.05&&u1.inf>=u1.N*u1.tot-2&&u1.inf>u2.inf,[u1,u2]);ok('庫存撐得過 180 天:工廠可以給坦克',u2.N===0&&u2.tk>u1.tk,u2.tk);
  /* 對手沒有坦克:照原本的產線;對手比較少:只加一部分 */
  const q0=run('SOV','GER',{gapT:.6,foeArm:0}),q1=run('SOV','GER',{gapT:.6,foeArm:8});ok('對手沒有裝甲師:和原本一樣',q0.tk===old.tk&&q0.inf===old.inf,[old,q0]);ok('對手裝甲師較少:加一部分',q1.tk>old.tk&&q1.tk<nw.tk,[old.tk,q1.tk,nw.tk,q1.K]);
  return o});for(const x of R)console.log(x);await b.close();process.exit(R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
