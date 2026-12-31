// 出門前先看家裡:主力走了以後,留在本土的艦隊擋不住更早到得了的敵艦就不去(所有國家相同)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(621);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};const N=N_('ENG');declareWar('GER','ENG');
  const zs=new Set();for(let i=0;i<NL;i++)for(const z of P[i].s){zs.add(z);for(const y of SEA(z).n)zs.add(y)}const zi=n=>[...zs].find(z=>SEA(z).name===n);const AD=zi('亞得里亞海'),NS=zi('北海(西)'),SK=zi('斯卡格拉克海峽'),FR=zi('英吉利海峽');
  const E=S.fleets.filter(f=>f.tag==='ENG'&&!isSubFleet(f)).sort((a,b)=>surfStr(b)-surfStr(a)),A=E[0],B=E[1];const G={id:999998,tag:'GER',z:SK,path:[],ships:{...B.ships},dmg:{},prog:0};
  S.fleets=[A,B,G];A.z=NS;A.path=[];B.z=NS;B.path=[];A.ships={dd:60,cl:30,bb:12,cv:2,ss:0};B.ships={dd:20,cl:8,bb:4,cv:0,ss:0};const s=k=>{G.ships={dd:0,cl:0,bb:1,cv:0,ss:0};const one=surfStr(G);G.ships.bb=k/one;S._hzC=null;N._navR=null;N._hT=null};
  const a=surfStr(A),d=surfStr(B);const H=homeSeas(N);ok('本土海域有北海,沒有亞得里亞海',H.has(zi('北海(南)'))&&!H.has(AD),[...H].map(z=>SEA(z).name));
  ok('德國開得到英國本土',[...H].some(z=>navRange(N_('GER')).has(z)));
  s(d*1.2);ok('留守的比較弱:不去亞得里亞海',!homeCovered(N,A,AD));ok('英吉利海峽就在家門口:可以',homeCovered(N,A,FR));
  s(d*.8);ok('留守的擋得住:可以去',homeCovered(N,A,AD));
  s((a+d)*1.5);ok('留下來也擋不住:照常出門',homeCovered(N,A,AD));
  s(d*1.2);B.z=AD;S._hzC=null;ok('另一支在遠處不算留守',!homeCovered(N,A,AD));B.z=NS;
  // 在外面時召回
  A.z=AD;A._inv=S.day+90;N.homeZone=NS;s(d*1.2);const wr=S.fleets;aiNavy(N);ok('家裡守不住就召回',A.path.length&&A.path[A.path.length-1]===NS&&!A._inv,[A.path.length,A.z]);
  A.path=[];A.z=AD;A._inv=S.day+90;s(d*.8);aiNavy(N);ok('家裡守得住就不召回',!A.path.length||A.path[A.path.length-1]!==NS,A.path);
  // 遠方領土外海有弱的敵艦:不丟下本土去追
  const SG=S.prov.findIndex((q,i)=>pname(i)==='新加坡'),SZ=P[SG].s[0],I={id:999997,tag:'GER',z:SZ,path:[],ships:{dd:0,cl:0,bb:1,cv:0,ss:0},dmg:{},prog:0};S.fleets.push(I);
  const chase=k=>{A.z=NS;A.path=[];A._inv=0;B.z=NS;B.path=[];s(k);G.z=SK;const keep=S.fleets;const B2=B;/* 兩支同海域會合併,放開 */B.z=zi('北海(南)');aiNavy(N);return A.path.length?A.path[A.path.length-1]:null};
  ok('家裡守不住:不去新加坡追',chase(d*1.2)!==SZ,A.path);ok('家裡守得住:照樣去追(0.85.0 起可以派小隊,主力留在家)',chase(d*.5)===SZ||A.path.length>0||S.fleets.some(f=>f.tag==='ENG'&&f.det===SZ&&f.path[f.path.length-1]===SZ),A.path);S.fleets=S.fleets.filter(f=>f.det==null);
  A.z=AD;A.path=[seaNb(AD,'ENG')[0],SZ];s(d*1.2);aiNavy(N);ok('途中家裡變危險就掉頭',A.path[A.path.length-1]===NS,A.path);S.fleets=S.fleets.filter(f=>f!==I);A.path=[];
  window.CAPT='oldleave';s(d*1.2);ok('原本不看',homeCovered(N,A,AD));window.CAPT=null;
  return o});console.log(R.join('\n'));console.log((p._errs||[]).slice(0,3));process.exitCode=R.some(x=>x[0]==='錯')?1:0;await b.close()})();
