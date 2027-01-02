// 新和談機制(0.46,所有國家相同):先選條件,對方照五件事打分數,滿 PN.OK 分就答應
// 條件:restore 各自歸還(舊稱恢復原狀)/ keep 照現在的戰線(舊稱維持現狀,各自留下佔到的地)/ pick 逐塊決定
// 談的是「兩邊」:提議國與對方,加上各自的附屬國;陣營領袖談和時,同陣營的小國一起停戰(大國與玩家各自決定)
// CAPT=oldpn 恢復舊規則(只看戰況)
const PN={OK:50,ALLY:25,ALLYN:2,NEW:-20,NEWD:90,STP:5,STD:90,STMAX:30,STW:.05,LOSS:60,GAIN:40,FAR:100,GAP:90,MIN:30,WS:50,SOFT:5,REV:5/* 每讓一國復國另外扣幾分 */};
const PN_FORCE=[[.1,60],[.2,40],[1/3,20],[.5,10]],PN_STRONG=[[3,-20],[1.5,-10]];
const pnOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldpn');
const pnS=()=>S.pn||(S.pn={st:{},no:{}});
const pnKey=(a,b)=>[a,b].sort().join('-');
const pnLead=t=>{const N=N_(t);return!!(N.fac&&S.fac[N.fac]&&S.fac[N.fac].leader===t)};
/* ---------- 全陣營一起停戰(所有國家相同) ----------
   陣營裡正在和 y 交戰的國家一起和 y 談。要同意的:y、我方每個交戰的大國、要割地的國家;其他小國跟著停戰。談成沒有人退出陣營,談不成戰爭繼續。
   J={f:陣營, y:對方, L:[一起停戰的國家]}。談的時候(pnJ 包住的程式裡)pnSide 回傳整個 L,其他規則照舊。CAPT=nojoint 關閉 */
let PNJ=null;
function pnJ(J,f){if(!J)return f();const o=PNJ;PNJ=J;try{return f()}finally{PNJ=o}}
const pnIn=t=>!!PNJ&&PNJ.L.includes(t);
/* t 這個陣營能不能一起和 y 談;一起談和自己談沒有差別時回傳 null */
function pnJoint(t,y){const N=N_(t);if(!pnOn()||window.CAPT==='nojoint'||!N||!N.fac||!S.fac[N.fac]||!alive(y)||!atWar(t,y))return null;const B=pnSide(y),L=S.fac[N.fac].m.filter(m=>alive(m)&&B.some(b=>atWar(m,b)));
  for(const X of Object.values(S.nations))if(X.alive&&X.over&&L.includes(X.over)&&!L.includes(X.tag))L.push(X.tag);if(!L.includes(t))return null;const own=pnSide(t);return L.some(m=>!own.includes(m))?{f:N.fac,y,L}:null}
const pnFree=m=>!(N_(m).over&&alive(N_(m).over));
/* 盟友怎麼想(滿 PN.OK 同意):不算兵力比和「大國盟友還在作戰」,看對方把佔走的地還幾成、對方還撐不撐得住 */
const PNA={RET:60,FOE:40};
function pnAlly(J,z,bl,kind,pick){return pnJ(J,()=>{const y=J.y,Z=N_(z),r=[],A=new Set(J.L),own=new Set([z,...J.L.filter(x=>N_(x).over===z)]),vz=[...own].reduce((s,x)=>s+N_(x).vpOwn,0)||1,vy=pnVP(y);let occ=0,ret=0,give=0,back=0,get=0;
  for(const L of bl){const k=pnKeeps(L,kind,pick);if(A.has(L.o)){occ+=L.v;if(!k)ret+=L.v;else if(own.has(L.o))give+=L.v/vz}else if(own.has(L.c)){if(k)get+=L.v/vy;else back+=L.v/vy}}
  if(occ)r.push([`${nm(y)}歸還佔走的我方土地 ${Math.round(ret/occ*100)}%`,Math.round(PNA.RET*ret/occ)]);
  const pr=N=>{const s=surrenderInfo(N);return Math.max(0,Math.min(1,s.total/Math.max(1,s.thr)))},py=pr(N_(y)),pz=pr(Z);
  r.push([`${nm(y)}離投降的進度 ${Math.round(py*100)}%`,-Math.round(PNA.FOE*py)||0]);r.push([`${nm(z)}離投降的進度 ${Math.round(pz*100)}%`,Math.round(pz*100)]);
  /* 僵持看整條戰線:交戰滿 PN.NEWD 天的盟友裡,最近還在變動的那一條 */
  const len=m=>S.day-(S.warStart[pnKey(m,y)]||0),l=len(z);if(l<PN.NEWD)r.push([`開戰才 ${l} 天`,PN.NEW]);else{const d=Math.min(...J.L.filter(m=>atWar(m,y)&&len(m)>=PN.NEWD).map(m=>pnStall(m,y)),pnStall(z,y));r.push([`整條戰線僵持 ${d} 天`,Math.min(PN.STMAX,PN.STP*Math.floor(d/PN.STD))])}
  r.push(...pnWs(Z));if(typeof rdtPn==='function')r.push(...rdtPn(z,y));const loss=Math.min(PN.LOSS,Math.round((give+back)*100)),gain=Math.min(PN.GAIN,Math.round(get*100));
  if(loss)r.push([[give?`${nm(z)}讓出 ${Math.max(1,Math.round(give*100))}% 的勝利點`:'',back?`${nm(z)}吐回已經佔到的地(${nm(y)}的 ${Math.max(1,Math.round(back*100))}%)`:''].filter(Boolean).join('、'),-loss]);
  if(gain)r.push([`${nm(z)}得到${nm(y)} ${Math.round(get*100)}% 的勝利點`,gain]);const tot=pnSum(r);return{m:z,rows:r,tot,ok:tot>=PN.OK}})}
