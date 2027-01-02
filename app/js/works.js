// 大工程(戰後的世界第二塊):水壩、鐵路、學校和醫院、跨國鐵路。投入閒著的民用工廠,一次一項。所有國家同一條規則。設計:docs/待辦.md「大工程」。CAPT=noworks 關閉
'use strict';
/* PP 每項政治點數;W 工程量(座天);F 可以投入的座數;DAM_SL、DAM_ST 水壩的建築格與鋼鐵;CAP 鐵路沿線補給上限;SPD 行軍;LEN 一條鐵路最多幾省;SCH 學校最多幾次;XINV、XMAX 跨國鐵路的意願、穩定度最多算幾條 */
const BW={PP:50,W:9000,F:[30,60,90],DAM_SL:2,DAM_ST:4,CAP:3,SPD:.15,LEN:8,VP:3,SCH:2,XINV:15,XMAX:3,AIPP:150};
const wkOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='noworks');
Object.assign(SPIRITS,{
  bw_school:{n:'學校和醫院',d:'新的門把還沒有人摸亮。',m:{stab:.03,mpm:.05}},
  bw_x:{n:'通車的邊境',d:'時刻表印成兩種文字,誤點只有一種。',m:{stab:.01}}});
const BW_N={dam:'水壩',rail:'鐵路',school:'學校和醫院',x:'跨國鐵路'};
/* 完工的信(遊戲寫的,不是史料原文) */
const BW_T={
  dam:['開閘那天,下游的人站在橋上等水來。等了很久,有人說,原來水也會遲到。','晚上第一次亮燈,有人把燈關掉,又打開,想確定不是碰巧。','參觀的學生問,水會不會用完。工程師說不會。他後來又多想了一下。'],
  rail:['第一班車準時到站。站長很緊張,把歡迎詞唸給了行李員聽。','有人買了票,坐到下一站,又坐回來。他說他沒有要去哪裡。','路邊的牛第一天看火車,第二天就不看了。'],
  school:['醫院第一天只來了一個人,他說沒有不舒服,想看看裡面長什麼樣子。','開學那天,老師點名點了兩次。第二次是因為她喜歡聽大家回答。','護士在牆上畫了量身高的線。第一個來量的是工頭。'],
  x:['兩邊的工人在中間碰頭,發現差了一個手掌寬。大家看了一會兒,決定吃完午餐再說。','第一班車過邊境的時候停了五分鐘。查票的人和對面查票的人交換了香菸。','車上的廣播說兩種語言。兩種都說,請不要把頭伸出窗外。']};
