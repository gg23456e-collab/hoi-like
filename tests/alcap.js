// 0.48.2:支援盟軍前線的戰鬥機最多占全國三成(H=… APP=… node tests/alcap.js)
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','FRA');declareWar('GER','ENG');
 const E=N_('ENG'),F=N_('FRA'),G=N_('GER');const al=allied('ENG','FRA');if(!al){for(const f of Object.values(S.factions||{}))R.push('陣營 '+JSON.stringify(f).slice(0,120))}
 E.stock.ftr=1000;F.stock.ftr=100;G.stock.ftr=2000;aiAir(F);aiAir(G);
 const own=()=>{let a=0,t=0;for(const[z,w]of Object.entries(E.wing)){t+=w.ftr;const y=E.airWhy[z];if(!(y&&y.home)&&y&&!y.own&&!y.bat)a+=w.ftr}return[a,t]};
 window.CAPT='oldal';aiAir(E);const o=own();window.CAPT='';aiAir(E);const n=own();
 ok('英法同盟',al,al);ok('原本超過三成',o[0]>300,o);ok('現在不超過三成且仍有支援',n[0]<=300&&n[0]>200,n);ok('總數不變(只差捨去)',n[1]>980&&n[1]<=1000,n);return R});
console.log(r.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
