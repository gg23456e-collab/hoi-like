// 集中主攻第一步(選主攻方向與調兵)與第四步(敵後登陸)(H=… APP=… node tests/mainfoc.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('JAP','CHI');const J=N_('JAP');
 const fr=()=>{const l=[];for(let i=0;i<NL;i++)if(friendly('JAP',i)&&NB[i].some(q=>q<NL&&atWar('JAP',S.prov[q].c)))l.push(i);return l};
 const F=fr(),m=mainFocus(J,F),d=mfHops('JAP',F);ok('開戰就選主攻:勝利點 5 以上、3 格內',m&&PV[m.e]>=5&&d[m.e]>=1&&d[m.e]<=3,m&&[pname(m.e),PV[m.e],d[m.e]]);
 let best=0;for(let i=0;i<NL;i++)if(d[i]>0&&d[i]<=3&&PV[i]>=5&&atWar('JAP',S.prov[i].c))best=Math.max(best,PV[i]/d[i]);ok('是勝利點÷格數最高的',Math.abs(PV[m.e]/d[m.e]-best)<1e-9,best);
 const e0=m.e;S.day+=5;ok('沒有好很多的目標就不換',mainFocus(J,F).e===e0,pname(e0));
 const sh=provByCity('上海');S.prov[sh].c='JAP';rebuildIndex();const m2=mainFocus(J,fr());ok('佔了上海就改以南京為主攻',m2&&pname(m2.e)==='南京',m2&&pname(m2.e));
 ok('南京本身算主攻路上的省份',mfAxis(J,m2.e,fr()),1);const st=S.units.filter(u=>u.tag==='JAP').length;for(let k=0;k<3;k++){J._mfT=0;aiArmy(J)}ok('只調兵,不會多出部隊',S.units.filter(u=>u.tag==='JAP').length===st,st);
 // 第四步:敵後登陸
 const nj=m2.e,F2=fr(),D0=S.day;J._mf.d=D0;delete J._mf.t;delete J._mf.nb;mainFocus(J,F2);S.day=D0+44;ok('44 天還沒算卡住',mfStuck(J)===44,mfStuck(J));
 const nx=NB[nj].find(x=>x<NL&&atWar('JAP',S.prov[x].c)),c0=S.prov[nx].c;S.prov[nx].c='JAP';mainFocus(J,fr());ok('旁邊多打下一省就重新計時',mfStuck(J)===0,pname(nx));S.prov[nx].c=c0;rebuildIndex();
 ok('主攻目標不會因為卡住而換掉',(S.day+=200,mainFocus(J,fr()).e===nj),1);
 const T=[];for(let t=0;t<NL;t++)if(P[t].s.length&&(PV[t]>=3||landNear('JAP',t,1))&&atWar('JAP',S.prov[t].c)&&km(t,nj)<=MF_LKM)T.push([pname(t),PV[t],landNear('JAP',t,1),t]);R.push('資訊 南京 300 公里內:'+JSON.stringify(T));
 const hz=T[0];ok('有敵後登陸點',!!hz,hz&&hz[0]);if(hz){const z=P[hz[3]].s[0];const wk=v=>{for(const x of T)for(const q of [x[3],...NB[x[3]]])for(const u of (S.at[q]||[]))if(u.tag!=='JAP')u.str=v};const f=S.fleets.find(f=>f.tag==='JAP'&&!isSubFleet(f));f.z=z;f.path=[];
  const src=S.units.filter(u=>u.tag==='JAP'&&!u.sea&&u.type==='inf'&&u.hg==null).slice(0,9);for(const u of src){u.p=provByCity('長崎')>=0?provByCity('長崎'):u.p;u.path=[];u.att=null;u.str=1;u.org=1}rebuildIndex();refreshAll();computeSupply();const sea=()=>S.units.filter(u=>u.tag==='JAP'&&u.sea&&T.some(x=>x[3]===u.sea.dst)).length;
  window.homeGarrison=()=>0;J._mflT=0;window.CAPT='oldmf4';mfLand(J);ok('可以單獨關閉',sea()===0,1);window.CAPT='';J._mf.t=S.day-44;J._mflT=0;mfLand(J);ok('不到 45 天不登陸',sea()===0,1);J._mf.t=S.day-45;J._mflT=0;wk(1);mfLand(J);ok('守軍太強就不硬送',sea()===0,Math.round(invDef('JAP',hz[3])));wk(.05);J._mflT=0;mfLand(J);ok('卡住 45 天就登陸,最多 6 個師',sea()>=3&&sea()<=6,[sea(),J._mfl&&pname(J._mfl.t)])}
 window.CAPT='oldmf';ok('可以關閉',mainFocus(J,fr())===null&&J._mf===null,0);window.CAPT='';
 ok('中國也用同一套規則',(()=>{const C=N_('CHI'),l=[];for(let i=0;i<NL;i++)if(friendly('CHI',i)&&NB[i].some(q=>q<NL&&atWar('CHI',S.prov[q].c)))l.push(i);const x=mainFocus(C,l);return x&&PV[x.e]>=5&&atWar('CHI',S.prov[x.e].c)})(),N_('CHI')._mf&&pname(N_('CHI')._mf.e));return R});
console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
