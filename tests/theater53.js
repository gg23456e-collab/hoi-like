// 戰區計畫第一步(H=… APP=… node tests/theater53.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','FRA');declareWar('GER','POL');declareWar('SOV','GER');
 const fr=t=>{const l=[];for(let i=0;i<NL;i++)if(friendly(t,i)&&NB[i].some(q=>q<NL&&atWar(t,S.prov[q].c)))l.push(i);return l};const G=N_('GER'),F=fr('GER'),T=thBuild(G,F);
 const sh=T=>T.L.map(t=>[t.e==null?null:pname(t.e),t.st,+(t.r||0).toFixed(2),t.ps.length]);
 ok('最多 4 個有目標的戰區',T.L.filter(t=>t.e!=null).length<=4&&T.L.length>=1,sh(T));ok('每個前線省份都有戰區',F.every(p=>T.L[T.z[p]]&&T.L[T.z[p]].ps.includes(p)),F.length);ok('沒有空的戰區',T.L.every(t=>t.ps.length>0));
 ok('目標在 6 格內、勝利點 5 以上、是敵方的',T.L.every(t=>{if(t.e==null)return true;const d=mfHops('GER',t.ps)[t.e];return PV[t.e]>=5&&atWar('GER',S.prov[t.e].c)&&mfHops('GER',F)[t.e]<=6}));
 ok('態勢照門檻',T.L.every(t=>t.e==null?t.st==='def':t.st===(t.r>=1.3?'atk':t.r>=1?'prep':'def')));
 ok('主要戰區不是防守的',T.m==null||T.L[T.m].st!=='def'||S.prov[T.L[T.m].e].o==='GER',T.m);
 {const om=T.L[T.m];if(om){const T9=(G._th.d=-99,om.st='def',thBuild(G,fr('GER')));ok('主要戰區 60 天內不換',T9.L[T9.m].e===om.e,[pname(om.e),T9.L[T9.m].st]);const as={};for(const q of T9.L[T9.m].ps)as[q]=2;const n=T9.L[T9.m].ps.length*2,t9=T9.L[T9.m],r9=t9.r;t9.r=2;t9.rt=.65;ok('不夠就補到 1.3',thNeed(T9,as)===Math.ceil(n*2),thNeed(T9,as));t9.r=.5;t9.rt=2;ok('夠了就維持',thNeed(T9,as)===n);t9.r=r9}}
 {const J=N_('JAP');declareWar('JAP','CHI');for(let k=0;k<8;k++)step();delete J._crs;ok('日本不留首都預備隊',capReserve(J,60,fr('JAP'))===0);window.CAPT='oldcrl';delete J._crs;const v0=capReserve(J,60,fr('JAP'));window.CAPT='';ok('舊規則會留',v0>=0,v0)}
 const e0=T.L.filter(t=>t.e!=null).map(t=>t.e);S.day+=30;const T2=thBuild(G,fr('GER'));ok('60 天內不換目標',e0.every(e=>T2.L.some(t=>t.e===e)),sh(T2));
 {const e=e0[0],o=S.prov[e].c;S.prov[e].c='GER';rebuildIndex();const T3=thBuild(G,fr('GER'));ok('打下就換',!T3.L.some(t=>t.e===e),sh(T3));S.prov[e].c=o;rebuildIndex()}
 /* 後備:堆在首都的師往前靠 */const C=N_('FRA').capital,U=S.units.filter(u=>u.tag==='FRA'&&!u.sea&&u.hg==null);for(const u of U){u.p=C;u.path=[];u.att=null;u.org=1;u.str=1;delete u._rf;delete u._stg}rebuildIndex();const n0=U.length;for(let i=0;i<30;i++){for(const N of Object.values(S.nations))if(N.tag!=='FRA')N._x=1;step()}
 const inC=S.units.filter(u=>u.tag==='FRA'&&u.p===C).length;ok('不堆在首都',inC<n0*.5,[n0,inC]);ok('首都仍有守軍',inC>=2,inC);
 /* 調往主要戰區的命令算數 */{const e=G.capital,o=S.prov[e].c;const u=S.units.find(x=>x.tag==='GER'),up=u.p;u.p=[...Array(NL).keys()].find(i=>S.prov[i].c==='GER'&&!hostileAdj('GER',i)&&NB[i].some(q=>q<NL));const sv=G._th;G._th={S:S.gseed,d:S.day,L:[{e,ps:[e],st:'atk',r:1}],z:{},m:0};const set=(d,g)=>{u._tr={d,e:g};u.path=[NB[u.p].find(q=>q<NL)];u.att=null;u.sea=null;thMove(G)};
  set(S.day-59,e);ok('60 天內不改派',!!u._tr);set(S.day-61,e);ok('超過 60 天取消',!u._tr);set(S.day,e+1);ok('目標換了取消',!u._tr);u._tr={d:S.day,e};u.path=[];u.att=e;thMove(G);ok('交戰中取消',!u._tr);
  const a=[...Array(NL).keys()].filter(i=>P[i].s.length&&S.prov[i].c==='GER'&&S.sup.GER&&S.sup.GER[i]>0&&!hostileAdj('GER',i));let r=0;for(const x of a){for(const y of a){if(x===y)continue;G._th.L[0].ps=[y];u.p=x;u.path=[];u.att=null;u.sea=null;u._tr={d:S.day,e};thMove(G);if(u.sea&&u.sea.dst===y){r=1;break}}if(r)break}ok('到港就上船',r===1,a.length);u.sea=null;u._tr=null;u.p=up;G._th=sv;rebuildIndex()}
 /* 後備守城 */{const F=N_('FRA'),fF=fr('FRA'),d=bfsHops('FRA',fF,y=>friendly('FRA',y));thBuild(F,fF);const de={},no=new Set();const go=r=>{F._th.rsv=r;return thCities(F,d,de,no)};delete F._thc;
  const L=go(14);ok('有選到城市',L.length>0,L.map(t=>pname(t.p)+t.n+'@'+t.sc.toFixed(2)));ok('合計不超過後備',L.reduce((a,t)=>a+t.n,0)<=14);ok('分數高的先',L.every((t,k)=>!k||L[k-1].sc>=t.sc));ok('不選首都',!L.some(t=>t.p===F.capital));ok('沒有後備就不派',go(0).length===0);
  /* 勝利點高低是連續的,不是門檻 */delete F._thc;const c=L[0].p,pv=PV[c],s0=L[0].sc;PV[c]=pv+3;delete F._thc;const s1=go(14).find(t=>t.p===c).sc;ok('勝利點越高分數越高',s1>s0,[s0,s1]);PV[c]=pv;
  /* 選了至少守 20 天 */delete F._thc;const a1=go(14).find(t=>t.p===c).sc;F._thc={[c]:S.day-10};const a2=go(14).find(t=>t.p===c).sc;F._thc={[c]:S.day-30};const a3=go(14).find(t=>t.p===c).sc;ok('20 天內選過的加三成',Math.abs(a2/a1-1.3)<.01&&a3===s0,[s0,a1,a2,a3]);delete F._thc}
 window.CAPT='oldth';ok('可以關閉',(mainFocus(G,fr('GER')),G._th===null),0);window.CAPT='';ok('存檔可以存',!!JSON.parse(serialize()));return R});
console.log(r.join('\n'));if(er.length||(p._errs||[]).length)console.log('ERR',er,p._errs);await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