/* 要同意的盟友:交戰的大國、要割地的國家(附屬國跟著宗主國);skip = 提議的玩家 */
function pnNeed(J,bl,kind,pick,skip){const cut=new Set(bl.filter(L=>pnKeeps(L,kind,pick)).map(L=>L.o));return J.L.filter(m=>m!==skip&&pnFree(m)&&(N_(m).major||cut.has(m)))}
/* 盟友反對過的同一份條件,PN.GAP 天內不能再提 */
const pnJSig=(J,bl,kind,pick)=>J.f+'>'+J.y+'|'+kind+(kind==='pick'?':'+bl.filter(L=>pnKeeps(L,kind,pick)).map(L=>L.ps[0]).sort((a,b)=>a-b).join(','):'');
const pnJNo=(J,bl,kind,pick)=>{const p=pnS();(p.jno=p.jno||{})[pnJSig(J,bl,kind,pick)]=S.day};
const pnJWait=(J,bl,kind,pick)=>{const d=(pnS().jno||{})[pnJSig(J,bl,kind,pick)];return d==null?0:Math.max(0,PN.GAP-(S.day-d))};
/* 每週:電腦的陣營先看能不能一起停戰。交戰的大國和對方都願意才提;玩家在這個陣營裡就請玩家投票,玩家是對方就派使者 */
function pnJointWeekly(){if(window.CAPT==='nojoint')return;for(const f of Object.keys(S.fac)){const F=S.fac[f];if(!F||F.m.length<2)continue;const foes=new Set();for(const m of F.m)if(alive(m))for(const e of N_(m).war)if(alive(e)&&!allied(m,e)&&pnFree(e))foes.add(e);
    for(const y of foes){const ms=F.m.filter(m=>alive(m)&&N_(m).ai&&N_(m).major&&pnFree(m)&&atWar(m,y)&&!pnBar(m,y));if(!ms.length)continue;const a=ms.includes(F.leader)?F.leader:ms.sort((p,q)=>N_(q).cMil-N_(p).cMil)[0],J=pnJoint(a,y);if(!J||J.L.some(m=>pnBar(m,y)))continue;
      const Y=N_(y),hum=!Y.ai,me=J.L.includes(S.player)&&pnFree(S.player)?S.player:null;if(hum&&y!==S.player)continue;
      if(pnJ(J,()=>{const by=hum?0:pnSum(pnBase(y,a,{}));if(!hum&&by+PN.GAIN<PN.OK)return false;if(hum){const d=pnS().no[pnNK(a,y)];if(d&&S.day-d[0]<PN.MIN)return false}
        const bl=pnBlocks(a,y),only=hum&&J.L.some(m=>pnOnlyOn(m,y));let best=null;
        for(const k of PN_AI){const sy=hum?0:by+pnSum(pnTerms(y,a,bl,k));if(!hum&&sy<PN.OK||hum&&(pnWait(a,y,pnCost(y,a,bl,k),k)||only&&!pnCedes(a,y,bl,k))||me&&pnJWait(J,bl,k))continue;const V=pnNeed(J,bl,k,null,me).map(z=>pnAlly(J,z,bl,k));if(!V.every(v=>v.ok))continue;const s=Math.min(...V.map(v=>v.tot));if(!best||s>best.s)best={k,s,V}}
        if(!best)return false;if(hum){pnRefuse(a,y,pnCost(y,a,bl,best.k));pnS().no[a+'>'+y]=pnS().no[pnNK(a,y)];pnOffer(a,y,best.k,bl,J);return true}
        if(me){pnJNo(J,bl,best.k)/* 回答之前不重複問 */;pnVoteAsk(J,a,y,best.k,bl,best.V);return true}
        pnDo(a,y,best.k,null,bl);return true}))break}}}
/* 盟友提議全陣營停戰:玩家也有一票 */
function pnVoteAsk(J,a,y,k,bl,V){const me=S.player,fn=S.fac[J.f].n,yes=()=>{if(alive(a)&&alive(y)&&alive(me)&&atWar(a,y)&&S.fac[J.f])pnJ(J,()=>pnDo(a,y,k,null,bl))},no=()=>{pnJNo(J,bl,k);log(`我國反對全陣營和${nm(y)}停戰,戰爭繼續。`)};
  const text=`${nm(a)}提議:${fn}一起和${nm(y)}停戰。${nm(y)}和其他要同意的盟友都答應了,就等我國。\n\n${PN_NAME[k]}`,foot=`・同意:${J.L.map(nm).join('、')}一起和${nm(y)}停戰,沒有人退出陣營。\n・反對:戰爭繼續,陣營不受影響;同樣的條件 ${PN.GAP} 天內不會再問。\n已經同意的盟友:${V.map(v=>`${nm(v.m)}(${v.tot} 分)`).join('、')||'無'}`;
  const opts=[['同意',yes],['反對',no]],t=`${nm(a)}提議全陣營停戰`;if(window.pnView&&window.showEvent)showEvent(a,t,text,opts,pnJ(J,()=>window.pnView(me,y,bl,k,foot,1)));else ask(me,t,text+'\n\n'+foot,opts,1)}
const pnNK=(a,b)=>(pnIn(a)?'*'+PNJ.f:a)+'>'+b;
// 這一邊有誰一起停戰
function pnSide(t){if(pnIn(t))return PNJ.L.filter(alive);const r=[t];const own=x=>x===S.player||N_(x).over===S.player;const N=N_(t);
  if(pnLead(t))for(const m of S.fac[N.fac].m)if(m!==t&&alive(m)&&!N_(m).major&&!own(m))r.push(m);
  for(const X of Object.values(S.nations))if(X.alive&&X.over&&r.includes(X.over)&&!r.includes(X.tag))r.push(X.tag);return r}
// 雙方互相佔著的地,切成一塊一塊(和和會同一種切法)
function pnBlocks(a,b,rev){const A=new Set(pnSide(a)),B=new Set(pnSide(b)),by={},ex=new Set(rev?rev.L.flatMap(r=>r.ps):[]);
  for(let i=0;i<NL;i++){const q=S.prov[i];if(ex.has(i))continue;if(q.o===q.c||!atWar(q.o,q.c))continue;if(A.has(q.o)&&B.has(q.c)||B.has(q.o)&&A.has(q.c))(by[q.o+'|'+q.c]=by[q.o+'|'+q.c]||[]).push(i)}
  const out=[];for(const k in by){const[o,c]=k.split('|');for(const L of confLand(o,by[k]))out.push({id:out.length,n:L.n,ps:L.ps,o,c,v:L.ps.reduce((s,i)=>s+PV[i],0)})}if(rev&&rev.L.length)out.rev=rev;return out}
/* 要求復國(0.52.3,玩家與電腦相同):已經滅亡、原本首都在 t 這一邊名下或手上的國家。t 這一邊擁有、現在由雙方佔著的原屬省份全部交出來,那個國家復國、保持中立。
   條件掛在地塊清單上:bl.rev={from:t, L:[{t:國家, ps, v}]};這些省份不再算進互相佔領的地塊。CAPT=norev 關閉 */
function pnRevList(t,me){if(!pnOn()||typeof window!=='undefined'&&window.CAPT==='norev')return[];const X=new Set(pnSide(t)),M=new Set(pnSide(me)),cap=new Set(Object.values(S.nations).filter(N=>N.alive).map(N=>N.capital)),by={};
  for(let i=0;i<NL;i++){const q=S.prov[i],k=P[i].tag;if(!NATION_DEF[k]||alive(k)||!X.has(q.o)&&!X.has(q.c))continue;if(!X.has(q.o)&&q.o!==k||!X.has(q.c)&&!M.has(q.c)||cap.has(i))continue;(by[k]=by[k]||[]).push(i)}
  return Object.keys(by).filter(k=>k!=='SPA'&&k!=='NSP'&&!pnCN(k)&&retTo(k)===k&&by[k].includes(MAP.caps[k])).map(k=>({t:k,ps:by[k].sort((a,b)=>PV[b]-PV[a]),v:by[k].reduce((s,i)=>s+PV[i],0)})).sort((a,b)=>b.v-a.v)}
