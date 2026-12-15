// 檢測:西線(法比荷盧)僵持的 12 個可能原因,只讀不改。需要 app_frd(ai.js 有 FRLOG/SALLOG/_RFLOG 記錄點)
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const WS=new Set(['FRA','BEL','NET','LUX']);const inW=i=>i<NL&&WS.has(P[i].tag);
  const gerSide=t=>t==='GER'||allied('GER',t);const enemy=t=>t&&atWar('GER',t);
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const M={};const mo=()=>{const k=ym();return M[k]||(M[k]={fr:{},rf:0,rfDiv:0,ret:0,kill:0,sal:{},bounce:0,moves:0,bat:0,batArm:0,r:[],zA:[],zD:[],terr:{},terrWin:{},nD:[],nDall:[],ended:0,won:0,days:[],stopN:0})};
  // 4. 電腦進攻判斷各結果次數
  window.FRLOG=function(tag,k,e,a){if(tag!=='GER'||!inW(e)||!enemy(S.prov[e].c))return;const m=mo();m.fr[k]=(m.fr[k]||0)+1};
  window.SALLOG=function(tag){const m=mo();m.sal[tag]=(m.sal[tag]||0)+1};
  // 5. 守方就近增援
  window._RFLOG=[];let rfSeen=0;
  // 6. 撤退與殲滅
  const _ret=window.retreat;window.retreat=function(d,by){const p=d.p;const r=_ret.apply(this,arguments);if(by==='GER'&&inW(p)){const m=mo();m.ret++;if(d.dead||!S.units.includes(d))m.kill++}return r};
  // 2. 每場仗:開打到結束的天數、守方預備隊、結果
  const act={};
  // 12. 來回調兵:德國在西線附近的師,10 天內回到剛離開的省份
  const hist=new Map();
  const snaps=[];
  const snap=()=>{const o={d:ym()};
    const tg=[];for(let i=0;i<NL;i++)if(inW(i)&&enemy(S.prov[i].c)&&NB[i].some(q=>q<NL&&gerSide(S.prov[q].c)))tg.push(i);
    const gfr=new Set();for(const e of tg)for(const q of NB[e])if(q<NL&&gerSide(S.prov[q].c))gfr.add(q);
    o.tg=tg.length;
    // 1. 兵力:西線各國師數(在西線省份或德國西線前線)
    const by={};for(const u of S.units){if(u.sea)continue;if(inW(u.p)||gfr.has(u.p)){by[u.tag]=(by[u.tag]||0)+1}}o.by=by;
    o.eng=S.units.filter(u=>u.tag==='ENG'&&!u.sea).length;o.engW=S.units.filter(u=>u.tag==='ENG'&&!u.sea&&inW(u.p)).length;
    o.fraAll=S.units.filter(u=>u.tag==='FRA'&&!u.sea).length;
    // 2+7. 法方前線省份:每省兵力相對寬度、掘壕、要塞、防禦倍率
    let nP=0,stack=0,entr=0,nU=0,fort=0,tdef=0,full=0;for(const e of tg){const ds=(S.at[e]||[]).filter(d=>!d.sea&&enemy(d.tag));nP++;const w=WIDTH[PT[e]]||8;let ww=0;for(const d of ds){ww+=UT(d).w;entr+=d.entr||0;nU++}stack+=ww/(w*13);if(ww>=w*13*.95)full++;fort+=S.prov[e].fort||0;tdef+=(TERRAIN[PT[e]]||{}).def||1}
    o.stack=+(stack/Math.max(1,nP)).toFixed(2);o.full=full;o.entr=+(entr/Math.max(1,nU)).toFixed(2);o.fort=+(fort/Math.max(1,nP)).toFixed(2);o.tdef=+(tdef/Math.max(1,nP)).toFixed(2);
    const T={};for(const e of tg){const t=PT[e];T[t]=(T[t]||0)+1}o.terr=T;
    // 4+10. 德方前線師的狀態、補給、兵力組織度
    const st={att:0,move:0,idleOK:0,lowOrg:0,lowStr:0,hg:0,noSup:0};let gs=0,go=0,gn=0;
    for(const u of S.units){if(u.tag!=='GER'||u.sea||!gfr.has(u.p))continue;gn++;gs+=u.str;go+=u.org;if(!inSupply(u))st.noSup++;
      if(u.att!=null)st.att++;else if(u.path.length)st.move++;else if(u.hg!=null)st.hg++;else if(u.org<=.55)st.lowOrg++;else if(u.str<=.45)st.lowStr++;else st.idleOK++}
    o.ger={n:gn,str:+(gs/Math.max(1,gn)).toFixed(2),org:+(go/Math.max(1,gn)).toFixed(2),...st};
    let as=0,ao=0,an=0,ans=0;for(const u of S.units){if(u.sea||!enemy(u.tag)||!inW(u.p))continue;an++;as+=u.str;ao+=u.org;if(!inSupply(u))ans++}
    o.al={n:an,str:+(as/Math.max(1,an)).toFixed(2),org:+(ao/Math.max(1,an)).toFixed(2),noSup:ans};
    const F=N_('FRA');if(F&&F.alive)o.fraMp=Math.round(F.mp||0),o.fraInf=Math.round((F.stock&&F.stock.inf)||0);
    const Gn=N_('GER');o.gerMp=Math.round(Gn.mp||0);o.gerInf=Math.round((Gn.stock&&Gn.stock.inf)||0);
    o.stop=Object.entries(Gn._stop||{}).filter(([e,d])=>inW(+e)&&S.day-d<20).length;
    o.paris=S.prov[provByCity('巴黎')].c;
    return o};
  const dl=dayOf(Y,1,1);let last=-1;
  while(S.day<dl){step();UI.evq=[];const m=mo();
    for(;rfSeen<window._RFLOG.length;rfSeen++){const[d,E,n]=window._RFLOG[rfSeen];if(inW(E)){m.rf++;m.rfDiv+=n}}
    const now=new Set();
    for(const b of S.battles||[]){if(b.at!=='GER'||!inW(b.E))continue;now.add(b.E);m.bat++;m.batArm+=(b.us||[]).filter(u=>u.type==='arm').length;
      m.r.push(+b.r.toFixed(2));m.zA.push(+b.zA.toFixed(2));m.zD.push(+b.zD.toFixed(2));m.nD.push(b.nD);m.nDall.push(b.nDall);
      const a=act[b.E]||(act[b.E]={s:S.day,mx:0,c0:S.prov[b.E].c});a.mx=Math.max(a.mx,b.nDall);a.last=S.day}
    for(const E in act)if(!now.has(+E)){const a=act[E];delete act[E];const won=gerSide(S.prov[E].c);m.ended++;if(won)m.won++;m.days.push(S.day-a.s);const t=PT[E];m.terr[t]=(m.terr[t]||0)+1;if(won)m.terrWin[t]=(m.terrWin[t]||0)+1}
    // 來回調兵
    for(const u of S.units){if(u.tag!=='GER'||u.sea)continue;const near=inW(u.p)||NB[u.p].some(q=>inW(q));if(!near){hist.delete(u.id);continue}
      const h=hist.get(u.id);if(!h){hist.set(u.id,{p:u.p,prev:-1,t:S.day});continue}
      if(h.p!==u.p){m.moves++;if(h.prev===u.p&&S.day-h.t<=10&&!(gerSide(S.prov[h.p].c)&&!gerSide(S.prov[u.p].c)))m.bounce++;h.prev=h.p;h.p=u.p;h.t=S.day}}
    const dd=dateOf(S.day);if((dd.d===1||dd.d===15)&&S.day!==last){last=S.day;if(atWar('GER','FRA'))snaps.push(snap())}
    const F=N_('FRA');if(!F||!F.alive)break}
  return{M,snaps}}
const t0=Date.now();const r=G.run(`(${sim})(${+Y},${+SEED})`);r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(OUT,JSON.stringify(r));
