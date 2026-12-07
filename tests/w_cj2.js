const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;const out=[];
 const orig=attackOdds;let rec=[];window.attackOdds=attackOdds=function(tag,us,E,Dx){const v=orig(tag,us,E,Dx);if(tag==='JAP'&&rec.length<14){const D=(S.at[E]||[]).filter(d=>!d.sea&&atWar(tag,d.tag));const wd=WIDTH[PT[E]]||8;const A=fitW(us,E,true,wd*13*2),Df=fitW(D,E,false,wd*13);const c=clash(A,Df,E,1,1);
   rec.push(`${pname(E)}(${PT[E]}) A${us.length}/${A.length} orgA${(A.reduce((s,u)=>s+u.org,0)/A.length).toFixed(2)} D${D.length}/${Df.length} orgD${(D.reduce((s,u)=>s+u.org,0)/D.length).toFixed(2)} fa${c.fa|0} db${c.d.db|0} fd${c.fd|0} ab${c.a.db|0} pA${c.pA.toFixed(1)} pD${c.pD.toFixed(1)} odds${v.toFixed(2)}`)}return v};
 while(S.day<dayOf(1938,3,1)){step();UI.evq=[];const d=dateOf(S.day);if(d.d===1&&[10,12,2].includes(d.m)&&S.day>dayOf(1937,8,1)){out.push(dstr(S.day));out.push(...rec.map(x=>'  '+x));rec=[]}if(d.d===15)rec=[]}
 return out.join('\n')}));await b.close()})();
