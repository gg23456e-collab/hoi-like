// 全陣營一起停戰(peace.js pnJoint)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(5);const er=[];p.on('pageerror',e=>er.push(e.message));const R=await p.evaluate(async()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=()=>{};
 const go=(me)=>{newGame(me,{exp:true});UI.started=true;computeSupply();rebuildIndex();refreshAll();computeAir();for(const N of Object.values(S.nations)){N.war=[];if(N.fac)leaveFaction(N.tag)}S.day=1500;S.conf=null;S.pn=null;S.fac={AL:{n:'同盟國',leader:'ENG',m:[],c:'#5a7fc0'}};for(const t of['ENG','FRA','BEL'])joinFaction(t,'AL');
  for(const t of['ENG','FRA','BEL'])declareWar('GER',t,{force:true});for(const N of Object.values(S.nations))N.war=N.war.filter(e=>['ENG','FRA','BEL','GER'].includes(e)&&['ENG','FRA','BEL','GER'].includes(N.tag)&&(e==='GER')!==(N.tag==='GER'));for(const t of['ENG','FRA','BEL'])S.warStart[pnKey('GER',t)]=S.day-800};
 const take=(t,n)=>{let k=0;for(let i=0;i<NL&&k<n;i++)if(S.prov[i].o===t&&S.prov[i].c===t&&i!==N_(t).capital){S.prov[i].c='GER';k++}refreshAll()};
 const names=['ENG','FRA','BEL'];
 go('SWI');let J=pnJoint('FRA','GER');ok('法國能找盟友一起談',J&&names.every(t=>J.L.includes(t))&&!J.L.includes('GER'),J);ok('德國沒有盟友:沒有這個選項',!pnJoint('GER','FRA'));
 take('FRA',6);J=pnJoint('FRA','GER');let bl=pnJ(J,()=>pnBlocks('FRA','GER'));
 ok('要同意的:大國;小國跟著',JSON.stringify(pnNeed(J,bl,'keep').sort())==='["ENG","FRA"]',pnNeed(J,bl,'keep'));take('BEL',2);bl=pnJ(J,()=>pnBlocks('FRA','GER'));ok('要割地的小國也要同意',pnNeed(J,bl,'keep').includes('BEL')&&!pnNeed(J,bl,'restore').includes('BEL'));ok('提議的玩家不用再投票',!pnNeed(J,bl,'keep',null,'FRA').includes('FRA'));
 const e1=pnAlly(J,'ENG',bl,'restore'),e2=pnAlly(J,'ENG',bl,'keep');ok('全部歸還 +60、留下佔領的地 +0',e1.rows.some(r=>/歸還.*100%/.test(r[0])&&r[1]===60)&&e2.rows.some(r=>/歸還.*0%/.test(r[0])&&r[1]===0),[e1,e2]);
 const f2=pnAlly(J,'FRA',bl,'keep');ok('自己割地扣分,盟友割地不扣',f2.rows.some(r=>/法國讓出/.test(r[0])&&r[1]<0)&&!e2.rows.some(r=>/讓出/.test(r[0])),[f2,e2]);
 ok('不算兵力比和大國盟友',!e1.rows.some(r=>/兵力|大國盟友/.test(r[0])),e1.rows);ok('範圍外不受影響',pnSide('FRA').length===1||!pnSide('FRA').includes('ENG'),pnSide('FRA'));
 /* 簽約 */pnJ(J,()=>pnDo('FRA','GER','restore',null,bl));ok('一起停戰、沒人退出陣營',names.every(t=>!atWar(t,'GER')&&N_(t).fac==='AL'));ok('地都歸還',!S.prov.some(q=>q.c==='GER'&&names.includes(q.o)));
 /* 電腦每週 */const A0=pnAlly;const force=(yes,ger)=>{window._f=yes};
 go('SWI');take('FRA',6);pnTick();const si=window.surrenderInfo;const lose=t=>{const f=n=>n.tag===t?Object.assign({},si(n),{total:95,thr:100}):si(n);window.surrenderInfo=f};
 pnJointWeekly();ok('對方不願意就不停戰',atWar('FRA','GER')&&atWar('ENG','GER'));
 lose('GER');pnJointWeekly();ok('對方快投降、盟友不願意:不停戰',atWar('ENG','GER')||pnAlly(pnJoint('ENG','GER')||J,'ENG',[],'keep').ok);window.surrenderInfo=si;
 /* 對方是玩家 */let got=null;const se=window.showEvent;window.showEvent=(a,t,x,op,v)=>{got={a,t,x,op,h:v&&v.html||'',c:v&&v.confirm}};
 go('GER');take('FRA',6);pnTick();for(const t of names)N_(t).ws=.1;for(const k in S.pn.st)S.pn.st[k][1]=S.day-700;pnJointWeekly();
 ok('玩家是對方:陣營派使者',got&&/同盟國/.test(got.x)&&/一起和我國停戰/.test(got.x),got&&got.x);ok('視窗列出一起停戰的國家',got&&/全陣營一起/.test(got.h),got&&got.h.slice(0,300));
 const n0=got;got=null;pnJointWeekly();ok('30 天內不重複來',!got);if(n0){n0.op[0][1]();ok('接受:全部停戰',names.every(t=>!atWar(t,'GER')&&N_(t).fac==='AL'))}
 /* 玩家是盟友:投票 */got=null;go('BEL');take('FRA',6);pnTick();for(const t of names)N_(t).ws=.1;for(const k in S.pn.st)S.pn.st[k][1]=S.day-700;window.surrenderInfo=n=>n.tag==='GER'?Object.assign({},si(n),{total:45,thr:100}):si(n);const b0=window.pnBase;S.pn.no={};
 {const J=pnJoint('ENG','GER'),bl=pnJ(J,()=>pnBlocks('ENG','GER')),V=pnNeed(J,bl,'keep',null,'BEL').map(z=>pnAlly(J,z,bl,'keep'));pnVoteAsk(J,'ENG','GER','keep',bl,V);ok('玩家收到投票',got&&/就等我國/.test(got.x)&&got.op[0][0]==='同意',got&&got.x);got.op[1][1]();ok('反對:戰爭繼續、90 天不再問',atWar('BEL','GER')&&N_('BEL').fac==='AL'&&pnJWait(J,bl,'keep')===90);got.op[0][1]();ok('同意:一起停戰',names.every(t=>!atWar(t,'GER')&&N_(t).fac==='AL'))}window.surrenderInfo=si;window.showEvent=se;
 /* 玩家提議的視窗 */go('FRA');take('FRA',6);UI.dipSel='GER';UI.tab='dip';renderPane(true);const bt=document.querySelector('[data-act="peacej"]');ok('外交頁有按鈕',!!bt);if(bt)bt.click();const box=document.getElementById('pnbox');ok('視窗列出英國的分數',box&&box.querySelector('[data-pnal="ENG"]')&&!box.querySelector('[data-pnal="FRA"]'),box&&box.innerText.slice(0,400));
 ok('寫明沒有人退出或談不成',box&&/沒有人退出陣營|談不成/.test(box.textContent)&&!/單獨談和,退出/.test(box.textContent));const k=box.querySelector('[data-pnk="keep"]');if(k)k.click();const y=box.closest('[role=dialog]').querySelector('[data-yn="1"]');y.click();await new Promise(r=>setTimeout(r,50));
 ok('沒談成:戰爭繼續、不退出、同條件要等 90 天',atWar('FRA','GER')&&N_('FRA').fac==='AL'&&(Object.keys(S.pn.jno||{}).length>0||Object.keys(S.pn.no).some(k=>k[0]==='*')),S.pn);
 window.CAPT='nojoint';ok('可以關掉',!pnJoint('FRA','GER'));window.CAPT=null;
 return o});for(const x of R)console.log(x);if(er.length)console.log('錯',er.slice(0,3));await b.close();process.exit(er.length||R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
