/* 0.51:和談交還的省份:工程停工移出佇列,不說失守;戰後號外開著時通知退到後面 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);await p.waitForFunction(()=>document.getElementById('verb').textContent!=='v?');console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));const c=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i};
 newGame('USA',{exp:true});UI.started=true;document.getElementById('start').hidden=true;rebuildIndex();computeSupply();computeAir();const N=N_('USA'),t=c('東京'),k=c('關島');declareWar('USA','JAP',{force:true});
 S.prov[t].c='USA';N.cons.unshift({b:'fort',p:t,prog:BUILD.fort.cost*.58,f:0},{b:'fort',p:k,prog:BUILD.fort.cost*.3,f:0});const L=()=>S.log.map(x=>JSON.stringify(x)).join('\n');
 S.prov[k].c='JAP';S.units=S.units.filter(u=>u.p!==k&&u.p!==t);rebuildIndex();step();ok('交戰中被打下:照舊說失守,留在佇列',/關島已經失守/.test(L())&&N.cons.some(x=>x.p===k));
 const J=N_('JAP');N.war=N.war.filter(x=>x!=='JAP');J.war=J.war.filter(x=>x!=='USA');S.prov[t].c=S.prov[t].o='JAP';rebuildIndex();S.log=[];step();const m=(L().match(/東京[^"]*/)||[''])[0];
 ok('停戰交還:寫交還並移出佇列',/東京已交還.*停工/.test(m)&&!/東京已經失守/.test(L())&&!N.cons.some(x=>x.p===t),m);
 ok('主權仍是我國的省份不算交還',N.cons.some(x=>x.p===k));
 epiShow({d:S.day,h:'標題',s:'副標',n:['一','二','三']},true);const z=e=>+getComputedStyle(document.querySelector(e)).zIndex;ok('號外開著時通知在後面',!!document.querySelector('#modal .epi')&&z('#toasts')<z('#modal'),z('#toasts')+'<'+z('#modal'));
 return o.join('\n')}).catch(e=>String(e).slice(0,700)));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
