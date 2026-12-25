/* 0.50:剛攻下的省份 20 天內不自動撤兵、縱深梯次進攻的條件、集中攻勢提醒、戰報的空軍按鈕、庫存太多的提醒 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  let hits=[];window.ask=()=>Promise.resolve(0);window.showEvent=()=>{};
  const ng=()=>{newGame('GER',{exp:true});declareWar('GER','POL',{force:true});rebuildIndex();computeSupply();computeAir();UI_.started=true;document.getElementById('start').hidden=true;return N_('GER')};
  const pull=u=>(u.mvL||u.mv||[]);
  const er0=window.encRisk;
  const run=(set)=>{const N=ng();const F=[...Array(NL).keys()].filter(i=>S.prov[i].c==='GER'&&NB[i].some(q=>q<NL&&S.prov[q].c==='POL')&&NB[i].filter(q=>q<NL&&S.prov[q].c==='GER').length>=2);const q=F[0];
    const us=S.units.filter(u=>u.tag==='GER'&&!u.sea).slice(0,24);const A={id:901,n:'甲軍',front:{tgt:'POL'},obj:null},B={id:902,n:'乙軍',front:{tgt:'POL'},obj:null};N.armies=[A,B];for(const u of S.units)if(u.tag==='GER'){u.army=null;u.hg=null;u.og=null;u.gar=null}
    us.forEach((u,i)=>{u.p=q;u.path=[];u.att=null;u.man=null;u.org=1;u.str=1;u.army=i<12?901:902});rebuildIndex();window.encRisk=(t,x)=>x===q?{risky:true}:null;set(q);
    armyPlanTick(N,A);armyPlanTick(N,B);window.encRisk=er0;return{q,n:us.filter(u=>u.evD!=null&&u.evD!==q&&u.path.length).length,left:us.filter(u=>!u.path.length||u.path[u.path.length-1]===q).length}};
  let r=run(q=>{S.prov[q].capD=null});ok('平常:有危險的省份會撤兵',r.n>0,pname(r.q)+' 撤 '+r.n);
  r=run(q=>{S.prov[q].capD=S.day-5;S.prov[q].capBy='GER'});ok('我軍 5 天前攻下:兩個集團軍都不撤',r.n===0,'撤 '+r.n);
  r=run(q=>{S.prov[q].capD=S.day-20;S.prov[q].capBy='GER'});ok('滿 20 天:照常撤',r.n>0,'撤 '+r.n);
  r=run(q=>{S.prov[q].capD=S.day-5;S.prov[q].capBy='ITA'});ok('不是我軍攻下的:照常撤',r.n>0,'撤 '+r.n);
  /* capture 會記下是誰打下的 */
  {const N=ng();const e=[...Array(NL).keys()].find(i=>S.prov[i].c==='POL'&&NB[i].some(q=>q<NL&&S.prov[q].c==='GER'));const f=['captureProv','capture','takeProv','occupy'].map(k=>window[k]).find(x=>typeof x==='function');if(f){f(e,'GER');if(S.prov[e].c!=='GER')f('GER',e);ok('記下攻下的國家',S.prov[e].capBy==='GER'&&justTook('GER',e),pname(e))}else ok('找不到佔領函式',false)}
  /* 國策 */
  {newGame('SOV',{exp:true});const L=focusList('SOV'),f=L.find(x=>(x.id||x[0])==='sl_deep'),o=focusOpt(f)||f;const t=JSON.stringify([o.ct,o.avail&&o.avail.t,f.avail&&f.avail.t]);ok('縱深梯次進攻只要機械化軍團',t.includes('機械化軍團')&&!t.includes('坦克集團軍'),t.slice(0,160))}
  /* 每國:中後期國策的條件不會指到別條路線 */
  {const bad=[];for(const t in FOCUS2){const L=FOCUS2[t]();const by=new Map(L.map(f=>[f.n,f]));for(const f of L)if(f.late&&f.route&&f.route!=='共通'){const all=x=>x?[x.t,...(x.ps||[]).flatMap(all)]:[],tx=all(f.avail).join('|');for(const [n,g] of by)if(g.late&&g.route&&g.route!=='共通'&&g.route!==f.route&&tx.includes('國策「'+n+'」'))bad.push(t+':'+f.n+'→'+n)}}ok('八國都沒有跨路線的前置國策',!bad.length,bad.join('、'))}
  /* 庫存 */
  {const N=ng();const L=()=>S.log.filter(l=>/倉庫裡多出/.test(l.msg));S.day=S.day-S.day%10+10;N.stock.mtank=299;surplusNote(N);const a=L().filter(l=>/中型/.test(l.msg)).length;N.stock.mtank=552;surplusNote(N);const b1=L().filter(l=>/中型/.test(l.msg));surplusNote(N);S.day+=10;surplusNote(N);ok('552 輛中型坦克提醒一次',a===0&&b1.length===1&&L().filter(l=>/中型/.test(l.msg)).length===1,b1[0]&&b1[0].msg);
    ok('開局不會一堆提醒',L().filter(l=>!/中型/.test(l.msg)).length===0,L().map(l=>l.msg.slice(0,24)).join('/'));
    N.stock.inf=1e6;S.day+=10;surplusNote(N);ok('步兵裝備也算',L().some(l=>/步兵裝備/.test(l.msg)),L().find(l=>/步兵裝備/.test(l.msg)).msg);
    const u=S.units.filter(x=>x.tag==='GER');const x0=surplusOf(N).find(x=>x.k==='inf').n;u.forEach(x=>x.str=.5);ok('各師還缺的先扣掉',surplusOf(N).find(x=>x.k==='inf').n<x0)}
  /* 集中攻勢 */
  {const N=ng();const us=S.units.filter(u=>u.tag==='GER'&&!u.sea).slice(0,30);const q=[...Array(NL).keys()].find(i=>S.prov[i].c==='GER'&&S.sup.GER[i]>0&&NB[i].some(x=>x<NL&&S.prov[x].c==='POL'));const e=NB[q].find(x=>x<NL&&S.prov[x].c==='POL');const A={id:901,n:'甲軍',front:{tgt:'POL'},obj:null};N.armies=[A];us.forEach(u=>{u.p=q;u.path=[];u.att=null;u.org=1;u.str=1;u.army=901});rebuildIndex();
    window.__h=[];const st=()=>S.log.filter(l=>/還沒開始:要在陸軍頁/.test(l.msg)).length;UI_.spo={A:901,e,lend:[],pick:false,d:S.day};S.day+=2;spoNag(N);const a=st();S.day++;spoNag(N);const b1=st();S.day++;spoNag(N);ok('選好目標 3 天沒按:提醒一次',a===0&&b1===1&&st()===1,[a,b1,st(),spoBlock(N,e)].join());
    UI_.tab='army';renderPane(true);const bt=[...document.querySelectorAll('[data-act="spos"]')];ok('面板上只有一個「開始集結」,寫出師數',bt.length===1&&/\d+ 師/.test(bt[0].textContent)&&document.body.textContent.includes('還沒開始。'),bt.map(x=>x.textContent).join());UI_.spo=null}
  /* 空軍按鈕 */
  {const N=ng();const e=[...Array(NL).keys()].find(i=>S.prov[i].c==='POL'&&P[i].c&&P[i].c.length);const base={E:e,at:'GER',dt:'POL',d0:S.day-9,d1:S.day-1,nA:5,nD:3,r:.6,r0:.6,la:1,ld:.5,why:'攻方停止進攻',f:[],won:false};
    const btn=cs=>{S.btLog=[{...base,...cs}];UI_.btOpen=true;UI_.tab='army';renderPane(true);return document.querySelectorAll('[data-act="airgo"]')};
    ok('不是空軍的原因:沒有按鈕',btn({cs:'補給不足'}).length===0);let x=btn({cs:'敵方空軍佔優(守方戰力 +12%,含近接支援)'});ok('因為空軍輸:有按鈕',x.length===1);
    ok('我軍因為空軍打贏:沒有按鈕',btn({cs:'攻方空軍佔優(制空權與近接支援)',won:true}).length===0);x=btn({cs:'敵方空軍佔優(守方戰力 +12%,含近接支援)'});x[0].click();ok('點了打開那個空域',UI_.tab==='air'&&UI_.az===PAZ[e],AZ[UI_.az].name);
    S.log=[];log(dtl(btHead({...base,cs:'敵方空軍佔優(守方戰力 +12%)'}),'x'),'','mil');UI_.logOpen=true;UI_.tab='overview';renderPane(true);ok('日誌也有按鈕',document.querySelectorAll('[data-act="airgo"]').length===1,S.log[0].msg)}
  /* 不能主動宣戰的國家不能自己保證獨立 */
  {const go=tag=>{newGame(tag,{exp:true});rebuildIndex();computeSupply();computeAir();UI_.started=true;UI_.tab='dip';UI_.dipSel='CHI';renderPane(true);return N_(tag)};const q=()=>document.querySelectorAll('[data-act="guar"]').length,tx=()=>document.getElementById('pane').textContent;
    let N=go('USA');ok('美國孤立主義:按鈕不能按,寫出原因',q()===0&&/不能保證獨立:「孤立主義」/.test(tx()),guarWhy(N));FX.guar(N,'CHI');ok('國策給的保證不受影響',N.guar.includes('CHI'));N.guar=[];
    setSpiritLv(N,'usa_iso',.2);renderPane(true);ok('孤立主義減弱但還在:仍然不能',q()===0);setSpiritLv(N,'usa_iso',0);renderPane(true);ok('孤立主義消失後可以按',q()===1&&!guarWhy(N));N=go('ENG');ok('英國照常可以按',q()===1);N=go('FRA');ok('法國照常可以按',q()===1)}
  /* 不能主動宣戰的國家不能加入陣營;美國走出中立要世界真的打起來 */
  {newGame('USA',{exp:true});rebuildIndex();const N=N_('USA'),AL=N_('ENG').fac;ok('孤立主義:不能自己加入陣營',/孤立主義/.test(joinWhy('USA',AL)),joinWhy('USA',AL));ok('也不會被邀請進去',/孤立主義/.test(inviteWhy('USA',AL))&&!aiAcceptInvite('USA',AL));
    const F=focusById('USA','u_inter');N.focus.done.push('u_fdr','u_neutral','u_quar');N.decUnl=['u_fireside'];N.pp=200;ok('世界和平:介入主義與爐邊談話都不行',!focusAvail(N,F)&&!decCheck(N,'u_fireside').ok,decCheck(N,'u_fireside').why);
    declareWar('JAP','CHI',{force:true});ok('中日交戰:兩個都可以',focusAvail(N,F)&&decCheck(N,'u_fireside').ok);
    for(let i=0;i<5;i++){N.pp=200;N.decCd={};execDecision(N,'u_fireside')}ok('爐邊談話 5 次後可以加入同盟國',!hasSpirit(N,'usa_iso')&&joinWhy('USA',AL)==='',joinWhy('USA',AL));
    newGame('USA',{exp:true});rebuildIndex();newGame('USA',{exp:true});joinFaction('USA',N_('ENG').fac);ok('國策與事件直接加入不受影響',N_('USA').fac===N_('ENG').fac);newGame('SWE',{exp:true});rebuildIndex();ok('其他國家照舊',joinWhy('SWE',N_('ENG').fac)==='')}
  return out});
  console.log(R.join('\n'));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})();
