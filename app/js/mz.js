'use strict';
/* 元帥負責戰區(0.55,只給玩家用;電腦不用):一位元帥管一個戰區。勾選「不准調走」後,自動防禦只把他的集團軍放在這個戰區的前線,不抽他的師去守港口、佔領區或收復別處。
   N.mz={元帥id:{z:戰區,lock:0|1}} */
const MZ_EU={};for(const[z,L]of Object.entries({'北歐':'NOR SWE DEN FIN ICE','西歐':'FRA BEL NET LUX SPA POR NSP','中歐':'GER AUS CZE HUN SWI SLO','東歐':'POL LIT LAT EST ROM DAN','南歐':'ITA YUG GRE BUL ALB CRO SER'}))for(const t of L.split(' '))MZ_EU[t]=z;
const MZ_CN=new Set('CHI MAN MEN YUN GXC SHX SIK XSM TIB MON PRC JAP'.split(' '));
let MZP=null;
function mzCalc(i){const p=P[i],lo=p.lon,la=p.lat,t=p.tag;
  if(lo<-25){if(lo<-140&&la<30)return '太平洋與澳洲';return la>12?'北美洲':'南美洲'}
  if(t==='SOV'||lo>62&&la>50)return lo<60?'東歐':'蘇聯亞洲部分';
  const afr=la<37.6&&lo>0&&lo<11.6||la<35.95&&lo<34.5&&!(la>34.4&&lo>12&&lo<28);
  if(!afr&&la>34.4&&(lo<30||t==='FIN')){if(t==='IRE'||t==='ENG'&&lo<2&&la>49.5)return '不列顛群島';if(MZ_EU[t])return MZ_EU[t];if(t!=='TUR'&&lo<28)return lo<12?'西歐':'南歐'}
  if(lo<52&&la<12.6||la<=20&&lo<42.5)return '非洲南部';if(lo<34.5&&la<37.6&&t!=='TUR')return '北非';if(lo<62&&la>12)return '中東';
  if(lo>141&&la<30||la<0&&lo>140||la<-10.6&&lo>110||lo>133&&la<20&&la>3)return '太平洋與澳洲';
  if(MZ_CN.has(t)||lo>108.2&&la>19||la>36&&lo>73.5)return '東亞';if(lo<92.5||la>5&&lo<97&&la>22&&lo<94)return '南亞';return '東南亞'}
function mzOf(i){if(!MZP){MZP=[];for(let k=0;k<NL;k++)MZP[k]=mzCalc(k)}return MZP[i]}
const MZ_ALL=['不列顛群島','西歐','中歐','北歐','南歐','東歐','北非','中東','非洲南部','蘇聯亞洲部分','東亞','東南亞','南亞','太平洋與澳洲','北美洲','南美洲'];
/* 這一省算不算戰區的前線:自己在戰區裡,或隔壁的敵方省份在戰區裡(例如德國守萊茵河的集團軍,負責的是西歐) */
const mzFr=(i,z,en)=>mzOf(i)===z||NB[i].some(q=>q<NL&&mzOf(q)===z&&(!en||en(S.prov[q].c)));
const mzOn=N=>!!N&&N.tag===S.player&&!!N.mz;
/* 集團軍被限制在哪個戰區;沒有限制回傳 null */
function mzLock(N,A){if(!mzOn(N)||A.mar==null)return null;const m=N.mz[A.mar];return m&&m.lock&&m.z?m.z:null}
/* 玩家的元帥:已經指派的不動,只替沒有元帥的集團軍補人(原本每次整編都照師數重新排,自己選的元帥會被換掉) */
const marCap=M=>S.exp&&p2G(M)&&p2G(M).marMax||MAR_MAX,marCnt=(N,M)=>(N.armies||[]).filter(A=>A.mar===M.id).length;
/* 可以指派給這個集團軍的元帥:待命的,加上已經在當元帥、還沒帶滿的(原本帶了一個集團軍就選不到,但自動分配可以帶到上限) */
function marPick(N,A){const L=(N.armies||[]);return freeGens(N,true).concat(gensOf(N.tag).filter(g=>g.mar===true&&g.id!==A.mar&&(!S.exp||p2GenUsable(g))&&!L.some(B=>B.gen===g.id)&&marCnt(N,g)>0&&marCnt(N,g)<marCap(g)))}
function mzKeep(N,mars,arms){const cap=marCap,n={},ok=new Set(mars.map(M=>M.id));
  for(const A of arms){if(A.mar!=null&&!ok.has(A.mar)){A.mar=null}if(A.mar!=null){n[A.mar]=(n[A.mar]||0)+1;if(n[A.mar]>cap(S.gens[A.mar])){n[A.mar]--;A.mar=null}}}
  for(const A of arms){if(A.mar!=null||A.noMar)continue;const u=armyUnits(N,A).find(u=>!u.sea);
    const M=mars.find(M=>{if((n[M.id]||0)>=cap(M))return false;const m=N.mz&&N.mz[M.id];return!(m&&m.lock&&m.z)||A._hm===M.id||!!u&&mzFr(u.p,m.z)});if(M){A.mar=M.id;n[M.id]=(n[M.id]||0)+1}}
  /* 元帥離職:接手的人沿用原本的戰區 */
  if(N.mz)for(const A of arms){const o=A._hm!=null&&!ok.has(A._hm)&&N.mz[A._hm];if(o&&A.mar!=null&&!N.mz[A.mar]){N.mz[A.mar]=o;delete N.mz[A._hm]}}}
