// 0.56 新艦會合主力艦隊(H=… APP=… node tests/join56.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};const Z=()=>({dd:0,cl:0,bb:0,cv:0,ss:0});
 const nm_=z=>SEA(z).name;let N,home,far,main;
 const mk=()=>{newGame('JAP',{exp:true});computeSupply();rebuildIndex();refreshAll();computeAir();N=N_('JAP');N.joinMain=true;S.fleets=[];home=N.homeZone;N.war=['GER'];N_('GER').war=['JAP'];
  const eng=N_('ENG').homeZone;far=eng;main=addFleet('JAP',far,Z(),'patrol');main.ships.bb=8;main.ships.dd=20;S.log=[];S.day=1;launchShip(N,'dd');return S.fleets.find(f=>f.join)};
 const foe=(z,n)=>{const f=addFleet('GER',z,Z(),'patrol');f.ships.bb=n;return f};const day=()=>{S.day++;joinDay()};
 {const g=mk();ok('沒有敵人:出發',g&&g.path.length>5&&g.path[g.path.length-1]===far,g&&[nm_(home),nm_(far),g.path.length]);
  const mid=g.path[Math.floor(g.path.length/2)],n0=g.path.length;const e=foe(mid,3);day();ok('路上來了強敵:當天就繞路或停下',g.join?!g.path.includes(mid)&&g.path[g.path.length-1]===far:!!g.jw,[g.join?'繞路':'停',n0,g.path.length]);
  ok('航線每一站都安全',!g.join||g.path.every(z=>joinOK(g,z)))}
 {const g=mk();const x=g.path[g.path.length-2];/* 主力隔壁的海域有德國艦隊,比主力弱、比新艦強 */const nb=g.path.length;const e=foe(x,2);const old=seaControl('JAP',x);ok('隔壁的主力不算在內',old.en<=old.mine&&!joinOK(g,x),old);day();ok('不從那裡過',!g.path.includes(x)||!g.join,[g.join,nb,g.path.length])}
 {const g=mk();/* 把下一站之後全部堵住 */g.prog=.7;const nx=g.path[0];day();ok('路線沒變:進度不歸零',g.prog===.7,g.prog);
  for(const z of SEA(g.z).n)if(z>=NL)foe(z,3);day();ok('四面都是強敵:停下等候,寫明原因',!g.join&&g.jw&&!g.path.length&&S.log.some(l=>/沒有安全的繞路/.test(l.msg)),S.log[0].msg);
  S.fleets=S.fleets.filter(f=>f.tag!=='GER');for(let i=0;i<6;i++)day();ok('安全了自動再出發',!!g.join&&g.path.length>0&&S.log.some(l=>/出發加入主力艦隊/.test(l.msg)))}
 {const g=mk();while(g.path.length>6){g.z=g.path.shift()}const at=g.z;const tgt=g.path.slice();for(const z of tgt)foe(z,3);foe(at,3);const es=S.fleets.filter(f=>f.tag==='GER').length;day();ok('所在海域也有強敵:退往安全海域或繞路',g.join?g.path.every(z=>joinOK(g,z)):g.jb!=null?g.path[g.path.length-1]===g.jb&&joinOK(g,g.jb):true,[g.join,g.jb!=null&&nm_(g.jb),S.log[0].msg]);
  if(g.jb!=null){const jb=g.jb;day();ok('退避途中不取消等候',g.jw===1&&g.path.length>0);g.z=jb;g.path=[];S.day+=5-S.day%5;day();ok('到了就等候',!!(g.jw||g.join))}}
 /* 主力那邊被強敵圍住,母港安全 */{const g=mk();foe(far,12);day();ok('主力那邊有強敵:留在母港',g.z===home&&g.jw&&!g.path.length,S.log[0].msg);launchShip(N,'cl');const h=S.fleets.filter(f=>f.tag==='JAP'&&f!==main);day();const h2=S.fleets.filter(f=>f.tag==='JAP'&&f!==main);ok('等候的新艦併成一支',h2.length===1&&h2[0].ships.dd+h2[0].ships.cl===2,[h.length,h2.length])}
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