function bwSay(k){const U=S.bwU=S.bwU||{},u=U[k]=U[k]||[];let A=BW_T[k].map((_,i)=>i).filter(i=>!u.includes(i));if(!A.length){u.length=0;A=BW_T[k].map((_,i)=>i)}A=seenLess(A,z=>BW_T[k][z]);const i=A[Math.floor(rh('bw'+k,S.day)*A.length)];u.push(i);seenAdd(BW_T[k][i]);return BW_T[k][i]}
/* ---------- 可以蓋在哪裡 ---------- */
const bwMine=(t,i)=>i<NL&&S.prov[i].c===t&&S.prov[i].o===t;
const bwCities=t=>{const L=[];for(let i=0;i<NL;i++)if(bwMine(t,i)&&PV[i]>=BW.VP)L.push(i);return L.sort((a,b)=>PV[b]-PV[a]||a-b)};
const bwDams=t=>{const L=[];for(let i=0;i<NL;i++)if(bwMine(t,i)&&!S.prov[i].dam)L.push(i);return L.sort((a,b)=>PV[b]-PV[a]||a-b)};
/* 兩座城市之間走本國領土的最短路線;走不通、太長,或沿線有一半以上已經有鐵路時不能蓋 */
function bwPath(t,a,b){if(a===b||!bwMine(t,a)||!bwMine(t,b))return null;const d=bfsHops(t,[b],i=>bwMine(t,i));if(d[a]<0||d[a]+1>BW.LEN)return null;const L=[a];let x=a;while(x!==b){let n=-1;for(const y of NB[x])if(y<NL&&d[y]===d[x]-1&&(n<0||PV[y]>PV[n]))n=y;if(n<0)return null;L.push(n);x=n}return L}
const bwRailOK=L=>!!L&&L.filter(i=>!S.prov[i].rl).length*2>L.length;
/* 跨國鐵路:接壤、雙方和平、不是附屬關係以外的限制;記在 S.bwx=[{a,b,ps}] */
const bwXHas=(a,b)=>(S.bwx||[]).some(x=>x.a===a&&x.b===b||x.a===b&&x.b===a);
function bwXList(t){return Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&!X.war.length&&!bwXHas(t,X.tag)&&borders(t,X.tag)).map(X=>X.tag)}
function bwXPs(a,b){const s=new Set();for(let i=0;i<NL;i++){if(S.prov[i].c!==a)continue;for(const q of NB[i])if(q<NL&&S.prov[q].c===b){s.add(i);s.add(q)}}return[...s]}
/* ---------- 效果 ---------- */
let _bwK=null,_bwM=null;/* 跨國鐵路沿線的省份;S 或清單換了才重算 */
function bwXAt(p){const L=S.bwx;if(!L||!L.length)return false;const k=L.length+'|'+L.map(x=>x.a+x.b+x.d).join();if(_bwK!==k){_bwK=k;_bwM=new Set(L.flatMap(x=>x.ps))}return _bwM.has(p)}
const bwCap=p=>wkOn()&&(S.prov[p]&&S.prov[p].rl||bwXAt(p))?BW.CAP:0;
const bwSpd=(u,nx)=>wkOn()&&S.prov[u.p].rl&&S.prov[nx]&&S.prov[nx].rl&&S.prov[nx].c===u.tag?1+BW.SPD:1;
function bwSteel(N){if(!wkOn())return 0;let n=0;for(let i=0;i<NL;i++)if(S.prov[i].dam&&S.prov[i].c===N.tag)n++;return n*BW.DAM_ST}
/* 工程占用的工廠:交戰中停工,工廠還給建造 */
const bwUse=(N,all)=>wkOn()&&N.bw&&!N.war.length?Math.max(0,Math.min(N.bw.f,all)):0;
function bwInv(t,f){if(!wkOn())return[];for(const x of S.bwx||[]){const m=x.a===t?x.b:x.b===t?x.a:null;if(m&&f.m.includes(m))return[[`和${nm(m)}通了鐵路`,BW.XINV]]}return[]}
function bwXSync(t){const N=N_(t),n=Math.min(BW.XMAX,(S.bwx||[]).filter(x=>x.a===t||x.b===t).length),s=(N.spirits||[]).find(x=>x.id==='bw_x');if(!n){if(s)removeSpirit(N,'bw_x','鐵路不通了');return}if(!s)addSpirit(N,'bw_x',0,n);else if(s.lv!==n){s.lv=n;N._m=null}}
/* ---------- 開工與完工 ---------- */
const bwAll=N=>consCiv(N)+bwUse(N,1e9);/* 沒有工程時能用的座數 */
/* 還沒開放的原因(和戰後國策同一條規則) */function bwShut(N){if(postOpen(N))return '';if(N.war.length)return '交戰中,沒有任何戰爭滿 '+POST_PEACE+' 天才能開工';const d=postLastWar(N);return d==null?`我國還沒打過仗,要到 ${POST_YEAR} 年才能開工`:S.day-d<POST_PEACE?`停戰才 ${S.day-d} 天,滿 ${POST_PEACE} 天才能開工`:''}
function bwWhy(N,k,a,b){if(!wkOn()||!postOpen(N))return bwShut(N)||'現在不能開工';if(N.bw)return '一次只能做一項';if((N.pp||0)<BW.PP)return `政治點數不足(要 ${BW.PP})`;if(consCiv(N)<BW.F[0])return `可投入建造的民用工廠不到 ${BW.F[0]} 座`;
  if(k==='dam')return bwMine(N.tag,a)&&!S.prov[a].dam?'':'這一省不能蓋水壩';if(k==='rail'){const L=bwPath(N.tag,a,b);return !L?`兩座城市要由本國領土相連,而且不超過 ${BW.LEN} 省`:bwRailOK(L)?'':'這一段大部分已經有鐵路'}
  if(k==='school'){const s=(N.spirits||[]).find(x=>x.id==='bw_school');return s&&s.lv>=BW.SCH?`已經做過 ${BW.SCH} 次`:''}return bwXList(N.tag).includes(a)?'':'要和我國接壤、沒有交戰,而且還沒有通車'}