/* 自動防禦:先安排被限制在戰區裡的集團軍。回傳 [[集團軍,前線或 null]] */
function mzPlan(N,fr,bm,busyA){const out=[],LD=friendComp(N.tag),g={};
  for(const A of N.armies||[]){const z=mzLock(N,A);if(!z||A.obj!=null||A.hold||A.manFront||A.gpool)continue;const us=armyUnits(N,A);if(!us.length)continue;if(busyA(A)){out.push([A,null]);continue}
    const ls=armyLands(N,A),F=fr.filter(f=>[...bm[f.tgt]].some(i=>mzFr(i,z,c=>c===f.tgt)&&(!ls.size||ls.has(LD[i]))));
    const cur=A.front&&!A.reserve&&F.find(f=>f.tgt===A.front.tgt&&!!f.border===!!A.front.border);const f=cur||F.slice().sort((a,b)=>(g[a.tgt]||0)/a.w-(g[b.tgt]||0)/b.w)[0];A.reserve=false;
    if(f){A.front=f.border?{tgt:f.tgt,border:true}:{tgt:f.tgt};g[f.tgt]=(g[f.tgt]||0)+us.length;out.push([A,f]);continue}
    A.front={tgt:null};if(!N.war.length||!planFront(N,A).length){A.front=null;A.reserve=true}out.push([A,null])}
  return out}
const mzE=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
/* 陸軍頁:每位元帥一行 */
function mzHead(N,id,L){const M=id!=null&&S.gens[id],us=L.flatMap(A=>armyUnits(N,A)),m=M&&N.mz&&N.mz[id]||{};
  const inZ=m.z?us.filter(u=>!u.sea&&mzFr(u.p,m.z)).length:0;
  return `<div class="mzh"><div style="display:flex;gap:8px;align-items:center"><span class="grow"><b>${M?'元帥 '+mzE(M.n):'沒有元帥'}</b> <span class="small mut">${L.length} 個集團軍 · ${us.length} 個師${m.z?` · ${inZ} 個在${m.z}一帶`:''}</span></span><button class="sm" style="white-space:nowrap" data-act="mzsel" data-k="${M?id:''}">全選</button></div>${M?`<div class="small" style="display:flex;gap:10px;align-items:center;margin-top:4px;flex-wrap:wrap"><label>負責戰區 <select data-mz="${id}"><option value="">不指定</option>${MZ_ALL.map(z=>`<option${m.z===z?' selected':''}>${z}</option>`).join('')}</select></label>${m.z?`<label style="cursor:pointer" title="自動防禦只把他的集團軍放在${m.z}的前線,也不抽他的師去守港口、佔領區或收復失地。你自己下的命令不受限制"><input type="checkbox" data-act="mzlock" data-k="${id}"${m.lock?' checked':''}> 不准調走</label>`:''}</div>`:''}</div>`}
function mzGroups(N){const by=new Map();for(const A of N.armies||[]){const k=A.mar!=null&&S.gens[A.mar]?A.mar:null;if(!by.has(k))by.set(k,[]);by.get(k).push(A)}const g=[...by].sort((a,b)=>(a[0]==null)-(b[0]==null)||b[1].length-a[1].length);return g}