/* 中國的地方勢力併入國民政府是內政,不能要求復國 */const pnCN=k=>['SHX','GXC','YUN','XSM','PRC'].includes(k);
/* 電腦會替誰開口:投降或被併入時的盟友,和保證過它獨立的國家 */const pnRevFor=(x,k)=>{const N=N_(k);return!!N&&(N.revBy||N.capFr||[]).includes(x)};
/* 使者視窗:x 為什麼替滅亡的國家開口。舊存檔沒有記原因時,用投降時的盟友名單和現在的保證推算;推算不出來就不寫 */
function pnRevWhy(x,bl){if(!bl||!bl.rev)return'';const g={};for(const r of bl.rev.L){const N=N_(r.t)||{},w=N.revWhy?N.revWhy[x]:(N.capFr||[]).includes(x)?'al':(N_(x).guar||[]).includes(r.t)?'gu':null;if(w)(g[w]=g[w]||[]).push(nm(r.t))}
  const X=nm(x);return[g.ov&&`${g.ov.join('、')}滅亡時,是${X}的附屬國。`,g.al&&`${g.al.join('、')}滅亡時,和${X}在同一個陣營。`,g.gu&&`${X}保證過${g.gu.join('、')}的獨立。`].filter(Boolean).join('')}
const pnRevOf=(X,bl)=>bl&&bl.rev&&X.has(bl.rev.from)?bl.rev.L:[];
const pnRevTxt=bl=>bl&&bl.rev?bl.rev.L.map(r=>`${nm(r.t)}(${r.ps.length} 省:${r.ps.slice(0,3).map(pname).join('、')}${r.ps.length>3?' 等':''})`).join('、'):'';
/* 統一戰線的地方勢力(0.49,玩家與電腦相同):條約要割它的地時自己表態。用同一張和談分數表,但兵力只算它自己(簽字後它要自己打),滿 PN.OK 才接受。
   反對的不簽字:它的地不割、退出統一戰線、自己繼續打。沒被割地的跟著停戰;已經併入國民政府的不在此列。CAPT=oldvote 恢復 */
const pnLocal=(x,m)=>m!==x&&!!S.fac.CN&&S.fac.CN.leader===x&&S.fac.CN.m.includes(m)&&alive(m)&&!(N_(m).over&&alive(N_(m).over));
function pnVotes(x,y,bl,kind,pick){if(pnIn(x)/* 全陣營一起談:要割地的國家已經列在要同意的名單裡 */||typeof window!=='undefined'&&window.CAPT==='oldvote'||!S.fac.CN||S.fac.CN.leader!==x)return[];const by={};
  for(const L of bl)if(pnLocal(x,L.o)&&pnKeeps(L,kind,pick)){const z=by[L.o]=by[L.o]||{n:0,v:0};z.n+=L.ps.length;z.v+=L.v}
  return Object.entries(by).map(([m,z])=>{const M=N_(m),si=surrenderInfo(M),pr=Math.max(0,Math.min(1,si.total/Math.max(1,si.thr))),rows=[[`${nm(m)}離投降的進度 ${Math.round(pr*100)}%`,Math.round(pr*100)]];
    const C={},own=S.units.reduce((s,u)=>s+(u.tag===m&&!u.sea?u.str:0),0),f=own/Math.max(1,pnForce(y,m,C)),lo=PN_FORCE.find(q=>f<q[0]),hi=lo?null:PN_STRONG.find(q=>f>q[0]);
    rows.push([`自己的兵力是${nm(y)}的 ${Math.max(1,Math.round(f*100))}%`,lo?lo[1]:hi?hi[1]:0]);
    const len=S.day-(S.warStart[pnKey(m,y)]||0);if(len<PN.NEWD)rows.push([`開戰才 ${len} 天`,PN.NEW]);else{const d=pnStall(m,y);rows.push([`戰線僵持 ${d} 天`,Math.min(PN.STMAX,PN.STP*Math.floor(d/PN.STD))])}
    rows.push(...pnWs(M));const g=Math.round(z.v/Math.max(1,M.vpOwn)*100);rows.push([`要讓出自己 ${Math.max(1,g)}% 的勝利點`,-Math.min(PN.LOSS,g)]);const tot=pnSum(rows);return{m,n:z.n,rows,tot,ok:tot>=PN.OK}}).sort((a,b)=>b.n-a.n)}
const pnNo=(x,y,bl,kind,pick)=>new Set([...pnVotes(x,y,bl,kind,pick),...pnVotes(y,x,bl,kind,pick)].filter(v=>!v.ok).map(v=>v.m));
/* 真正會照條約處理的地塊:扣掉不簽字的地方勢力 */
function pnReal(x,y,bl,kind,pick){const O=pnNo(x,y,bl,kind,pick);return O.size?bl.filter(L=>!O.has(L.o)&&!O.has(L.c)):bl}
const pnKeeps=(bl,kind,pick)=>bl.cd?true:kind==='keep'?true:kind==='pick'?!!(pick&&pick.has(bl.id)):false;
const pnVP=t=>pnSide(t).reduce((s,x)=>s+(x===t||N_(x).over===t||pnIn(t)?N_(x).vpOwn:0),0)||1;
// 一方的總兵力(師的兵力加總):自己、附屬國、同陣營,只算正在和對方交戰的
function pnForce(t,e,C){C=C||{};let r=0;for(const N of Object.values(S.nations))if(N.alive&&atWar(N.tag,e)&&(N.tag===t||N.over===t||allied(N.tag,t))){if(C[N.tag]==null){C[N.tag]=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea)C[N.tag]+=u.str}r+=C[N.tag]}return r}
// 僵持天數:戰況變動超過 5% 就重新計算
function pnStall(a,b){const w=S.warStart[pnKey(a,b)]||0,s=pnS().st[pnKey(a,b)];return S.day-(s?Math.max(w,s[1]):Math.max(w,S.day))}
/* 戰爭支持(0.55,所有國家相同):以 50% 為準,每高 2 個百分點扣 1 分(民眾還想打),每低 2 個百分點加 1 分。CAPT=oldpw2 關閉 */
function pnWs(N){if(window.CAPT==='oldpw2'||N.ws==null)return[];const w=Math.max(0,Math.min(1,N.ws)),s=Math.round((.5-w)*PN.WS);return s?[[`${nm(N.tag)}的戰爭支持 ${Math.round(w*100)}%`,s]]:[]}
// 不看條件的部分
function pnBase(x,y,C){const X=N_(x),r=[];const si=surrenderInfo(X),pr=Math.max(0,Math.min(1,si.total/Math.max(1,si.thr)));
  r.push([`${nm(x)}離投降的進度 ${Math.round(pr*100)}%`,Math.round(pr*100)]);
  const al=Object.values(S.nations).filter(M=>M.alive&&M.major&&M.tag!==x&&allied(M.tag,x)&&atWar(M.tag,y)).map(M=>M.tag);
  if(al.length)r.push([`大國盟友還在作戰(${al.map(nm).join('、')})`,-Math.round(PN.ALLY*Math.min(PN.ALLYN,al.length)*(1-pr))]);
  const f=pnForce(x,y,C)/Math.max(1,pnForce(y,x,C));let fs=0;const lo=PN_FORCE.find(z=>f<z[0]);if(lo)fs=lo[1];else{const hi=PN_STRONG.find(z=>f>z[0]);if(hi)fs=hi[1]}
  r.push([f<1?`${nm(x)}的兵力(含一起作戰的盟友)只有${nm(y)}的 ${Math.max(1,Math.round(f*100))}%`:`${nm(x)}的兵力(含一起作戰的盟友)是${nm(y)}的 ${f>=10?Math.round(f):f.toFixed(1)} 倍${fs<0&&!spPow(x,y,fs)?',但是一年都打不下來':''}`,spPow(x,y,fs)]);
  const len=S.day-(S.warStart[pnKey(x,y)]||0);
  if(len<PN.NEWD)r.push([`開戰才 ${len} 天`,PN.NEW]);else{const d=pnStall(x,y);r.push([`戰線僵持 ${d} 天`,Math.min(PN.STMAX,PN.STP*Math.floor(d/PN.STD))])}
  r.push(...spTired(x,y,f));r.push(...cpxPn(x,y));r.push(...pnWs(X));if(typeof rdtPn==='function')r.push(...rdtPn(x,y));
  if(farPeace(x,y))r.push([warReach(x,y)?'隔著海,戰線一年沒有動過':'交戰滿一年,而且雙方互相打不到',PN.FAR]);return r}
