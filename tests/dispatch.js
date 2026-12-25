// 分兵規則(0.49):後面一排的敵軍算三分之一
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(1);
const R=await p.evaluate(()=>{const R=[],ok=(n,c,v)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(v));
 newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};window.showEvent=()=>{};declareWar('JAP','CHI',{force:true});refreshAll();
 const x=P.findIndex((q,k)=>k<NL&&pname(k)==='徐州'),nb=NB[x].filter(q=>q<NL),e=nb.find(q=>NB[q].some(y=>y<NL&&y!==x&&!nb.includes(y))),r=NB[e].find(y=>y<NL&&y!==x&&!nb.includes(y));
 for(const u of S.units)if(u.p===x||u.p===e||u.p===r||nb.includes(u.p)||NB[e].includes(u.p)){u.p=N_('SWI').capital;u.path=[]}
 const J=S.units.filter(u=>u.tag==='JAP'&&!u.sea&&u.type==='inf').slice(0,9);for(const u of J){u.org=1;u.str=1;u.path=[];u.att=null}
 S.prov[e].c='JAP';S.prov[r].c='JAP';const at=(a,c)=>{J.forEach((u,i)=>u.p=i<a?e:i<a+c?r:N_('JAP').capital);rebuildIndex()};
 const C=N_('CHI'),cu=S.units.find(u=>u.tag==='CHI'&&u.type==='inf'&&!u.sea),per=unitPow(cu,x,false),h=()=>dpHold(C,x,null,per);
 at(0,0);const h0=h();at(3,0);const h1=h();at(3,6);const h2=h();window.CAPT='olddp1';const h3=h();window.CAPT='';at(9,0);const h4=h();at(0,6);const h5=h();
 ok('沒有敵軍:1 師',h0===1,h0);ok('後排有敵軍:守軍變多',h2>h1,[h1,h2]);ok('後排比全部在前排少',h2<=h4,[h2,h4]);ok('只有後排有敵軍也會準備',h5>1,h5);ok('CAPT=olddp1 不算後排',h3===h1,[h3,h1]);return R});
console.log(R.join('\n'));console.log('errs',JSON.stringify(p.errs||[]));await b.close()})()
