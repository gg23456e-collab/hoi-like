// 0.49:打回本國土地恢復擁有權;盟友還在作戰時和會不成立中立政府;城市經歷寫收復
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const {b,p}=await open(5);const r=await p.evaluate(()=>{const o=[],ok=(c,n)=>o.push((c?'PASS ':'FAIL ')+n);
 const start=()=>{newGame('CHI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};window.showEvent=()=>{};
  declareWar('JAP','CHI');if(!atWar('JAP','SHX'))declareWar('JAP','SHX');};
 const at=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i};
 const setup=()=>{start();const f=N_('CHI').fac;o.info=[f,N_('SHX').fac,allied('CHI','SHX')].join();
  const ty=at('太原'),ly=at('洛陽');const all=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='SHX')all.push(i);
  for(const i of all)S.prov[i].c='JAP';return{ty,ly,all}};
 // 1 本國土地
 {const{ty}=setup();const zz=at('鄭州');S.prov[zz].o='JAP';S.prov[zz].c='JAP';capture(zz,'CHI');ok(S.prov[zz].o==='CHI','割出去的鄭州打回後是自己的');
  const w=S.prov[ty].o;if(alive('SHX')){capture(ty,'CHI');ok(S.prov[ty].o==='SHX','山西還在:太原還是山西的('+w+')')}else ok(false,'山西不該投降')}
 // 2 外國土地不變
 {start();const k=at('京城');if(k!=null){capture(k,'CHI');ok(S.prov[k].o==='JAP'&&S.prov[k].c==='CHI','外國土地只算佔領')}}
 // 3 和會:統一戰線,日本不標、或想兌現放棄
 const bid=confBidsAI,keep=confKeepAI;
 for(const cash of[0,1])for(const old of[1,0]){start();if(!S.fac.CN)S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};for(const x of['CHI','SHX'])if(!N_(x).fac)joinFaction(x,'CN');
  const ty=at('太原'),all=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='SHX')all.push(i);S.units=S.units.filter(u=>u.tag!=='SHX');rebuildIndex();
  window.CAPT=old?'oldrump':'';confBidsAI=()=>({});if(cash)confKeepAI=(c,X)=>{const k={};for(const L of c.lots)if(L.hold[X]>0)k[L.id]=false;return k};
  for(const i of all)S.prov[i].c='JAP';if(allied('CHI','SHX')!==true)o.push('FAIL 沒有同盟');capitulate('SHX');confBidsAI=bid;confKeepAI=keep;
  const L=S.confs[S.confs.length-1],h=(cash?'兌現':'不標')+(old?'(舊)':'')+':';
  if(old){ok(alive('SHX')&&all.every(i=>S.prov[i].c==='SHX'),h+'重現洛陽變中立');continue}
  ok(!alive('SHX')&&all.every(i=>S.prov[i].c==='JAP'),h+'日本繼續佔著');ok(L.out.some(x=>/繼續佔領/.test(x))&&!L.out.some(x=>/瓜分|兌現/.test(x)),h+L.out.join(';'));
  capture(ty,'CHI');cityScan('f');ok(S.prov[ty].o==='CHI','中央打回太原是自己的');const Y=cityLog(ty);ok(/收復/.test(Y[Y.length-1].s),'經歷:'+Y[Y.length-1].s)}
 // 4 盟友都沒有在打:照原本留中立政府
 {start();const all=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='SHX')all.push(i);for(const i of all)S.prov[i].c='JAP';confBidsAI=()=>({});window.CAPT='';capitulate('SHX');confBidsAI=bid;ok(alive('SHX'),'沒有盟友在打:照舊成立中立政府')}
 window.CAPT='';return o.concat(o.info)});console.log(r.join('\n'));console.log('errs',p._errs||[]);await b.close();if(r.some(x=>/^FAIL/.test(x)))process.exit(1)})().catch(e=>{console.log(e.message);process.exit(1)})
