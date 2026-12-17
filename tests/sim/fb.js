// 固定戰鬥測試:不跑整個世界,只把兩邊的師放在一對相鄰省份,每天呼叫實際的戰鬥結算 battles(),看要幾天、誰贏、損失多少。
// 用法:node fb.js            跑預設情境(環境變數 DEPTH_K=數字 可改縱深壓力係數)
//       node fb.js sweep      各地形 × 要塞等級:10 個守軍師要幾個步兵師才打得下(60 天內)
// 為了只比較「機制」,兩邊用同一套數值:國家加成一律用瑞士的(沒有國家精神)、師團範本一律用瑞士的、裝備代數 ×1、天氣晴、沒有將領、沒有空軍(情境另外指定的除外)。
// 守軍預設已挖好工事(工事 100%)、組織度滿。攻方所有師都下令進攻,戰場寬度照遊戲規則決定誰上場(其餘當預備隊輪替);
// 組織度耗盡退下的師照遊戲規則恢復,回到 55% 再上場(情境加 once:1 則退下就不再上場)。
// 環境變數 APP 同 rec.js。只呼叫遊戲函式,不修改 app 的任何檔案。
const {open}=require('./h.js');const DK=process.env.DEPTH_K;
const SC=[
  {n:'平原 10 步 對 10 步',t:'plains',a:10,d:10},
  {n:'平原 15 步 對 10 步',t:'plains',a:15,d:10},
  {n:'平原 20 步 對 10 步',t:'plains',a:20,d:10},
  {n:'平原 15 步 對 10 步(兩個方向)',t:'plains',a:15,d:10,dirs:2},
  {n:'山地 15 步 對 10 步',t:'mountain',a:15,d:10},
  {n:'山地 30 步 對 10 步(兩個方向)',t:'mountain',a:30,d:10,dirs:2},
  {n:'平原隔河(天險 ×0.7)20 步 對 10 步',t:'plains',a:20,d:10,bar:.7},
  {n:'平原 7 步 + 3 裝甲 對 10 步',t:'plains',a:7,arm:3,d:10},
  {n:'平原 10 步 對 10 步,攻方有制空權',t:'plains',a:10,d:10,air:1},
  {n:'平原 15 步 對 10 步,攻方斷補給',t:'plains',a:15,d:10,nosup:1},
  {n:'平原 15 步 對 10 步,守軍沒挖工事',t:'plains',a:15,d:10,entr:0},
  {n:'丘陵 + 2 級要塞 20 步 對 10 步',t:'hills',a:20,d:10,fort:2},
  {n:'平原 30 步 對 10 步(三個方向)',t:'plains',a:30,d:10,dirs:3},
  {n:'平原 20 步 對 5 步(守軍薄)',t:'plains',a:20,d:5},
  {n:'平原 10 裝甲 對 10 步',t:'plains',a:0,arm:10,d:10},
  {n:'平原 20 步 + 10 裝甲 對 10 步(三個方向)+ 制空權',t:'plains',a:20,arm:10,d:10,dirs:3,air:1},
  {n:'山地 20 步 + 10 裝甲 對 10 步(三個方向)+ 制空權',t:'mountain',a:20,arm:10,d:10,dirs:3,air:1},
  {n:'平原 15 步 對 10 步,只打一波(退下不再上場)',t:'plains',a:15,d:10,once:1},
  {n:'山地 15 山地師 對 10 步',t:'mountain',a:0,mtn:15,d:10},
  {n:'山地 30 山地師 對 10 步(兩個方向)',t:'mountain',a:0,mtn:30,d:10,dirs:2},
  {n:'山地 30 山地師 對 10 步(三個方向)',t:'mountain',a:0,mtn:30,d:10,dirs:3},
  {n:'山地 30 山地師 對 10 步(兩個方向)+ 制空權',t:'mountain',a:0,mtn:30,d:10,dirs:2,air:1},
  {n:'丘陵 + 2 級要塞 20 山地師 對 10 步',t:'hills',a:0,mtn:20,d:10,fort:2},
  {n:'平原 15 山地師 對 10 步(兩個方向)',t:'plains',a:0,mtn:15,d:10,dirs:2},
];
const SEEDS=[1,2,3,4,5];
(async()=>{const{b,p}=await open(1);
await p.evaluate(k=>{window.__DK=k==null?null:+k},DK);await p.evaluate(()=>{newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
  // 找一個法國省份,至少有 2 個德國鄰省(兩個方向進攻用),而且有法國鄰省(守軍有地方撤)
  let E=-1,from=[];for(let i=0;i<NL&&E<0;i++){if(P[i].tag!=='FRA')continue;const g=NB[i].filter(q=>q<NL&&P[q].tag==='GER');const f=NB[i].filter(q=>q<NL&&P[q].tag==='FRA');if(g.length>=2&&f.length>=1){E=i;from=g}}
  const M0=mods(N_('SWI'));const SW=N_('SWI');window.mods=()=>M0;SW.tpl=SW.tpl||defaultTpls();SW.tpl.p_mtn={n:'山地師',b:{mtn:5,art:1}};window.UT=u=>tplStats(SW,u.tp||u.type);window.genMult=()=>1;window.weather=()=>null;window.genMod=()=>1;
  const PT0=PT[E];const ob=window.barMult,ois=window.inSupply;
  declareWar('GER','FRA',{force:true});
  window.__fb=(sc,seed)=>{S.seed=seed;S.units=[];for(const k in S.at)S.at[k]=[];S.zair={};S.prov[E].fort=sc.fort||0;PT[E]=sc.t;
    window.barMult=(a,e)=>e===E&&sc.bar?sc.bar:1;window.inSupply=sc.nosup?(u=>u.tag!=='GER'):(u=>true);
    if(sc.air){const z=PAZ[E];S.zair[z]={F:{GER:600},C:{GER:150}}}
    const A=[],D=[];const dirs=Math.min(sc.dirs||1,from.length);
    const add=(tag,type,p,arr)=>{const u=addUnit(tag,type,p);(S.at[p]=S.at[p]||[]).push(u);arr.push(u);return u};
    for(let i=0;i<sc.a;i++)add('GER','inf',from[i%dirs],A);for(let i=0;i<(sc.arm||0);i++)add('GER','arm',from[i%dirs],A);for(let i=0;i<(sc.mtn||0);i++){const u=add('GER','inf',from[i%dirs],A);u.tp='p_mtn'}
    for(let i=0;i<sc.d;i++){const u=add('FRA','inf',E,D);u.entr=sc.entr==null?1:sc.entr}
    const s0=x=>x.reduce((s,u)=>s+u.str,0);const a0=s0(A),d0=s0(D);let day=0,won=false,r0=null;
    for(;day<90;day++){for(const u of A)if(!u.dead&&u.p!==E&&u.att==null&&(sc.once?!u._out:u.org>.55))u.att=E;/* 和集團軍進攻同一個門檻:組織度 55% 以上才再上場 */
      battles();S.day++;if(r0==null&&S.battles[0])r0=S.battles[0].r;
      for(const u of A)if(u.att==null&&u.p!==E){u._out=1;if(!sc.once&&!u.dead)u.org=Math.min(1,u.org+orgRec(u,M0))}/* 退下來的師照遊戲規則恢復組織度,恢復到 55% 再上場(once:不再上場) */
      for(const u of D)if(!u.dead&&u._bt!==S.day-1)u.org=Math.min(1,u.org+orgRec(u,M0));/* 當天沒被攻擊的守軍照常恢復 */
      if(!(S.at[E]||[]).some(u=>u.tag==='FRA'&&!u.dead)){won=true;day++;break}
      if(!A.some(u=>u.att===E)&&(sc.once||A.every(u=>u.dead)))break}
    const al=S.units.filter(u=>u.tag==='GER'),dl=S.units.filter(u=>u.tag==='FRA');
    const res={won,day,r0:r0==null?null:+r0.toFixed(2),la:+(a0-s0(al)).toFixed(2),ld:+(d0-s0(dl)).toFixed(2),ka:A.length-al.length,kd:D.length-dl.length,orgA:+(al.reduce((s,u)=>s+u.org,0)/Math.max(1,al.length)).toFixed(2)};
    PT[E]=PT0;window.barMult=ob;window.inSupply=ois;return res};
  if(window.__DK!=null)DEPTH_K=window.__DK;window.__fbInfo={E:pname(E),from:from.map(pname)}});
const info=await p.evaluate(()=>__fbInfo);console.log(`戰場:${info.E}(攻方從 ${info.from.join('、')} 進攻);每個情境跑種子 ${SEEDS.join(',')}`);
const run=async sc=>{const rs=[];for(const s of SEEDS)rs.push(await p.evaluate(([sc,s])=>__fb(sc,s),[sc,s]));return rs};
const avg=(a,k)=>a.reduce((s,x)=>s+(x[k]||0),0)/a.length;
if(process.argv[2]==='sweep'){
  console.log('10 個守軍步兵師(工事滿)時,60 天內至少 3/5 局打下所需的步兵師數(一個方向 / 兩個方向)');console.log('地形\t要塞0\t要塞1\t要塞2\t要塞3');
  for(const t of['plains','forest','hills','urban','marsh','mountain']){const row=[];
    for(const fort of[0,1,2,3]){const cell=[];for(const dirs of[1,2]){let need='>40';for(let a=6;a<=40;a+=2){const rs=await run({t,a,d:10,fort,dirs});if(rs.filter(r=>r.won&&r.day<=60).length>=3){need=String(a);break}}cell.push(need)}row.push(cell.join('/'))}
    console.log(t+'\t'+row.join('\t'))}
}else{
  console.log('情境\t攻方勝\t天數(平均)\t開打戰力比\t攻方兵力損失(師)\t守方兵力損失(師)\t攻方被殲滅\t守方被殲滅');
  for(const sc of SC){const rs=await run(sc);console.log(`${sc.n}\t${rs.filter(r=>r.won).length}/${rs.length}\t${avg(rs,'day').toFixed(0)}\t${avg(rs,'r0').toFixed(2)}\t${avg(rs,'la').toFixed(1)}\t${avg(rs,'ld').toFixed(1)}\t${avg(rs,'ka').toFixed(1)}\t${avg(rs,'kd').toFixed(1)}`)}
}
if(p._errs&&p._errs.length)console.log('錯誤:',p._errs.slice(0,3));await b.close()})();
