// 0.48.3 第二組:加入陣營先問領袖、北極海冰、送飛機貢獻減半
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));
const a=await p.evaluate(()=>{const o={};const E=[];window.showEvent=(t,ti,tx,op)=>E.push([t,ti,tx,op]);window.autoPauseHit=()=>{};const go=t=>{newGame(t,{exp:true});rebuildIndex();refreshAll();computeSupply();computeAir();E.length=0};
 const run=(t,id)=>focusById(t,id)[7](N_(t));
 go('ENG');run('JAP','jap_tri');o.ai=N_('JAP').fac===N_('GER').fac&&!!N_('JAP').fac;
 go('GER');run('JAP','jap_tri');o.ask=E.map(e=>e.slice(0,3));const G=N_('GER').fac;o.wait=N_('JAP').fac!==G;o.jf=N_('JAP').fac;E[0][3][1][1]();o.no=N_('JAP').fac!==G;E[0][3][0][1]();o.yes=N_('JAP').fac===N_('GER').fac;
 go('JAP');run('JAP','jap_tri');o.pl=N_('JAP').fac===N_('GER').fac;
 go('GER');N_('JAP').ideo='com';N_('GER').ai=true;run('JAP','jap_tri');o.com=N_('JAP').fac!==N_('GER').fac;
 go('ENG');declareWar('GER','ENG');E.length=0;run('USA','u_joinal');o.usE=E.map(e=>e[1]);const u=E.find(e=>/希望加入/.test(e[1]));o.usAsk=!!u&&/立刻參加/.test(u[2]);if(u)u[3][0][1]();o.usF=[N_('USA').fac,N_('ENG').fac,atWar('USA','GER')];o.us=N_('USA').fac===N_('ENG').fac&&atWar('USA','GER');
 go('GER');declareWar('ENG','ITA');FX.joinAllies(N_('ITA'),null,true);o.force=true;
 // 海冰
 go('ENG');const f=s=>P.findIndex((q,i)=>i<NL&&q.s.length&&q.c.some(c=>c[0].includes(s)));const day=(m)=>{let d=0;while(dateOf(d).m!==m)d++;S.day=d};const rt=(x,y)=>{const r=seaRoute(f(x),f(y),'ENG');return r?r.map(z=>SEA(z).name):null};
 for(const m of[1,8]){day(m);o['m'+m]=[rt('倫敦','東京'),rt('漢堡','東京'),rt('紐約','東京'),rt('倫敦','莫曼斯克')]}
 day(1);window.CAPT='oldice';o.old=rt('倫敦','東京').some(z=>ICE_N.includes(z));window.CAPT='';
 o.ports=[...Array(NL).keys()].filter(i=>P[i].s.length&&P[i].s.every(z=>iceSet().has(z))&&PV[i]>0).map(i=>pname(i)+PV[i]);o.txt=iceTxt(P[[...Array(NL).keys()].find(i=>P[i].s.length&&P[i].s.every(z=>iceSet().has(z)))].s,[NL]);o.set=iceSet().size;
 // 援助
 go('USA');declareWar('GER','FRA');const g=()=>((S.ctb.GER||{}).USA||[0,0,0,0])[3];S.ctb={};aidCredit('USA','FRA',100);const x=g();S.ctb={};aidCredit('USA','FRA',100,.5);o.aid=[x,g()];return o});
ok('電腦領袖照舊答應',a.ai);ok('玩家領袖先問',a.wait&&a.ask.length===1,a.ask);ok('拒絕/同意',a.no&&a.yes);ok('玩家自己選國策、電腦德國答應',a.pl);ok('共產與法西斯拒絕',a.com);ok('美國問英國玩家、同意後參戰',a.usAsk&&a.us,[a.usE,a.usF,a.jf]);
const ice=r=>r&&r.some(z=>/喀拉|拉普|東西伯|楚科奇|波弗特/.test(z));ok('一月繞路',a.m1.slice(0,3).every(r=>r&&!ice(r)),a.m1.map(r=>r&&r.length));ok('八月可走',a.m8.slice(0,3).every(ice),a.m8.map(r=>r&&r.length));ok('摩爾曼斯克全年',a.m1[3]&&a.m1[3].join()===a.m8[3].join());ok('開關',a.old);ok('海域名稱齊全',a.set===7,a.ports);ok('說明',/7~9/.test(a.txt));ok('援助減半',a.aid[1]*2===a.aid[0],a.aid);
R.push(JSON.stringify(a.m1[0]));console.log(R.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
