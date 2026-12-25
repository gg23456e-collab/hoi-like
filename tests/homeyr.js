// 0.49 國內來信:每年最多 1 封,收復家鄉的信不佔額度(H=… APP=… node tests/homeyr.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};window.ltrShow=()=>{};
 newGame('CHI',{exp:true});UI.started=true;rebuildIndex();refreshAll();UI.evOpen=false;UI.evq=[];UI.pauseList=[];const real=window.hmList;let k=0,L=[];window.hmList=()=>L.map(c=>[c==='back'?7:9,c,c+(++k),null,'測試']);
 const n=()=>(S.mail||[]).filter(x=>/^國內來信/.test(x.h)).length;const at=y=>{while(dateOf(S.day).y<y)S.day++};const go=c=>{L=c;const a=n();hmSend();return n()-a};
 at(1938);ok('今年第一封會寄',go(['cas'])===1,n());S.day+=130;ok('同一年第二封一般的信不寄',go(['loss'])===0,n());ok('同一年收復的信照寄',go(['loss','back'])===1,S.mail.slice(-1)[0].x);
 S.day+=60;ok('收復的信之後也要隔 120 天',go(['nat'])===0,n());at(1939);S.day+=70;ok('隔年又可以寄',go(['nat'])===1,n());
 let c=0;for(let y=1940;y<=1945;y++){at(y);S.day+=140;c+=go(['z'+y]);S.day+=130;c+=go(['w'+y])}ok('1940~1945 每年剛好 1 封',c===6,c);
 S.day+=0;delete S.hm.yr;const d=S.hm.last;S.day=d+125;if(dateOf(S.day).y===dateOf(d).y)ok('舊存檔:今年寄過就不再寄',go(['old'])===0,1);at(1946);S.day+=130;delete S.hm.yr;ok('舊存檔:用完 5 封的隔年收得到',go(['old2'])===1,S.hm.n);
 window.hmList=real;for(let i=0;i<5;i++)step();ok('照常推進',true,1);return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
