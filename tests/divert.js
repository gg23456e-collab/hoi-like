// 海上改目的地(0.48)。用法:H=.../tests/sim/h.js APP=.../app node tests/divert.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
const r=await p.evaluate(()=>{const R=[],ok=(c,t)=>R.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 newGame('ENG',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 const mine=[...Array(NL).keys()].filter(i=>S.prov[i].c==='ENG'&&P[i].s.length),u=S.units.find(u=>u.tag==='ENG'&&P[u.p].s.length&&!u.sea),home=u.p;
 const L=mine.map(i=>[i,seaRoute(home,i,'ENG')]).filter(x=>x[1]).sort((a,b)=>b[1].length-a[1].length);const far=L[0][0],full=L[0][1];
 const go=n=>{u.sea=null;u.p=home;S.fleets=S.fleets;const e=orderSea(u,far,'pl');if(e!==true)throw Error(e);u.sea.d0=S.day-n;u.sea.tot=u.sea.days;u.sea.days-=n};
 go(0);const T=u.sea.days;ok(T>20,`${pname(home)} → ${pname(far)} ${T} 天`);
 go(6);const i=seaAt(u.sea);ok(i>0&&i<full.length,'6 天後在第 '+(i+1)+' 片:'+SEA(full[i]).name);
 ok(seaDivert(u,home,'pl')===true&&u.sea.dst===home&&u.sea.days>=i&&u.sea.days<T,'返航 '+u.sea.days+' 天');ok(seaAt(u.sea)===i,'改向當天位置不變');
 ok(u.sea.route.slice(0,i+1).join()===full.slice(0,i+1).join(),'走過的海域留在航線裡');
 const d1=u.sea.days;u.sea.days=Math.ceil(d1/2);const j=seaAt(u.sea);ok(j>i,'繼續前進到第 '+(j+1)+' 片');ok(seaDivert(u,far)===true&&seaAt(u.sea)===j,'可以再改一次');
 /* 不會比直接去更快 */let bad=0,n=0;for(const[d,rt]of L.filter((_,k)=>k%9===0)){const dir=Math.round(3+rt.length*1.4);for(const w of [1,4,9]){go(w);if(u.sea.dst===d||seaDivert(u,d)!==true)continue;n++;if(w+u.sea.days<dir)bad++}}ok(n>5&&!bad,`繞道 ${n} 種都不比直接去快(快的 ${bad} 種)`);
 go(6);const inl=[...Array(NL).keys()].find(i=>S.prov[i].c==='ENG'&&!P[i].s.length);ok(/不靠海/.test(seaDivert(u,inl)),seaDivert(u,inl));
 const ge=[...Array(NL).keys()].find(i=>S.prov[i].c==='GER'&&P[i].s.length);ok(/只能改去我方或盟友/.test(seaDivert(u,ge)),seaDivert(u,ge));declareWar('ENG','GER');ok(/不能改去登陸/.test(seaDivert(u,ge)),seaDivert(u,ge));ok(u.sea.dst===far,'失敗時目的地不變');
 /* 登陸改成返航:不再是登陸 */go(6);u.sea.inv=true;u.sea.then=5;seaDivert(u,home);ok(!u.sea.inv&&u.sea.then==null,'登陸船團返航後不算登陸');
 const x=JSON.parse(JSON.stringify(u.sea));ok(seaAt(x)===seaAt(u.sea),'存檔後位置相同');
 u.sea.d0=S.day-9;let k=0;while(u.sea&&k++<60)seaMoves();ok(!u.sea&&u.p===home,'抵達:'+pname(u.p)+',第 '+k+' 天');
 /* 介面 */go(6);UI.tab='army';UI.units=[u];UI.k=1;orderRegion(home);ok(u.sea&&u.sea.dst===home&&!UI.units.length,'右鍵改目的地:'+S.log.map(l=>l.msg).filter(m=>/改往/.test(m)).slice(0,1));
 return R.join('\n')});console.log(r);
 await p.evaluate(()=>{const b=document.querySelector('[data-tab="army"]');if(b)b.click();const u=S.units.find(u=>u.sea&&u.tag==='ENG');UI.units=[u];renderSel();UI.k=2;document.querySelector('[data-act="selloc"]').click();UI.units=[];UI.dirty=true});await p.waitForTimeout(700);
 console.log(await p.evaluate(()=>{const h=(UI.boatHits||[])[0],c=document.querySelector('[data-act="selsea"]');if(c)c.click();const n=UI.units.length;UI.units=[];renderSel();return (c&&n===1?'過 ':'錯 ')+'部隊分頁可以選取;船的點選範圍 '+(h?h.us.length:'無')}));
 const h=await p.evaluate(()=>{const h=UI.boatHits[0],r=document.getElementById('map').getBoundingClientRect();return h&&{x:r.left+h.x,y:r.top+h.y}});if(h){await p.mouse.click(h.x,h.y);await p.waitForTimeout(200);console.log(await p.evaluate(()=>(UI.units.length===1&&UI.units[0].sea?'過 ':'錯 ')+'點船選取 '+UI.units.length+':'+(document.getElementById('selbar').innerText||'').slice(0,60).replace(/\n/g,' ')))}
 console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
