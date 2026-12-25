// 蘇聯停止援助:跳視窗,之後寄一封信(H=… APP=… node tests/sovaid.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));const real=window.showEvent;window.ask=()=>{};
 const go=(how,me)=>{newGame(me||'CHI',{exp:true});UI.started=true;UI.evOpen=false;UI.evq=[];UI.pauseList=[];rebuildIndex();refreshAll();const W=[];window.showEvent=(t,ti,tx)=>W.push([ti,tx]);S.day=dayOf(1941,3,1);
  for(const[x,y]of[['CHI','JAP']]){if(!N_(x).war.includes(y))N_(x).war.push(y);if(!N_(y).war.includes(x))N_(y).war.push(x);S.warStart['CHI-JAP']=S.day-1300}
  S.sovAid=6;S.sovAidC=3;N_('CHI').lend+=6;if(how==='nap')addNap('JAP','SOV',1825);if(how==='war'){N_('SOV').war.push('GER');N_('GER').war.push('SOV');S.warStart['GER-SOV']=S.day}if(how==='peace'){N_('CHI').war=[];N_('JAP').war=N_('JAP').war.filter(x=>x!=='CHI')}
  const l=N_('CHI').lend;EXP_EVENTS.find(e=>e.id==='sinosov_end').run();S.ltr&&(S.ltr.last=-999);if(ltrOn())ltrSend();return{W,lend:l-N_('CHI').lend,m:(S.mail||[]).filter(x=>x.t==='SOV')}};
 let x=go('nap');ok('當天就跳視窗',x.W.some(w=>w[0]==='蘇聯援助結束'),x.W.map(w=>w[0]));ok('援助少 6',x.lend===6,x.lend);ok('中立條約:來信',x.m.length===1&&x.m[0].x.includes('原因會另外寄來'),x.m[0]);
 x=go('war');ok('蘇聯參戰:另一種寫法',x.m.length===1&&x.m[0].x.includes('空箱子'),x.m[0]);x=go('peace');ok('我國停止抗戰:不寄',!x.m.length,x.m);x=go('nap','USA');ok('玩別國不寄',!x.m.length,x.m);
 window.showEvent=real;return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
