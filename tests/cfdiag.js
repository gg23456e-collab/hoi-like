// 估算(只讀不改):電腦每次判斷前,算「只用目標旁邊閒著的師」能打的目標數,對比「把 3 步內多出來(扣掉留守)的閒置師挪過去」能多打幾個;
// 另算守方如果也把 2 步內閒著的師補進來,多打的還剩幾個。各國、各戰場、每月。
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];
  const thOf=i=>{const q=P[i],t=q.tag,la=q.lat,lo=q.lon;if(CN.includes(t)||t==='MAN')return 'china';if(t==='ENG'&&!colonial('ENG',i))return 'uk';
    if(la>=42&&la<=56&&lo>=-6&&lo<=10)return 'west';if(lo>=14&&lo<=62&&(la>=46||(t==='SOV'&&la>=38&&lo>=30)))return 'east';
    if(la>=34&&la<=47&&lo>=7&&lo<30)return 'med';if(la>=-5&&la<=40&&lo>=-18&&lo<=62)return 'nafme';if((lo>=90||lo<=-120)&&la>=-15&&la<=50)return 'pac';return 'other'};
  const TH=[];for(let i=0;i<NL;i++)TH[i]=thOf(i);
  const THN=new Set(['GER','ITA','JAP','ENG','FRA','SOV','USA','CHI']);const H=3;
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const R={};const rec=(tag,th)=>{const k=ym()+'|'+tag+'|'+th;return R[k]||(R[k]={chk:0,tg:0,act:0,cf:0,cfD:0,cfD1:0,moved:0,hops:[],ratA:[],ratCf:[],poolN:0,poolUsed:0})};
  const ready=(u,tag)=>u.tag===tag&&!u.sea&&u.hg==null&&!u.path.length&&u.att==null&&u.org>.55&&u.str>.45&&!(u._stg>S.day);
  function est(N){const tag=N.tag;if(!N.war.length)return;const st=N._stop||{};
    const fr=[];const frS=new Set();for(let i=0;i<NL;i++){if(!friendly(tag,i))continue;if(NB[i].some(q=>q<NL&&atWar(tag,S.prov[q].c)&&canStrike(tag,i,q))){fr.push(i);frS.add(i)}}
    if(!fr.length)return;
    const tg=new Set();for(const p of fr)for(const q of NB[p])if(q<NL&&atWar(tag,S.prov[q].c)&&canStrike(tag,p,q)&&!(st[q]!=null&&S.day-st[q]<20))tg.add(q);
    // 每個前線省份多出來的閒置師(扣掉擋住其他鄰省敵軍的留守,和電腦同一個 0.7 倍標準)
    const pool=new Map();let poolN=0;
    for(const p of fr){const here=(S.at[p]||[]).filter(u=>ready(u,tag));if(!here.length)continue;let thr=0;for(const x of NB[p])if(x<NL&&atWar(tag,S.prov[x].c))thr=Math.max(thr,enemyAtkPow(tag,x,p));
      here.sort((a,b)=>unitPow(a,p,false)/unitPow(a,p,true)-unitPow(b,p,false)/unitPow(b,p,true));let dk=0;for(const u of S.at[p]||[])if(u.tag===tag&&!here.includes(u)&&!u.sea)dk+=unitPow(u,p,false);
      let keep=0;while(keep<here.length&&thr>0&&dk<thr*.7){dk+=unitPow(here[here.length-1-keep],p,false);keep++}
      const ex=here.slice(0,here.length-keep);if(ex.length){pool.set(p,ex);poolN+=ex.length}}
    // 也把後方(非前線)閒著的師算進可挪的(3 步內)
    const used=new Set();const T=[];
    for(const e of tg){const ds=enemyFrontPow(tag,e);if(ds<=0)continue;const need=ds*zoneMod(S.prov[e].c,e,1)*1.25;const zm=zoneMod(tag,e,1);const adj=NB[e].filter(q=>frS.has(q)&&canStrike(tag,q,e));
      const capW=Math.round((WIDTH[PT[e]]||8)*Math.min(2,1+.5*(Math.max(1,adj.length)-1)))*13;
      let us=[];for(const q of adj)for(const u of pool.get(q)||[])us.push(u);const dirs=new Set(us.map(u=>u.p)).size;const capA=Math.round((WIDTH[PT[e]]||8)*Math.min(2,1+.5*(Math.max(1,dirs)-1)))*13;
      const ap=us.length?capPow(us.map(u=>[u,unitPow(u,e,true)*zm]),capA):0;T.push({e,ds,need,zm,adj,capW,ap,us,pass:ap>need,th:TH[e]})}
    for(const t of T){const r=rec(tag,t.th);r.chk++;r.tg++;r.ratA.push(+(t.ap/Math.max(1,t.need)).toFixed(2));if(t.pass){r.act++;for(const u of t.us)used.add(u)}}
    for(const th of new Set(T.map(t=>t.th))){const r=rec(tag,th);r.poolN+=poolN;r.ticks=(r.ticks||0)+1}
    // 挪兵:沒過門檻的目標,照所需兵力少的先,從 3 步內(只走友軍省份)的多餘閒置師補
    const rest=T.filter(t=>!t.pass).sort((a,b)=>a.need-b.need);
    for(const t of rest){const d=bfsHops(tag,t.adj,y=>friendly(tag,y));const cand=[];for(const[p,l]of pool){if(!(d[p]>=0&&d[p]<=H))continue;for(const u of l)if(!used.has(u))cand.push([u,unitPow(u,t.e,true)*t.zm,d[p]])}
      cand.sort((x,y)=>y[1]-x[1]);const pick=[];let w=0,ap=0;for(const c of cand){const uw=UT(c[0]).w;if(pick.length&&w+uw>t.capW)continue;pick.push(c);w+=uw;ap+=c[1];if(ap>t.need*1.05)break}
      const r=rec(tag,t.th);r.ratCf.push(+(ap/Math.max(1,t.need)).toFixed(2));
      if(ap>t.need){r.cf++;r.moved+=pick.length;for(const c of pick){used.add(c[0]);r.hops.push(c[2])}
        // 守方回應:目標 2 步內(守方友軍省份)閒著的師也補進來(到寬度上限)
        const de=bfsHops(S.prov[t.e].c,[t.e],y=>y<NL&&(S.prov[y].c===S.prov[t.e].c||allied(S.prov[t.e].c,S.prov[y].c)));const L=[];
        for(let i=0;i<NL;i++){if(!(de[i]>=0&&de[i]<=2))continue;for(const u of S.at[i]||[])if(!u.sea&&atWar(tag,u.tag)&&(i===t.e||(u.att==null&&!u.path.length&&u.org>.3)))L.push([u,unitPow(u,t.e,false)])}
        const zz=zoneMod(S.prov[t.e].c,t.e,1),cw=(WIDTH[PT[t.e]]||8)*13;const ds2=capPow(L,cw);if(ap>ds2*zz*1.25)r.cfD++;const L1=L.filter(x=>x[0].p===t.e||NB[t.e].includes(x[0].p));const ds1=capPow(L1,cw);if(ap>ds1*zz*1.25)r.cfD1++}}
    for(const t of T)if(!t.pass){}
    rec(tag,T.length?T[0].th:'other').poolUsed+=0}
  const _t=window.aiTick;window.aiTick=aiTick=function(N){if(THN.has(N.tag))try{est(N)}catch(e){R.err=(R.err||0)+1;R.msg=String(e)}return _t.apply(this,arguments)};
  const dl=dayOf(Y,1,1);while(S.day<dl){step();UI.evq=[]}
  return{R,end:ym()}}
const t0=Date.now();const r=G.run(`(${sim})(${+Y},${+SEED})`);r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(OUT,JSON.stringify(r));
