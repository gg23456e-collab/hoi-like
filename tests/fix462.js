// 0.46.2 的修正:H=tests/sim/h.js APP=app node tests/fix462.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 const ng=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir()};
 // 來信
 const letter=(city,cap,ta)=>{ng('JAP');declareWar('JAP','CHI');const i=provByCity(city);ltrScan();for(let k=0;k<3;k++)addUnit('MAN','inf',i,1,1);addUnit('JAP','inf',i,1,1);rebuildIndex();S.btLog=[{E:i,at:'JAP',dt:'CHI',ta,d0:S.day-5,d1:S.day,won:true,f:[]}];const L=ltrS();const q0=JSON.stringify(L);S.prov[i].c='JAP';ltrFlip({i,a:'CHI',b:'JAP'},cap);return /兩國的士兵/.test(JSON.stringify(ltrS()))};
 ok(!letter('南京','CHI',['JAP','MAN']),'南京不寄');ok(!letter('武漢','CHI',null),'只在附近、沒參加進攻:不寄');ok(letter('武漢','CHI',['JAP','MAN']),'一起進攻:照寄');
 // 停戰後的戰報
 const bt=peace=>{ng('JAP');declareWar('JAP','CHI');BT.clear();const E=provByCity('徐州');S.day+=20;const u=S.units.filter(u=>u.tag==='JAP').slice(0,2);S.log=[];S.btLog=[];
  BT.set(E,{at:'JAP',dt:'CHI',d0:S.day-10,seen:S.day-1,a:new Map(u.map(x=>[x.id,x.str])),d:new Map(),maxA:2,maxD:1,maxW:2,maxDw:1,nA1:2,nD:1,nD0:1,r:1,r0:1,orgA:.5,f:[],why:{}});S.units=S.units.filter(x=>x.p!==E);rebuildIndex();if(peace)makePeace('JAP','CHI',false,true);S.log=[];btFinish();return S.btLog.length};
 ok(bt(false)===1,'交戰中:照寫');ok(bt(true)===0,'停戰後:不寫');
 // 威脅
 ng('JAP');ok(!guarFoes(N_('JAP'),'CHI').some(x=>x.t==='ENG'),'只是接壤的英國不列');const g=guarText(N_('JAP'),'CHI');ok(/最可能進攻它的國家:看不出來/.test(g),(g.match(/・目前最可能.*/)||[''])[0]);
 ng('ENG');for(let i=0;i<NL;i++)if(P[i].tag==='AUS'){S.prov[i].o=S.prov[i].c='GER'}N_('AUS').alive=false;rebuildIndex();ok(guarFoes(N_('ENG'),'CZE').some(x=>x.t==='GER'),'併吞奧地利後的德國照列');
 // 停戰:撤到有空位的省份、門檻、說明
 const pc=cap=>{window.CAPT=cap;ng('JAP');const N=N_('JAP');N.ws=.77;declareWar('JAP','CHI');const E=provByCity('武漢'),E2=provByCity('徐州');S.units=S.units.filter(u=>u.p!==E&&u.p!==E2);for(const i of[E,E2])S.prov[i].c='JAP';for(let k=0;k<40;k++)addUnit('JAP','inf',k%2?E:E2,.6,.8);rebuildIndex();S.units.filter(u=>u.tag==='JAP').forEach((u,k)=>{if(k%2)u.str=.6});{let f=0;for(const u of S.units)if(u.tag==='JAP')f+=UT(u).mp;N.mpm*=f/mobPop(N)/.33;N._mobD=null}mobThr(N);
  const c=N.capital,n0=S.at[c].filter(u=>u.tag==='JAP').length;S.log=[];const bl=pnBlocks('JAP','CHI');pnDo('JAP','CHI','restore',null,bl);rebuildIndex();const n1=S.at[c].filter(u=>u.tag==='JAP').length;const cnt={};for(const u of S.units)if(u.tag==='JAP'&&!u.sea)cnt[u.p]=(cnt[u.p]||0)+1;
  const note=S.log.map(l=>l.msg).find(m=>/停戰後復員/.test(m))||'';const war=N.war.length;mobThr(N);for(const u of S.units)if(u.tag==='JAP')u.str=1;S.day++;const m=mobInfo(N);window.CAPT=null;return{add:n1-n0,cap:n1,cc:provCap(c),pen:m.pen,note,war,left:S.units.filter(u=>u.tag==='JAP'&&!u.sea&&!canEnter('JAP',u.p)).length}};
 const nw=pc(null),ev=pc('oldev'),lw=pc('oldlw');ok(nw.war===0&&nw.left===0,'停戰後沒有部隊留在對方領土');ok(nw.cap<=nw.cc,`東京 ${nw.cap} 師,上限 ${nw.cc}(原本 ${ev.cap})`);ok(nw.pen===0&&lw.pen>0,`補滿後產出 −${(nw.pen*100).toFixed(1)}%(原本 −${(lw.pen*100).toFixed(1)}%)`);ok(!!nw.note,nw.note);
 // 事件文字
 ng('JAP');let opts=null;window.ask=(t,h,x,o)=>{opts=o};S.chron=[];S.log=[];EVENTS.find(e=>e.id==='marco').run();opts[1][1]();EVENTS.find(e=>e.id==='quietwinter').run();ok(S.log.some(l=>/就地解決/.test(l.msg)),'就地解決有戰報');ok(S.chron.length===2,'大事記:'+S.chron.map(x=>x.msg).join(' / '));
 return out.join('\n')}));console.log('errs',JSON.stringify(p._errs||[]).slice(0,300));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
