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
 const t0=performance.now();for(let k=0;k<20;k++)xfTarget(need('GER'));const ms=(performance.now()-t0)/20;ok('夠快(每次 30 毫秒內)',ms<30,+ms.toFixed(1));
 for(let k=0;k<10;k++)step();ok('照常推進',true,1);return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