// 條件的部分:自己的地讓給對方、把佔到的地吐回去都是付出;留下對方的地是得到
function pnTerms(x,y,bl,kind,pick){const X=new Set(pnSide(x)),rv=pnRevOf(X,bl);bl=pnReal(x,y,bl,kind,pick);const vx=pnVP(x),vy=pnVP(y);let give=0,back=0,get=0;
  for(const L of bl){const k=pnKeeps(L,kind,pick);if(X.has(L.o)){if(k)give+=L.v/vx}else if(k)get+=L.v/vy;else back+=L.v/vy}
  const r=[];const loss=Math.min(PN.LOSS,Math.round((give+back)*100)),gain=Math.min(PN.GAIN,Math.round(get*100));
  if(loss)r.push([[give?`${nm(x)}讓出 ${Math.max(1,Math.round(give*100))}% 的勝利點`:'',back?`${nm(x)}吐回已經佔到的地(${nm(y)}的 ${Math.max(1,Math.round(back*100))}%)`:''].filter(Boolean).join('、'),-loss]);
  if(rv.length){const g=rv.reduce((s,r)=>s+r.v,0)/vx,l=Math.min(PN.LOSS,Math.round((give+back+g)*100))-loss;r.push([`${nm(x)}交出${rv.map(z=>nm(z.t)).join('、')}的土地(${Math.max(1,Math.round(g*100))}% 的勝利點)`,-l],[`讓 ${rv.length} 國復國`,-PN.REV*rv.length])}
  if(gain)r.push([`${nm(x)}得到${nm(y)} ${Math.round(get*100)}% 的勝利點`,gain]);return r}
const pnSum=r=>r.reduce((s,x)=>s+x[1],0);
function pnScore(x,y,bl,kind,pick,C){const rows=[...pnBase(x,y,C),...pnTerms(x,y,bl,kind,pick)];return{rows,tot:pnSum(rows)}}
// 單獨談和要不要退出陣營:不是陣營領袖,而且還有別的成員在和同一個敵人打
function pnLeaves(x,y){const N=N_(x);if(!N.fac||!S.fac[N.fac]||pnLead(x)||N.over&&alive(N.over))return false;const own=new Set(pnSide(x)),other=pnSide(y);return S.fac[N.fac].m.some(m=>alive(m)&&!own.has(m)&&other.some(o=>atWar(m,o)))}
// 停戰後 x 還在和誰打
const pnLeft=(x,y)=>{const o=new Set(pnSide(y));return N_(x).war.filter(e=>alive(e)&&!o.has(e))};
/* 簽字後還會繼續和對方那一邊打的盟友:[[盟友,[敵國]]] */
function pnStay(me,t,no){const A=new Set(pnSide(me).filter(x=>!no||!no.has(x))),B=pnSide(t);return Object.values(S.nations).filter(X=>X.alive&&!A.has(X.tag)&&allied(me,X.tag)).map(X=>[X.tag,B.filter(b=>alive(b)&&atWar(X.tag,b))]).filter(x=>x[1].length)}
/* 交還給對方的省份裡,停戰後盟友馬上走得進去的(盟友還在和它作戰,而且部隊就在那裡或隔壁):[[省份,[盟友]]],勝利點高的在前 */
function pnOpen(me,t,bl,kind,pick,no){const st=pnStay(me,t,no);if(!st.length)return[];const A=new Set(pnSide(me)),out=[];
  for(const L of bl){if(pnKeeps(L,kind,pick)||!A.has(L.c)||A.has(L.o))continue;const xs=st.filter(([x,e])=>e.includes(L.o)).map(x=>x[0]);if(!xs.length)continue;
    for(const i of L.ps){const w=xs.filter(x=>[i,...NB[i]].some(q=>q<NL&&((S.at[q]||[]).some(u=>u.tag===x&&!u.sea)||q!==i&&S.prov[q].c===x)));if(w.length)out.push([i,w])}}
  return out.sort((a,b)=>PV[b[0]]-PV[a[0]])}
