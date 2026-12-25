// 0.49 求援成功時對方的回覆語氣
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));newGame('CHI',{exp:true});UI.started=true;const N=N_('CHI'),U=N_('USA');N.lines=[];const L=[];for(let i=0;i<13;i++){S.day+=20;L.push(aidReply(N,U,'art'))}
 ok('語氣依次數變',/樂意/.test(L[1])&&/查收/.test(L[2])&&/又是您/.test(L[4])&&/前六封/.test(L[6])&&/前十封/.test(L[10])&&/前十一封/.test(L[11])&&/前十二封/.test(L[12]),L);
 ok('別國分開算',aidReply(N,N_('ENG'),'art')==='樂意協助。',1);S.day+=400;ok('一年後從頭算',aidReply(N,U,'fac')==='樂意協助。',1);
 ok('沒造坦克時不提坦克',!/坦克/.test(aidReply(N,U,'inf')),1);N.lines=[{eq:'tank',f:3}];ok('造坦克又要步槍',/坦克/.test(aidReply(N,U,'inf')),1);ok('坦克那句一年一次',!/坦克/.test(aidReply(N,U,'inf')),1);
 // 真的從外交頁求援
 S.day+=400;window.ask=()=>{};rebuildIndex();refreshAll();computeSupply();computeAir();const a0=window.aidAsk,s0=window.aidShip;window.aidAsk=()=>({ok:true,n:50});window.aidShip=()=>30;UI.dipSel='USA';UI.pane='dip';UI.aid=Object.assign(UI.aid||{},{rn:50,rk:'inf'});const e=document.createElement('button');e.dataset.act='aidreq';(document.getElementById('pane')||document.body).appendChild(e);e.click();const m=(S.log||[]).map(l=>l.msg||l.m||l.t||JSON.stringify(l)).find(x=>/同意援助/.test(x));ok('戰報那一行有回覆',/美國:「槍在路上/.test(m||''),m);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(p._errs||[]));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
