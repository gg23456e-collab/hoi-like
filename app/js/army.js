// 師團設計器(營級編制)與集團軍作戰計畫
'use strict';
// 營:s 軟攻(打步兵) h 硬攻(打裝甲) d 防禦(擋住敵方攻擊) b 突破(進攻時擋住敵方攻擊) ar 裝甲 pi 穿甲 hd 硬度(裝甲比例)
// e 主要裝備(缺裝備時該營戰力下降) w 戰鬥寬度 mp 人力(千) eq 裝備 sup 為支援連
const BAT={
  inf:{n:'步兵營',s:6,h:1,d:22,b:3,ar:0,pi:4,hd:0,w:2,mp:1.8,eq:{inf:19}},
  art:{n:'砲兵營',s:25,h:2,d:10,b:6,ar:0,pi:5,hd:0,w:3,mp:1,eq:{inf:5,art:12},e:'art',tech:'art1'},
  arm:{n:'戰車營',s:12,h:10,d:4,b:30,ar:30,pi:30,hd:.85,w:2,mp:2,eq:{inf:4,tank:15},e:'tank',tech:'arm1',armor:1},
  at:{n:'反戰車營',s:2,h:18,d:4,b:1,ar:0,pi:60,hd:0,w:1,mp:.8,eq:{inf:4,art:8},e:'art',tech:'at1'},
  eng:{n:'工兵連',s:1,h:0,d:6,b:1,ar:0,pi:0,hd:0,w:0,mp:.5,eq:{inf:8},sup:1,dm:1.08,d2:'防禦 +8%,構築工事加快'},
  rec:{n:'偵察連',s:1,h:0,d:1,b:2,ar:0,pi:0,hd:0,w:0,mp:.3,eq:{inf:6},sup:1,d2:'突破 +5%'},
  mot:{n:'摩托化步兵營',s:6,h:1,d:20,b:4,ar:0,pi:4,hd:.1,w:2,mp:1.8,eq:{inf:19,mot:6},tech:'mot1',motor:1},
  mech:{n:'機械化步兵營',s:9,h:4,d:28,b:8,ar:10,pi:15,hd:.6,w:2,mp:1.8,eq:{inf:16,mot:4,tank:3},e:'tank',tech:'mech1',motor:1,armor:.5},
  td:{n:'戰車殲擊營',s:4,h:25,d:8,b:4,ar:25,pi:70,hd:.8,w:2,mp:.8,eq:{inf:4,tank:6,art:4},e:'tank',tech:'td1',motor:1},
  sg:{n:'突擊砲營',s:22,h:10,d:10,b:18,ar:25,pi:30,hd:.8,w:2,mp:1,eq:{inf:4,tank:6,art:6},e:'tank',tech:'sg1',motor:1,armor:.6},
};
const BAT_KEYS=Object.keys(BAT);
const MAX_LINE=10,MAX_SUP=2;
function defaultTpls(){return{inf:{n:'步兵師',b:{inf:5,art:1}},arm:{n:'裝甲師',b:{arm:4,inf:1,art:1}}}}
function tplOf(N,id){N.tpl=N.tpl||defaultTpls();return N.tpl[id]||N.tpl.inf||defaultTpls().inf}
// 各營的數值依科技(武器世代)提升
// 武器世代:各營的數值乘上所用裝備的世代倍率(步兵裝備/火砲/坦克),世代來自生產時的科技
const GEN_K={inf:'inf',mot:'inf',eng:'inf',rec:'inf',art:'art',at:'art',arm:'tank',mech:'tank',td:'tank',sg:'tank'};
function newGen(N,k){if(!N)return 1;const m=mods(N);return k==='art'?m.artG:k==='tank'?m.armAD:m.infAD}
function genOf(N){return{inf:newGen(N,'inf'),art:newGen(N,'art'),tank:newGen(N,'tank')}}
function calcTpl(T,N){const b=T.b;let w=0,mp=0,line=0,armor=0,motor=0;const eq={};const at2=N&&has(N,'at2')?10:0;const parts=[];
  for(const[k,n]of Object.entries(b)){if(!n)continue;const B=BAT[k];if(!B)continue;w+=B.w*n;mp+=B.mp*n;if(!B.sup)line+=n;if(B.armor)armor+=n*(B.armor===1?1:B.armor);if(B.motor||B.armor)motor+=n;for(const[e,v]of Object.entries(B.eq))eq[e]=(eq[e]||0)+v*n;
    parts.push({k,n,s:B.s,h:B.h,d:B.d,b:B.b,ar:B.ar,g:GEN_K[k],pi:B.pi+((k==='at'||k==='td')?at2:0),hd:B.hd,e:B.e,sup:!!B.sup})}
  const dm=b.eng?1.08:1,bm=b.rec?1+.05*(N&&has(N,'armcar')?2:1):1;
  const af=line?armor/line:0,mf=line?motor/line:0;
  const st=sumParts(parts,null,dm,bm,genOf(N));
  return{n:T.n,...st,atk:+((st.soft*.85+st.hard*.15+st.brk*.5)/6.5).toFixed(1),def:+((st.soft*.425+st.hard*.075+st.dfn)/6.5).toFixed(1),w:Math.max(1,w),mp:+mp.toFixed(1),eq,parts,dm,bm,cat:af>=.4?'arm':'inf',spd:af>=1/3?34:mf>=.75?30:22,days:Math.round(25+3*line+4*armor),line,af}}
