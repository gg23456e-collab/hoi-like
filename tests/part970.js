// 0.97.0:東北是本土、守軍先留著、回家留一個、會議桌停戰半年、轟炸機戰報與制空權、文字(H=… APP=… node tests/part970.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));
 const nw=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;S.log=[];window.ask=(tag,h,x,op,d)=>op[d||0][1]();window.showEvent=()=>{};rebuildIndex();refreshAll();computeSupply();computeAir();return N_(t)};
 const P1=n=>provByCity(n),take=(i,t,o)=>{S.prov[i].c=t;S.prov[i].o=o||S.prov[i].o},msg=()=>S.log.map(l=>l.msg);
 const fl=P1('奉天'),jr=P1('京城'),bs=P1('釜山');
 for(const me of['CHI','PRC']){nw(me);take(fl,me);take(jr,me);ok(me+' 東北不是佔領區',!occupiedForeign(fl));ok(me+' 朝鮮照舊是佔領區',occupiedForeign(jr))}
 nw('SOV');take(fl,'SOV');ok('蘇聯佔東北照舊',occupiedForeign(fl));
 /* 自動守備 */
 {const N=nw('CHI');for(const X of Object.values(S.nations))X.war=[];for(let i=0;i<NL;i++)if(P[i].tag==='JAP'&&landId()[i]===landId()[jr])take(i,'CHI');const us=S.units.filter(u=>u.tag==='CHI'&&u.type==='inf').slice(0,3);for(const u of S.units)if(u.p===jr&&!us.includes(u))u.p=P1('東京');for(const u of us){u.p=jr;u.path=[];u.att=null;u.sea=null;u.og=jr;u.ogk=null;u.gar=true;u.army=null}rebuildIndex();const r=resArr();r[jr]=.3;
  occGuardAssign('CHI',[],50,true);ok('抵抗降下來留一個',us.filter(u=>u.og===jr).length===1,us.map(u=>u.og));
  const k=us.find(u=>u.og===jr),z=us.find(u=>u!==k);z.p=jr;rebuildIndex();occGuardAssign('CHI',[],50,true);ok('有別的部隊就解除',k.og==null);z.p=P1('重慶');k.og=jr;k.gar=true;rebuildIndex();occGuardAssign('CHI',[],0,false);ok('超過上限就調走',k.og==null);
  /* 手動打下 */k.gar=false;k.man=true;k.manAtk=jr;k.p=jr;rebuildIndex();step();ok('打下的佔領區留一個',k.put===1&&k.p===jr,msg().filter(x=>/停在原地/.test(x)))}
 {const N=nw('CHI');for(const X of Object.values(S.nations))X.war=[];take(fl,'CHI','CHI');take(jr,'CHI','CHI');for(const u of S.units)if(u.p===fl||u.p===jr)u.p=P1('東京');const us=S.units.filter(u=>u.tag==='CHI').slice(0,5);us.forEach((u,i)=>{u.p=i<2?fl:jr;u.path=[];u.att=null;u.sea=null;u.gar=false;delete u.kp});rebuildIndex();resArr()[jr]=.1;
  const A=epiAway();ok('東北的師不算海外',!A.go.concat(A.keep).some(u=>u.p===fl));ok('京城留一個',A.go.length===2&&A.left.length===1&&!epiBare(A).length,[A.go.length,A.keep.length]);const r=epiHome(),u=A.left[0];ok('留下的停在原地',r.ok&&u.put===1&&!u.eh)}
 {const N=nw('ENG');S.day=3000;for(const X of Object.values(S.nations)){X.war=[];X.lastWar=null;X.over=null}S.warStart={};S.warStart['GER-SOV']=1500;N_('GER').lastWar=2999;N_('SOV').lastWar=2700;const s=rdtSeats();ok('昨天才停戰的不能坐',!s.includes('GER')&&s.includes('SOV')&&s.includes('ENG'),s);S.day=3179;ok('滿半年可以',rdtSeats().includes('GER'))}
 {const N=nw('ENG');declareWar('ENG','GER',{force:true});const f=S.fleets.find(x=>x.tag==='GER'&&x.ships.dd>0),z=SAZ[f.z-NL];f.ships.cl=(f.ships.cl||0)+3;N.airAuto=false;N.stock.nav=400;N.wing={};N.wing[z]={ftr:0,cas:0,bmb:0,nav:300,trp:0};computeAir();const a=N.stock.nav;for(let i=0;i<3;i++)airDay();ok('有損失紀錄',S.nvb&&S.nvb.a>0&&Math.abs(S.nvb.a+S.nvb.f-(a-N.stock.nav))<.01,S.nvb);S.day=dayOf(1936,3,1);nvMonth();ok('月報',msg().some(x=>/海軍轟炸機上個月攻擊/.test(x)),msg().filter(x=>/海軍轟炸機/.test(x)));ok('歸零',!S.nvb);
  const o=supAt;supAt=(t,q)=>.1;aiAir(N);ok('制空權低不派去',Object.entries(N.wing).every(([q,w])=>!(w.nav>0)||S.prov.some((x,i)=>x.c==='ENG'&&PAZ[i]===+q)));supAt=o}
 {nw('CHI');const E=[];window.showEvent=(a,t,x)=>E.push(x);S.yan={k:'held',d:0};const ev={ok:false,why:[]};for(let i=0;i<3;i++)wlReply(N_('CHI'),'PRC',ev);ok('守滿以後換一句',/窯洞的鑰匙/.test(E[0])&&/不答應一次/.test(E[1])&&/窯洞的鑰匙/.test(E[2]));chron('測試','dip');ok('結局有一行',/兩邊借了一張桌子,坐滿了一年。/.test(chronEndText()));S.yan={k:'none'};ok('沒守滿沒有',!/借了一張桌子/.test(chronEndText()));
  ok('延安援助到站',/到站/.test(rbAt('PRC','CHI')),rbAt('PRC','CHI'));ok('美國援助照舊卸船',/卸船/.test(rbAt('USA','CHI')),rbAt('USA','CHI'));
  const L=[];for(let i=0;i<5;i++)L.push(envSay());ok('使者五種說法',new Set(L).size===5);N_('CHI').mp=12345.6;renderTop();ok('人力不寫 10kk',/12,346k/.test(document.body.innerText)&&!/\dkk/.test(document.body.innerText))}
 return R.join('\n')}));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
