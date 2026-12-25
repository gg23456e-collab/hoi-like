// 守備上限 25%、黃色方案文字(H=… APP=… node tests/guard.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 const cnt=t=>{const u=S.units.filter(x=>x.tag===t&&!x.sea);return[u.filter(x=>x.hg!=null).length,u.length]};
 /* 德國佔著波蘭、和英法交戰 */for(let i=0;i<NL;i++)if(P[i].tag==='POL'){S.prov[i].c='GER';if(!S.resist)S.resist=[];S.resist[i]=.7}
 for(const u of S.units.filter(x=>x.tag==='POL'))u.p=N_('POL').capital;declareWar('GER','FRA',{force:true});rebuildIndex();computeSupply();
 const G=N_('GER');window.CAPT='oldgm';for(let k=0;k<4;k++)aiHomeGuard(G);const a=cnt('GER');window.CAPT='';for(let k=0;k<4;k++)aiHomeGuard(G);const c=cnt('GER');
 ok('原本超過 25%',a[0]>a[1]*.25+1,a);ok('打開後合計不超過 25%',c[0]<=Math.round(c[1]*.25)+0,c);
 ok('首都仍有守軍',S.units.some(u=>u.tag==='GER'&&u.hg===G.capital),S.units.filter(u=>u.tag==='GER'&&u.hg===G.capital).length);
 const oc=S.units.filter(u=>u.tag==='GER'&&u.og!=null).length;ok('佔領區仍分得到守軍',oc>0,oc);
 aiHomeGuard(G);const c2=cnt('GER');ok('再算一次數量不變(不來回)',c2[0]===c[0],c2);
 const N3=N_('LUX');declareWar('GER','LUX',{force:true});ok('3 省以下的小國不受限',guardTrim(N3,[[N3.capital,1]],[],4)===null,1);
 ok('首都需要的守軍不受上限影響',(()=>{const w=[[G.capital,60]];guardTrim(G,w,[],100);return w[0][1]===60})(),1);
 /* 玩家自動守備 */const cap=Math.round(c[1]*.25);S.player='GER';for(const u of S.units)if(u.tag==='GER'){u.hg=null;u.og=null;u.ogk=null;u.gar=false}playerOccGuard(G);const pg=S.units.filter(u=>u.tag==='GER'&&u.og!=null).length;ok('玩家的自動守備同樣不超過 25%',pg<=cap,[pg,cap]);S.player='SWI';
 /* 黃色方案 */let tx='';window.ask=(t,ti,x)=>{tx=x};const E=(typeof EVENTS!=='undefined'?EVENTS:[]).find(e=>e.id==='gelb');if(E){E.run();ok('黃色方案不再寫 +30%',!/30%/.test(tx),tx.slice(-60));addSpirit(G,'ger_blitz');E.run();ok('有閃擊戰精神時寫裝甲師 +60%',/裝甲師進攻 \+60%,步兵不受影響/.test(tx),1)}else ok('找得到黃色方案事件',false,0);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