// 合計各營數值;fl 為各類裝備的滿編率(缺火砲的砲兵營只剩一點戰力)
function sumParts(parts,fl,dm,bm,eg){let s=0,h=0,d=0,b=0,arS=0,arM=0,piS=0,piM=0,hd=0,n=0;
  for(const p of parts){const f=(p.e&&fl&&fl[p.e]!=null?.15+.85*fl[p.e]:1)*(eg&&eg[p.g]||1);s+=p.s*p.n*f;h+=p.h*p.n*f;d+=p.d*p.n*f;b+=p.b*p.n*f;
    if(p.sup)continue;n+=p.n;const fe=p.e&&fl&&fl[p.e]!=null?fl[p.e]:1;const ga=eg&&eg[p.g]||1;arS+=p.ar*ga*fe*p.n;arM=Math.max(arM,p.ar*ga*fe);piS+=p.pi*fe*p.n;piM=Math.max(piM,p.pi*fe);hd+=p.hd*fe*p.n}
  n=Math.max(1,n);return{soft:+s.toFixed(1),hard:+h.toFixed(1),dfn:+(d*(dm||1)).toFixed(1),brk:+(b*(bm||1)).toFixed(1),armor:+(.3*arM+.7*arS/n).toFixed(1),pierce:+(.4*piM+.6*piS/n).toFixed(1),hardness:+(hd/n).toFixed(2)}}
// 單位實際數值(含裝備滿編率)
function unitStats(u){const T=UT(u);if(!u.fl&&!u.eg)return T;const k=Object.entries(u.fl||{}).map(([a,b])=>a+(b*20|0)).join()+'|'+Object.values(u.eg||{}).map(x=>x*50|0).join();if(u._sk===k&&u._sv===T)return u._st;u._sk=k;u._sv=T;u._st=sumParts(T.parts,u.fl,T.dm,T.bm,u.eg||genOf(N_(u.tag)));return u._st}
function tplStats(N,id){const T=tplOf(N,id);const v=JSON.stringify(T.b)+(has(N,'at2')?1:0)+(has(N,'armcar')?1:0)+N.done.length;if(!T._s||T._v!==v){T._s=calcTpl(T,N);T._v=v}return T._s}
// 單位目前的範本數據
function UT(u){const N=N_(u.tag);if(!N)return TPL[u.type];if(u.tp==null||!(N.tpl&&N.tpl[u.tp]))u.tp=u.type;return tplStats(N,u.tp)}
function tplInUse(N,id){return S.units.some(u=>u.tag===N.tag&&u.tp===id)||N.train.some(t=>t.t===id)}
function tplCanUse(N,T){for(const k of Object.keys(T.b))if(T.b[k]&&BAT[k].tech&&!has(N,BAT[k].tech))return false;return true}
// ---------- 作戰計畫 ----------
// A.front={tgt:國家代碼或 null(所有交戰國)};A.obj=進攻目標省份(null 為只防守)
function planFront(N,A){const tag=N.tag;const tgt=A.front&&A.front.tgt;const isEn=c=>atWar(tag,c)&&(!tgt||c===tgt);
  const F=[];for(let i=0;i<NL;i++){if(!friendly(tag,i))continue;if(NB[i].some(q=>q<NL&&isEn(S.prov[q].c)))F.push(i)}return F}
