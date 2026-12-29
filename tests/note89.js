// 0.73.1:回信直接顯示、恢復主權後的領袖、徵收提醒(H=… APP=… node tests/note89.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));let L=[],W=[];const ol=window.log;window.log=function(m){L.push(m);return ol.apply(this,arguments)};window.ltrShow=(t,h,x)=>W.push([t,h,x]);
 const nw=()=>{newGame('GER',{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;S.day=3000;for(const N of Object.values(S.nations))N.war=[];S.warStart={};window.ask=()=>{};S.mail=[];S.chron=[];const pol=[];for(let i=0;i<NL;i++)if(P[i].tag==='POL')pol.push(i);reviveNation('POL',pol,'GER','fas','AX');N_('POL').trib=1;N_('POL').cMil=10;rebuildIndex();refreshAll();computeSupply();computeAir();N_('POL').cMil=10;L=[];W=[]};
 const tn=()=>L.filter(x=>/要交出/.test(x));
 nw();ok('附屬國是臨時政府',N_('POL').leader==='臨時政府');tribMonthly();ok('徵收提醒一次',tn().length===1&&/15%/.test(tn()[0]),tn());tribMonthly();ok('不重複',tn().length===1);
 afDate('GER','POL',1);ok('訂日期的回信直接顯示',W.length===1&&W[0][2].startsWith(S.mail[0].x),W);
 W=[];afHand('GER','POL');ok('歸還的回信直接顯示',W.length===1,W);ok('領袖改名',N_('POL').leader==='波蘭政府'&&!N_('POL').over,N_('POL').leader);
 nw();N_('POL').trib=0;tribMonthly();ok('寬鬆不提醒',!tn().length);
 nw();N_('POL').over='ITA';tribMonthly();ok('別國的附屬國不提醒',!tn().length);afHand('ITA','POL');ok('別國的回信不顯示',!W.length);
 nw();tribFree(N_('POL'));ok('獨立運動成功也改名',N_('POL').leader==='波蘭政府');
 nw();N_('POL').over=null;S.afL=[[2999,'GER','POL','give']];delete S.tgv;tribMonthly();ok('舊存檔補改',N_('POL').leader==='波蘭政府');N_('POL').leader='臨時政府';tribMonthly();ok('只補一次',N_('POL').leader==='臨時政府');
 return R});console.log(R.join('\n'));console.log('errs',JSON.stringify(er.slice(0,4)));if(er.length)console.log('ERR');await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,600));process.exit(1)})
