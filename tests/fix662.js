// 0.66.2:中國局(1940–1944)的三項
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(662);
 const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  window.ask=function(t,ti,tx,op,d){try{(op[d||0]||op[0])[1]()}catch(e){}};newGame('CHI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();
  const h=provByCity('河內'),y=provByCity('永珍'),war=(a,c)=>{if(!atWar(a,c)){N_(a).war.push(c);N_(c).war.push(a)}};war('CHI','JAP');const last=k=>(S.chron||[]).map(l=>l.msg).filter(m=>m.includes(k)).pop();
  ok('不同國:兩個都寫',cityWas(h,'JAP')==='原屬法國,日本佔領',cityWas(h,'JAP'));ok('同一國:照舊',cityWas(h,'FRA')==='法國',cityWas(h,'FRA'));
  S.prov[h].c=S.prov[h].o='JAP';rebuildIndex();step();S.log=[];capture(h,'CHI');rebuildIndex();step();const lg=S.log.map(l=>l.msg).filter(m=>m.includes('攻佔'));
  ok('大事記',last('河內')==='我軍攻佔河內(原屬法國,日本佔領)。',last('河內'));ok('戰報',lg.some(m=>m.includes('河內(原屬法國,日本佔領)')),lg);
  ok('結算還認得這句',/^我軍攻佔(.+)\(.+\)。$/.exec(last('河內'))[1]==='河內');
  // 相鄰走路
  S.prov[y].c=S.prov[y].o='CHI';rebuildIndex();computeSupply();const u=S.units.find(u=>u.tag==='CHI'&&u.type==='inf');const mv=(a,d)=>{u.p=a;u.path=[];u.sea=null;u.att=null;u.man=0;rebuildIndex();orderUnits([u],d);return[!!u.sea,u.path.length]};
  const r=mv(h,y);ok('河內到永珍:走路',!r[0]&&r[1]>0,r);
  /* 找一對不相鄰、走路比坐船慢一倍以上的我國港口 */const C=S.prov.map((q,i)=>i).filter(i=>i<NL&&S.prov[i].c==='CHI'&&P[i].s.length);let pr=null;for(const a of C)for(const d of C){if(pr||a===d||NB[a].includes(d))continue;const R=seaRoute(a,d,'CHI'),pa=findPath('CHI',a,d,'inf',true);if(!R||!pa||!pa.every(x=>friendly('CHI',x)))continue;let ld=0,q=a;for(const x of pa){ld+=travelDays(q,x,'inf',UT(u).spd);q=x}if(ld>3*Math.round(3+R.length*1.4)&&!(routeThreat('CHI',R)>0))pr=[a,d]}
  if(pr){const r2=mv(...pr);ok('不相鄰、走路慢很多:照舊改走海路('+pr.map(pname)+')',r2[0],r2)}else ok('找得到測試用的港口',false);u.sea=null;
  // 年數
  ok('年數',wlYrN(365)==='一'&&wlYrN(800)==='兩'&&wlYrN(1095)==='三'&&wlYrN(2347)==='六',[wlYrN(800),wlYrN(2347)]);
  return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
