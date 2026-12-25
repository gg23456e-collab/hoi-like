// 口袋補給期限(H=… APP=… node tests/pocket.js [截圖])
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));await p.setViewportSize({width:1280,height:760});
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('GER',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','SOV',{force:true});
 /* 史達林格勒周圍 */const st=provByCity('史達林格勒'),own=i=>{S.prov[i].c='GER';S.prov[i].capD=S.day-400};const D=bfsHops('GER',[provByCity('柯尼斯堡')>=0?provByCity('柯尼斯堡'):N_('GER').capital],()=>true);
 /* 從柏林到史達林格勒的陸上走廊 */const pv=new Map([[N_('GER').capital,-1]]);{const q=[N_('GER').capital];for(let i=0;i<q.length&&!pv.has(st);i++)for(const y of NB[q[i]])if(y<NL&&!pv.has(y)&&!P[y].s.length){pv.set(y,q[i]);q.push(y)}}
 const path=[];for(let x=st;x!==-1&&x!=null;x=pv.get(x))path.push(x);const save=path.map(i=>[i,S.prov[i].c,S.prov[i].capD]);const go=()=>{rebuildIndex();computeSupply()};
 for(const i of path)own(i);const u=S.units.find(x=>x.tag==='GER'&&!x.sea&&x.type==='inf');for(const x of S.units)if(x.tag==='SOV'&&path.includes(x.p))x.p=N_('SOV').capital;u.p=st;u.path=[];u.att=null;go();ok('走廊通著:有補給、不算口袋',inSupply(u)&&pktAge('GER',st)<0,path.map(pname));
 /* 切斷離史達林格勒 3 省的地方 */const cutI=path[3];const cut=()=>{S.prov[cutI].c='SOV';go()},open2=()=>{own(cutI);go()};cut();const d0=S.day;const m=mods(N_('GER')),r0=orgRec(u,m);
 ok('被切斷第 1 天照常補給',inSupply(u)&&pktAge('GER',st)===0,pktTxt('GER',st));
 S.day=d0+29;go();ok('30 天內不受影響',inSupply(u)&&pktF(u)===1,pktTxt('GER',st));S.day=d0+30;go();ok('第 31 天起恢復減半,仍有補給',inSupply(u)&&pktF(u)===.5,pktTxt('GER',st));
 S.day=d0+59;go();ok('第 60 天還有補給',inSupply(u),1);S.day=d0+60;go();ok('滿 60 天斷補給',!inSupply(u),[pktTxt('GER',st),supCutTxt('GER',[u]).slice(0,40)]);
 window.CAPT='oldpkt';go();ok('可以關閉',inSupply(u)&&pktF(u)===1,1);window.CAPT='';S.pkt={GER:{}};
 S.day=d0;go();S.day=d0+45;go();const t=JSON.parse(serialize());ok('存檔會記住',t.pkt&&t.pkt.GER[st]===d0,1);open2();ok('打通就恢復',inSupply(u)&&pktAge('GER',st)<0&&pktF(u)===1,1);cut();ok('再被切斷重新計算',pktAge('GER',st)===0,1);
 /* 口袋縮小、新佔一省都沿用原本的日子 */S.day+=40;go();const nb=NB[st].find(y=>y<NL&&S.prov[y].c==='SOV'&&!P[y].s.length);own(nb);go();ok('口袋裡新佔的省不會重新計算',pktAge('GER',nb)===40&&pktAge('GER',st)===40,pname(nb));
 /* 沿海 */const kb=provByCity('柯尼斯堡');if(kb>=0){for(const y of NB[kb])if(y<NL&&S.prov[y].c==='GER'){}ok('東普魯士有航線,不算口袋',pktAge('GER',kb)<0,pname(kb))}
 ok('每個國家的首都地區都不算口袋',Object.keys(S.nations).every(t=>!N_(t).alive||N_(t).capital==null||!friendly(t,N_(t).capital)||pktAge(t,N_(t).capital)<0),1);
 ok('省份面板寫出天數',(UI.prov=st,renderPinfo(),/被包圍第 41 天/.test(document.getElementById('pinfo').textContent)),document.getElementById('pinfo').textContent.match(/我方補給.{0,60}/)?.[0]);
 for(let k=0;k<5;k++)step();ok('照常推進',true,1);return R});
console.log(r.join('\n'));if(process.argv[2])await p.screenshot({path:process.argv[2]});console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
