// 信箱與首都遷回(0.48)。用法:H=.../tests/sim/h.js APP=.../app node tests/mail.js [截圖路徑]
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const R=[],ok=(c,t)=>R.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 newGame('CHI',{exp:true});UI.started=true;const st=document.getElementById('start');if(st)st.hidden=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 S.chron=[{d:S.day,k:'mail',msg:'華沙來信:舊信:有冒號'},{d:S.day,k:'war',msg:'不是信'}];ok(mailBox().length===1&&S.mail[0].h==='華沙來信'&&S.mail[0].x==='舊信:有冒號','舊存檔從編年史補信');
 ltrQ('tst','SWE','tst','郵差說這封信走了半年。','測試原因。',{pri:9});ltrS().last=-999;ltrSend();ok(S.mail.length===2&&S.mail[1].x==='郵差說這封信走了半年。'&&S.mail[1].w==='測試原因。','寄來的信進信箱');
 ok(JSON.parse(JSON.stringify(S)).mail.length===2,'存檔保留');
 const N=N_('CHI'),cq=provByCity('重慶');ok(N.cap0!=null&&pname(N.cap0)==='南京','原首都 '+pname(N.cap0));N.capital=cq;
 const run=n=>{for(let i=0;i<n;i++){S.day++;capHomeDay()}};
 N.war=['JAP'];run(60);ok(N.capital===cq,'交戰中不遷回');N.war=[];S.prov[N.cap0].c='JAP';run(60);ok(N.capital===cq,'原首都被佔不遷回');
 S.prov[N.cap0].c='CHI';run(30);ok(N.capital===cq,'未滿 30 天不遷回');N.war=['JAP'];run(1);N.war=[];run(30);ok(N.capital===cq,'中間又開戰就重新計算');run(1);ok(N.capital===N.cap0,'滿 30 天遷回:'+S.log.map(l=>l.msg).find(m=>/遷回/.test(m)));
 return R.join('\n')}));
await p.evaluate(()=>document.querySelector('[data-tab="dip"]').click());await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-act="mail"]').click());await p.waitForTimeout(200);
console.log(await p.evaluate(()=>{const t=document.getElementById('mailbox');return (t&&/收到 2 封/.test(t.innerText)&&/半年/.test(t.innerText)?'過 ':'錯 ')+'外交分頁打開信箱'}));if(process.argv[2])await p.screenshot({path:process.argv[2]});
await p.evaluate(()=>document.querySelector('#mailbox [data-close]').click());console.log(await p.evaluate(()=>(document.getElementById('modal').hidden&&!UI.evOpen?'過 ':'錯 ')+'關閉'));
console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
