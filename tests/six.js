// 0.48.3 六個小問題:被圍補給說明、船團損失先問、戰爭藉口作廢、國策沒有接壤、留下的師、面板沒跟上點數
const fs=require('fs');const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));
const a=await p.evaluate(()=>{window.showEvent=()=>{};window.ask=()=>{};newGame('GER',{exp:true});const s=document.querySelector('#start');if(s)s.style.display='none';UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();const N=N_('GER'),o={};
 // 1 被圍補給:布拉格與周圍
 o.home=supFrom('GER',N.capital);const pr=provByCity('布拉格');S.prov[pr].c='GER';S.prov[pr].capD=null;for(const y of NB[pr])if(y<NL&&S.prov[y].c==='GER')S.prov[y].c='CZE';for(const u of S.units)if(u.p===pr)u.p=N.capital;rebuildIndex();refreshAll();computeSupply();o.sup=S.sup.GER[pr];o.txt=supFrom('GER',pr);
 // 3 戰爭藉口
 N.justDone={tgt:'POL',until:S.day+200};o.old=justOld(N,'CZE');o.same=justOld(N,'POL');N.justDone.until=S.day;o.exp=justOld(N,'CZE');N.justDone.until=S.day+200;S.log=[];FX.claim(N,'FRA');o.log=S.log.map(l=>l.t||l.m||JSON.stringify(l)).join('|');
 // 4 國策
 const F=(t,id)=>focusWarTxt(N_(t),focusById(t,id));N.justDone={tgt:'FRA',until:S.day+200};o.danz=F('GER',(FOCUS2.GER().find(f=>(f.fx||[]).some(x=>x[0]==='claim'&&x[1]==='SOV'))||{}).id);o.cze=F('SOV',(FOCUS2.SOV().find(f=>(f.fx||[]).some(x=>x[0]==='guar'&&x[1]==='CZE'))||{}).id);
 const F2=FOCUS2.GER().find(f=>(f.fx||[]).some(x=>x[0]==='claim'&&x[1]==='POL'));o.pol=F('GER',F2.id);
 o.dec=decCheck(Object.assign(N,{pp:49.9}),'calm');o.dec2=decCheck(Object.assign(N,{pp:50}),'calm').ok;return o});
ok('首都沒有說明',a.home==='',a.home);ok('被圍有補給時說明來源',a.sup>0&&/布拉格/.test(a.txt)&&/不相連/.test(a.txt),[a.sup,a.txt]);
ok('舊藉口',a.old==='POL'&&a.same===null&&a.exp===null);ok('作廢寫進日誌',/波蘭的戰爭藉口作廢/.test(a.log),a.log);
ok('打蘇聯沒接壤',/蘇聯接壤/.test(a.danz)&&/法國的戰爭藉口會作廢/.test(a.danz),a.danz);ok('保證捷克沒接壤',/捷克/.test(a.cze),a.cze);ok('波蘭有接壤',!/接壤/.test(a.pol),a.pol);ok('點數寫目前',/目前 49/.test(a.dec.why)&&a.dec2,a.dec);
// 2 船團
const c=await p.evaluate(async()=>{newGame('ENG',{exp:true});UI.started=true;S.speed=0;refreshAll();computeSupply();computeAir();window.autoPauseHit=()=>{};declareWar('GER','ENG');computeAir();rebuildIndex();refreshAll();computeSupply();const N=N_('ENG');const src=[...Array(NL).keys()].filter(i=>S.prov[i].c==='ENG'&&P[i].tag==='ENG'&&P[i].s.length);const u=S.units.find(u=>u.tag==='ENG'&&!u.sea);u.p=src[0];rebuildIndex();const dst=[...Array(NL).keys()].find(i=>S.prov[i].c==='ENG'&&P[i].s.length&&km(i,u.p)>3000&&(seaRoute(u.p,i,'ENG')||[]).length>3);const rt=seaRoute(u.p,dst,'ENG');for(const f of S.fleets)if(f.tag==='ENG'||allied('ENG',f.tag))f.ships=Object.fromEntries(Object.keys(f.ships).map(k=>[k,0]));const G=S.fleets.find(f=>f.tag==='GER');G.z=rt[1]||rt[0];const o={loss:routeLoss('ENG',rt)};window.__u=u;window.__d=dst;window.__p=u.p;UI.units=[u];orderGo(dst,true);o.sea=!!u.sea;return o});
await p.waitForTimeout(200);const dl=await p.evaluate(()=>[...document.querySelectorAll('[role=dialog]')].map(e=>e.textContent).join('|'));ok('損失高先問',c.sea&&c.loss>=.4&&/損失 \d+% 的兵力/.test(dl),[c,dl.slice(0,160)]);
await p.evaluate(()=>[...document.querySelectorAll('[role=dialog] button')].find(b=>/先不要/.test(b.textContent)).click());await p.waitForTimeout(150);ok('取消就留在港口',await p.evaluate(()=>!__u.sea&&__u.p===__p));
await p.evaluate(()=>{window.__autoYes=0;UI.units=[__u];for(const f of S.fleets)if(f.tag==='GER')f.z=S.fleets.length&&P[provByCity('柯尼斯堡')].s[0];orderGo(__d,true)});await p.waitForTimeout(150);ok('沒有威脅就不問',await p.evaluate(()=>!!__u.sea&&!document.querySelector('[role=dialog]')));
// 5 留下的師
const d=await p.evaluate(()=>{const N=N_('ENG');for(const A of N.armies||[]){A.front=null;A.obj=null;A.hold=null;A.reserve=null}for(const u of S.units)if(u.tag==='ENG')u.man=false;const n=idleRear(N).reduce((a,x)=>a+x[1],0),k=idleKeep(N),m=idleRear(N).length;const L=S.units.filter(u=>u.idk!=null).slice(0,8);const q=L[0]&&[...Array(NL).keys()].find(i=>S.prov[i].c==='ENG'&&i!==L[0].p&&!NB[i].some(y=>y<NL&&S.prov[y].c==='GER'));for(const u of L)u.p=q;return[n,k,m,idleRear(N).reduce((a,x)=>a+x[1],0)]});
ok('留下的師不再提醒,移動後恢復',d[0]>=6&&d[1]===d[0]&&d[2]===0&&d[3]>=6,d);
// 6 面板:滑鼠停在面板上、暫停後,3 秒內要補畫
await p.evaluate(()=>{UI.tab='overview';UI.units=[];N_('ENG').pp=49.5;renderPane(true);UI.paneHover=true;N_('ENG').pp=51;UI.tick=true});const btn=()=>p.evaluate(()=>/政治點數 51/.test(document.querySelector('#pane').textContent));await p.waitForTimeout(300);const e0=await btn();await p.waitForTimeout(3300);const e1=await btn();ok('暫停後面板補畫',!e0&&e1,[e0,e1]);
console.log(R.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
