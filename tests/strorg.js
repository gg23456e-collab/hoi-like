// 殘兵組織度與先補充(H=… APP=… node tests/strorg.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 const near=(a,b)=>Math.abs(a-b)<1e-6;
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 ok('倍率',near(strOrg({str:1}),1)&&near(strOrg({str:.5}),1)&&near(strOrg({str:.3}),2)&&near(strOrg({str:.1}),3)&&near(strOrg({str:.05}),3),[1,.5,.3,.1,.05].map(s=>strOrg({str:s})));
 declareWar('JAP','CHI');for(let i=0;i<5;i++)step();
 /* 同一場壓倒性的戰鬥:只換守軍的兵力,看幾天退 */
 let E=-1,F=-1;for(let i=0;i<NL&&E<0;i++)if(S.prov[i].c==='CHI'&&!(S.prov[i].fort>0))for(const q of NB[i])if(q<NL&&S.prov[q].c==='MAN'&&canStrike('JAP',q,i)){E=i;F=q;break}
 const J=S.units.filter(u=>u.tag==='JAP'&&!u.sea).slice(0,12),D=S.units.find(u=>u.tag==='CHI'&&!u.sea);
 const run=str=>{let n=0;S.units.forEach(u=>{if(u.p===E&&u!==D)u.p=S.nations.CHI.capital;u.att=null;u.path=[]});for(const u of J){u.p=F;u.org=1;u.str=1;u.att=E;u.path=[E]}D.p=E;D.org=1;D.str=str;rebuildIndex();
  let r=0;while(n<12&&D.org>.03){S.day++;for(const u of J){u.org=1;u.str=1;u.att=E;u.path=[E]}rebuildIndex();const o=D.org;battles();if(D.p!==E||D.org===o&&D.org<=.03)break;r=(S.battles.find(b=>b.E===E)||{}).r||r;n++}return[n,+r.toFixed(1)]};
 const a=run(1),c=run(.3),d=run(.09);window.CAPT='oldstrorg';const o=run(.09);window.CAPT='';
 ok('兵力越低退得越快',a[0]>=c[0]&&c[0]>=d[0]&&d[0]<o[0],{滿員:a,三成:c,一成:d,舊規則一成:o});
 /* 過去 7 天補進幾個師 */
 {const X=S.units.filter(u=>u.tag==='CHI'&&!u.sea&&!u.dead&&u!==D).slice(0,3);delete D.dead;D.str=1;BT.clear();const cap=S.nations.CHI.capital;const o0=S.prov[E].o;const day=(l)=>{S.day++;S.prov[E].c='CHI';for(const u of J)u.p=F;for(const u of[D,...X])if(!S.units.includes(u)){delete u.dead;S.units.push(u)}for(const u of J){u.org=1;u.str=1;u.att=E;u.path=[E]}for(const u of[D,...X]){u.p=l.includes(u)?E:cap;u.org=1;u.str=1;u.path=[];u.att=null}rebuildIndex();battles()};
  day([D]);const s0=btInSum(E);day([D,X[0]]);day([D,X[0],X[1]]);const s1=btInSum(E);day([D,X[1]]);day([D,X[0],X[1]]);const s2=btInSum(E);const sv=JSON.stringify(BT.get(E).inn);UI.sel=E;for(let i=0;i<8;i++)day([D,X[0],X[1]]);const s3=btInSum(E);
  ok('補進幾個師(回來的也算,滿 7 天不算)',s0.d===0&&s1.d===2&&s2.d===3&&s3.d===0,[s0,s1,s2,s3,sv]);
  day([D,X[0],X[1],X[2]]);S.player='CHI';const h=window.battleHTML(E);const m=h.match(/過去 \d+ 天[^<]*/);ok('戰鬥視窗寫出來',!!m,m&&m[0]);const t=serialize();applySaveText(t);const s4=btInSum(E);ok('存檔後還在',s4.d===1,s4);}
 /* 先補充 */
 const G=N_('GER');const u=S.units.find(u=>u.tag==='GER'&&!u.sea&&inSupply(u));G.mp=1e4;for(const k in G.stock)G.stock[k]=1e5;const st=u.str;
 u.str=.2;ok('三成以下先補充',weakHold(G)(u),0);u.str=.35;ok('三成以上照派',!weakHold(G)(u),0);u.str=.2;G.mp=0;ok('沒人力補充時不限制',!weakHold(G)(u),0);G.mp=1e4;
 const ct=capThreat;window.capThreat=()=>true;ok('首都受威脅時不限制',!weakHold(G)(u),0);window.capThreat=ct;u.str=st;
 return R});console.log(r.join('\n'));if((p._errs||[]).length)console.log('ERR',p._errs);await b.close()})();