function armyPlanTick(N,A){if(!A.front&&A.obj==null)return;const tag=N.tag;const us=armyUnits(N,A).filter(u=>!u.sea);if(!us.length)return;
  if(A.front&&A.front.tgt&&!(alive(A.front.tgt)&&atWar(tag,A.front.tgt))){A.front={tgt:null}}
  if(A.obj!=null&&friendly(tag,A.obj)){if(tag===S.player)log(`${A.n}已攻下目標${pname(A.obj)}。`,'good');A.obj=null}
  let F=planFront(N,A);if(!F.length)return;
  const tgt=A.front&&A.front.tgt;const isEn=c=>atWar(tag,c)&&(!tgt||c===tgt);
  if(A.obj!=null){F.sort((a,b)=>km(a,A.obj)-km(b,A.obj));F=F.slice(0,Math.max(3,Math.ceil(us.length/4)))}
  const idle=u=>!u.path.length&&u.att==null;
  // 分配:按威脅分配到前線省份
  const thr={};let tt=0;for(const p of F){let t=1;for(const q of NB[p])if(q<NL&&isEn(S.prov[q].c))t+=enemyPowerAt(tag,q)/12;thr[p]=t;tt+=t}
  const have={};for(const p of F)have[p]=0;for(const u of us){const d=u.path.length?u.path[u.path.length-1]:u.p;if(d in have)have[d]++}
  const want={};for(const p of F)want[p]=us.length*thr[p]/tt;
  let moved=0;const Fs=new Set(F);
  for(const u of us){if(!idle(u)||moved>12)continue;if(Fs.has(u.p)&&have[u.p]<=want[u.p]+.5)continue;
    let best=-1,bs=-1e9;for(const p of F){const sc=(want[p]-have[p])-km(u.p,p)/600;if(sc>bs){bs=sc;best=p}}
    if(best<0||best===u.p||want[best]-have[best]<=0&&Fs.has(u.p))continue;
    const path=findPath(tag,u.p,best,u.type,true);if(path&&path.length){u.path=path;if(Fs.has(u.p))have[u.p]--;have[best]++;moved++}}
  if(A.obj==null)return;
  // 進攻:選最接近目標的敵方省份,集中所有相鄰的部隊
  const T=new Set();for(const p of F)for(const q of NB[p])if(q<NL&&isEn(S.prov[q].c))T.add(q);
  const used=new Set();
  for(const e of [...T].sort((a,b)=>km(a,A.obj)-km(b,A.obj)).slice(0,5)){
    const us2=[];for(const q of NB[e])for(const u of (S.at[q]||[]))if(u.army===A.id&&u.tag===tag&&idle(u)&&!used.has(u)&&u.org>.55&&u.str>.4)us2.push(u);
    if(!us2.length)continue;const D=(S.at[e]||[]).filter(d=>!d.sea&&atWar(tag,d.tag));const cap=(WIDTH[PT[e]]||8)*13;
    if(!D.length||attackOdds(tag,us2,e,D)>.95){const wd=WIDTH[PT[e]]||8,dirs=new Set(us2.map(u=>u.p)).size;let room=Math.round(wd*Math.min(2,1+.5*(dirs-1))*13*1.25);for(const u of S.units)if(u.tag===tag&&(u.att===e||(u.path.length===1&&u.path[0]===e)))room-=UT(u).w;if(room<=0)continue;for(const u of D.length?fitW(us2,e,true,room):us2.slice(0,3)){u.path=[e];used.add(u)}}}}
function widthPow(us,e,att,cap){const l=us.map(u=>[u,unitPow(u,e,att)]).sort((x,y)=>y[1]-x[1]);let w=0,s=0;for(const[u,v]of l){const uw=UT(u).w;if(w&&w+uw>cap)continue;w+=uw;s+=v}return s}
function plansTick(N){for(const A of N.armies||[])armyPlanTick(N,A)}
