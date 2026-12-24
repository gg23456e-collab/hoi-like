// 0.48.3 集中主攻第一步:選主攻方向與調兵(H=… APP=… node tests/mainfoc.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('JAP','CHI');const J=N_('JAP');
 const fr=()=>{const l=[];for(let i=0;i<NL;i++)if(friendly('JAP',i)&&NB[i].some(q=>q<NL&&atWar('JAP',S.prov[q].c)))l.push(i);return l};
 const F=fr(),m=mainFocus(J,F),d=mfHops('JAP',F);ok('開戰就選主攻:勝利點 5 以上、3 格內',m&&PV[m.e]>=5&&d[m.e]>=1&&d[m.e]<=3,m&&[pname(m.e),PV[m.e],d[m.e]]);
 let best=0;for(let i=0;i<NL;i++)if(d[i]>0&&d[i]<=3&&PV[i]>=5&&atWar('JAP',S.prov[i].c))best=Math.max(best,PV[i]/d[i]);ok('是勝利點÷格數最高的',Math.abs(PV[m.e]/d[m.e]-best)<1e-9,best);
 const e0=m.e;S.day+=5;ok('沒有好很多的目標就不換',mainFocus(J,F).e===e0,pname(e0));
 const sh=provByCity('上海');S.prov[sh].c='JAP';rebuildIndex();const m2=mainFocus(J,fr());ok('佔了上海就改以南京為主攻',m2&&pname(m2.e)==='南京',m2&&pname(m2.e));
 ok('南京本身算主攻路上的省份',mfAxis(J,m2.e,fr()),1);const st=S.units.filter(u=>u.tag==='JAP').length;for(let k=0;k<3;k++){J._mfT=0;aiArmy(J)}ok('只調兵,不會多出部隊',S.units.filter(u=>u.tag==='JAP').length===st,st);
 // 第二步:包圍
 J._mf.r=.4;const F2=fr(),nj=m2.e,fl=mfFlank(J,F2);ok('打不動時先打旁邊的省',fl!=null&&NB[nj].includes(fl)&&atWar('JAP',S.prov[fl].c),fl!=null&&pname(fl));ok('旁邊的省也算主攻路上',mfAxis(J,fl,F2),1);
 J._mf.r=1.2;ok('打得動就直接打',mfFlank(J,F2)===null,0);J._mf.r=.4;ok('上海要留守',mfHold(J,F2).has(sh),[...mfHold(J,F2)].map(pname));
 const more=NB[nj].filter(x=>x<NL&&x!==sh).slice(0,2);const c0=more.map(x=>S.prov[x].c);for(const x of more)S.prov[x].c='JAP';ok('有三個方向就不再先打旁邊',mfDirs('JAP',nj)>=3&&mfFlank(J,fr())===null,mfDirs('JAP',nj));more.forEach((x,i)=>S.prov[x].c=c0[i]);
 window.CAPT='oldmf2';ok('第二步可以單獨關閉',mfFlank(J,F2)===null&&mfHold(J,F2).size===0,0);
 window.CAPT='oldmf';ok('可以關閉',mainFocus(J,fr())===null&&J._mf===null,0);window.CAPT='';
 ok('中國也用同一套規則',(()=>{const C=N_('CHI'),l=[];for(let i=0;i<NL;i++)if(friendly('CHI',i)&&NB[i].some(q=>q<NL&&atWar('CHI',S.prov[q].c)))l.push(i);const x=mainFocus(C,l);return x&&PV[x.e]>=5&&atWar('CHI',S.prov[x.e].c)})(),N_('CHI')._mf&&pname(N_('CHI')._mf.e));return R});
console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,500));process.exit(1)})
