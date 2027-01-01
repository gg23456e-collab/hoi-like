// 0.92 傷亡影響民心
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(92);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};window.CAPT=undefined;
 newGame('SWI',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();const N=N_('GER');const W=(war)=>{N.war=war?['POL']:[];N.casPop=null;N.casL=N.stat.mpLoss||0;N._lost=N.stat.lostDiv;N.weary=0;N.bombDmg=0};
 W(true);moraleDay(N);const pop=mobPop(N);o.pop=N.casPop/pop;N.stat.mpLoss=(N.stat.mpLoss||0)+pop*.01;moraleDay(N);o.one=N.weary;moraleDay(N);o.next=N.weary;
 const mp=moraleParts(N);o.parts=[mp.tw.find(x=>x[0]==='戰爭疲勞')[1]/N.weary,mp.ts.find(x=>x[0]==='戰爭疲勞')[1]/N.weary];
 /* 丟地後人口變少,仍用開戰時的 */W(true);moraleDay(N);{const mb=mobPop;mobPop=()=>pop*.25;N.stat.mpLoss+=pop*.01;moraleDay(N);o.lost=N.weary;mobPop=mb}
 /* 舊存檔:以前的傷亡不追溯 */W(true);N.casL=undefined;N.stat.mpLoss+=pop*.3;moraleDay(N);o.oldsave=N.weary;
 W(true);window.CAPT='oldcas';N.stat.mpLoss+=pop*.01;moraleDay(N);o.off=N.weary;window.CAPT=undefined;
 W(false);moraleDay(N);o.peace=N.casPop;N.war=[];
 newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();for(let i=0;i<25;i++)step();o.fin=Object.values(S.nations).every(x=>isFinite(x.weary||0));o.eth=[N_('ETH').weary,N_('ITA').weary];return o});
 ok(Math.abs(r.pop-1)<1e-6,'開戰時記下人口',r.pop);ok(Math.abs(r.one-.01)<2e-4,'傷亡 1% 疲勞 +1%',r.one);ok(Math.abs(r.next-r.one*.998)<1e-6,'照舊消退',r.next);ok(Math.abs(r.parts[0]+.5)<1e-9&&Math.abs(r.parts[1]+.4)<1e-9,'影響不變',r.parts);ok(Math.abs(r.lost-.01)<2e-4,'丟地不暴增',r.lost);ok(r.oldsave===0,'舊存檔不追溯',r.oldsave);ok(r.off===0,'關閉',r.off);ok(r.peace==null,'和平時清掉',r.peace);ok(r.fin,'數字正常',r.eth);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
