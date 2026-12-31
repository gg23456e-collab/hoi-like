/* 0.85.1:師的名冊、撤回來的信 */
const {open}=require(process.env.H||'./sim/h.js');const fs=require('fs');
(async()=>{const {b,p}=await open(851);console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));window.__se=window.showEvent;window.showEvent=()=>{};window.ltrShow=()=>{};window.ask=()=>{};
 const ng=me=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.pauseList=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir()};const at=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i;return -1};
 /* 名冊 */ng('CHI');const N=N_('CHI'),c=N.capital;rosDay();ok('沒有自己取名的師:名冊是空的',!rosList().length&&rosHTML()==='');
 N.tpl.t1abc={n:'草鞋師',b:{inf:4,art:2}};N.tpl.t2abc={n:'草鞋師(新)',b:{inf:5,art:2}};N.tpl.t3abc={n:'黑旗師',b:{inf:4,art:4}};N.tpl.p_mtn={n:'山地師',b:{mtn:5}};N.tpl.t4abc={n:'自訂師 1',b:{inf:4}};
 const U=[];for(const t of['t1abc','t1abc','t2abc','t3abc','t3abc','p_mtn','t4abc'])U.push(addUnit('CHI','inf',c,1,1,t));rosDay();rosDay();let L=rosList();const g=n=>rosList().find(x=>x.n===n);
 ok('預設名稱不列、「(新)」算同一支',L.length===2&&g('草鞋師').made===3&&g('草鞋師').here===3&&g('黑旗師').made===2,JSON.stringify(L));ok('沒丟過寫全部都在',/黑旗師.*全部都在/.test(rosHTML()));
 const hi=at('廣島');U[0].p=hi;U[0].dead=true;S.deadAt=S.deadAt||{};S.deadAt[U[0].id]={p:hi,d:S.day};S.units=S.units.filter(u=>u!==U[0]);U[1].tp='t3abc';S.units=S.units.filter(u=>u!==U[4]);U[2].tag='PRC';U[2].vol='CHI';rosDay();
 ok('被殲滅的記在哪裡、改編、志願軍還算',g('草鞋師').at[0][0]===hi&&g('草鞋師').o===1&&g('草鞋師').here===1,JSON.stringify(g('草鞋師')));ok('解散不算沒回來',g('黑旗師').x===1&&g('黑旗師').lost===0&&g('黑旗師').made===3&&/沒有被殲滅過/.test(rosHTML()));S.ros.d0=900;ok('舊存檔不寫全部都在',!/全部都在/.test(rosHTML())&&/開始記以後都沒有丟/.test(rosHTML()));S.ros.d0=0;ok('名字有特殊符號也安全',!/<img/.test((N.tpl.t9abc={n:'<img src=x>',b:{inf:4}},addUnit('CHI','inf',c,1,1,'t9abc'),rosDay(),rosHTML())));
 /* 撤回來的信 */const F=at('高知'),B=at('釜山'),X=()=>mailBox().filter(q=>/有人回答了/.test(q.x));
 const war=()=>{ng('CHI');declareWar('CHI','JAP',{force:true});S.prov[F].c='CHI';S.prov[B].c='CHI';const us=[];for(let i=0;i<7;i++)us.push(addUnit('CHI','inf',F,.6,1));rebuildIndex();computeSupply();S.sup.CHI[F]=0;N_('CHI').stat.lostDiv=20;return us};
 const go=(us,n)=>{for(const u of us.slice(0,n)){u.sea={dst:B,days:3,inv:false,from:F,route:[],d0:S.day};evcOut(u)}},land=us=>{for(const u of us)if(u.sea){u.sea=null;u.p=B}},days=n=>{for(let i=0;i<n;i++){S.day++;evcDay()}};
 let us=war();go(us,7);days(2);ok('還在海上不寄',!X().length);land(us.slice(0,5));days(3);ok('還有人在路上先等',!X().length);land(us);days(1);const q=X()[0];ok('全部到了才寄,從釜山寄',q&&q.c==='釜山'&&/7 個師從高知撤回釜山/.test(q.w),JSON.stringify(q));days(20);ok('一局一封',X().length===1);
 us=war();go(us,4);land(us);days(5);ok('不到 5 個師不寄',!X().length);us=war();N_('CHI').stat.lostDiv=0;go(us,7);land(us);days(5);ok('沒有丟過師不寄',!X().length);
 us=war();S.sup.CHI[F]=1;go(us,7);land(us);days(5);ok('有補給的平常調動不算',!X().length);
 us=war();go(us,7);for(const u of us)u.sea=null;days(5);ok('取消出發不算',!X().length);
 us=war();go(us,7);land(us);S.units=S.units.filter(u=>!us.slice(0,3).includes(u));days(3);ok('回來以前就沒了的不算',!X().length);
 us=war();const r0=orderSea(us[0],B);ok('真的下令會記下',r0===true&&S.evc&&S.evc.o[us[0].id]===F,String(r0));
 return o.join('\n')}));
 /* 測試員的存檔:結局畫面有按鈕(選用) */
 if(process.env.SV){console.log(await p.evaluate(t=>{window.showEvent=window.__se;const s=JSON.parse(t);applySaveText(typeof s.data==='string'?s.data:JSON.stringify(s.data||s));UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();S.over=true;showGameOver('測試。',{go:1,h:'結局',sub:'回顧'});const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='師的名冊');if(!b)return'錯 沒有按鈕';b.click();return '過 名冊按鈕 | '+rosList().map(x=>x.n+x.made).join(' ')},fs.readFileSync(process.env.SV,'utf8')));await p.setViewportSize({width:1200,height:900});await p.waitForTimeout(400);await p.screenshot({path:process.env.PNG});
  console.log(await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.textContent==='關閉'&&x.offsetParent).pop();b.click();return new Promise(r=>setTimeout(()=>r(([...document.querySelectorAll('button')].some(x=>x.textContent==='師的名冊'&&x.offsetParent)?'過':'錯')+' 關閉後回到結局'),300))}))}
 await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