/* 寫成一句 */
function pnOpenT(me,t,bl,kind,pick,no){const L=pnOpen(me,t,bl,kind,pick,no);if(!L.length)return'';const w=[...new Set(L.flatMap(x=>x[1]))];return`${L.slice(0,3).map(x=>pname(x[0])).join('、')}${L.length>3?` 等 ${L.length} 省`:''}旁邊就有${w.slice(0,3).map(nm).join('、')}${w.length>3?'等國':''}的部隊,而且還在作戰:停戰後它們可以馬上進去佔領`}
const pnStayT=l=>l.map(([x,e])=>`${nm(x)}(對${e.map(nm).join('、')})`).join('、');
/* 條件對 x 有多苛刻(付出減得到,1 = 1% 勝利點,不封頂) */
function pnCost(x,y,bl,kind,pick){const X=new Set(pnSide(x)),rv=pnRevOf(X,bl),vx=pnVP(x),vy=pnVP(y);bl=pnReal(x,y,bl,kind,pick);let c=rv.reduce((s,r)=>s+r.v/vx+PN.REV/100,0);for(const L of bl){const k=pnKeeps(L,kind,pick);if(X.has(L.o)){if(k)c+=L.v/vx}else c+=(k?-1:1)*L.v/vy}return c*100}
/* 被拒絕後 PN.GAP 天內,同樣或更苛刻的條件不能再提;比上次至少寬 PN.SOFT 就可以馬上提(玩家與電腦相同)。回傳還要等幾天 */
/* 對方目前佔著 a 這邊多少地(% 勝利點)。被拒絕以後才被多佔走的地,不算 a 讓步(0.55,玩家與電腦相同)。CAPT=oldgap 關閉 */
function pnHeld(a,b){const A=new Set(pnSide(a)),v=pnVP(a);let r=0;for(const L of pnBlocks(a,b))if(A.has(L.o))r+=L.v/v;return r*100}
function pnWait(a,b,cost,kind){const d=pnS().no[pnNK(a,b)];if(!d)return 0;const w=PN.GAP-(S.day-d[0]);if(w>0&&kind==='keep'&&d[2]!=null&&window.CAPT!=='oldgap')cost+=Math.max(0,pnHeld(a,b)-d[2]);return w>0&&cost>d[1]-PN.SOFT?w:0}
const pnRefuse=(a,b,cost)=>{pnS().no[pnNK(a,b)]=[S.day,+cost.toFixed(1),+pnHeld(a,b).toFixed(1)]};
// 執行:a 是提議的一方
/* 我國單獨停戰時,留下來繼續打的盟友裡最大的一國(大國優先,再看勝利點):[盟友, 它最大的敵國] */
function pnStayTop(me,t,no){if(pnIn(me))return null;const L=pnStay(me,t,no).filter(([x])=>!(N_(x).over===me||N_(me).over===x)).sort((p,q)=>!!N_(q[0]).major-!!N_(p[0]).major||N_(q[0]).vpOwn-N_(p[0]).vpOwn||(p[0]<q[0]?-1:1));if(!L.length)return null;const [x,E]=L[0];return[x,E.slice().sort((p,q)=>!!N_(q).major-!!N_(p).major||N_(q).vpOwn-N_(p).vpOwn||(p<q?-1:1))[0]]}
/* 盟友那一邊的兵力是敵國那一邊的幾倍:現在,和我國(連同跟著停戰的附屬國)退出以後 */
function pnStayPow(me,t,x,e){const C={},A=pnForce(x,e,C),B=Math.max(1,pnForce(e,x,C));let m=0;for(const z of pnSide(me))if(z!==x&&atWar(z,e)&&allied(z,x))m+=C[z]||0;return[A/B,Math.max(0,A-m)/B]}
const pnPct=f=>f>=10?`${Math.round(f)} 倍`:`${Math.max(1,Math.round(f*100))}%`;
function pnStayWhy(me,t,no){const s=pnStayTop(me,t,no);if(!s)return '';const [x,e]=s,[f0,f1]=pnStayPow(me,t,x,e);return f1<f0-.005?`少了我國,${nm(x)}這一邊的兵力從${nm(e)}那一邊的 ${pnPct(f0)} 降到 ${pnPct(f1)},會更想自己停戰`:''}
/* 簽字以後,那個盟友發來的電報:照它當時的處境說話。只有文字,沒有加減分;同一個盟友半年最多一封 */
const WIRE={home:(c,q)=>`你們停戰的消息,是和${c}的戰報一起送到的。${q?'你們那邊今晚可以開燈了。我們還不行。':'這裡的燈,今晚還是不能開。'}`,
  weak:()=>'參謀今天早上把地圖上你們的旗子拔下來了。剩下的旗子不夠插滿整條線,他在地圖前面站了很久。',
  even:()=>'民眾在報紙上讀到了你們停戰的消息。他們問我,我們還要打多久。我還沒有答案。',
  strong:()=>'我們會繼續打下去。只是拍勝利那張照片的時候,本來有一個位置是留給你們的。'};
function pnWire(me,x,e){if(!alive(x)||!alive(e)||!atWar(x,e)||N_(me).ai)return;const p=pnS(),W=p.wire=p.wire||{};if(W[x]!=null&&S.day-W[x]<180)return;W[x]=S.day;
  let c=-1;for(let i=0;i<NL;i++)if(P[i].tag===x&&!colonial(x,i)&&S.prov[i].o===x&&atWar(x,S.prov[i].c)&&(c<0||PV[i]>PV[c]))c=i;const C={},f=pnForce(x,e,C)/Math.max(1,pnForce(e,x,C)),k=c>=0?'home':f<.8?'weak':f>1.25?'strong':'even';
  const h=`${nm(x)}的電報`,t=`「${WIRE[k](c>=0?pname(c):'',!N_(me).war.length)}」\n\n${nm(x)}還在和${nm(e)}交戰。${c>=0?`${pname(c)}在${nm(S.prov[c].c)}手上。`:''}${nm(x)}這一邊的兵力,現在是${nm(e)}那一邊的 ${pnPct(f)}。`;ask(me,h,t,[['收下電報',()=>{}]],0);if(typeof mailAdd==='function')mailAdd(x,h,t)}
function pnDo(a,b,kind,pick,bl0,name){const hu=[a,b].find(z=>z===S.player&&N_(z)&&!N_(z).ai),sv=hu?pnStayTop(hu,hu===a?b:a,pnNo(a,b,bl0||pnBlocks(a,b),kind,pick)):null;pnDo0(a,b,kind,pick,bl0,name);if(sv)pnWire(hu,sv[0],sv[1])}
function pnDo0(a,b,kind,pick,bl0,name){/* name:條件的名稱(重慶和談「以黃河為界」) */const bl1=bl0||pnBlocks(a,b),no=pnNo(a,b,bl1,kind,pick),bl=bl1.filter(L=>!no.has(L.o)&&!no.has(L.c)),A=pnSide(a).filter(x=>!no.has(x)),B=pnSide(b).filter(x=>!no.has(x)),out=[],lv=[[a,b],[b,a]].filter(([x,y])=>pnLeaves(x,y)).map(x=>x[0]);
  const pals=S.player?[a,b].filter(x=>x!==S.player&&allied(S.player,x)):[];let back=0;const got={};
  for(const L of bl){const k=pnKeeps(L,kind,pick);if(k)(got[L.c]=got[L.c]||[]).push(L.n);
    for(const i of L.ps){const q=S.prov[i];if(q.o!==L.o||q.c!==(L.cd?L.o:L.c))continue;if(L.cd)q.c=L.c;delete q.hs;delete q.adm;if(k){q.o=q.c;q.trt=S.day}else{const by=q.c;q.c=q.o;back++;/* 部隊由下面的 nearSweep 撤到最近、還有補給空位的省份;原本一律先送回首都,不管補給上限(CAPT=oldev) */if(typeof window!=='undefined'&&window.CAPT==='oldev')confEvict(i,by)}}}
  for(const x in got)out.push(`${nm(x)}得到${got[x].join('、')}`);if(back)out.push(`${back} 個佔領的省份歸還原本的國家`);
  for(const x of A)for(const y of B)if(alive(x)&&alive(y)&&atWar(x,y)){makePeace(x,y,false,true);if(S.ctb){if(typeof bondKeep==='function'){bondKeep(x,[y]);bondKeep(y,[x])}if(S.ctb[x])delete S.ctb[x][y];if(S.ctb[y])delete S.ctb[y][x]}}
  for(const x of lv)if(alive(x)&&N_(x).fac){const f=S.fac[N_(x).fac].n;leaveFaction(x,false,true);N_(x).exitD=S.day;out.push(`${nm(x)}單獨談和,退出${f}`)}
  /* 不簽字的地方勢力:退出統一戰線,自己繼續打 */for(const x of no)if(alive(x)&&N_(x).fac){const f=S.fac[N_(x).fac].n;leaveFaction(x,false,true);out.push(`${nm(x)}不接受,退出${f},繼續和${nm(pnSide(a).includes(x)?b:a)}作戰`)}
  /* 要求復國:停戰後才成立,保持中立;各國部隊由下面的 nearSweep 撤走 */if(bl1.rev)for(const r of bl1.rev.L){if(alive(r.t))continue;const set=new Set(r.ps);for(const i of r.ps){const q=S.prov[i];delete q.hs;delete q.adm;delete q.an}
    for(const N of Object.values(S.nations))if((N.cons||[]).some(c=>set.has(c.p)))N.cons=N.cons.filter(c=>!set.has(c.p));reviveNation(r.t,r.ps,null,null,null);out.push(`${nm(r.t)}復國,保持中立`);if(S.player&&[a,b].includes(S.player)&&typeof chron==='function')chron(`${nm(r.t)}依照和約復國。`,'dip')}
  if(bl1.rev)rebuildIndex();nearSweep();S.dirtyMap=true;refreshAll();S.pnN=(S.pnN||0)+1;
  const jf=pnIn(a)&&N_(a).fac&&S.fac[N_(a).fac]?S.fac[N_(a).fac].n:'',msg=`${jf?`${jf}一起和${nm(b)}停戰`:`${nm(a)}與${nm(b)}談和`}(${name||{restore:'各自歸還',keep:'照現在的戰線',pick:'逐塊決定'}[kind]}${cdOf(bl).length?',割讓土地':''})${out.length?':'+out.join(';'):''}。`;
  log(msg,name||[a,b].includes(S.player)||pnIn(S.player)||pals.length?'big':'');if(pals.length)apAlly(msg);else pnCoTell(a,b,A,B,msg)}
