// 電腦收復失土先集合再打(H=… APP=… node tests/rtai.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.landedHome=()=>new Set();
 /* 日本佔領中國內陸一省;四周都是中國的 */
 const mk=(nD,nC,near)=>{newGame(null,{exp:true});computeSupply();rebuildIndex();refreshAll();computeAir();declareWar('JAP','CHI');const N=N_('CHI');S.units=S.units.filter(u=>u.tag!=='CHI'&&u.tag!=='JAP');rebuildIndex();
  const own=i=>i<NL&&S.prov[i].o==='CHI'&&S.prov[i].c==='CHI';const dep=i=>own(i)&&NB[i].every(own)&&NB[i].every(q=>NB[q].every(own));
  const b0=[...Array(NL).keys()].filter(i=>dep(i)&&i!==N.capital&&PT[i]==='plains'&&NB[i].length>=4)[0];S.prov[b0].c='JAP';S.prov[b0].capD=0;const add=(t,p)=>{const u=addUnit(t,'inf',p,1,1);u.str=1;u.org=1;u.path=[];return u};
  for(let i=0;i<nD;i++)add('JAP',b0);const d=bfsHops('CHI',[b0],y=>friendly('CHI',y)||y===b0);const far=[...Array(NL).keys()].filter(i=>d[i]===2&&i!==N.capital&&S.prov[i].c==='CHI');const C=[];for(let i=0;i<nC;i++)C.push(add('CHI',far[i%Math.min(3,far.length)]));
  if(near){const q=NB[b0][0];S.prov[q].c='JAP';for(let i=0;i<near;i++)add('JAP',q)}
  N._rt={};rebuildIndex();computeSupply();return{N,b0,C}};
 const go=o=>{const r=retakeHome(o.N,S.units.filter(u=>u.tag==='CHI'),e=>rtStopped(o.N,e),{gather:true});rebuildIndex();return r},last=u=>u.path[u.path.length-1],on=o=>o.C.filter(u=>last(u)===o.b0);
 const arrive=u=>{u.p=last(u);u.path=[]};
 {const o=mk(3,14);go(o);const m=o.C.filter(u=>u.path.length);ok('派出的師先到隔壁,不直接進攻',m.length>=2&&!on(o).length&&m.every(u=>NB[o.b0].includes(last(u))),[m.length,pname(o.b0)]);
  for(const u of m.slice(1))arrive(u);rebuildIndex();S.day++;go(o);ok('還有援軍在 3 步內:先等',!on(o).length&&m.slice(1).every(u=>rtHold(u)));
  arrive(m[0]);rebuildIndex();S.day++;const r=go(o);ok('到齊:一起進攻',on(o).length>=2,[on(o).length,m.length,o.N._rt[o.b0]]);ok('勝算 1.2 以上',o.N._rt[o.b0].r>=1.2,o.N._rt[o.b0].r)}
 {const o=mk(3,14);go(o);const m=o.C.filter(u=>u.path.length);o.N._rt[o.b0]={f:2};for(const u of o.C){u.path=[];u._rtB=null}go(o);const m2=o.C.filter(u=>u.path.length);ok('失敗過兩次:要派更多師才去',m2.length===0||m2.length>m.length,[m.length,m2.length])}
 {const o=mk(12,3);go(o);ok('敵軍太強:不派',!o.C.some(u=>u.path.length))}
 {const o=mk(0,6);go(o);ok('沒有守軍、隔壁也沒有敵軍:直接收回',on(o).length===1,on(o).length)}
 {const o=mk(3,14);go(o);const m=o.C.filter(u=>u.path.length);for(const u of m)arrive(u);for(let i=0;i<20;i++)addUnit('JAP','inf',o.b0,1,1);rebuildIndex();S.day++;go(o);ok('集合後敵軍變多:不打,放回去',!on(o).length&&m.every(u=>u._rtB==null&&!rtHold(u)),m.map(u=>u._rtB))}
 {const o=mk(3,14);const r=retakeHome(o.N,o.C,()=>false,{});ok('沒有開新規則時和原本相同:直接進攻',on(o).length>=1,on(o).length)}
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
