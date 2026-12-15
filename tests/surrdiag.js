// 檢測:中國為什麼提早投降(只讀不改)。每月記中國投降進度各項、兵力、裝備、人力,日本兵力分配
const fs=require('fs'),path=require('path');
const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+d.m+'/'+d.d};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];
  const ev=[],mon=[];let lastM=-1;
  const _cap=window.capitulate;window.capitulate=function(t){const N=N_(t);const was=N&&N.alive;const r=_cap.apply(this,arguments);
    if(was&&N&&!N.alive||CN.includes(t))ev.push({d:ym(),k:'cap',t,si:N&&N.capSI?{p:N.capSI.parts,total:Math.round(N.capSI.total),thr:Math.round(N.capSI.thr),capLost:N.capSI.capLost,vp:+N.capSI.vp.toFixed(3),army:+(N.capSI.army||0).toFixed(3),st:+(N.capSI.st||0).toFixed(3)}:null});return r};
  const cityOwner=n=>{const p=provByCity(n);return p>=0?S.prov[p].c:null};
  const snap=()=>{const C=N_('CHI'),J=N_('JAP');const o={d:ym()};
    if(C&&C.alive){const si=surrenderInfo(C);o.si={vp:Math.round(si.parts.vp),cap:si.parts.cap,army:Math.round(si.parts.army),pol:Math.round(si.parts.pol),total:Math.round(si.total),thr:Math.round(si.thr),will:si.will,dead:si.dead,st:+si.st.toFixed(2)};
      o.c={vpLost:C.vpLost,vpOwn:C.vpOwn,provs:C.provs,stab:+(C.stab||0).toFixed(2),ws:+(C.ws||0).toFixed(2),mp:Math.round(C.mp||0),pp:Math.round(C.pp||0),mil:C.cMil,civ:C.cCiv,capital:pname(C.capital),cap0:C.cap0!=null?pname(C.cap0):null,
        inf:Math.round((C.stock&&C.stock.inf)||C.inf||0)}}
    const by={};for(const u of S.units){if(u.sea)continue;const t=CN.includes(u.tag)?'CN':u.tag;const b=by[t]=by[t]||{n:0,str:0,org:0,inCN:0,inMAN:0,home:0,elsewhere:0};b.n++;b.str+=u.str;b.org+=u.org;
      const pt=P[u.p].tag,own=S.prov[u.p].c;if(CN.includes(pt))b.inCN++;else if(pt==='MAN')b.inMAN++;else if(pt===u.tag)b.home++;else b.elsewhere++}
    for(const t of ['CN','JAP','MAN']){const b=by[t];if(b){b.str=+(b.str/b.n).toFixed(2);b.org=+(b.org/b.n).toFixed(2)}}
    o.u={CN:by.CN,JAP:by.JAP,MAN:by.MAN};
    if(C&&C.alive){const L=[];for(let i=0;i<S.prov.length;i++){if(P[i]&&P[i].tag==='CHI'&&PV[i]>0){const c=S.prov[i].c;if(c!=='CHI'&&!allied('CHI',c))L.push([pname(i),PV[i],c])}}L.sort((a,b)=>b[1]-a[1]);o.lostN=L.length;o.lostTop=L.slice(0,10)}
    o.city={};for(const n of ['北平','上海','南京','武漢','廣州','長沙','西安','重慶','昆明','成都','桂林','太原'])o.city[n]=cityOwner(n);
    if(C){o.lostDiv=C.stat&&C.stat.lostDiv;o.killDiv=C.stat&&C.stat.killDiv}
    if(J){o.jlost=J.stat&&J.stat.lostDiv}
    return o};
  const dl=dayOf(Y,1,1);
  while(S.day<dl){step();UI.evq=[];const dd=dateOf(S.day);const mk=dd.y*12+dd.m;if(mk!==lastM){lastM=mk;mon.push(snap())}
    const C=N_('CHI');if(!C||!C.alive){if(!ev.some(e=>e.k==='chidead')){ev.push({d:ym(),k:'chidead'});mon.push(snap());break}}}
  return{ev,mon}}
const t0=Date.now();let r;try{r=G.run(`(${sim})(${Y},${SEED})`)}catch(e){r={error:String(e&&e.stack||e).slice(0,800)}}
r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(path.join(OUT,'s_'+SEED+'.json'),JSON.stringify(r));