/* 不在同一陣營、但打同一個敵人的國家一起停戰:玩家還在打,也要知道(跳視窗並暫停) */
function pnCoTell(a,b,A,B,msg){const me=S.player;if(!me||!alive(me)||A.includes(me)||B.includes(me))return;const y=atWar(me,b)&&A.length>1?b:atWar(me,a)&&B.length>1?a:null;if(!y)return;const w=Object.values(S.nations).filter(X=>X.alive&&X.tag!==me&&atWar(X.tag,y)).map(X=>nm(X.tag));apAlly(`${msg}\n\n我國和${nm(y)}的戰爭還在繼續。${w.length?`還在和${nm(y)}作戰的:${w.slice(0,6).join('、')}${w.length>6?` 等 ${w.length} 國`:''}。`:`現在只剩我國還在和${nm(y)}作戰。`}`)}
// 每週:更新僵持天數;電腦主動提議
function pnTick(){const T={},st=pnS().st,seen={};for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o!==q.c){const k=q.o+'|'+q.c;T[k]=(T[k]||0)+PV[i]}}
  for(const N of Object.values(S.nations))if(N.alive)for(const e of N.war){if(!(N.tag<e)||!alive(e))continue;const k=pnKey(N.tag,e);seen[k]=1;
    const w=(T[e+'|'+N.tag]||0)/Math.max(1,N_(e).vpOwn)-(T[N.tag+'|'+e]||0)/Math.max(1,N.vpOwn);const s=st[k];if(!s||Math.abs(w-s[0])>PN.STW)st[k]=[+w.toFixed(4),S.day]}
  for(const k in st)if(!seen[k])delete st[k]}
const PN_AI=['restore','keep'];
function pnWeekly(){if(!pnOn())return;pnTick();if(S.conf)return;pnJointWeekly();const C={};
  for(const N of Object.values(S.nations)){if(!N.alive||!N.ai||N.over)continue;const x=N.tag;
    for(const y of N.war.slice()){const Y=N_(y);if(!Y||!Y.alive||Y.over||!atWar(x,y)||pnBar(x,y))continue;const hum=!Y.ai;if(!hum&&!(x<y))continue;if(hum&&y!==S.player)continue;/* 向玩家求和:兩次之間至少 PN.MIN 天 */if(hum&&window.CAPT!=='oldgap'){const d=pnS().no[x+'>'+y];if(d&&S.day-d[0]<PN.MIN)continue}
      const bx=pnSum(pnBase(x,y,C));if(bx+PN.GAIN<PN.OK)continue;const by=pnSum(pnBase(y,x,C));if(!hum&&by+PN.GAIN<PN.OK)continue;
      let bl=pnBlocks(x,y),best=null;/* 滅亡的盟友、保證過的國家:分數夠就一起要求復國,不夠再提原本的條件 */const want=(m,o)=>{const L=pnRevList(o,m).filter(r=>pnRevFor(m,r.t));return L.length?[pnBlocks(x,y,{from:o,L})]:[]},V=[...(hum&&pnOnlyOn(x,y)?[]:want(x,y)),...(hum?[]:want(y,x))/* 電腦之間每一對只算一次,兩邊都可以提 */,bl];
      for(const b of V){if(best)break;bl=b;for(const k of PN_AI){const sx=bx+pnSum(pnTerms(x,y,bl,k)),sy=by+pnSum(pnTerms(y,x,bl,k));if(sx<PN.OK||!hum&&sy<PN.OK||hum&&pnWait(x,y,pnCost(y,x,bl,k),k)||hum&&pnOnlyOn(x,y)&&!pnCedes(x,y,bl,k))continue;if(!best||sy>best.sy)best={k,sy}}}
      /* 原本的條件談不成:割地求和 */if(!best){bl=pnBlocks(x,y);const q=cdAI(x,y,bx,by,bl,hum)||(hum?null:cdAI(y,x,by,bx,bl));if(q){best=q;bl=q.bl;S.cdN=(S.cdN||0)+1}}
      if(!best)continue;if(!hum){pnDo(x,y,best.k,null,bl);continue}
      pnRefuse(x,y,pnCost(y,x,bl,best.k))/* 回答之前不重複提 */;pnOffer(x,y,best.k,bl)}}}
/* 玩家拒絕時可以說「除非你們願意讓地,否則不必再來」:之後只有真的讓地的提議才會送來。記開戰日,停戰後再開戰就作廢 */
const pnOnlyK=(x,me)=>S.warStart[pnKey(x,me)]||0;
const pnOnlyOn=(x,me)=>{const o=pnS().only,k=x+'>'+me;return!!(o&&k in o&&atWar(x,me)&&o[k]===pnOnlyK(x,me))};
function pnOnlySet(x,me,on){const p=pnS();p.only=p.only||{};if(on)p.only[x+'>'+me]=pnOnlyK(x,me);else delete p.only[x+'>'+me]}
/* 對方讓地:我方這一邊得到對方的地,而且得到的勝利點比讓出的多 */
function pnCedes(x,me,bl,k){bl=pnReal(x,me,bl,k);const M=new Set(pnSide(me));let get=0,give=0,n=0;for(const L of bl)if(pnKeeps(L,k)){if(M.has(L.o))give+=L.v;else{get+=L.v;n+=L.ps.length}}return n>0&&get>=give}
const PN_NAME={restore:'各自歸還:雙方把佔領的土地還給對方',keep:'照現在的戰線:雙方各自留下佔領的土地',pick:'逐塊決定'};
function pnAfter(me,t){const r=[],left=pnLeft(me,t);if(pnLeaves(me,t))r.push(`・我國單獨談和,會退出${S.fac[N_(me).fac].n}`);
  if(left.length)r.push(`・停戰後仍在交戰:${left.slice(0,8).map(nm).join('、')}${left.length>8?` 等 ${left.length} 國`:''}`);
  const st=pnStay(me,t);if(st.length)r.push(`・繼續作戰的盟友:${pnStayT(st)}`);return r}
