// 裝備經濟檢測(只讀不改),每月各國:步兵裝備產量、訓練新師用掉、補充用掉、其他進出(援助、投降轉移)、庫存、
// 軍工廠(本國/租借/峰值)、步兵產線工廠數與效率、產量倍率(轟炸、穩定度、動員、資源)、缺額(兵力不足的師)、補充卡在人力還是裝備、新師
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});if(process.env.CAPT)G.CAPT=process.env.CAPT;
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];const TAGS=['GER','ITA','JAP','FRA','ENG','SOV','USA','CHI'];
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const M={};let cur=null;const acc=t=>{const k=ym();if(!M[k])M[k]={};return M[k][t]=M[k][t]||{pr:0,tr:0,re:0,ntr:0,nre:0,blkMp:0,blkEq:0,born:0,lostDiv:0}};
  const st=N=>(N.stock&&N.stock.inf)||0;
  const _dp=window.dayProduction;window.dayProduction=dayProduction=function(N){if(!TAGS.includes(N.tag))return _dp.apply(this,arguments);const a=st(N);const r=_dp.apply(this,arguments);acc(N.tag).pr+=st(N)-a;return r};
  const _pay=window.pay;window.pay=pay=function(N,tp,f,kind){if(!TAGS.includes(N.tag))return _pay.apply(this,arguments);const a=st(N);const r=_pay.apply(this,arguments);const x=acc(N.tag);const d=a-st(N);if(kind==='tr'){x.tr+=d;x.ntr++}else{x.re+=d;x.nre++}return r};
  const _au=window.addUnit;window.addUnit=function(tag){const u=_au.apply(this,arguments);if(S.day>0&&TAGS.includes(tag))acc(tag).born++;return u};
  const peak={};const snaps=[];
  const snap=()=>{const o={d:ym(),c:{}};for(const t of TAGS){const N=N_(t);if(!N||!N.alive)continue;peak[t]=Math.max(peak[t]||0,N.cMil||0);
      const us=S.units.filter(u=>u.tag===t&&!u.sea);const tp=tplStats(N,'inf');let low=0,gap=0;for(const u of us){if(u.str<.9)low++;gap+=1-u.str}
      const il=N.lines.filter(l=>l.eq==='inf'&&l.f>0);const iF=il.reduce((a,l)=>a+l.f,0);const iE=iF?il.reduce((a,l)=>a+l.f*l.eff,0)/iF:0;
      const nd=us.length,ti=Math.max(2500,nd*30);
      o.c[t]={n:nd,stock:Math.round(st(N)),ti,mil:N.cMil||0,lend:+(typeof lendOf==='function'?lendOf(N):0).toFixed(1),peak:peak[t],lineF:lineFactories(N),iF,iE:+iE.toFixed(2),
        mult:+((1-N.raid)*(1-N.bombDmg)*stabMult(N)*mobMult(N)).toFixed(2),res:+lineResMult(N,'inf').toFixed(2),raid:+N.raid.toFixed(2),bomb:+N.bombDmg.toFixed(2),stab:+stabMult(N).toFixed(2),mob:+mobMult(N).toFixed(2),
        infPerDiv:(tp.eq&&tp.eq.inf)||0,low,gap:+gap.toFixed(1),mp:Math.round(N.mp||0),trq:(N.train||[]).length,war:N.war.length,lost:N.stat.lostDiv,
        usDiv:(()=>{try{return aiUnderstrength(N)?1:0}catch(e){return null}})()}}
    snaps.push(o)};
  // 補充卡在哪:每 5 天看兵力 <0.9 的師,人力夠不夠、裝備夠不夠(用補到滿的量估)
  const chk=()=>{for(const t of TAGS){const N=N_(t);if(!N||!N.alive||!N.war.length)continue;const tp=tplStats(N,'inf');const need=(tp.eq&&tp.eq.inf)||0;let gapI=0,gapM=0,n=0;
      for(const u of S.units){if(u.tag!==t||u.sea||u.str>=.9)continue;n++;const T=tplStats(N,u.type);gapI+=(1-u.str)*((T.eq&&T.eq.inf)||0);gapM+=(1-u.str)*(T.mp||0)}
      if(!n)continue;const x=acc(t);if(st(N)<gapI)x.blkEq++;if((N.mp||0)<gapM)x.blkMp++}};
  let lastM=-1;
  while(S.day<dayOf(Y,1,1)){step();UI.evq=[];if(S.day%5===0)chk();const m=dateOf(S.day).m;if(m!==lastM){lastM=m;snap()}}
  return {seed,M,snaps}}
const r=G.run(`(${sim})(${+Y},${+SEED})`);
fs.writeFileSync(OUT+'/s'+SEED+'.json',JSON.stringify(r));console.log('done',SEED);
