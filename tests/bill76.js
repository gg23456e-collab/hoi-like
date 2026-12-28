// 電腦帳單:價值判斷、改蓋民用、政變清帳
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(76);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=(t,ti,tx,op,d)=>{op[d||0][1]()};
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();
  ok('勢均力敵時軍工最值錢',baArm(1)===1&&baArm(.5)===.25&&baArm(2)===.25);ok('強太多時不再更值錢',baArm(35)===BA.ARM,baArm(35));
  const N=N_('SWE');N.cCiv=13;N.cMil=22;N.bill={d:600,mx:46,mf:0};ok('瑞典欠帳:蓋民用',baCiv(N));ok('瑞典欠帳:會想辦法還',!!baBest(N),baBest(N));window.CAPT='oldthr';ok('舊規則:不動',!baBest(N)||baThreat(N)<1.5,[baBest(N),baThreat(N)]);window.CAPT=null;
  N.bill={d:0,mx:0,mf:0};N.cMil=5;ok('沒有欠帳:照舊',!baCiv(N));
  const V=N_('SOV');V.bill={d:3758,mx:62,mf:3};billSync(V);coup(V);ok('政變後清帳',V.bill.d===0&&V.bill.mf===0&&!hasSpirit(V,'bill'),V.bill);ok('不給還清的獎勵',!hasSpirit(V,'bill_free'));
  return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
