// 0.79.1 小國的信和台詞:工廠、飛行員、偷盟友、兩封電報、巴多格里奧
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));let A=[];window.showEvent=()=>{};window.ask=(t,h,x)=>{A.push([t,h,x])};window.ltrShow=()=>{};const pv=provByCity;
 const init=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir()};const war=(a,b,ago)=>{for(const[x,y]of[[a,b],[b,a]])if(!N_(x).war.includes(y))N_(x).war.push(y);S.warStart[[a,b].sort().join('-')]=S.day-(ago||0)};const box=s=>mailBox().filter(m=>m.x.includes(s));
 // 工廠
 init('EST');{const N=N_('EST'),c=N.capital;N.cons=[];facNote(N,c);ok('當天不寄',!facLetter());S.day+=10;ok('沒有別的工地:工頭',/工頭/.test((facLetter()||[''])[0]),facLetter());N.cons=[{p:c,b:'civ',prog:0}];ok('還有工地:試車',/全鎮的狗/.test((facLetter()||[''])[0]));ok('在國內來信裡',hmList().some(x=>x[1]==='fac'));hmS().cat.fac=S.day;ok('只寄一次',!facLetter())}
 init('GER');facNote(N_('GER'),N_('GER').capital);ok('大國沒有',!S.smFac);
 // 偷盟友
 init('FRA');{const t=N_('FRA').fac&&S.fac[N_('FRA').fac].m.find(x=>x!=='FRA');spyTea('GER');ok('不是盟友不寄',!box('一杯茶').length);spyTea(t);spyTea(t);ok('盟友寄一次',box('一杯茶').length===1,box('一杯茶')[0])}
 // 電報
 {const f=S.fac[N_('FRA').fac];N_('POL').fac=N_('FRA').fac;f.m.push('POL');war('GER','POL');war('GER','FRA');war('SOV','POL');A=[];moreAsk('SOV',['POL'],true);const x=A[0][2];ok('東邊的電報',x.startsWith('波蘭的電報今天來了兩封。第一封說東邊也打起來了'),x.slice(0,60));A=[];moreAsk('SOV',['POL'],true);ok('第二次沒有',!A[0][2].includes('電報'));S.smWire=0;A=[];moreAsk('SOV',['POL'],false);ok('只是保證國沒有',!A[0][2].includes('電報'))}
 // 巴多格里奧
 init('ITA');ok('沒打希臘不說',badoLine()==='');war('ITA','GRE',95);ok('還沒出發',/什麼時候出發/.test(badoLine()));S.smGre=1;ok('打過山地',/比羅馬的地圖/.test(badoLine()));{const i=S.prov.findIndex((q,i)=>i<NL&&P[i].tag==='ALB');S.prov[i].c='GRE';ok('退回阿爾巴尼亞',/往回翻一頁/.test(badoLine()))}
 // 飛行員
 const fly=(t,e,n,eng)=>{init(t);const N=N_(t);N.ai=false;N.stock.ftr=n;for(const k of['cas','bmb','nav'])N.stock[k]=0;war(t,e);if(eng)war('ENG',e);const b=pltWatch();N.alive=false;pltDay(b);S.day+=15;pltDay(null);pltDay(null);return box('引擎的聲音').length};
 ok('波蘭有飛機',fly('POL','GER',30,true)===1,box('引擎的聲音')[0]);ok('沒飛機沒有',fly('POL','GER',3,true)===0);ok('英國沒參戰沒有',fly('POL','GER',30,false)===0);ok('太遠沒有',fly('CHI','JAP',30,true)===0);
 return R.join('\n')});console.log(r);console.log('錯誤',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
