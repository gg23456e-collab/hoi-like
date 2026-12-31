// 0.90 海上封鎖
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(90);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};
 const mk=capt=>{window.CAPT=undefined;newGame('SWI',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();window.CAPT=capt;const N=N_('GER'),E=N_('ENG');S.fleets=S.fleets.filter(f=>f.tag==='ENG').slice(0,1);N.raid=0;N._blk=null;N.war=['ENG'];E.war=['GER'];N.trade=[{from:'USA',r:'oil',amt:8,d:0},{from:'ROM',r:'oil',amt:4,d:0}];return N};
 let N=mk();const Z=new Set();for(let i=0;i<NL;i++)if(S.prov[i].o==='GER'&&S.prov[i].c==='GER')for(const z of P[i].s)Z.add(z);const f=S.fleets[0];f.z=[...Z][0];const im=()=>{N._blk=null;resTick();return +N.ri.oil.toFixed(3)};
 o.road=[roadTo('GER','USA'),roadTo('GER','ROM')];const i=blkInfo(N);o.inf=[i.n,i.b.length,i.v,Z.size];o.got=im();o.want=8*(1-i.v)+4;o.txt=blkTxt(N);
 window.CAPT='oldblk';o.off=im();window.CAPT=undefined;
 N.war=[];N_('ENG').war=[];o.peace=[blkInfo(N).v,im()];N.war=['ENG'];N_('ENG').war=['GER'];
 /* 自己的艦隊更強就沒有封鎖 */{const g=JSON.parse(JSON.stringify(f));g.tag='GER';g.id=999999;for(const k in g.ships)g.ships[k]*=5;S.fleets.push(g);o.own=blkInfo(N).v;S.fleets.pop()}
 /* 潛艇不算封鎖 */{const s=Object.assign({},f.ships);for(const k in f.ships)if(k!=='ss')f.ships[k]=0;f.ships.ss=50;o.sub=blkInfo(N).v;f.ships=s}
 /* 海岸全失 */{const c=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='GER'&&P[i].s.length){c.push(i);S.prov[i].c='ENG'}o.lost=[blkInfo(N).v,blkTxt(N)];for(const i of c)S.prov[i].c='GER'}
 /* 殖民地不算 */{const E=N_('ENG'),a=new Set();for(let i=0;i<NL;i++)if(S.prov[i].o==='ENG'&&S.prov[i].c==='ENG')for(const z of P[i].s)a.add(z);o.col=[blkInfo(E).n,a.size]}
 /* 上限 */{const sc=seaControl;seaControl=()=>({mine:0,en:9});o.max=blkInfo(N).v;seaControl=sc}
 /* 玩家的畫面和日誌 */{S.player='GER';N.ai=false;const sc=seaControl;seaControl=()=>({mine:0,en:9});N._blk=null;S.day=Math.ceil(S.day/5)*5+5;const L=[],lg=log;log=t=>L.push(t);blkDay();blkDay();log=lg;o.log=L;seaControl=sc}
 newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();for(let i=0;i<25;i++)step();return o});
 ok(r.road[0]===0&&r.road[1]!==0,'美國走海路、羅馬尼亞走陸路',r.road);ok(r.inf[1]>0&&Math.abs(r.inf[2]-Math.min(.75,r.inf[1]/r.inf[0]))<1e-9,'照比例',r.inf);ok(Math.abs(r.got-r.want)<.01,'只扣海路',[r.got,r.want]);ok(r.off===12,'關閉時照舊',r.off);ok(r.peace[0]===0&&r.peace[1]===12,'和平時沒有',r.peace);
 ok(r.own===0,'我方較強時沒有',r.own);ok(r.sub===0,'潛艇不算',r.sub);ok(r.lost[0]===.75&&/全被敵軍佔領.*收復本土的海岸/.test(r.lost[1]),'海岸全失',r.lost);ok(r.col[0]>0&&r.col[0]<r.col[1],'殖民地不算',r.col);ok(r.max===.75,'最多 75%',r.max);ok(r.log.length===1,'日誌只提醒一次',r.log);ok(/海上封鎖/.test(r.txt),'說明',r.txt);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
