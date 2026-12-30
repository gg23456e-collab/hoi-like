// 但澤事件(node vm)。node dz.js <情況> [種子] [最多天數]
//   情況:yes 接受|no 拒絕|nowar 德國不打波蘭|gone 波蘭滅亡|pup 波蘭成了附屬國|late 芬蘭局 1939/11 改玩但澤|other 玩家不是但澤|reload 回答前讀檔
// SAVE=<但澤 1939/2/7 存檔,gen.js 產生> DIVS=10 FORT=3 FTR=1:測試員相近的兵力
const how=process.argv[2],seed=+(process.argv[3]||7),max=+(process.argv[4]||420);
require('../vm789/lib.js')((G,ev)=>{console.log(how,seed,'讀檔',G.load());const p=s=>console.log(' ',s);
ev(`__reseed(${seed});S.seed=${seed};window.W=[];window.PH=[];window.GO=[];window.showEvent=(t,h,x,o,e)=>{W.push({t,h,x,o,e})};window.autoPauseHit=(k,m)=>PH.push(dstr(S.day)+k+':'+m);window.showGameOver=(m,o)=>{S.over=true;GO.push([m,o])};
S.player='${how==='other'?'SWE':'DAN'}';for(const N of Object.values(S.nations))N.ai=N.tag!==S.player;N_('DAN').autoDef=true;1`);
ev(`{const D=N_('DAN'),n=${+(process.env.DIVS||10)};let U=S.units.filter(u=>u.tag==='DAN'&&!u.sea);while(U.length<n){const u=JSON.parse(JSON.stringify(U[0]));u.id=++S.nid;S.units.push(u);U.push(u)}for(const u of U.slice(n))S.units.splice(S.units.indexOf(u),1);S.units.filter(u=>u.tag==='DAN').forEach(u=>{u.str=1;u.org=u.org||1;u.p=D.capital});S.prov[D.capital].fort=${+(process.env.FORT||3)};D.stock.ftr=${+(process.env.FTR||1)};D.stock.inf=Math.max(D.stock.inf,500);rebuildIndex();refreshAll();1}`);
if(process.env.HOLD)ev(`N_('DAN').autoDef=false;for(const A of N_('DAN').armies||[]){A.front=null;A.obj=null}for(const u of S.units)if(u.tag==='DAN'){u.army=null;u.gar=true;u.path=[]}1`);/* 全部留在但澤,不讓自動防禦調走 */
if(how==='gone')ev(`annex('SOV','POL','測試:蘇聯吞併波蘭')`);if(how==='pup')ev(`N_('POL').over='SOV';if(N_('POL').fac)leaveFaction('POL');1`);if(how==='nowar'||how==='gone'||how==='pup')ev(`S.fired.weiss=true;1`);
const st=()=>ev(`JSON.stringify({d:dstr(S.day),dz:S.dz,alive:alive('DAN'),fac:N_('DAN').fac,war:N_('DAN').war.length,div:dzDivT(),ger:N_('GER').war,pol:[alive('POL'),N_('POL').over||null,N_('POL').fac]})`);ev(`window.dzDivT=()=>S.units.filter(u=>u.tag==='DAN').length;1`);p(st());
let asked=0;const t=Date.now();for(let i=0;i<max;i++){ev('step();if(S.conf&&S.conf.wait)S.conf=null');
 const k=ev(`W.findIndex(x=>x.h==='德國來要但澤')`);
 if(k>=0){asked++;p(st());p(ev(`W[${k}].h+'\\n'+W[${k}].x+'\\n['+W[${k}].o.map(o=>o[0])+'] 確認:'+W[${k}].e.confirm`));
  if(how==='reload'&&asked===1){ev('window.__s=JSON.stringify(S);W.length=0;applySaveText(__s);step()');p('讀檔後重開:'+ev(`W.map(x=>x.h)+JSON.stringify(S.dz)`));break}
  if(how==='nowar'){p('不該出現');break}
  ev(`{const x=W[${k}];W.length=0;PH.length=0;x.o[${how==='yes'?0:1}][1]()}`);p('選了 '+(how==='yes'?'接受':'拒絕')+' '+st());p('視窗 '+ev(`W.map(x=>x.h+'|'+x.x+'|'+x.o.map(o=>o[0])).join('\\n')`));p('暫停 '+ev(`PH.join(' / ')`));
  if(how==='yes'){ev('W[0].o[0][1]()');p('結局 '+ev('JSON.stringify(GO)'));p('回憶錄 '+ev(`S.chron.slice(-3).map(l=>l.k+l.msg).join(' / ')`));p('信箱 '+ev(`JSON.stringify(mailBox().slice(-1))`));ev('for(let i=0;i<40;i++)step()');p('繼續看 40 天 '+st());break}
  p('戰報 '+ev(`S.log.slice(${ev('S.log[0]&&S.log[S.log.length-1].d>=S.log[0].d')?'-6':'0,6'}).map(l=>l.msg).join(' / ')`));}
 {const n=ev(`mailBox().filter(q=>/多烤了一爐/.test(q.x)).map(q=>dstr(q.d)+JSON.stringify(q)).join()`);if(n&&!G.nt){G.nt=1;p('信 '+n)}}
 if(asked&&i%5===0)p(ev(`dstr(S.day)+' 師 '+dzDivT()+' 兵力 '+S.units.filter(u=>u.tag==='DAN').reduce((s,u)=>s+u.str,0).toFixed(1)+' 組織 '+S.units.filter(u=>u.tag==='DAN').map(u=>u.org.toFixed(1)).slice(0,3)+' 周圍 '+NB[563].filter(q=>q<NL).map(q=>pname(q)+':'+S.prov[q].c+(S.at[q]||[]).filter(u=>!u.sea).length).join(' ')+' 進攻中 '+S.units.filter(u=>u.att===563||u.path&&u.path[0]===563).length+' 補給 '+(S.sup.DAN&&S.sup.DAN[563])`));
 if(asked&&!ev(`alive('DAN')`)){p('滅亡 '+st()+ev('JSON.stringify(GO)'));break}}
p('結束 '+st()+' 問了 '+asked+' 次 '+Math.round((Date.now()-t)/1000)+'s');},seed)
