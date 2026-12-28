// 附屬國不能被保證獨立
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(671);console.log(await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));newGame('SWE',{exp:true});UI.started=true;computeSupply();rebuildIndex();const M=N_('SWE');
 o.push('開局的保證:'+Object.values(S.nations).filter(X=>X.guar.length).map(X=>X.tag+'→'+X.guar.map(g=>g+(N_(g).over?'(附屬 '+N_(g).over+')':''))).join(' '));
 ok('獨立國家:可以',guarWhy(M,'POL')==='');guarAdd(M,'POL');guarLapse();ok('獨立國家:保證還在',M.guar.includes('POL'));
 const ws=M.ws,st=M.stab;N_('POL').over='GER';S.log=[];guarLapse();ok('變成附屬國:自動失效、沒有代價',!M.guar.includes('POL')&&!(M.guarB||{}).POL&&M.ws===ws&&M.stab===st&&M.guarBrk==null,[M.guar,M.ws,ws]);o.push(S.log.map(l=>l.msg).join('|'));
 ok('不能再保證',/附屬國/.test(guarWhy(M,'POL')),guarWhy(M,'POL'));FX.guar(M,'POL');ok('國策也不行',!M.guar.includes('POL'));o.push(guarWhy(M,'POL'));
 UI.dipSel='POL';document.querySelector('[data-tab="dip"]').click();const B=[...document.querySelectorAll('button')].find(x=>x.textContent==='保證獨立');ok('按鈕變灰並寫原因',!!B&&B.disabled&&document.body.textContent.includes('不能保證獨立:波蘭是德國的附屬國'),B&&B.outerHTML);
 N_('POL').over=null;ok('恢復獨立:可以再保證',guarWhy(M,'POL')==='');return o.join('\n')}));console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
