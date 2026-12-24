// 打下最後一座首都、對方當天投降:和會要能扶植傀儡(0.48.1 會是 undefined);也印出遷都會選哪裡
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
console.log(await p.evaluate(()=>{const o=[];window.showEvent=()=>{};window.ask=()=>{};newGame('GER',{exp:true});UI.started=true;rebuildIndex();declareWar('GER','USA');const U=N_('USA');const pv=n=>provByCity(n);
o.push('海外嗎 '+['珍珠港','西雅圖','波特蘭','洛杉磯','安克拉治','聖胡安'].map(n=>n+' 勝'+PV[pv(n)]+' 地圖歸屬'+P[pv(n)].tag+' colonial='+colonial('USA',pv(n))).join(' | '));
const west=['西雅圖','波特蘭','洛杉磯','珍珠港','舊金山'].map(pv);for(let i=0;i<NL;i++)if(S.prov[i].o==='USA'&&P[i].lon>-116&&P[i].tag==='USA'&&P[i].lat<50)S.prov[i].c='GER';S.prov[pv('舊金山')].c='GER';U.capital=pv('洛杉磯');rebuildIndex();refreshAll();
S.prov[pv('洛杉磯')].c='GER';const d=bfsHops('USA',S.prov.map((q,i)=>i).filter(i=>atWar('USA',S.prov[i].c)),()=>true);o.push('離敵軍格數 '+['珍珠港','西雅圖','波特蘭'].map(n=>n+':'+d[pv(n)]).join(' '));relocateCapital('USA');o.push('遷到 '+pname(U.capital));
return o.join('\n')}));
console.log(await p.evaluate(()=>{newGame('GER',{exp:true});UI.started=true;rebuildIndex();declareWar('GER','USA');const U=N_('USA');const s=provByCity('西雅圖');for(let i=0;i<NL;i++)if(S.prov[i].o==='USA'&&P[i].tag==='USA'&&i!==s)S.prov[i].c='GER';let k=0;for(let i=0;i<NL&&k<12;i++)if(P[i].tag==='USA'&&i!==s&&PV[i]<=1){S.prov[i].c='USA';k++}U.capital=s;rebuildIndex();refreshAll();const a=surrenderInfo(U);
S.units=S.units.filter(u=>u.tag!=='USA');rebuildIndex();const r=['打下前 投降進度 '+a.total.toFixed(1)+'/'+a.thr.toFixed(1)];U.moraleX=0;window.__T=(a.total);/* 讓門檻剛好在打下首都後才達到 */const f=surrenderInfo;window.surrenderInfo=N=>{const x=f(N);if(N.tag==='USA')x.thr=a.total+.5;return x};
const u=S.units.find(u=>u.tag==='GER'&&!u.sea);capture(s,'GER');r.push('和會 '+(S.conf?('對象'+S.conf.t+' 可扶植傀儡的是 '+(S.conf.lots.find(L=>L.kind==='gov')||{}).capBy):'沒有開')+' 美國現在首都 '+pname(U.capital));return r.join('\n')}).catch(e=>'ERR2 '+e.message.slice(0,300)));
await b.close()})().catch(e=>console.log('ERR',e.message.slice(0,400)));
