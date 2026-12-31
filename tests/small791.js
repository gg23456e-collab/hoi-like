// 0.79.1 小國試玩回報:不要了的省份、志願軍、最後通牒說明、援助天數、撤港口、手動指揮、結局師數、首都失守、放大鏡、翻譯官
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));let A=[];const ask0=window.ask;window.showEvent=()=>{};window.ask=(t,h,x)=>{A.push([t,h,x])};window.ltrShow=()=>{};const pv=provByCity;
 const init=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir()};const war=(a,b,ago)=>{for(const[x,y]of[[a,b],[b,a]])if(!N_(x).war.includes(y))N_(x).war.push(y);S.warStart[[a,b].sort().join('-')]=S.day-(ago||0)};
 // 放大鏡
 {const s0=S;S=null;let e='';try{movePicker(true)}catch(x){e=x.message}S=s0;ok('沒選國家按放大鏡不出錯',!e,e)}
 // 最後通牒
 init('CZE');A=[];ULT['GER-CZE']();ok('捷克:沒有人會幫忙',/目前沒有國家會和我國一起打德國/.test(A[0][2]),A[0][2].slice(-40));N_('FRA').guar.push('CZE');A=[];ULT['GER-CZE']();ok('捷克:法國保證過',/法國會一起打德國/.test(A[0][2]),A[0][2].slice(-40));
 {const L=[];const p0=callPlan('GER','CZE').now;declareWar('GER','CZE');ok('說會參戰的真的參戰',p0.includes('FRA')&&atWar('FRA','GER'))}
 init('ENG');N_('ENG').guar.push('POL');A=[];const m=factionOf('ENG')&&factionOf('ENG').m;ok('英國的盟友說明',!m||typeof bkPalTxt('ENG','GER','POL')==='string',bkPalTxt('ENG','GER','POL'));
 // 志願軍
 init('SWE');war('FIN','SOV',10);{const u=S.units.filter(u=>u.tag==='SWE').slice(0,2),q=S.units.find(u=>u.tag==='FIN').p;for(const x of u){x.vol='SWE';x.tag='FIN';x.p=q}rebuildIndex();const h=volHTML('FIN');ok('志願軍位置',h.includes(pname(q))&&h.includes('2 個師'),h);volLost(u[0]);ok('志願軍損失',volHTML('FIN').includes('被殲滅 1 個師'));ok('別國沒有',volHTML('POL')==='')}
 // 援助天數:和每日生產相同
 {const T=N_('POL');dayProduction(T);const k='inf',s0=T.stock[k],d=eqDay(T,k);dayProduction(T);const g=T.stock[k]-s0;ok('每天產量和結算相同',Math.abs(g-d)<Math.max(.02,d*.02),[d,g]);const x=aidDayTxt(T,k,Math.ceil(eqDay(T,k)*30));ok('等於 30 天',/30 天/.test(x),x);const c=T.cMil;T.cMil=0;ok('沒有軍工廠',/沒有軍工廠/.test(aidDayTxt(T,k,5)));T.cMil=c}
 // 不要了的省份
 init('POL');war('POL','GER');const N=N_('POL');N.autoDef=true;organize(N);const f=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='POL'&&i!==N.capital&&hostileAdj('POL',i))f.push(i);const s=f[0];const a={id:9001,n:'測試',front:{tgt:'GER'}},A0=N.armies[0];const F0=planFront(N,A0.front?A0:Object.assign(A0,{front:{tgt:'GER'}}));const q=F0.find(i=>i!==N.capital);
 ok('平常會守',F0.includes(q),pname(q));skipToggle(N,q);ok('不要了就不排進前線',!planFront(N,A0).includes(q));ok('其他省照守',planFront(N,A0).length===F0.length-1);A0.manFront=true;ok('手動指定的前線不受影響',planFront(N,A0).includes(q));A0.manFront=false;ok('留守名單沒有',!portGuardList('POL').includes(q));skipToggle(N,q);ok('改回來',planFront(N,A0).includes(q));
 {for(const i of F0)skipToggle(N,i);ok('整條都標了照舊守',planFront(N,A0).length>0);for(const i of F0)skipToggle(N,i);ok('首都不能標',!(skipToggle(N,N.capital),skipDef('POL',N.capital))&&skipHTML(N.capital)==='');delete N.skipP}
 ok('電腦不受影響',!skipDef('GER',q));ok('按鈕',skipHTML(q).includes('這個省不要了'));
 // 手動指揮
 {const us=S.units.filter(u=>u.tag==='POL'&&!u.path.length).slice(0,4);for(const u of us){u.man=true;u.att=null}const n0=()=>S.log.filter(l=>/還由你手動指揮/.test(l.msg)).length;manIdleDay();S.day+=29;manIdleDay();ok('29 天不提醒',n0()===0);S.day++;manIdleDay();ok('30 天提醒',n0()===1,(S.log.find(l=>/手動指揮/.test(l.msg))||{}).msg);S.day+=40;manIdleDay();ok('只提醒一次',n0()===1);for(const u of us)u.man=false;manIdleDay()}
 // 撤港口
 {const pt=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='POL'&&P[i].s.length)pt.push(i);for(const i of pt.slice(1)){S.prov[i].c='GER'}rebuildIndex();const u=S.units.find(u=>u.tag==='POL');for(const x of S.units)if(x.p===pt[0]&&x!==u)x.p=N.capital;u.p=pt[0];rebuildIndex();S.aidQ=[{k:'eq',f:'ENG',t:'POL',e:'inf',n:50,arr:S.day+20,d:S.day}];u.path=[N.capital];const m=portLeave([u],N.capital);ok('調走最後港口守軍',/最後一個港口/.test(m),m);S.aidQ=[];ok('沒有援助不提醒',portLeave([u],N.capital)==='');u.path=[]}
 // 首都失守
 init('PRC');{const c=N_('PRC').cap0;chronDaily();war('PRC','JAP');S.prov[c].c='JAP';chronDaily();ok('首都失守記進回憶錄',S.chron.some(x=>x.msg.startsWith('首都'+pname(c)+'失守')),S.chron.slice(-1)[0]);S.prov[c].c='PRC';chronDaily();ok('收復首都',S.chron.some(x=>x.msg==='收復首都'+pname(c)+'。'),S.chron.slice(-1)[0])}
 // 結局師數
 {S.annQ={L1:{p:1,tag:'PRC',mine:true,n:{'步兵師':2}}};chronX().lost=9;const t=chronEndText();ok('當天的也算',t.includes('11 個師被殲滅'),t.slice(0,60));ok('不改紀錄',chronX().lost===9);S.annQ=null}
 // 翻譯官
 {const W={u:{}};let k=0;for(const x of WL.long)if(!x.includes('翻譯官'))W.u[x]=1;ok('國共專用的一句',wlPick(W,'long','CHI')===CP_TR);W.u[CP_TR]=1;ok('寄過就沒有,也不抽別的翻譯官',!wlPick(W,'long','CHI'));ok('延安和山西也不抽',!wlPick(W,'long','SHX'));ok('別國有',(wlPick(W,'long','SOV')||'').includes('翻譯官'))}
 // 總動員
 ok('總動員寫人力',/會得到 [\d.]+k 人力/.test(DECISIONS.war_mob.note('',N_('PRC'))),DECISIONS.war_mob.note('',N_('PRC')));
 return R.join('\n')});console.log(r);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
