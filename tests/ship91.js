// 0.91 船會帶傷、受傷變弱、用造船廠修
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(91);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};window.CAPT=undefined;
 newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();
 const n=g=>SHIP_KEYS.reduce((a,k)=>a+g.ships[k],0),D=g=>SHIP_KEYS.reduce((a,k)=>a+g.dmg[k],0);
 const mk=(ships,id)=>({id:id||777,tag:'JAP',z:S.fleets[0].z,ships:Object.assign({dd:0,cl:0,bb:0,cv:0,ss:0},ships),dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},path:[],mis:'patrol'});
 /* 守恆:打出去的傷害 = 沉船的血 + 留著的傷 */
 const run=(capt,ships,days,f)=>{window.CAPT=capt;const g=mk(ships),H=fleetHP(g),s0=navStr(g);let x=0;const d0=S.day;for(let d=0;d<days;d++){S.day=d0+d;if(!n(g))break;applyNavDmg(g,H*f,null);x+=H*f}S.day=d0;const r={n:n(g),lost:H-fleetHP(g),left:D(g),x,hurt:D(g)/Math.max(1,fleetHP(g)),str:navStr(g)/s0};window.CAPT=undefined;return r};
 const big={dd:60,cl:20,bb:8,cv:4};o.a=run(undefined,big,20,.01);o.b=run('oldship',big,20,.01);o.all=run(undefined,big,200,.01);o.one=run(undefined,{bb:1},9,.1);o.one2=run(undefined,{bb:1},10,.1001);
 {const g=mk({dd:10});const s=navStr(g);g.dmg.dd=50;o.w=[navStr(g)/s,surfStr(g)/s];window.CAPT='oldship';o.w.push(navStr(g)/s);window.CAPT=undefined}
 /* 修理 */
 const J=N_('JAP');const keep=S.fleets;const g=mk({dd:60,bb:8},778);const home=S.fleets.find(f=>f.tag==='JAP').z;g.z=home;
 const rep=(dk,sh,dm,ft)=>{S.fleets=[g];J.cDock=dk;J.ships=sh;g.dmg={dd:dm,cl:0,bb:0,cv:0,ss:0};shipRepair(new Set(ft?[g.id]:[]));return [+(1-g.dmg.dd/dm).toFixed(4),+(J.repD||0).toFixed(2)]};
 o.r0=rep(0,[],100);o.r1=rep(20,[],100);o.rb=rep(4,[{d:4}],300);o.rf=rep(20,[],100,true);o.half=rep(3,[{d:3}],600);
 {let sea=null;for(const f of keep){}for(let z=NL;z<P.length;z++)if(!SEA(z).p.length){sea=z;break}if(sea!=null){const z=g.z;g.z=sea;o.far=rep(20,[],100);g.z=z}}
 {const N=N_('JAP');J.cDock=10;J.ships=[{t:'dd',prog:0,d:10,rep:true}];}
 S.fleets=keep;
 /* 拆隊、移交時傷跟著船 */
 {const f=S.fleets.find(f=>f.tag==='GER'&&f.ships.dd>=2);f.dmg.dd=8;o.txt=shipHurtTxt(f);f.dmg.dd=0}
 J.ships=[];newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();
 /* 實際打一場:交戰當天不修 */{const e=S.fleets.find(f=>f.tag==='ENG'),m=S.fleets.find(f=>f.tag==='GER');N_('GER').war=['ENG'];N_('ENG').war=['GER'];e.z=m.z;e.path=[];m.path=[];S.fleets=[e,m];const h0=fleetHP(e)+fleetHP(m);for(let i=0;i<4;i++){S.day++;navalDay()}o.bt=[h0,fleetHP(e)+fleetHP(m),+D(e).toFixed(1),+D(m).toFixed(1),N_('ENG').repD||0,shipHurtTxt(e)]}
 newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();for(let i=0;i<20;i++)step();return o});
 const cons=q=>Math.abs(q.lost+q.left-q.x)<1;
 ok(cons(r.a)&&cons(r.b),'傷害守恆',[r.a,r.b]);ok(r.a.n>r.b.n&&r.a.hurt>.06&&r.b.hurt<.12,'新規則沉得少、帶傷多',[r.a.n,r.b.n]);ok(r.a.left>r.b.left*1.5,'留下的傷較多',[r.a.left,r.b.left]);ok(r.all.n===0,'一直打會打光',r.all);ok(r.one.n===1&&r.one2.n===0,'單艘打滿才沉',[r.one.n,r.one2.n]);
 ok(r.w[0]===.75&&r.w[1]===.75&&r.w[2]===1,'傷 50% 剩 75%',r.w);ok(r.r0[0]===.01&&r.r0[1]===0,'沒有船廠 1%',r.r0);ok(r.r1[0]===.03&&r.r1[1]>0,'船廠夠 3%',r.r1);ok(r.rb[1]<=2&&r.rb[0]>.01&&r.rb[0]<.03,'最多借一半',r.rb);ok(r.half[1]<=1,'奇數座向下取整',r.half);ok(r.rf[0]===0,'交戰不修',r.rf);if(r.far)ok(r.far[0]===0,'遠海不修',r.far);ok(/受傷/.test(r.txt),'介面',r.txt);ok(r.bt[2]>0&&r.bt[3]>0&&r.bt[4]===0&&/交戰當天/.test(r.bt[5]),'實戰',r.bt);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