// 停戰後的得失(以 me 的角度):省份、工廠、資源,以及要撤回的師
function pnGain(me,t,bl,kind,pick){const rv=bl.rev;bl=pnReal(me,t,bl,kind,pick);const X=new Set(pnSide(me)),g={get:null,back:null,give:null,ret:null};let out=0;
  for(const b of bl){const k=pnKeeps(b,kind,pick),mine=X.has(b.o),key=mine?(k?'give':'back'):(k?'get':'ret');const z=g[key]=g[key]||{n:0,mil:0,civ:0,dock:0,rs:{}};
    for(const i of b.ps){const q=S.prov[i];z.n++;z.mil+=q.mil||0;z.civ+=q.civ||0;z.dock+=q.dock||0;if(PR[i])for(const r in PR[i])z.rs[r]=(z.rs[r]||0)+PR[i][r]}
    if(!X.has(k?b.c:b.o)){const ps=new Set(b.ps);for(const u of S.units)if(u.tag===me&&!u.sea&&ps.has(u.p))out++}}
  if(rv){const ps=new Set(rv.L.flatMap(r=>r.ps));for(const u of S.units)if(u.tag===me&&!u.sea&&ps.has(u.p))out++}
  return{...g,out}}
/* 我方這一邊的得失,分開寫是我國還是哪個盟友(只有我國時不寫) */
function pnByTag(me,bl,kind,pick,t){if(t)bl=pnReal(me,t,bl,kind,pick);const X=new Set(pnSide(me)),g={};for(const b of bl){const k=pnKeeps(b,kind,pick),mine=X.has(b.o),key=mine?(k?'give':'back'):(k?'get':'ret'),t=mine?b.o:b.c;const z=g[key]=g[key]||{};z[t]=(z[t]||0)+b.ps.length}return g}
const pnTagL=(me,z)=>Object.entries(z||{}).sort((a,b)=>(b[0]===me)-(a[0]===me)||b[1]-a[1]);
const pnTagTxt=(me,z)=>{const L=pnTagL(me,z);if(!L.length||L.length===1&&L[0][0]===me)return '';return `其中${L.slice(0,4).map(([t,n])=>`${t===me?'我國':nm(t)} ${n} 省`).join('、')}${L.length>4?`、其他 ${L.length-4} 國 ${L.slice(4).reduce((s,x)=>s+x[1],0)} 省`:''}`};
const pnGainText=z=>[`${z.n} 省`,z.mil?`軍工廠 ${z.mil}`:'',z.civ?`民用工廠 ${z.civ}`:'',z.dock?`造船廠 ${z.dock}`:'',...Object.entries(z.rs).filter(x=>x[1]>=.5).map(([k,v])=>`${RES[k]} ${Math.round(v)}`)].filter(Boolean).join('、');
/* t 投降時,這個省份不進和會、直接還給原主(原主還在、沒有和佔領國交戰、不是 t 的盟友);main = 主要戰勝國。投降結算和談和視窗的預告用同一條規則 */
function confBackTo(t,i,main){const q=S.prov[i],X=P[i].tag;return q.o===t&&X&&X!==t&&alive(X)&&!atWar(X,q.c===t?main:q.c)&&X!==main&&!allied(X,t)?X:null}
/* 談和視窗的預告:現在不談、打到對方投降的話,哪些省份會直接還給原主(以我國是主要戰勝國計算) */
function pnBackTxt(me,t){const by={};for(let i=0;i<NL;i++){const X=confBackTo(t,i,me);if(X)(by[X]=by[X]||[]).push(i)}
  return Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([X,ps])=>{const n=ps.filter(i=>S.prov[i].c===me).length;ps.sort((a,b)=>PV[b]-PV[a]);return `${nm(X)} ${ps.length} 省(${ps.slice(0,4).map(pname).join('、')}${ps.length>4?' 等':''}${n?`;我國現在佔著 ${n} 省`:''})`}).join('、')}
function pnOffer(x,me,k,bl0,J){const jn=J?S.fac[J.f].n:'',W=f=>()=>pnJ(J,f),J2=!J&&pnJoint(me,x);const bl=bl0||pnBlocks(x,me);
  const ev=evSay(x,me,pnReal(x,me,bl,k),k),text=`${nm(x)}派來使者,提議${J?`${jn}(${J.L.map(nm).join('、')})一起和我國`:''}停戰。\n「${ev.say}」\n\n${ev.prev}\n${PN_NAME[k]}${cdOf(bl).length?`\n割地求和:${cdTxt(bl)}。`:''}${bl.rev?`\n要求復國:${pnRevTxt(bl)}。我國交出這些地方,它們復國並保持中立。${(t=>t?'\n'+t:'')(pnRevWhy(x,bl))}`:''}`,foot=`拒絕的話,${PN.GAP} 天內${nm(x)}不能再提同樣或更苛刻的條件,但可能改提別的條件:${nm(x)}離投降越近、和盟友剩下的兵力越少,就越願意談;但我們佔的地越多,照現在的戰線停戰對它越吃虧,可能只肯各自歸還。你也可以拒絕後,到外交頁提出自己的條件。\n選「除非你們願意讓地」的話,${nm(x)}要把我國(含一起停戰的盟友)佔到的地讓出來,而且不比我們讓出的少,才會再派使者;可以在外交頁取消。`+(b=>b?`\n繼續打到${nm(x)}投降的話,這些省份不會在和會拍賣,會直接還給原主:${b}。${/我國現在佔著/.test(b)?'我國佔著的想留下,就要在談和時談。':''}`:'')(pnBackTxt(me,x));
  const opts=[['接受',W(()=>{if(alive(x)&&alive(me)&&atWar(x,me))pnDo(x,me,k,null,bl)})],...(typeof window!=='undefined'&&window.pnDialog&&!pnWhy(me,x)?[['提出我們的條件',()=>window.pnDialog(x,()=>{if(alive(x)&&alive(me)&&atWar(x,me))show()})]]:[]),...(J2&&window.pnDialog&&!pnWhy(me,x)?[['和盟友一起談',()=>window.pnDialog(x,()=>{if(alive(x)&&alive(me)&&atWar(x,me))show()},J2)]]:[]),['拒絕',W(()=>{pnRefuse(x,me,pnCost(me,x,bl,k));log(`我國拒絕了${nm(x)}的和談提議。`)})],
    ['除非你們願意讓地,否則不必再來',W(()=>{pnRefuse(x,me,pnCost(me,x,bl,k));pnOnlySet(x,me,true);log(`我國拒絕了${nm(x)}的和談提議,並告訴使者:除非願意讓地,否則不必再來。`)})]];
  /* 「提出我們的條件」沒談成:回到原本的提議,不算拒絕 */const show=W(()=>{if(typeof window!=='undefined'&&window.pnView&&window.showEvent)showEvent(x,`${nm(x)}提議和談`,text,opts,window.pnView(me,x,bl,k,foot,J||1));else ask(me,`${nm(x)}提議和談`,text+'\n\n'+foot,opts,1)});show()}
