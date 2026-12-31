// 0.82.0 突圍要有地方可去、打下的離島留一個師
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));window.showEvent=()=>{};window.ask=()=>{};window.ltrShow=()=>{};
 const init=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir()};const war=(a,b)=>{for(const[x,y]of[[a,b],[b,a]])if(!N_(x).war.includes(y))N_(x).war.push(y);S.warStart[[a,b].sort().join('-')]=S.day};
 const again=()=>{rebuildIndex();computeSupply();S.seed++;/* 換掉每天的快取 */};const ex=(t,q)=>NB[q].filter(x=>x<NL&&atWar(t,S.prov[x].c));
 // 但澤:整個國家都在包圍圈裡
 init('DAN');const D=N_('DAN').capital;war('DAN','GER');for(const x of NB[D])if(x<NL)S.prov[x].c='GER';again();ok('但澤四周都是敵人',ex('DAN',D).length===NB[D].filter(x=>x<NL).length);ok('整個國家被圍:不突圍',brkPick('DAN',D,ex('DAN',D),null)===-2);
 window.CAPT='oldbrk2';ok('舊規則會突圍',brkPick('DAN',D,ex('DAN',D),null)>=0);window.CAPT=undefined;
 // 德國:前線被圍的省份,往自己的土地突圍
 init('GER');war('GER','FRA');const q=provByCity('薩爾布呂肯');for(const x of NB[q])if(x<NL&&S.prov[x].c==='GER')S.prov[x].c='FRA';again();const g=brkPick('GER',q,ex('GER',q),null);ok('德國的突出部會往自己的土地突圍',g>=0&&NB[g].some(x=>x<NL&&x!==q&&S.prov[x].c==='GER'),g>=0?pname(g):g);
 // 離島
 init('ITA');war('ITA','ENG');const C=1075;S.prov[C].c='ITA';const N=N_('ITA');N.ai=true;ok('克里特在名單裡',isleList('ITA').includes(C),isleList('ITA').map(i=>pname(i)));
 for(const u of S.units.filter(u=>u.tag==='ITA'&&!u.sea).slice(0,3)){u.p=C;u.path=[];u.att=null;u.hg=null;u.og=null}for(const u of S.units)if(u.p===C&&u.tag!=='ITA')u.p=938;again();const n=()=>S.units.filter(u=>u.tag==='ITA'&&u.hg===C).length;aiHomeGuard(N);ok('電腦剛好留 1 個師',n()===1,n());aiHomeGuard(N);aiHomeGuard(N);ok('再跑還是 1 個',n()===1,n());ok('沒有從別處派',S.units.filter(u=>u.tag==='ITA'&&u.hg===C&&u.p!==C).length===0);
 S.prov[C].c='GRE';for(const u of S.units)if(u.tag==='ITA'&&u.hg===C)u.hg=null;ok('不是自己的島不算',!isleList('ITA').includes(C));S.prov[C].c='ITA';
 // 玩家
 N.ai=false;N.autoPort=undefined;for(const u of S.units)if(u.tag==='ITA'){u.hg=null;u.og=null;u.ogk=null;u.gar=false;u.man=false}again();const o=()=>S.units.filter(u=>u.tag==='ITA'&&u.og===C&&u.ogk==='port').length;playerPortGuard(N);ok('玩家的自動防禦也留 1 個',o()===1,o());playerPortGuard(N);ok('隔天還在',o()===1);
 for(const u of S.units)if(u.og===C){u.og=null;u.ogk=null;u.gar=false}N.autoPort=false;playerPortGuard(N);ok('關掉港口留守就不留',o()===0);N.autoPort=undefined;skipToggle(N,C);playerPortGuard(N);ok('標了「這個省不要了」就不留',o()===0);skipToggle(N,C);
 N.war=[];ok('和平時不留',!isleList('ITA').length);
 return R.join('\n')});console.log(r);console.log('例外',(errs||[]).length);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
