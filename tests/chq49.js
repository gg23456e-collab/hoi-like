// 0.49:重慶和談用共同分數表;地方勢力跟著停戰或自己表態
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const {b,p}=await open(5);const r=await p.evaluate(()=>{const o=[],ok=(c,n)=>o.push((c?'PASS ':'FAIL ')+n);window.CAPT='';
 let asked;const start=(pl,occ)=>{newGame(pl,{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.showEvent=()=>{};window.notify=()=>{};
  S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};for(const x of['CHI','SHX','GXC','YUN'])if(!N_(x).fac)joinFaction(x,'CN');for(const x of['CHI','SHX','GXC','YUN'])if(!atWar('JAP',x))declareWar('JAP',x);
  for(let i=0;i<NL;i++)if(S.prov[i].o!=='JAP'&&occ(i))S.prov[i].c='JAP';S.day+=200;for(const k in S.warStart)S.warStart[k]=S.day-400;refreshAll()};
 const run=()=>jlChqTalk(N_('JAP'));const CH=i=>P[i].tag==='CHI';
 start('GER',i=>CH(i)&&P[i].lon>116);let E=jlChqEval();o.push('INFO 沿海淪陷 '+E.tot+' '+JSON.stringify(E.rows));ok(E.tot<PN.OK&&!jlChqAiOK(N_('CHI')),'分數不夠:不簽');o.push('INFO '+jlChqWhy(N_('CHI')));run();ok(atWar('JAP','CHI')&&hasSpirit(N_('CHI'),'cl_refuse'),'拒絕後照常作戰');
 // 分數夠
 start('GER',i=>(CH(i)||P[i].tag==='GXC')&&P[i].lon>108&&P[i].lat<35);S.units=S.units.filter(u=>u.tag!=='CHI'||u.id%4===0);rebuildIndex();refreshAll();E=jlChqEval();o.push('INFO 快垮 '+E.tot+' '+JSON.stringify(E.rows)+' 表態 '+JSON.stringify(E.votes.map(v=>[v.m,v.tot])));
 const south=[];for(let i=0;i<NL;i++)if(CH(i)&&P[i].lat<35&&S.prov[i].c==='JAP')south.push(i);if(E.tot>=PN.OK){run();ok(!atWar('JAP','CHI'),'分數夠:簽字');ok(south.length&&south.every(i=>S.prov[i].c==='CHI'&&S.prov[i].o==='CHI'),'黃河以南歸還');ok(!atWar('JAP','YUN')&&!atWar('JAP','GXC'),'沒割地的雲南、桂系跟著停戰');
  let n=0;for(let i=0;i<NL;i++)if(P[i].tag==='GXC'&&S.prov[i].c==='JAP')n++;ok(n===0,'桂系被佔的地也歸還');o.push('INFO '+S.log.slice(0,4).map(l=>l.t||l.s||JSON.stringify(l)).join(' / ').slice(0,300))}else ok(false,'場景分數不夠');
 // 地方勢力要割地:山西(北緯 35 度以北)
 start('GER',i=>P[i].tag==='SHX'&&pname(i)==='大同'||CH(i)&&P[i].lat>=35);E=jlChqEval();const v=E.votes.find(v=>v.m==='SHX');ok(v&&!v.ok,'山西要割地,自己表態反對 '+(v&&v.tot));const T=jlChqTerms();pnDo('JAP','CHI','pick',T.pick,T.bl,'以黃河為界');ok(!atWar('JAP','CHI')&&atWar('JAP','SHX')&&!N_('SHX').fac,'山西退出統一戰線繼續打');
 let bad=0;for(let i=0;i<NL;i++)if(CH(i)&&S.prov[i].c==='JAP'&&P[i].lat<35)bad++;ok(bad===0,'以北歸日本、以南不割');
 // 英美一起打
 start('GER',i=>CH(i)&&P[i].lon>108&&P[i].lat<35);S.units=S.units.filter(u=>u.tag!=='CHI'||u.id%4===0);refreshAll();declareWar('JAP','USA');ok(!jlChqAiOK(N_('CHI')),'英美一起作戰:不簽');
 // 玩家中國:自己決定
 start('CHI',i=>P[i].tag==='SHX'&&pname(i)==='大同'||CH(i)&&P[i].lon>116);const ak=window.ask;let q=null;window.ask=(t,ti,tx,op)=>{q={t,tx,op}};try{ask=window.ask}catch(e){}run();ok(q&&q.t==='CHI'&&/山西/.test(q.tx),'玩家中國看得到誰簽誰不簽');o.push('INFO '+(q&&q.tx));if(q){q.op[0][1]();ok(!atWar('JAP','CHI'),'玩家接受後停戰')}window.ask=ak;
 // 切換與舊版
 window.CAPT='oldchq';start('GER',i=>CH(i)&&P[i].lon>108&&P[i].lat<35);ok(typeof jlChqAiOK(N_('CHI'))==='boolean','舊規則仍可對照');window.CAPT='';
 return o});console.log(r.join('\n'));console.log('errs',p._errs||[]);await b.close();if(r.some(x=>/^FAIL/.test(x)))process.exit(1)})().catch(e=>{console.log(e.message);process.exit(1)})