// 中止談判:雙方在 days 天內都不能和談(陶德曼調停的「不以國民政府為對手」)。回傳還剩幾天
const pnBar=(a,b)=>Math.max(cpxShut(a,b),telShut(a,b),((pnS().bar||{})[pnKey(a,b)]||0)-S.day);
const pnShut=(a,b,days)=>{const p=pnS();(p.bar=p.bar||{})[pnKey(a,b)]=S.day+days};
// 玩家提議前擋下的原因
function pnWhy(me,t){const T=N_(t),M=N_(me);if(T.over&&alive(T.over)&&atWar(me,T.over))return `${nm(t)}是${nm(T.over)}的附屬國,要和${nm(T.over)}談。`;
  {const a=cpxShut(me,me),b=cpxShut(t,t);if(a||b)return `${a>=b?'我國':nm(t)}正在「這裡也是首都」期間,還要 ${Math.max(a,b)} 天才能談和。`}{const d=telShut(me,t);if(d)return `說好一起打的國家還在作戰,還要 ${d} 天才能單獨談和。`}{const w=pnBar(me,t);if(w)return `和${nm(t)}的談判已經中止,還要 ${w} 天才能再談。`}
  if(M.over&&alive(M.over)&&atWar(M.over,t))return `我國是${nm(M.over)}的附屬國,要由${nm(M.over)}談和。`;if(S.conf)return '和平會議進行中,結束後再提。';
  return ''}
// ---------- 陶德曼調停(0.46):德國替日本傳話,中國用同一套分數回答。談成才有代價,談不成就不影響戰局。CAPT=oldtr 關閉 ----------
// 第一步 1937/11 起:日本選原條件(各自歸還)/ 加重條件(照現在的戰線)/ 中止談判。沒談成 → 第二步:南京失守,或最晚 1938/1/16,只能提加重條件或中止
const TR={OK:15/* 原條件:中國加 15 分 */,SOFT:[-.05,-.03]/* 原條件談成:日本戰爭支持、穩定度 */,BAR:365,YES:[-.2,-.1]/* 中國接受:戰爭支持、穩定度 */,WAR:60/* 開戰滿幾天才傳話 */,GAP:30/* 兩步至少隔幾天 */};
/* 提條件、被拒絕、中止談判都不加減:原本日本戰爭支持先 −5% 再 +5%,中間會回升,結果倒賺,模擬 10 個種子中國全部變弱 */const trOK=()=>pnOn()&&window.CAPT!=='oldtr'&&alive('JAP')&&alive('CHI')&&atWar('JAP','CHI')&&!N_('JAP').over&&!N_('CHI').over&&alive('GER')&&!atWar('GER','JAP')&&!atWar('GER','CHI')&&!S.conf;
const trPct=v=>`${v<0?'−':'+'}${Math.abs(Math.round(v*100))}%`;
const trKey=()=>['JAP','CHI'].includes(S.player);
const trScore=k=>pnScore('CHI','JAP',pnBlocks('JAP','CHI'),k).tot+(k==='restore'?TR.OK:0);
function trShut(){pnShut('JAP','CHI',TR.BAR);S.pn.tr='end';
  log(`日本發表聲明:「不以國民政府為對手」。陶德曼調停結束,日本與${nm('CHI')}一年內不能和談。`,trKey()?'big':'')}
function trOffer(k){const J=N_('JAP'),C=N_('CHI');
  const bl=pnBlocks('JAP','CHI'),yes=()=>{if(!atWar('JAP','CHI'))return;S.pn.tr='peace';if(k==='restore'){FX.ws(J,TR.SOFT[0]);FX.stab(J,TR.SOFT[1])}FX.ws(C,TR.YES[0]);FX.stab(C,TR.YES[1]);log(`${nm('CHI')}接受了陶德曼轉達的條件。`,trKey()?'big':'');pnDo('JAP','CHI',k)},
    no=()=>{S.pn.tr='no';S.pn.trD=S.day;pnRefuse('JAP','CHI',pnCost('CHI','JAP',bl,k));log(`${nm('CHI')}拒絕了陶德曼轉達的條件,戰爭繼續。`,trKey()?'big':'')};
  S.pn.tr='wait';if(C.ai){trScore(k)>=PN.OK?yes():no();return}
  const text=`德國大使陶德曼帶來東京的條件:${k==='restore'?'日軍撤回原本的防線':'日軍留在現在的位置'},代價是我們停止抗日。他勸我們:「現在談,比以後談好。」\n\n・接受:立刻停戰。穩定度 ${trPct(TR.YES[1])}、戰爭支持 ${trPct(TR.YES[0])}\n・拒絕:繼續抗戰`;
  const opts=[['接受',yes],['拒絕',no]];if(window.pnView&&window.showEvent)showEvent('GER','陶德曼來訪',text,opts,window.pnView('CHI','JAP',bl,k,'停戰後,日本以後仍然可能再次開戰。',null,`穩定度 ${trPct(TR.YES[1])}、戰爭支持 ${trPct(TR.YES[0])}`));else ask('CHI','陶德曼來訪',text,opts,1)}
const trHint=ks=>`\n\n${nm('CHI')}現在的考慮(滿 ${PN.OK} 分才會答應):${ks.map(k=>`${k==='restore'?'原條件':'加重條件'} ${trScore(k)} 分`.replace('-','−')).join('、')}`;
EXP_EVENTS.push(
 {id:'traut1',d:[1937,11,5],cond:trOK,x:{early:[1937,11,5],trig:()=>S.day-(S.warStart[pnKey('JAP','CHI')]||0)>=TR.WAR,lapse:()=>S.day>dayOf(1938,6,30)},run(){
   if(pnBar('JAP','CHI'))return;ask('JAP','陶德曼的來電',`德國大使陶德曼願意替我們向${N_('CHI').capital===provByCity('南京')?'南京':'中國政府'}傳話。參謀本部想早點收手,陸軍省卻說勝利就在眼前。我們要開出什麼條件?\n\n・照原條件談:雙方歸還佔領的地。談成的話,戰爭支持 ${trPct(TR.SOFT[0])}、穩定度 ${trPct(TR.SOFT[1])}\n・加重條件:雙方各自留下佔到的地\n・中止談判:雙方一年內不能和談`+(N_('JAP').ai?'':trHint(['restore','keep'])),
     [['照原條件談',()=>trOffer('restore')],['加重條件',()=>trOffer('keep')],['中止談判',trShut]],0)}},
 {id:'traut2',d:[1937,12,13],cond:()=>trOK()&&S.pn&&S.pn.tr==='no',x:{early:[1937,11,5],trig:()=>S.day-S.pn.trD>=TR.GAP&&(S.day>=dayOf(1938,1,16)||!chronCtl(provByCity('南京'),'CHI')),lapse:()=>!!(S.pn&&['end','peace'].includes(S.pn.tr))||S.day>dayOf(1938,12,31)},run(){
   ask('JAP','不以國民政府為對手',`中國方面沒有接受條件。${N_('JAP').leader?`${N_('JAP').leader}準備`:'內閣準備'}發表聲明,關上談判的大門。\n\n・再談一次:只能提加重條件,雙方各自留下佔到的地\n・中止談判:雙方一年內不能和談`+(N_('JAP').ai?'':trHint(['keep'])),
     [['再談一次',()=>trOffer('keep')],['中止談判',trShut]],1)}});
