// 別國做了決定、我國只看到結果的四封信(H=… APP=… node tests/ltr049b.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.showEvent=()=>{};window.ask=()=>{};
 const init=(me,y,m,d,f)=>{newGame(me,{exp:true});UI.started=true;UI.evOpen=false;UI.evq=[];UI.pauseList=[];rebuildIndex();refreshAll();S.day=dayOf(y,m,d);if(f)f();ltrScan();ltrS().q=[];S.mail=[]};
 const mail=s=>{S.day++;ltrScan();UI.evOpen=false;UI.evq=[];UI.pauseList=[];ltrS().last=-999;for(let i=0;i<4;i++){ltrSend();ltrS().last=-999}return(S.mail||[]).find(x=>x.x.includes(s))};
 for(const me of['ENG','FRA','USA']){init(me,1939,8,22);S.fired.pactOK=true;const x=mail('莫斯科的回電');ok(me+(me==='USA'?':不寄':':德蘇條約'),!!x===(me!=='USA'),x)}
 init('ENG',1940,8,22,()=>{S.fired.pactOK=true});let x=mail('莫斯科的回電');ok('讀舊存檔(條約早就簽了):不補寄',!x,x);
 const ax=()=>{S.fac.tx={n:'軸心',m:['GER'],leader:'GER'};N_('GER').fac='tx';joinFaction('ITA','tx',true)};
 init('GER',1943,9,8,ax);leaveFaction('ITA');x=mail('號碼沒有錯');ok('德國:義大利退出',!!x,x);init('GER',1943,9,8,ax);leaveFaction('GER');x=mail('號碼沒有錯');ok('德國自己退出:不寄',!x,x);
 init('JAP',1945,8,8,()=>addNap('JAP','SOV',1825));sovAugust(N_('SOV'));x=mail('同一份條約');ok('日本:蘇聯廢約宣戰',!!x,x);init('JAP',1945,8,8,()=>addNap('JAP','SOV',1825));declareWar('JAP','SOV');x=mail('同一份條約');ok('日本自己撕約:不寄',!x&&atWar('JAP','SOV'),x);
 init('SOV',1941,6,21,()=>{S.fired.pactOK=true});declareWar('GER','SOV',{force:true});x=mail('運糧列車');ok('蘇聯:德國入侵',!!x,x);init('SOV',1941,6,21,()=>{S.fired.pactOK=true});declareWar('SOV','GER',{force:true});x=mail('運糧列車');ok('蘇聯先動手:不寄',!x,x);init('SOV',1941,6,21);declareWar('GER','SOV',{force:true});x=mail('運糧列車');ok('沒簽過條約:不寄',!x,x);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