const bwName=w=>w.k==='dam'?`${pname(w.a)}的水壩`:w.k==='rail'?`${pname(w.a)}到${pname(w.b)}的鐵路`:w.k==='x'?`通往${nm(w.a)}的鐵路`:'學校和醫院';
function bwStart(N,k,f,a,b){const w=bwWhy(N,k,a,b);if(w)return{ok:false,why:w};if(!BW.F.includes(f)||consCiv(N)<f)return{ok:false,why:`可投入的民用工廠不到 ${f} 座`};N.pp-=BW.PP;N.bw={k,a:a??null,b:b??null,f,left:BW.W,d:S.day};if(k==='rail')N.bw.ps=bwPath(N.tag,a,b);if(N.tag===S.player)log(`${bwName(N.bw)}開工,投入 ${f} 座民用工廠,約 ${Math.ceil(BW.W/f)} 天。`,'good');return{ok:true}}
function bwCancel(N,why){const w=N.bw;if(!w)return;delete N.bw;N.pp=(N.pp||0)+BW.PP;if(N.tag===S.player)log(`${why},工程取消,退回 ${BW.PP} 政治點數。`,'warn')}
/* 還能不能繼續:地方不在我國手上、對方不在了或成了敵人就取消 */
function bwLost(N,w){if(w.k==='dam')return bwMine(N.tag,w.a)?'':`${pname(w.a)}已經不在我國手上`;if(w.k==='rail'){const i=w.ps.find(i=>!bwMine(N.tag,i));return i==null?'':`${pname(i)}已經不在我國手上`}if(w.k==='x')return !alive(w.a)?`${(NATION_DEF[w.a]||[w.a])[0]}已經不存在`:!borders(N.tag,w.a)?`我國和${nm(w.a)}不再接壤`:'';return ''}
function bwDone(N){const w=N.bw,me=N.tag===S.player,nmw=bwName(w);delete N.bw;let m='',city=w.a;
  if(w.k==='dam'){const q=S.prov[w.a];q.dam=1;q.damD=S.day;q.sl+=BW.DAM_SL;m=`${nmw}完工。建築格 +${BW.DAM_SL},每天鋼鐵 +${BW.DAM_ST}。`}
  else if(w.k==='rail'){for(const i of w.ps)S.prov[i].rl=1;m=`${nmw}通車。沿線 ${w.ps.length} 省補給上限 +${BW.CAP},本國部隊行軍 +${BW.SPD*100}%。`}
  else if(w.k==='school'){const s=(N.spirits||[]).find(x=>x.id==='bw_school');if(s){s.lv++;N._m=null}else addSpirit(N,'bw_school',0,1);city=N.capital;m='學校和醫院完工。穩定度 +3%,每月人力 +5%。'}
  else{(S.bwx=S.bwx||[]).push({a:N.tag,b:w.a,ps:bwXPs(N.tag,w.a),d:S.day});bwXSync(N.tag);bwXSync(w.a);m=`${nmw}通車。兩國穩定度 +1%,邊境兩側補給上限 +${BW.CAP},${nm(w.a)}的加入意願 +${BW.XINV}。`;if(w.a===S.player)log(`${nm(N.tag)}和我國之間的鐵路通車了。兩國穩定度 +1%,邊境兩側補給上限 +${BW.CAP}。`,'good')}
  if(me){log(m,'good');if(typeof chron==='function')chron(m,'dip');if(typeof mailAdd==='function'){const h=`${w.k==='x'?'邊境':pname(city)}來信`,x=w.k!=='x'&&pname(city)==='南京'?`${BW_N[w.k]}今天完工。`:bwSay(w.k);mailAdd(N.tag,h,x,m);if(window.ltrShow)window.ltrShow(N.tag,h,`${x}\n\n(${m})`)}}refreshAll()}
