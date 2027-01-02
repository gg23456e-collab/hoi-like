// 0.100.1:補前線先派休息夠的師、撐腰視窗、「多遠」那封信、最後一封電報(H=… APP=… node tests/part1001.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.ask=(t,ti,tx,o,d)=>{try{(o[d||0]||o[0])[1]()}catch(e){}};
 const start=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir()};
 /* 一:前線缺人時先派誰 */
 const go=arm=>{start('ROM');const N=N_('ROM');for(const X of Object.values(S.nations))X.war=[];declareWar('ROM','BUL',{force:true});const back=[...Array(NL).keys()].filter(i=>S.prov[i].c==='ROM'&&!NB[i].some(q=>q<NL&&S.prov[q].c==='BUL')),us=S.units.filter(u=>u.tag==='ROM'&&!u.sea),h=back.sort((a,b)=>PV[b]-PV[a])[0];
  us.forEach((u,i)=>{u.p=h;u.path=[];u.att=null;u.man=false;u.gar=false;u.hg=u.og=null;u.reT=null;u.rd=null;u.org=i<us.length/2?.07:1});rebuildIndex();const A={id:9999,n:'測試',front:{tgt:'BUL'}};N.armies=[A];for(const u of us)u.army=9999;window.CAPT=arm;armyPlanTick(N,A);window.CAPT=undefined;
  const m=us.filter(u=>u.path.length);return{n:m.length,tired:m.filter(u=>u.org<.35).length}};
 const a=go(),o=go('oldtire');ok('有派師去前線,沒有派很累的',a.n>0&&a.tired===0,a);ok('對照:舊規則會派很累的',o.tired>0,o);
 /* 二:撐腰 */
 start('ROM');{const L=[];window.autoPauseHit=(k,m)=>{if(k==='war')L.push(m)};const N=N_('ROM');N.guar=['CZE'];S._bkY=['ROM'];declareWar('GER','CZE',{force:true});delete S._bkY;const x=L.find(m=>m.includes('撐腰'));ok('撐腰視窗寫我國的決定',!!x&&!x.includes('不是可以選擇')&&atWar('ROM','GER'),L)}
 start('ROM');{const L=[];window.autoPauseHit=(k,m)=>{if(k==='war')L.push(m)};N_('ROM').guar=['CZE'];declareWar('GER','CZE',{force:true});ok('沒有撐腰時照舊',L.some(m=>m.includes('履行'))&&!L.some(m=>m.includes('撐腰')),L)}
 /* 三:多遠 */
 start('ROM');ok('接壤的捷克不寄',!wlFar('ROM','CZE'),[borders('ROM','CZE')]);ok('中國可以寄',wlFar('ROM','CHI'));{const W={u:{}};for(const x of WL.guar)if(x!==WL_FAR)W.u[x]=1;ok('只剩這封時接壤的不寄',wlPick(W,'guar','CZE')===undefined);ok('很遠的會寄',wlPick(W,'guar','CHI')===WL_FAR)}
 /* 四:最後一封 */
 for(const h of[0,1]){start('ROM');const L=ltrS();ltrScan();L.m['aidno:SPA']={d:S.day};S.aidBy=h?{SPA:S.day}:{};S.caps=(S.caps||[]).concat({t:'SPA',d:S.day,n:'西班牙'});ltrScan();const q=L.q.find(q=>q.id==='no_cap');ok(h?'幫過忙換一封':'沒幫過照舊',!!q&&q.x.includes('沒關係')===!!h,q&&[q.x,q.w])}
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
