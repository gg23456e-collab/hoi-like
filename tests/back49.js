// 0.49 收復家鄉的信(每座城一封、一年只跳一次視窗)與收復本國城市的將領台詞
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};const pop=[];
 newGame('CHI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();UI.evOpen=false;UI.evq=[];UI.pauseList=[];window.ltrShow=(t,h,x,q)=>pop.push([x.slice(0,8),!!q]);hmTrack();
 const N=N_('CHI'),H=hmS(),cs=[];for(let i=0;i<NL;i++)if(PV[i]>=5&&hmHome(i)&&S.prov[i].c==='CHI'&&pname(i)!=='南京'&&!NB[i].some(y=>y<NL&&S.prov[y].c==='JAP'))cs.push(i);ok('有三座城可以測',cs.length>=3,cs.map(pname));
 const back=i=>H.back[i]={d:S.day,l:S.day-100,b:true};const run=n=>{const a=pop.length;for(let k=0;k<n;k++){S.day++;hmSend()}return pop.slice(a)};S.day+=400;H.last=-999;
 back(cs[0]);back(cs[1]);let L=run(170);ok('兩座城都寄,隔 120 天;第二封不跳視窗',L.length===2&&!L[0][1]&&L[1][1],L);
 back(cs[0]);S.day+=60;L=run(150);ok('同一座城再收復不重複寄',L.length===0,L);
 S.day+=400;back(cs[2]);L=run(20);ok('隔一年以上又會跳視窗',L.length===1&&!L[0][1],L);
 const real=window.hmList;window.hmList=()=>[[8,'peace','停戰測試',null,'x']];hmYr(H).n=9;S.day+=10;hmSend();const a=pop.length;S.day+=25;hmSend();ok('戰爭結束的信:額度用完也寄,只隔 30 天',pop.length===a+1,pop.slice(-1));window.hmList=real;
 // 將領台詞
 const c5=cs.find(i=>PV[i]<10),g=Object.values(S.gens).find(x=>x.tag==='CHI'&&/杜聿明/.test(x.n))||Object.values(S.gens).find(x=>x.tag==='CHI'&&!x.generic),us=S.units.filter(u=>u.tag==='CHI'&&!u.sea).slice(0,3);N.armies=[{id:900,n:'測試集團軍',gen:g.id}];for(const u of us){u.army=900;u.p=c5}rebuildIndex();
 const bt=()=>{BT.clear();BT.set(c5,{at:'CHI',d0:S.day-8,a:new Map(us.map(u=>[u.id,1])),d:new Map()})};bt();let x=gqSay(c5,'CHI','JAP');ok(`收復${pname(c5)}(${PV[c5]} 點)有將領說話`,!!x&&x.startsWith(g.n),x);S.day+=30;bt();ok('同一座城 180 天內不重複',gqSay(c5,'CHI','JAP')===null,1);
 S.day+=200;for(const u of us){u.gar=true;gqOld(u);u.army=null}bt();x=gqSay(c5,'CHI','JAP');ok('駐守過的師由原本的將領說話',!!x&&x.startsWith(g.n),x);ok('戰功不算給原本的集團軍',p2CreditA('CHI',c5)===null,1);
 let f=-1;for(let i=0;i<NL;i++)if(PV[i]>=5&&PV[i]<10&&P[i].tag==='JAP'){f=i;break}if(f>=0){for(const u of us){u.army=900;u.gar=false;u.p=f}S.prov[f].c='CHI';rebuildIndex();BT.clear();ok('外國的小城照舊不說話',gqSay(f,'CHI','JAP')===null,pname(f))}
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(p._errs||[]));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
