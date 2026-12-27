// 0.57.1:元帥可以手動帶到上限、地方軍意願說明、包圍倒數文字
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(571);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('CHI',{exp:true});UI.started=true;computeSupply();rebuildIndex();const N=N_('CHI');organize(N);
  const A=N.armies[0],Bs=N.armies.slice(1);const M=gensOf('CHI').find(g=>g.mar===true&&p2GenUsable(g)&&!N.armies.some(X=>X.gen===g.id));
  ok('有兩個以上集團軍和元帥',Bs.length>=1&&!!M,[N.armies.length,!!M]);
  for(const X of N.armies)X.mar=null;Bs[0].mar=M.id;
  ok('帶了一個的元帥仍選得到',marPick(N,A).some(g=>g.id===M.id));ok('名單不重複',new Set(marPick(N,A).map(g=>g.id)).size===marPick(N,A).length);
  ok('目前的元帥不列自己',!marPick(N,Bs[0]).some(g=>g.id===M.id));
  document.getElementById('start').hidden=true;refreshAll();computeAir();renderTop();UI.tab='army';renderPane(true);
  const q0=s=>document.querySelector('#pane '+s);q0(`[data-act="amar"][data-k="${A.id}"]`).click();renderPane(true);const h=document.getElementById('pane').innerHTML;ok('畫面寫已帶幾個',h.includes(`已帶 1 個集團軍,最多 ${marCap(M)} 個`));
  const bt=q0(`[data-act="gset"][data-k="${A.id}:${M.id}"]`);ok('有指派鈕',!!bt);if(bt)bt.click();ok('按下去就指派,原本那個還在',A.mar===M.id&&Bs[0].mar===M.id,[A.mar,Bs[0].mar]);
  A.mar=M.id;organize(N);ok('整編後保留',A.mar===M.id&&Bs[0].mar===M.id,[A.mar,Bs[0].mar]);
  const keep=N.armies;N.armies=[A];A.mar=null;for(let i=0;i<marCap(M);i++)N.armies.push({id:9000+i,n:'測'+i,mar:M.id});ok('帶滿就不列',!marPick(N,A).some(g=>g.id===M.id));N.armies=keep;
  N.armies[0].gen=M.id;for(const X of N.armies)X.mar=null;ok('正在當將領的不列在這裡',!marPick(N,N.armies[1]||N.armies[0]).some(g=>g.id===M.id));
  const T=N_('YUN')||Object.values(S.nations).find(x=>/雲南/.test(nm(x.tag))),W=()=>warlordEval(N,T);const s0=W();ok('和平時寫沒有威脅',s0.why.includes('對方沒有受到戰火威脅'),s0.why);
  const i=[...Array(NL).keys()].find(i=>S.prov[i].c===T.tag&&NB[i].some(q=>q<NL&&S.prov[q].c==='CHI'));const q=NB[i].find(q=>q<NL&&S.prov[q].c==='CHI');T.war=['JAP'];N_('JAP').war=[T.tag];S.prov[q].c='JAP';const u=S.units.find(u=>u.tag==='JAP');u.p=q;rebuildIndex();
  const s1=W();ok('敵軍在旁邊時改寫',s1.why.includes('敵軍已經到對方旁邊,但對方還沒有丟掉城市')&&!s1.why.includes('對方沒有受到戰火威脅'),s1.why);ok('分數不變',Math.abs(s1.s-s0.s)<1e-9,[s0.s,s1.s]);
  S.pkt={CHI:{[q]:S.day-3}};ok('倒數寫第幾天',pktTxt('CHI',q)==='被包圍第 4 天:第 31 天起恢復減半,第 61 天起斷補給',pktTxt('CHI',q));S.pkt.CHI[q]=S.day-40;ok('減半後',pktTxt('CHI',q)==='被包圍第 41 天:組織恢復與補充減半,第 61 天起斷補給',pktTxt('CHI',q));
  return o});console.log(R.join('\n'));await b.close();process.exit(R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.stack.slice(0,500));process.exit(1)});
