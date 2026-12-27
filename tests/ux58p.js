// 0.58:電腦戰時花政治點數
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(58);const er=[];p.on('pageerror',e=>er.push(e.message));const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();const N=N_('FRA');declareWar('FRA','GER',{force:true});
  const av0=window.ppAdvNeed;const adv=ppAdvNeed(N);ok('開局有想聘的顧問',adv>0,adv);
  const gen=()=>Object.keys(PPV).filter(k=>(N.decCd||{})[k]>S.day);
  N.pp=adv-1;N.stab=.8;N.ws=.9;ppSpend(N);ok('點數還不夠聘顧問時不買一般決議',!gen().length,[gen(),N.pp]);
  N.pp=adv+400;N.lines.forEach(l=>l.f=Math.max(1,l.f));ppSpend(N);ok('多出來的會花',gen().includes('emer_prod'),gen());ok('留著顧問的點數',N.pp>=adv,[N.pp,adv]);
  ok('不必存到 300',(()=>{const G=N_('ITA');if(!G.war.length)declareWar('ITA','ETH',{force:true});for(const r of new Set(p2Adv('ITA').map(a=>a.role)))p2St(G).lock[r]=S.day+999;G.decCd={};G.stab=.8;G.ws=.9;G.pp=150;G.lines.forEach(l=>l.f=Math.max(1,l.f));ppSpend(G);return G.decCd.emer_prod>S.day&&G.pp<150})());
  N.stab=.8;N.ws=.9;N.mp=9999;ok('不缺的不算有用',PPV.war_bonds(N)===0&&PPV.calm(N)===0,[PPV.war_bonds(N),PPV.calm(N)]);
  N.stab=.3;const a=PPV.calm(N);N.vpLost=0;N.stab=.16;ok('穩定度越危險越重要',a>0&&PPV.calm(N)>a*3,[a,PPV.calm(N)]);ok('快政變時不緊急生產',PPV.emer_prod(N)===0,PPV.emer_prod(N));
  const rr=N.rr;N.stab=.8;PPV.requisition(N);ok('估算不改資源資料',N.rr===rr);
  const q=N.pp;ppRank(N);ok('排序不改點數',N.pp===q);
  for(const X of ppRank(N))ok('排進來的都有好處',X.v>0,X);
  window.CAPT='oldpp';N.decCd={};N.pp=299;aiDecisions(N);ok('舊規則還在',!((N.decCd||{}).emer_prod>S.day));window.CAPT=undefined;
  return o});console.log(R.join('\n'));if(er.length)console.log('錯 '+er[0]);await b.close();process.exit(er.length||R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.stack.slice(0,500));process.exit(1)});
