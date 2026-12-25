// 遠征軍只選去得了的目標(H=… APP=… node tests/xft.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();const sai=provByCity('西貢'),tp=provByCity('台北');
 for(const a of['GER','JAP'])declareWar(a,'FRA',{force:true});S.fac.tx={n:'測試陣營',m:['GER'],leader:'GER'};N_('GER').fac='tx';joinFaction('JAP','tx',true);
 rebuildIndex();computeSupply();ok('德日同陣營',allied('GER','JAP'),1);
 const need=t=>{const N=N_(t);N._rn={d:S.day,g:{oil:50,rubber:50}};N._navR=null;return N};const T=(t,c)=>{window.CAPT=c;const x=xfTarget(need(t));window.CAPT='';return x&&[pname(x.sp),pname(x.t),Math.round(km(x.sp,x.t))]};
 const go=(t,x)=>{if(!x)return true;const sp=provByCity(x[0])??-1;return S.units.some(u=>u.tag===t&&!u.sea&&(findPath(t,u.p,sp,u.type,true)||[]).length||u.tag===t&&P[u.p].s.length&&(seaRoute(u.p,sp,t)||{length:99}).length<=12)};
 const g0=T('GER','oldxt'),g1=T('GER','');ok('原本德國會選東亞的目標',!!g0,g0);ok('現在德國不選自己走不到的集結港',!g1||go('GER',g1)&&!['台北','廈門','高雄'].includes(g1[0]),g1);
 const j1=T('JAP','');ok('日本照樣可以選(走得到、海路近)',!!j1&&go('JAP',j1),j1);
 {window.CAPT='';const N=need('JAP'),t=provByCity('西貢'),z=P[t].s[0];const main=S.fleets.filter(f=>f.tag==='JAP'&&!isSubFleet(f)).sort((a,b)=>navStr(b)-navStr(a))[0];ok('日本打得贏或已有制海權',xfNav(N,t)>0,xfNav(N,t));
  for(let k=0;k<4;k++)expForce(N);const n=()=>S.units.filter(u=>u.tag==='JAP'&&u._xf).length;const a=n();ok('日本會集結',a>=3,[a,N._xfT!=null&&pname(N._xfT)]);
  const sv=S.fleets;const T0=N._xfT;const w=N._xfW;for(let k=0;k<70;k++){S.day++;N._rn={d:S.day,g:{oil:50,rubber:50}}}const land=()=>{const sp=provByCity('台北');for(const u of S.units)if(u.tag==='JAP'&&u._xf){u.sea=null;u.path=[];u.p=sp}rebuildIndex()};land();N._xfW={t:T0,d:S.day-60};expForce(N);ok('等滿 60 天就放棄這個目標',N._xfNo[T0]>S.day&&N._xfT!==T0,[N._xfNo[T0]-S.day,N._xfT!=null&&pname(N._xfT)]);
  N._xfNo={};need('JAP');for(let k=0;k<4;k++)expForce(N);land();const T1=N._xfT,c=n();const e={id:99999,tag:'FRA',n:'x',z,path:[],ships:Object.fromEntries(SHIP_KEYS.map(k=>[k,k==='bb'?200:0])),org:1};const ez=P[T1].s.map((z,i)=>({...e,id:99999+i,z}));S.fleets=[...sv,...ez];ok('敵方大艦隊來了:搶不到',xfNav(N,T1)===0,xfNav(N,T1));expForce(N);ok('搶不到的第一天不解散',n()>0&&N._xfT===T1,n());const d0=S.day;S.day+=15;N._rn={d:S.day,g:{oil:50,rubber:50}};expForce(N);ok('連續 15 天搶不到就解散或換目標',N._xfT!==T1&&N._xfNo[T1]>S.day,[c,n(),N._xfT!=null&&pname(N._xfT)]);S.fleets=sv;}
 const t0=performance.now();for(let k=0;k<20;k++)xfTarget(need('GER'));const ms=(performance.now()-t0)/20;ok('夠快(每次 30 毫秒內)',ms<30,+ms.toFixed(1));
 for(let k=0;k<10;k++)step();ok('照常推進',true,1);return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
