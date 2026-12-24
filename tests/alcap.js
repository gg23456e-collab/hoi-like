// 0.48.2:支援盟軍前線的戰鬥機最多占全國三成(H=… APP=… node tests/alcap.js)
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','FRA');declareWar('GER','ENG');
 const E=N_('ENG'),F=N_('FRA'),G=N_('GER');const al=allied('ENG','FRA');if(!al){for(const f of Object.values(S.factions||{}))R.push('陣營 '+JSON.stringify(f).slice(0,120))}
 E.stock.ftr=1000;F.stock.ftr=100;G.stock.ftr=2000;aiAir(F);aiAir(G);
 const own=()=>{let a=0,t=0;for(const[z,w]of Object.entries(E.wing)){t+=w.ftr;const y=E.airWhy[z];if(!(y&&y.home)&&y&&!y.own&&!y.bat)a+=w.ftr}return[a,t]};
 window.CAPT='oldal';aiAir(E);const o=own();window.CAPT='';aiAir(E);const n=own();
 ok('英法同盟',al,al);ok('原本超過三成',o[0]>300,o);ok('現在不超過三成且仍有支援',n[0]<=300&&n[0]>200,n);ok('總數不變(只差捨去)',n[1]>980&&n[1]<=1000,n);
 // 盟國土地上參戰:少數算支援,占三分之一以上算自己的前線
 window.CAPT='';const fp=[];for(let i=0;i<NL&&!fp.length;i++)if(S.prov[i].c==='FRA'&&NB[i].some(x=>x<NL&&S.prov[x].c==='GER'))fp.push(i);const E0=fp[0],D0=NB[E0].find(x=>x<NL&&S.prov[x].c==='GER'),z=PAZ[E0];
 const eu=S.units.filter(u=>u.tag==='ENG'&&!u.sea);for(const u of eu){u.path=[]}
 const mv=n=>{eu.forEach((u,i)=>{u.p=i<n?E0:E.capital});rebuildIndex()};S.battles=[{E:E0,at:'GER',dt:'ENG',nAall:6,nDall:4,r:1}];E.stock.cas=200;
 const Q=()=>{let me=0,all=0;const st=new Set([...AZ[z].p,...NB[E0].filter(x=>x<NL),E0]);for(const p of st)for(const u of S.at[p]||[])if(!u.sea&&allied('ENG',u.tag)){all++;if(u.tag==='ENG')me++}return[me,all]};
 const g=()=>{aiAir(E);const y=E.airWhy[z]||{},w=E.wing[z]||{};return[y.sup||0,w.ftr||0,w.cas||0,own()[1]]};
 mv(2);const s1=g(),q1=Q();ok('少數參戰:算支援,戰鬥機不超過三成',s1[0]===1&&s1[1]>0&&s1[1]<=300,[s1,q1]);ok('支援機仍跟著部隊',s1[2]>100,s1);ok('總數不變',s1[3]>980,s1);
 window.CAPT='oldmain';const s2=g();ok('關掉新規則會超過三成',s2[1]>300,s2);window.CAPT='';
 mv(eu.length);const s3=g(),q3=Q();ok('占三分之一以上:算自己的前線',q3[0]/q3[1]>=1/3?!s3[0]&&s3[1]>300:s3[0]===1,[s3,q3]);
 return R});
console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
