// 盟友投降、德國顧問離開的來信(H=… APP=… node tests/ltr049.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.showEvent=()=>{};
 const init=(me,y,m,d)=>{newGame(me,{exp:true});UI.started=true;UI.evOpen=false;UI.evq=[];UI.pauseList=[];rebuildIndex();refreshAll();S.day=dayOf(y,m,d)};
 const mail=()=>{UI.evOpen=false;UI.evq=[];UI.pauseList=[];ltrS().last=-999;ltrSend();return(S.mail||[]).slice(-1)[0]};
 const war=(a,b,ago)=>{for(const[x,y]of[[a,b],[b,a]])if(!N_(x).war.includes(y))N_(x).war.push(y);S.warStart[[a,b].sort().join('-')]=S.day-ago};
 const fall=(me,t,e,ago)=>{init(me,1940,6,14);const k='tx';S.fac[k]={n:'測試',m:[me],leader:me};N_(me).fac=k;if(!allied(me,t))joinFaction(t,k,true);war(me,e,ago);war(t,e,ago);capitulate(t,e);return mail()};
 window.ask=()=>{};let x=fall('ENG','FRA','GER',280);ok('法國投降:來信',x&&/電台從6月14日起/.test(x.x)&&x.h==='巴黎來信',x);
 x=fall('ENG','LUX','GER',5);ok('盧森堡開戰 5 天就投降:不寄',!x||!/電台/.test(x.x),x);x=fall('CHI','SHX','JAP',890);ok('山西打了兩年多:寄',x&&/山西的電台/.test(x.x),x);
 capitulate('YUN','JAP');ok('一局只有一封',!(S.ltr.q||[]).some(q=>q.id==='ally_fall'),1);
 for(const me of['CHI','GER']){init(me,1936,11,25);window.ask=(t,ti,tx,o)=>o[0][1]();addSpirit(N_('CHI'),'ger_advisors');const had=hasSpirit(N_('CHI'),'ger_advisors');EXP_EVENTS.find(e=>/防共協定/.test(e.run+'')&&/ger_advisors/.test(e.run+'')).run();x=mail();ok(me==='CHI'?'德國顧問離開:來信':'玩德國不寄',me==='CHI'?had&&x&&/講義/.test(x.x):!x||!/講義/.test(x.x),x)}
 init('CHI',1936,11,25);EXP_EVENTS.find(e=>/防共協定/.test(e.run+'')&&/ger_advisors/.test(e.run+'')).run();x=mail();ok('沒有顧問團:不寄',!x||!/講義/.test(x.x),x);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
