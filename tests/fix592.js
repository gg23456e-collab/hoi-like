// 0.59.2:停戰後的假戰報、起義省份的兩軍共處、復國說明、死路的退路、敗因、油田與國策名稱、只停一路
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=()=>{};
 const start=me=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;UI.pauseList=null;rebuildIndex();refreshAll();computeSupply();computeAir()};
 const war=(a,c)=>{if(atWar(a,c))return;N_(a).war.push(c);N_(c).war.push(a);S.warStart[[a,c].sort().join('-')]=S.day},end=(a,c)=>{N_(a).war=N_(a).war.filter(x=>x!==c);N_(c).war=N_(c).war.filter(x=>x!==a)};
 const at=c=>provByCity(c),put=(t,q,n,s)=>{const L=[];for(let i=0;i<n;i++){addUnit(t,'inf',q,s||1,1);L.push(S.units[S.units.length-1])}rebuildIndex();return L},clr=q=>{S.units=S.units.filter(u=>u.p!==q);rebuildIndex()};
 /* 4 停戰換邊 */
 const setup=()=>{start('JAP');for(const N of Object.values(S.nations))N.war=[];war('JAP','ITA');war('JAP','GER');const E=at('羅馬'),F=NB[E].find(q=>q<NL);S.prov[F].c='JAP';clr(E);clr(F);const A=put('JAP',F,4),D=put('ITA',E,2).concat(put('GER',E,1));for(const u of A)u.att=E;BT.clear();S.btLog=[];
   const bt={E,at:'JAP',dt:'ITA',us:A,ds:D,usA:A,dsA:D,nA:4,nAall:4,nD:3,nDall:3,r:1.2,ap:10,dp:8,zA:1,zD:1,wA:1,wD:1,dirs:1};btTrack(bt,A,D);S.day+=6;return{E,F,A,D,t:BT.get(E)}};
 {const x=setup();x.t.seen=S.day-1;end('JAP','ITA');clr(x.E);put('ITA',x.E,2);const f=N_('JAP').fac;const F0=f||'TST';if(!f){S.fac.TST={n:'測試',leader:'JAP',m:['JAP']};N_('JAP').fac='TST'}if(N_('ITA').fac)leaveFaction('ITA',true);S.fac[F0].m.push('ITA');N_('ITA').fac=F0;ok('前提:對方已是盟友,守軍裡有還在交戰的德軍',allied('JAP','ITA')&&[...x.t.td].includes('GER'));btFinish();ok('換邊後不寫進攻成功',!S.btLog.length,S.btLog)}
 {const x=setup();x.t.seen=S.day;clr(x.E);cityInit();capture(x.E,'JAP');end('JAP','ITA');S.day++;btFinish();ok('真的打下來的照樣寫',S.btLog.length===1&&S.btLog[0].won,S.btLog)}
 {const x=setup();x.t.seen=S.day-1;S.units=S.units.filter(u=>!(u.p===x.E&&u.tag==='ITA'));rebuildIndex();S.prov[x.E].c='GER';end('JAP','ITA');btFinish();ok('德軍還守著:照樣寫沒打下來',S.btLog.length===1&&!S.btLog[0].won,S.btLog)}
 /* 9 敗因 */
 {const t={sn:{c:{n:1}},r0:.4,nD0:3,maxD:14,nA0:1,maxA:12};const c=btCause(t,{won:false,why:'攻方組織耗盡',rp:1.6,pn:3});ok('敗因寫出之後的增援',/開打時只有 1 師/.test(c)&&/增援到最多 14 師/.test(c),c);t.maxD=3;ok('沒有增援就不寫',!/增援/.test(btCause(t,{won:false,why:'攻方組織耗盡',rp:1.6,pn:3})))}
 /* 8 死路 */
 {start('SWI');for(const N of Object.values(S.nations)){N.war=[]}war('SOV','GER');const M=at('慕尼黑');for(let i=0;i<NL;i++)if(S.prov[i].c==='GER')S.prov[i].c='SOV';const q=NB[M].find(x=>x<NL&&P[x].tag==='GER');S.prov[M].c='GER';S.prov[q].c='GER';clr(M);clr(q);N_('GER').capital=at('柏林');rebuildIndex();
   ok('連不回首都:是死路',!!escDead('GER',M,q),escDead('GER',M,q));const s=escRouteTxt('GER',M,[q]);ok('警告寫明',/是死路/.test(s),s);N_('GER').capital=q;ok('連得回去照舊',!escDead('GER',M,q)&&escRouteTxt('GER',M,[q])===`退路只剩${pname(q)}`)}
 /* 5 起義 */
 {start('SWI');const pr=at('布拉格'),L=[];for(let i=0;i<NL;i++)if(P[i].tag==='CZE'){S.prov[i].c=S.prov[i].o='GER';L.push(i);clr(i)}put('GER',pr,2);const fr=upFree('GER',L);ok('有佔領軍的省份不算',!fr.includes(pr)&&fr.length===L.length-1,[fr.length,L.length]);window.CAPT='oldupg';ok('可以關掉',upFree('GER',L).length===L.length);window.CAPT=null;
   /* 整個流程 */const C=N_('CZE');C.alive=false;C.war=[];war('GER','SOV');const G=N_('GER');G.vpLost=G.vpOwn;const R0=resArr();const RH=window.rh,UH=window.upHelp;window.rh=()=>0;window.upHelp=()=>true;S.revived={};for(const i of L)R0[i]=1;G.vpLost=G.vpOwn;S.log=[];occTick();window.rh=RH;window.upHelp=UH;
   const co=S.units.filter(u=>!u.sea&&u.tag==='CZE'&&S.units.some(x=>x.p===u.p&&atWar('CZE',x.tag)));ok('起義成功,兩軍不在同一省',alive('CZE')&&atWar('CZE','GER')&&!co.length,[alive('CZE'),co.length]);ok('布拉格還在佔領國手上',S.prov[pr].c==='GER');ok('有說明',S.log.some(l=>/布拉格.*有佔領軍駐守/.test(l.msg)),S.log.map(l=>l.msg).slice(0,4))}
 /* 6 復國說明 */
 {start('ENG');for(const N of Object.values(S.nations))N.war=[];war('ENG','GER');const L=[];for(let i=0;i<NL;i++)if(P[i].tag==='YUG')L.push(i);N_('YUG').alive=false;S.log=[];reviveNation('YUG',L,null,null,N_('ENG').fac);ok('復國加入我方時寫明沒有參戰',S.log.some(l=>/還沒有和德國.*交戰/.test(l.msg)),S.log.map(l=>l.msg));S.log=[];reviveNation('YUG',L,null,null,null);ok('中立復國不寫',!S.log.some(l=>/還沒有和/.test(l.msg)))}
 /* 26、27 */
 {start('JAP');delete S.warStart['CHI-JAP'];const N=N_('JAP');const w=()=>focusById('JAP','jl_war');ok('沒和中英美打過:國策再檢討',w()[1]==='國策再檢討',w()[1]);ok('後面國策的條件也用這個名字',!focusList('JAP').some(f=>/大東亞戰爭/.test(focusOpt(f).ct||'')));S.warStart['CHI-JAP']=S.day;ok('打過就叫大東亞戰爭',w()[1]==='大東亞戰爭',w()[1]);
   const f=focusById('JAP','jl_oil'),g=focusOpt(f).now;ok('0 處時寫 +0',/0 處:現在完成,石油 \+0/.test(g(N)),g(N));S.prov[at('巨港')].c='JAP';ok('1 處時寫 +4',/1 處\(巨港\):石油 \+4/.test(g(N)),g(N));N._m=null;const a=mods(N).add_oil||0;lateCtrlSpirit(N,'jl_oil',JL_OILC);N._m=null;ok('和實際效果一致',Math.abs((mods(N).add_oil||0)-a-4)<.01,[(mods(N).add_oil||0),a])}
 /* 28 只停一路 */
 {start('GER');war('GER','POL');const E=at('華沙'),q=NB[E].filter(x=>x<NL);S.prov[q[0]].c=S.prov[q[1]].c='GER';clr(E);clr(q[0]);clr(q[1]);const D=put('POL',E,3),A=put('GER',q[0],2),B=put('GER',q[1],3);for(const u of A.concat(B)){u.att=E;u.path=[E]}
   S.battles=[{E,at:'GER',dt:'POL',us:A.concat(B),ds:D,nA:5,nAall:5,nD:3,nDall:3,r:1.2,ap:10,dp:8,zA:1,zD:1,wA:1,wD:1,dirs:2}];UI.prov=E;UI.sel=E;renderPinfo();const bs=[...document.querySelectorAll('[data-act="btoff"]')];ok('兩個方向各一個按鈕',bs.length===2,bs.length);
   const bb=bs.find(x=>+x.dataset.k===q[0]);if(bb)bb.click();ok('按了只停那一路',A.every(u=>u.att==null&&u.put&&!u.path.length)&&B.every(u=>u.att===E),[A.map(u=>u.att),B.map(u=>u.att)]);ok('只剩一路就不列',!document.querySelector('[data-act="btoff"]'))}
 /* 國策取消按鈕 */
 {start('GER');const N=N_('GER'),f=focusList('GER').find(f=>focusAvail(N,f));startFocus(N,f[0]);const has=()=>document.querySelector('[data-act="focusx"]');for(const t of document.querySelectorAll('[data-tab]')){t.click();if(has())break}ok('總覽有取消國策的按鈕',!!has())}
 return o});for(const x of R)console.log(x);if(er.length)console.log('錯 頁面錯誤',er.slice(0,3));await b.close();process.exit(er.length||R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
