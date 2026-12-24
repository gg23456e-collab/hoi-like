// 集中主攻第一步(選主攻方向與調兵)與第三步(換方向)(H=… APP=… node tests/mainfoc.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('JAP','CHI');const J=N_('JAP');
 const fr=()=>{const l=[];for(let i=0;i<NL;i++)if(friendly('JAP',i)&&NB[i].some(q=>q<NL&&atWar('JAP',S.prov[q].c)))l.push(i);return l};
 const F=fr(),m=mainFocus(J,F),d=mfHops('JAP',F);ok('開戰就選主攻:勝利點 5 以上、3 格內',m&&PV[m.e]>=5&&d[m.e]>=1&&d[m.e]<=3,m&&[pname(m.e),PV[m.e],d[m.e]]);
 let best=0;for(let i=0;i<NL;i++)if(d[i]>0&&d[i]<=3&&PV[i]>=5&&atWar('JAP',S.prov[i].c))best=Math.max(best,PV[i]/d[i]);ok('是勝利點÷格數最高的',Math.abs(PV[m.e]/d[m.e]-best)<1e-9,best);
 const e0=m.e;S.day+=5;ok('沒有好很多的目標就不換',mainFocus(J,F).e===e0,pname(e0));
 const sh=provByCity('上海');S.prov[sh].c='JAP';rebuildIndex();const m2=mainFocus(J,fr());ok('佔了上海就改以南京為主攻',m2&&pname(m2.e)==='南京',m2&&pname(m2.e));
 ok('南京本身算主攻路上的省份',mfAxis(J,m2.e,fr()),1);const st=S.units.filter(u=>u.tag==='JAP').length;for(let k=0;k<3;k++){J._mfT=0;aiArmy(J)}ok('只調兵,不會多出部隊',S.units.filter(u=>u.tag==='JAP').length===st,st);
 // 第三步:換方向
 const nj=m2.e,F2=fr(),D0=S.day;J._mf.d=D0;delete J._mf.t;delete J._mf.nb;mainFocus(J,F2);S.day=D0+44;ok('44 天還不換',mainFocus(J,F2).e===nj,1);
 const nx=NB[nj].find(x=>x<NL&&atWar('JAP',S.prov[x].c)),c0=S.prov[nx].c;S.prov[nx].c='JAP';mainFocus(J,fr());S.day=D0+60;ok('旁邊多打下一省就重新計時',mainFocus(J,fr()).e===nj,pname(nx));S.prov[nx].c=c0;
 S.day=D0+44+45;const m3=mainFocus(J,F2);ok('45 天沒進展就換目標',!m3||m3.e!==nj,m3&&pname(m3.e));
 const D1=S.day;S.day=D1+89;mainFocus(J,F2);ok('90 天內不再選',!J._mf||J._mf.e!==nj,1);S.day=D1+90;J._mf=null;ok('滿 90 天可以再選',mainFocus(J,F2).e===nj,1);
 J._mfCD={[nj]:S.day};window.CAPT='oldmf3';ok('第三步可以單獨關閉',mainFocus(J,F2).e===nj,1);window.CAPT='';J._mfCD={};
 window.CAPT='oldmf';ok('可以關閉',mainFocus(J,fr())===null&&J._mf===null,0);window.CAPT='';
 ok('中國也用同一套規則',(()=>{const C=N_('CHI'),l=[];for(let i=0;i<NL;i++)if(friendly('CHI',i)&&NB[i].some(q=>q<NL&&atWar('CHI',S.prov[q].c)))l.push(i);const x=mainFocus(C,l);return x&&PV[x.e]>=5&&atWar('CHI',S.prov[x.e].c)})(),N_('CHI')._mf&&pname(N_('CHI')._mf.e));return R});
console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
