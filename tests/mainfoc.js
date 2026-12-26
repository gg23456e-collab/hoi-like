// 集中主攻第一步(選主攻方向與調兵)(H=… APP=… node tests/mainfoc.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('JAP','CHI');const J=N_('JAP');
 const fr=()=>{const l=[];for(let i=0;i<NL;i++)if(friendly('JAP',i)&&NB[i].some(q=>q<NL&&atWar('JAP',S.prov[q].c)))l.push(i);return l};
 const F=fr(),m=mainFocus(J,F),d=mfHops('JAP',F);ok('開戰就選主攻:勝利點 5 以上、3 格內',m&&PV[m.e]>=5&&d[m.e]>=1&&d[m.e]<=3,m&&[pname(m.e),PV[m.e],d[m.e]]);
 let best=0;for(let i=0;i<NL;i++)if(d[i]>0&&d[i]<=3&&PV[i]>=5&&atWar('JAP',S.prov[i].c))best=Math.max(best,PV[i]/d[i]);ok('是勝利點÷格數最高的',Math.abs(PV[m.e]/d[m.e]-best)<1e-9,best);
 const e0=m.e;S.day+=5;ok('沒有好很多的目標就不換',mainFocus(J,F).e===e0,pname(e0));
 const sh=provByCity('上海');S.prov[sh].c='JAP';{const L=S.units.filter(u=>u.tag==='JAP'&&!u.sea).slice(0,14);for(const u of L){u.p=sh;u.path=[];u.att=null;u.org=1;u.str=1}}rebuildIndex();computeSupply();{const e0=J._mf&&J._mf.e,mk=mainFocus(J,fr());ok('主要戰區未滿 60 天不換',!J._th||J._th.md==null||mk.e===e0||!atWar('JAP',S.prov[e0].c),mk&&pname(mk.e))}if(J._th){J._th.md=S.day-60;J._th.d=-99}const m2=mainFocus(J,fr());ok('佔了上海、兵力足夠,滿 60 天後改以南京為主攻',m2&&pname(m2.e)==='南京',m2&&pname(m2.e));
 ok('南京本身算主攻路上的省份',mfAxis(J,m2.e,fr()),1);const st=S.units.filter(u=>u.tag==='JAP').length;for(let k=0;k<3;k++){J._mfT=0;aiArmy(J)}ok('只調兵,不會多出部隊',S.units.filter(u=>u.tag==='JAP').length===st,st);
 window.CAPT='oldmf';ok('可以關閉',mainFocus(J,fr())===null&&J._mf===null,0);window.CAPT='';
 ok('中國也用同一套規則',(()=>{const C=N_('CHI'),l=[];for(let i=0;i<NL;i++)if(friendly('CHI',i)&&NB[i].some(q=>q<NL&&atWar('CHI',S.prov[q].c)))l.push(i);const x=mainFocus(C,l);return x&&PV[x.e]>=5&&atWar('CHI',S.prov[x.e].c)})(),N_('CHI')._mf&&pname(N_('CHI')._mf.e));return R});
console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
