// 0.66.0:還清帳單的國內來信
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(661);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=()=>{};
  newGame('GER',{exp:true});UI.started=true;computeSupply();rebuildIndex();const N=N_('GER');const has=()=>hmList().some(x=>x[1]==='bill');S.day=dayOf(1938,3,1);ok('沒有還清過:沒有信',!has());
  S.prov.forEach(q=>{if(q.c==='GER')q.mil=0});refreshAll();N.bill={d:1,mx:6,mf:0};N.war=[];billMonth(N);ok('還清:得到獎勵',hasSpirit(N,'bill_free')&&N.bill.d===0,N.bill);ok('信可以寄',has());N.bill.d=5;ok('又欠帳:不寄',!has());N.bill.d=0;
  const n=mailBox().length;UI.evOpen=null;UI.evq=[];UI.pauseList=[];hmS().yr={y:1938,n:1};hmS().last=S.day-31;if(S.ltr)S.ltr.last=-999;hmSend();const l=mailBox().slice(n);ok('寄出一封,寫對月份',l.length===1&&l[0].x.includes('一壺咖啡')&&JSON.stringify(l[0]).includes('1938年3月'),l);ok('不佔額度',hmYr(hmS()).n===1);S.day+=130;hmSend();ok('不會重複寄',mailBox().length===n+1);
  o.push('建造加成 '+JSON.stringify(SPIRITS.bill_free.m));return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
