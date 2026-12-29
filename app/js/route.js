// 國策路線的提醒(只給玩家看;什麼時候開放、什麼時候收起,規則和電腦都不變)
// 1. 每月 1 日:戰線如果維持現狀,下個月會收起的路線,先提醒
// 2. 路線開放或收起的當天:寫出原因
// 只在「有國策會因此不能選、或變成可以選」時才說;同一條路線的開放、快收起、收起,各自 180 天內只暫停一次;一個月內提醒過會收起的,收起當天不再暫停(戰報照寫)
'use strict';
const RT_CD=180;
/* 路線表:{路線名:{c:路線條件,fs:[國策]}} */
function rtTable(N){const out={};for(const f of focusList(N.tag)){const o=focusOpt(f);if(!o.late||!o.rcond||!o.route)continue;(out[o.route]=out[o.route]||{c:o.rcond,fs:[]}).fs.push(f)}return out}
const rtParts=c=>c.cs&&c.j===',或'?c.cs:[c];
/* 路線收起就不能選的國策:現在條件都到齊,而且不是靠「前一項已經完成」留著的 */
function rtPick(N,R){return R.fs.filter(f=>{const o=focusOpt(f);return !(o.rwent&&o.rwent(N))&&focusAvail(N,f)})}
/* 假設接下來一個月戰線完全不動,下個月的戰況紀錄;算完還原 */
function rtNext(N,fn){const h=N._vh;if(!h||!h.length)return fn();N._vh=h.concat([h[h.length-1]]).slice(-8);try{return fn()}finally{N._vh=h}}
/* 為什麼開放 */
function rtOn(p,N){if(p.k==='good')return'過去半年佔下不少敵人的土地';if(p.k==='still')return'過去半年戰線幾乎沒有動';if(p.k==='home')return'本土有 5% 以上被敵人佔領';return p.on?p.on(N):p.cs?`條件到齊(${p.t})`:p.t}
/* 為什麼收起 */
function rtOff(p,N){const w=warTrend(N)||{gain:0,lost:0};
  if(p.k==='home')return'本土被佔的部分已經不到 5%';
  if(p.k==='good'||p.k==='still'){if(!warDaysWithMajor(N))return'已經沒有和大國交戰';if(homeDanger(N))return'本土有 5% 以上被敵人佔領';if(w.lost>=.05)return'過去半年丟了不少本國領土'}
  if(p.k==='good')return'過去半年沒有再佔下多少土地';
  if(p.k==='still')return w.gain>=.05?'過去半年佔下不少敵人的土地':w.gain<=-.05?'過去半年丟了不少佔領的土地':w.lost<=-.05?'過去半年收復了不少本國領土':'和大國交戰還不滿一年';
  /* 「且」的條件:只寫不再成立的那幾項 */if(p.cs&&p.j===',且'){const L=p.cs.filter(x=>!condOK(x,N));if(L.length)return rtJoin(L.map(x=>rtOff(x,N)))}
  return p.off?p.off(N):`不再符合「${p.t}」`}
const rtQ=fs=>fs.slice(0,3).map(f=>`「${f[1]}」`).join('、')+(fs.length>3?`等 ${fs.length} 項`:'');
function rtJoin(L){return [...new Set(L)].slice(0,2).join(',而且')}
function rtTell(keys,m,bad){log(m,bad?'warn':'good');let p=false;for(const k of keys)if(apOnce('rt'+k,RT_CD))p=true;if(p&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('route',m,false)}
const rtTold=n=>S.apD&&S.apD['rtw:'+n]!=null&&S.day-S.apD['rtw:'+n]<=31;
const rtLead=(now,ps)=>now.some(i=>ps[i].k==='good'||ps[i].adv)?'再一個月沒有進展':'戰況照現在這樣,再過一個月';
function routeTick(N,monthly){if(!S.exp||!N||!N.alive||N.ai||!N.focus||window.CAPT==='oldrtn')return;const T=rtTable(N);const st=N.rtS=N.rtS||{},first=!N.rtSet;N.rtSet=1;const up=[],dn=[];
  for(const n in T){const R=T[n],ps=rtParts(R.c);const now=[];ps.forEach((p,i)=>{if(condOK(p,N))now.push(i)});const was=st[n]||[];st[n]=now;if(first)continue;
    if(now.length&&!was.length){const fs=rtPick(N,R);if(fs.length)up.push([n,now.map(i=>rtOn(ps[i],N)),fs,/* 剛開放,下個月又可能收起:一起說,不另外提醒 */monthly&&!rtNext(N,()=>ps.some(p=>condOK(p,N)))?rtLead(now,ps):''])}
    /* 收起後就看不出哪些國策原本能選:當作路線還開著再算一次 */
    else if(!now.length&&was.length){const c=R.c,f0=c.f;let fs;c.f=()=>true;try{fs=rtPick(N,R)}finally{c.f=f0}if(fs.length)dn.push([n,was.map(i=>rtOff(ps[i],N)),fs])}
    else if(monthly&&now.length){const left=rtNext(N,()=>ps.some(p=>condOK(p,N)));if(left)continue;const fs=rtPick(N,R);if(!fs.length)continue;
      rtTell(['w:'+n],`${rtLead(now,ps)},國策路線「${n}」會收起。想要${rtQ(fs)}的話,現在開始推就不會中斷。`,1)}}
  if(!up.length&&!dn.length)return;
  const a=dn.map(([n,w])=>`國策路線「${n}」收起了,因為${rtJoin(w)}。`),b=up.map(([n,w,fs,s])=>`國策路線「${n}」開放了,因為${rtJoin(w)}。可以選${rtQ(fs)}。${s?`${s}就會收起,想要的現在開始推就不會中斷。`:''}`);
  rtTell([...dn.filter(x=>!rtTold(x[0])).map(x=>'x:'+x[0]),...up.flatMap(x=>x[3]?['o:'+x[0],'w:'+x[0]]:['o:'+x[0]])],[...a,...b].join(''),!up.length)}
