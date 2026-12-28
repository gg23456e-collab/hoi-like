// 電腦分艦隊:整支開走家裡守不住時,留下擋得住的那些,剩下的單獨打得贏才出門
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(621);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};const N=N_('ENG');declareWar('GER','ENG');
  const zs=new Set();for(let i=0;i<NL;i++)for(const z of P[i].s){zs.add(z);for(const y of SEA(z).n)zs.add(y)}const zi=n=>[...zs].find(z=>SEA(z).name===n);const AD=zi('亞得里亞海'),NS=zi('北海(西)'),SK=zi('斯卡格拉克海峽');
  const mk=(id,tag,z,ships)=>({id,tag,z,path:[],ships:{dd:0,cl:0,bb:0,cv:0,ss:0,...ships},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},prog:0});
  const A=mk(900001,'ENG',NS,{dd:60,cl:30,bb:12,cv:2,ss:5}),G=mk(900002,'GER',SK,{bb:1});const one=surfStr(G),full=surfStr(A);const cl=()=>{S._hzC=null;N._navR=null;N._hT=null};
  const set=(k,ez)=>{A.ships={dd:60,cl:30,bb:12,cv:2,ss:5};A.dmg={dd:10,cl:0,bb:0,cv:0,ss:0};A.z=NS;A.path=[];G.ships={dd:0,cl:0,bb:k*full/one,cv:0,ss:0};G.z=ez||SK;S.fleets=[A,G];cl()};
  set(.3);ok('整支走家裡守不住',!homeCovered(N,A,AD));const k=fleetSplitK(N,A,AD,1.3);ok('算得出要留多少(敵人的 1.3 倍)',k>.38&&k<.41,k);
  const before=SHIP_KEYS.map(s=>A.ships[s]);const g=fleetDetach(N,A,k);ok('船數不多不少',SHIP_KEYS.every((s,i)=>A.ships[s]+g.ships[s]===before[i]),[A.ships,g.ships]);ok('受損也照分',Math.abs(A.dmg.dd+g.dmg.dd-10)<1e-6);ok('潛艇跟著出門',g.ships.ss===0&&A.ships.ss===5);
  ok('留守的擋得住',surfStr(g)>=surfStr(G)*1.3-1e-6,[surfStr(g),surfStr(G)]);ok('分完就可以出門',homeCovered(N,A,AD));
  set(.7);ok('幾乎整支都要留:剩下的太弱,打不贏路上的敵艦就不分',(()=>{const I=mk(900003,'ITA',AD,{bb:.3*full/one});N.war.push('ITA');N_('ITA').war.push('ENG');S.fleets.push(I);cl();const r=fleetSplitK(N,A,AD,1.3);N.war=N.war.filter(x=>x!=='ITA');N_('ITA').war=N_('ITA').war.filter(x=>x!=='ENG');return r})()===0);
  set(1.5);ok('留下來也擋不住:不分(照舊規則)',fleetSplitK(N,A,AD,1.3)===0);
  set(.3);A.z=AD;cl();ok('已經離家很遠:不分',fleetSplitK(N,A,zi('西地中海(南)'),1.3)===0);
  set(.3);window.CAPT='nosplit';ok('關閉時不分',fleetSplitK(N,A,AD,1.3)===0);window.CAPT=null;
  set(.3);const n0=S.fleets.length;S.day=1700;S.warStart=S.warStart||{};N._invT=0;aiInvade(N);const E=S.fleets.filter(f=>f.tag==='ENG');ok('登陸檢查不會弄丟船',SHIP_KEYS.every((s,i)=>E.reduce((a,f)=>a+f.ships[s],0)===before[i]),E.map(f=>f.ships));return o.join('\n')});
  console.log(R+'\n'+JSON.stringify((p._errs||[]).slice(0,2)));await b.close()})()