/* 電腦:有三分之一以上的工廠閒著、點數夠、沒有大國在交戰(postOpen)才做;先做最缺的 */
function bwAi(N){if(N.bw||(N.pp||0)<BW.AIPP||!postOpen(N))return;const id=idleCiv(N),c=consCiv(N);if(id<BW.F[0]||id*3<c)return;const f=BW.F.filter(x=>x<=id).pop(),t=N.tag;
  const own=[];for(let i=0;i<NL;i++)if(bwMine(t,i))own.push(i);const free=own.reduce((s,i)=>s+Math.max(0,S.prov[i].sl-S.prov[i].civ-S.prov[i].mil-S.prov[i].dock),0);const s=(N.spirits||[]).find(x=>x.id==='bw_school'),C=[];
  if(!s||s.lv<BW.SCH)C.push([1-(N.stab||0),'school']);const D=bwDams(t);if(D.length)C.push([free<=own.length*.1?.6:.15,'dam',D[0]]);
  const X=bwXList(t).filter(x=>!allied(t,x)&&planTarget(N)!==x&&N_(x).ideo===N.ideo);if(X.length)C.push([.45,'x',X.sort((a,b)=>N_(b).vpOwn-N_(a).vpOwn)[0]]);
  const L=bwCities(t).slice(0,6);let r=null;for(let i=1;i<L.length&&!r;i++)if(bwRailOK(bwPath(t,L[0],L[i])))r=[.3,'rail',L[0],L[i]];if(r)C.push(r);
  if(!C.length)return;C.sort((a,b)=>b[0]-a[0]);bwStart(N,C[0][1],f,C[0][2],C[0][3])}
function bwDay(){if(!wkOn())return;
  if(S.bwx&&S.bwx.length){const cut=S.bwx.filter(x=>!alive(x.a)||!alive(x.b)||atWar(x.a,x.b));if(cut.length){S.bwx=S.bwx.filter(x=>!cut.includes(x));for(const x of cut)for(const t of[x.a,x.b])if(alive(t)){bwXSync(t);if(t===S.player){const o=x.a===t?x.b:x.a;log(`通往${alive(o)?nm(o):(NATION_DEF[o]||[o])[0]}的鐵路中斷了。`,'warn')}}}}
  const m1=dateOf(S.day).d===1;for(const N of Object.values(S.nations)){if(!N.alive)continue;const w=N.bw;if(w){const x=N.war.length?'':bwLost(N,w);if(x)bwCancel(N,x);else if(!N.war.length){w.left-=bwUse(N,bwAll(N));if(w.left<=0)bwDone(N)}}else if(m1&&N.ai)bwAi(N)}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{bwDay()}catch(e){if(!window._bwErr){window._bwErr=1;console.error(e)}}return r}}
/* ---------- 建造頁與視窗 ---------- */
const bwEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function bwHTML(){const N=N_(S.player);if(!N||!wkOn())return '';const w=N.bw;if(w){const u=bwUse(N,bwAll(N));return `<h2>大工程</h2><div class="row small"><span class="grow"><b>${bwEsc(bwName(w))}</b> <span class="mut">完成 ${Math.floor((1-w.left/BW.W)*100)}% · ${N.war.length?'交戰中暫停,和平後接著做':`投入 ${u} 座,還要約 ${u?Math.ceil(w.left/u):'—'} 天`}</span></span><button class="sm ghost" data-act="bwcancel">取消</button></div>`}
  if(window.CAPT==='oldpost')return '';const y=bwShut(N)?bwShut(N):consCiv(N)<BW.F[0]?`可投入建造的民用工廠要有 ${BW.F[0]} 座`:N.pp<BW.PP?`要 ${BW.PP} 政治點數`:'';return `<h2>大工程</h2><p class="small mut">投入閒著的民用工廠,蓋水壩、鐵路、學校和醫院。一次一項,${BW.PP} 政治點數。沒有任何戰爭滿 ${POST_PEACE} 天就能開工;沒打過仗的國家,${POST_YEAR} 年以後。</p><div class="btns"><button data-act="bw"${y?` disabled title="${y}"`:''}>選擇工程</button></div>${y?`<p class="small mut">現在不能開工:${y}。</p>`:''}`}
