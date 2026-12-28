// 石油儲備:會用完的存量
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(71);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));const near=(a,b,e)=>Math.abs(a-b)<(e||.01);window.ask=(t,ti,tx,op,d)=>{op[d||0][1]()};
  newGame('JAP',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();const J=N_('JAP');J.tradeAuto=false;S.grv={};S.grvT={};
  const RD=window.resDemand;J.trade=[];J.oilRes=1;S.grv.JAP=[{v:'CHI',d:0,k:'war',p:20,m:80,al:[],on:1}];EVX.embargo.run();
  ok('禁運:開啟儲備 2920',J.oilStk===2920&&hasSpirit(J,'jap_oilres')&&!J.oilRes,J.oilStk);
  const need=J.rd.oil-J.rp.oil;ok('只補缺口,滿足 100%',need>1&&near(J.oilUse,need)&&near(J.rr.oil,1),[J.oilUse,need,J.rr.oil]);ok('自產沒有變多',J.rp.oil<8,J.rp.oil);
  resTick();resTick();ok('一天算好幾次不會多扣',J.oilStk===2920);oilDay();ok('每天扣一次缺口',near(J.oilStk,2920-need),J.oilStk);
  o.push(oilTxt(J));let T='';for(const x of document.querySelectorAll('[data-tab]')){x.click();renderPane(true);const s=document.body.innerText,m=s.match(/石油儲備:還能撐[^\n]*/);if(m){T=m[0];break}}ok('貿易頁寫出還能撐幾天',/石油儲備:還能撐 \d+ 天/.test(T),T);
  S.log=[];J.oilStk=need*181;oilDay();ok('剩 180 天提醒一次',S.log.filter(l=>/還能撐 180 天/.test(l.msg)).length===1,S.log.map(l=>l.msg));oilDay();ok('不重複提醒',S.log.length===1,S.log.map(l=>l.msg));J.oilStk=need*61;oilDay();ok('剩 60 天再提醒',S.log.length===2,S.log.map(l=>l.msg));
  J.trade=[{from:'VEN',r:'oil',amt:1,d:0}];S.embargo={};S.grv={};resTick();ok('有進口就用得比較慢',near(J.oilUse,need-(J.ri.oil||0))&&J.ri.oil>0,[J.oilUse,J.ri]);
  J.trade=[];J.oilStk=.5;resTick();ok('不夠一天:只補得到剩下的',near(J.oilUse,.5)&&J.rr.oil<1);oilDay();resTick();ok('用完:精神消失、開始缺油',J.oilStk===0&&!hasSpirit(J,'jap_oilres')&&near(J.rr.oil,J.rp.oil/J.rd.oil),[J.oilStk,J.rr.oil]);
  J.spirits.push({id:'jap_oilres',until:S.day+100,lv:1});oilDay();ok('舊存檔:剩 100 天換成 800',J.oilStk===800&&hasSpirit(J,'jap_oilres'),J.oilStk);S.day+=101;step();ok('換算後不會照舊日期消失',hasSpirit(J,'jap_oilres')&&J.oilStk>0,J.oilStk);
  return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