function showBw(){const m=document.getElementById('modal'),N=N_(S.player),t=N.tag,D=bwDams(t),C=bwCities(t),X=bwXList(t);let k='dam',f=BW.F.filter(x=>x<=consCiv(N)).pop()||BW.F[0],a=D[0],b=null;
  const ends=x=>C.filter(y=>y!==x&&bwRailOK(bwPath(t,x,y)));const R=C.filter(x=>ends(x).length);const pick=()=>{if(k==='dam')a=D[0];else if(k==='rail'){a=R[0];b=a!=null?ends(a)[0]:null}else if(k==='x')a=X[0];else a=null};
  const opt=(L,v,n)=>L.map(x=>`<option value="${x}"${x===v?' selected':''}>${bwEsc(n(x))}</option>`).join('');
  const txt=()=>k==='dam'?`那一省建築格 +${BW.DAM_SL},每天鋼鐵 +${BW.DAM_ST}。每省一次。`:k==='rail'?`沿線${a!=null&&b!=null&&bwPath(t,a,b)?`(${bwPath(t,a,b).map(pname).join('、')})`:''}補給上限 +${BW.CAP},本國部隊行軍 +${BW.SPD*100}%。`:k==='school'?`穩定度 +3%,每月人力 +5%,永久。最多 ${BW.SCH} 次。`:`兩國穩定度 +1%(最多算 ${BW.XMAX} 條),對方加入意願 +${BW.XINV},邊境兩側補給上限 +${BW.CAP}。和它開戰就失效。`;
  const draw=()=>{const w=bwWhy(N,k,a,b)||(consCiv(N)<f?`可投入的民用工廠不到 ${f} 座`:'');m.innerHTML=`<div class="card act" style="width:min(560px,94vw);padding:16px 20px" role="dialog" aria-modal="true"><h2 style="margin:0 0 8px">大工程</h2><div class="btns">${Object.keys(BW_N).map(x=>`<button class="sm${x===k?' pri':''}" data-bk="${x}">${BW_N[x]}</button>`).join('')}</div>
<p style="line-height:1.6">${bwEsc(txt())}</p>${k==='dam'?`<p>地點 <select data-ba>${opt(D,a,i=>`${pname(i)}(建築格 ${S.prov[i].civ+S.prov[i].mil+S.prov[i].dock}/${S.prov[i].sl})`)}</select></p>`:k==='rail'?(R.length?`<p>從 <select data-ba>${opt(R,a,pname)}</select> 到 <select data-bb>${opt(ends(a),b,pname)}</select></p>`:'<p class="mut">沒有可以相連的城市。</p>'):k==='x'?(X.length?`<p>對方 <select data-ba>${opt(X,a,nm)}</select></p>`:'<p class="mut">沒有可以通車的鄰國。</p>'):''}
<p>投入 ${BW.F.map(x=>`<button class="sm${x===f?' pri':''}" data-bf="${x}"${consCiv(N)<x?' disabled':''}>${x} 座 · ${Math.ceil(BW.W/x)} 天</button>`).join(' ')}</p><p class="small mut">現在可投入 ${consCiv(N)} 座。這些工廠完工前不能蓋別的東西。再開戰就暫停,和平後接著做。</p>${w?`<p class="small" style="color:#e8c27a">${bwEsc(w)}</p>`:''}<div class="btns" style="justify-content:flex-end"><button class="ghost" data-close="1">取消</button><button class="pri" data-bgo="1"${w?' disabled':''}>開工(${BW.PP} 點)</button></div></div>`};
  const close=()=>{m.hidden=true;UI.evOpen=false;m.onclick=null;m.onchange=null;UI.dirty=true;renderPane(true);if(UI.evq.length)nextEvent()};
  draw();m.hidden=false;UI.evOpen=true;
  m.onchange=e=>{const v=e.target.value;if(e.target.closest('[data-ba]')){a=k==='x'?v:+v;if(k==='rail')b=ends(a)[0]??null}else if(e.target.closest('[data-bb]'))b=+v;draw()};
  m.onclick=e=>{const x=e.target.closest('[data-bk]'),y=e.target.closest('[data-bf]');if(x){k=x.dataset.bk;pick();return draw()}if(y){f=+y.dataset.bf;return draw()}if(e.target.closest('[data-close]'))return close();if(e.target.closest('[data-bgo]')){const r=bwStart(N,k,f,a??undefined,b??undefined);close();toast(r.ok?`${bwName(N.bw)}開工了。`:`沒有開工:${r.why}。`,r.ok?'good':'warn')}}}
Object.assign(window,{bwDay,bwStart,bwWhy,bwPath,bwCap,bwSpd,bwSteel,bwUse,bwInv,bwHTML,showBw,bwCancel,bwAi,bwXList});
