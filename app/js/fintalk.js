// 蘇芬談判(1939 年秋天,歷史事件,和慕尼黑一樣只屬於這兩國):開戰前蘇聯先來談國界。只有玩家是芬蘭或蘇聯時才會出現;電腦對電腦照舊,芬蘭一律拒絕。
// 對方照分數表回答,滿 PN.OK 分就簽。10/12 第一次,拖延的話 11/3 以後談最後一次。談成:冬季戰爭不會發生,1940 年夏天蘇聯再看一次形勢。CAPT=noftalk 關閉
// 狀態 S.ft={r:第幾次(3=蘇聯反悔), ask:等玩家回答, st:'stall', end:'deal'|'no', d1:第一次的日子, dl:條約, rd:再看形勢的日子, mass:開始集結的日子}
'use strict';
const FT={D1:[1939,10,12],D2:[1939,11,3],GAP:21,LAST:28/* 離 11/30 不到這麼多天就不能再拖 */,PACT:30,
  /* 每塊地對蘇聯值幾分(另外再加它占芬蘭勝利點的 %)。離列寧格勒越近越值錢 */
  W:{'維堡':45,'凱基薩爾米':35,'貝柴摩':15,'索爾塔瓦拉':12,'約恩蘇':6,'薩拉':6,'庫薩莫':5,'蘇奧穆薩爾米':5},
  SW:['雷博利','波羅索澤羅'],SW2:['奧洛涅茨','凱斯滕加','阿拉庫爾季'],SWC:8/* 蘇聯換出一省 */,SWG:15/* 芬蘭換到一省 */,
  BASE:20,FORT:6,WIN:[5,10],GUAR:15,BUSY:20,LATE:15,LG:['維堡','凱基薩爾米'],FAR:15/* 列寧格勒旁邊一塊都沒讓 */,DIV:[[15,-30],[10,-20],[6,-10]],
  STAB:.03,STABV:.01/* 每 1 勝利點 */,WS:.05,NOSTAB:.03,WAIT:.02,WT:3,
  /* 反悔:基本 + 讓掉的防線 + 兵力差 − 現在的要塞 ± 西線 − 保證 − 蘇聯沒空 */
  R0:.35,RF:.3,RD:[[15,.2],[10,.1],[6,0],[0,-.15]],RL:.08,RW:[.1,-.15],RG:.15,RB:.4,CLUE:.15/* 差一點的時候也會集結,最後又撤走 */,MASS:30,RDAY:[1940,6,1],RSPAN:45};
const ftOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='noftalk')&&(S.player==='FIN'||S.player==='SOV')&&!!N_(S.player)&&!N_(S.player).ai;
const ftId=n=>P.findIndex(p=>p&&p.name===n&&(p.tag==='FIN'||p.tag==='SOV')),ftOwn=(i,t)=>i>=0&&S.prov[i].o===t&&S.prov[i].c===t;
const ftL=(L,none)=>L.length?L.map(pname).join('、'):none||'沒有';
/* 和冬季戰爭同一套前提:芬蘭沒有陣營、雙方都沒有宗主國、德蘇條約簽了;蘇聯正忙著打大國時不談 */
function ftCan(){return alive('SOV')&&alive('FIN')&&!atWar('SOV','FIN')&&!allied('SOV','FIN')&&!hasNap('SOV','FIN')&&!N_('FIN').fac&&!N_('FIN').over&&!N_('SOV').over&&!!S.fired.pactOK&&!eventBlocked('winter')&&!S.conf&&aiWarWorth('SOV',['FIN'])}
/* 芬蘭能讓的地:和蘇聯接壤的;蘇聯能換的地:和芬蘭接壤的 */
const ftTouch=(i,t)=>NB[i].some(q=>q<NL&&S.prov[q].c===t);
const ftGive=()=>Object.keys(FT.W).map(ftId).filter(i=>ftOwn(i,'FIN')&&ftTouch(i,'SOV'));
const ftSwap=()=>FT.SW.concat(S.player==='SOV'?FT.SW2:[]).map(ftId).filter(i=>ftOwn(i,'SOV')&&ftTouch(i,'FIN'));
/* 蘇聯開的條件:[要的, 願意拿來換的] */
function ftDemand(r){const G=ftGive(),has=n=>n.map(ftId).filter(i=>G.includes(i));if(r===3)return[has(['維堡','索爾塔瓦拉','約恩蘇']).slice(0,2),[]];
  return[has(r===2?['凱基薩爾米','貝柴摩','維堡']:['凱基薩爾米','貝柴摩']),(r===2?['雷博利']:FT.SW).map(ftId).filter(i=>ftSwap().includes(i))]}
const ftDiv=t=>S.units.reduce((s,u)=>s+(u.tag===t&&!u.sea?u.str:0),0);
const ftRatio=()=>ftDiv('SOV')/Math.max(1,ftDiv('FIN'));
/* 芬蘭對蘇聯的邊境,要塞平均幾級 */
function ftFort(){let n=0,f=0;for(let i=0;i<NL;i++)if(S.prov[i].c==='FIN'&&ftTouch(i,'SOV')){n++;f+=S.prov[i].fort||0}return n?f/n:0}
const ftGuar=()=>Object.values(S.nations).filter(X=>X.alive&&X.major&&X.tag!=='SOV'&&(X.guar||[]).includes('FIN')).map(X=>X.tag).slice(0,2);
const ftBusy=()=>N_('SOV').war.filter(e=>alive(e)&&N_(e).major);
const ftVp=g=>Math.round(g.reduce((s,i)=>s+PV[i],0)/Math.max(1,N_('FIN').vpOwn)*100);
/* 對方怎麼想:who 是電腦那一方。g 芬蘭讓的地,w 蘇聯換的地 */
function ftRows(who,g,w,r){const s=who==='SOV'?1:-1,R=[],F=nm('FIN'),U=nm('SOV'),m=dateOf(S.day).m,q=ftRatio(),f=ftFort(),mine=who==='SOV'?'我國':F;
  if(s>0){R.push(['不用打仗就拿得到,對它也划算',FT.BASE]);const d=FT.DIV.find(x=>q>x[0]);R.push([`${U}的師是我國的 ${q>=10?Math.round(q):q.toFixed(1)} 倍`,d?d[1]:0])}
  else{R.push(['怕答應了一次,就會有下一次',-FT.BASE]);const z=PN_FORCE.find(x=>1/q<x[0]);R.push([`${F}的兵力只有${U}的 ${Math.max(1,Math.round(100/q))}%`,z?z[1]:0])}
  R.push([`${mine}對${s>0?U:'我國'}的邊境,要塞平均 ${f.toFixed(1)} 級`,s*Math.round(f*FT.FORT)]);
  if(m>=10||m<=2)R.push([m===10?'快要入冬了':'下雪了,這時候打仗很辛苦',s*FT.WIN[m===10?0:1]]);
  const G=ftGuar();if(G.length)R.push([`${G.map(nm).join('、')}保證${mine}的獨立`,s*FT.GUAR*G.length]);
  const B=ftBusy();if(B.length)R.push([`${s>0?U:'我國'}還在和${B.slice(0,2).map(nm).join('、')}打仗`,s*FT.BUSY]);
  R.push(...pnWs(N_(who)));if(s>0&&r===2)R.push(['上次等我們的答覆,等得有點久',-FT.LATE]);if(s>0&&r===3)R.push(['我們已經簽過一次了',-FT.LATE]);
  for(const i of g)R.push([`${s>0?'得到':'讓出'}${pname(i)}`,s*FT.W[pname(i)]]);if(g.length)R.push([`${s>0?'得到':'失去'}${mine} ${ftVp(g)}% 的勝利點`,s*ftVp(g)]);
  if(s>0&&g.length&&!g.some(i=>FT.LG.includes(pname(i)))&&ftGive().some(i=>FT.LG.includes(pname(i))))R.push(['列寧格勒旁邊的國界沒有動',-FT.FAR]);
  for(const i of w)R.push([`${s>0?'換出':'換到'}${pname(i)}`,s>0?-FT.SWC:FT.SWG]);
  if(s>0){const[D,O]=ftDemand(r),t=pnSum(R);if(D.length&&D.every(i=>g.includes(i))&&w.every(i=>O.includes(i))&&t<PN.OK)R.push([`這就是${U}開的條件`,PN.OK-t])}
  return R.filter((x,i)=>x[1]||i<3)}
/* 換地以後不能有孤零零的一塊:換到的要連著芬蘭,讓出的要連著蘇聯 */
function ftBad(g,w){const own=i=>g.includes(i)?'SOV':w.includes(i)?'FIN':S.prov[i].c;for(const[L,t]of[[g,'SOV'],[w,'FIN']]){const ok=new Set();let ch=true;while(ch){ch=false;for(const i of L)if(!ok.has(i)&&NB[i].some(q=>q<NL&&(ok.has(q)||!L.includes(q)&&own(q)===t))){ok.add(i);ch=true}}
    const b=L.find(i=>!ok.has(i));if(b!=null)return`${pname(b)}會和${nm(t)}的其他土地隔開,不能這樣換。`}return''}
const ftCost=g=>FT.STAB+FT.STABV*g.reduce((s,i)=>s+PV[i],0);
/* ---------- 簽字、拖延、不談 ---------- */
const ftSay=(m,k)=>{log(m,k||'big');if(typeof chron==='function')chron(m,'dip')};
function ftSign(g,w,r){const T=S.ft,F=N_('FIN'),U=N_('SOV');if(!alive('FIN')||!alive('SOV')||atWar('SOV','FIN'))return;
  const all=ftForts(),lost=g.reduce((s,i)=>s+(S.prov[i].fort||0),0),top=g.slice().sort((a,b)=>FT.W[pname(b)]-FT.W[pname(a)])[0];
  /* 駐軍先撤到最近的本國省份 */const out=(ps,t,ng)=>{const L=[];for(let i=0;i<NL;i++)if(ftOwn(i,t)&&!ng.includes(i))L.push(i);for(const u of S.units)if(!u.sea&&ps.includes(u.p)){const own=u.tag===t?L:null,p=own&&own.length?own.reduce((b,i)=>km(i,u.p)<km(b,u.p)?i:b):deployProv(N_(u.tag));if(p>=0){u.p=p;u.path=[];u.att=null}}
    for(const u of S.units)if(u.path&&u.path.some(p=>ps.includes(p)))u.path=[];for(const N of [F,U])N.cons=(N.cons||[]).filter(c=>!ps.includes(c.p)||c.done)};
  out(g,'FIN',g);out(w,'SOV',w);if(g.length)cede(g,'SOV');
  /* 換回來的地是談來的:不算逼對方割地,不記恨 */for(const i of w){const q=S.prov[i];q.o=q.c='FIN';delete q.hs;delete q.adm;if(typeof _TKO!=='undefined'&&_TKO.s===S&&_TKO.o)_TKO.o[i]='FIN'}
  rebuildIndex();refreshAll();S.dirtyMap=true;FX.stab(F,-ftCost(g));FX.ws(F,-FT.WS);S.wt=Math.min(100,S.wt+FT.WT);
  T.ask=false;T.end='deal';if(r===3)T.done=1;else{T.dl={d:S.day,r,g,w,f:all?lost/all:0};T.rd=dayOf(...FT.RDAY)+Math.floor(rh('ftalk','day')*FT.RSPAN);for(const k of['winter','winterpeace']){S.fired[k]=true;S.firedD[k]=-1}}
  if(U.plan&&U.plan.t==='FIN')U.plan=null;
  ftSay(`${nm('FIN')}和${nm('SOV')}簽了領土條約:${nm('FIN')}讓出${ftL(g)}${w.length?`,換到${ftL(w)}`:''}。`);
  if(S.player==='FIN')notify('簽字以後',r===3?`這一次的條約比較短。上次的最後一條寫著,${nm('SOV')}對我國沒有其他領土要求。這次沒有那一條。`
    :`條約的最後一條寫著,${nm('SOV')}對我國沒有其他領土要求。我們的代表把這一條唸了兩遍。\n\n從${pname(top)}出來的火車開了三天。有人帶了牛,有人帶了時鐘,有人把家門鎖好,鑰匙放在口袋裡。`)}
const ftForts=()=>{let f=0;for(let i=0;i<NL;i++)if(S.prov[i].c==='FIN'&&ftTouch(i,'SOV'))f+=S.prov[i].fort||0;return f};
function ftWait(){const T=S.ft;T.ask=false;T.st='stall';if(S.player==='FIN'){FX.stab(N_('FIN'),-FT.WAIT);ftSay(`我國請${nm('SOV')}再給一點時間。對方說可以,然後看了一眼月曆。`)}else ftSay(`${nm('SOV')}和${nm('FIN')}約好下個月再談。`)}
function ftNo(r){const T=S.ft;T.ask=false;if(S.player==='SOV'){T.end='no';ftSay(`和${nm('FIN')}的談判沒有結果。代表團走得很快,會議室裡留下一把雨傘。`);return}
  FX.ws(N_('FIN'),FT.WS);FX.stab(N_('FIN'),FT.NOSTAB);
  if(r===3){T.done=1;ftSay(`我國拒絕了${nm('SOV')}第二次的要求。`);if(!atWar('SOV','FIN')){for(const k of['winterpeace']){delete S.fired[k];delete S.firedD[k]}if(N_('SOV').plan&&N_('SOV').plan.t==='FIN')N_('SOV').plan=null;declareWar('SOV','FIN')}return}
  T.end='no';ftSay(`我國沒有答應${nm('SOV')}的條件。代表團搭夜車回國,邊境的燈比去的時候少了一半。`)}
/* ---------- 視窗 ---------- */
const ftNoWait=()=>S.ft.r!==1||S.evReq&&S.evReq.winter!=null&&S.day+FT.LAST>dayOf(1939,11,30);
function ftText(r){const[D,O]=ftDemand(r),U=nm('SOV'),F=nm('FIN'),fin=S.player==='FIN';
  if(!fin)return r===1?['和芬蘭談國界',`列寧格勒離國界太近,重砲從${F}那邊就打得到。${F}的代表已經到了莫斯科,行李很少,看起來不打算久留。\n\n要哪些地方、拿什麼去換,由我國決定。`]:['再和芬蘭談一次',`${F}的代表又來了。他們帶來一份新的條件,和上一份只差兩行。`];
  const ask=`\n\n${U}要:${ftL(D)}。\n${O.length?`願意拿來換:${ftL(O)}。`:'這次沒有說要拿什麼換。'}`;
  if(r===3)return['莫斯科又來電了',`來的是同一批人,帶的是新的地圖。上次的條約他們也帶來了,放在桌上,沒有翻開。\n\n對方說,情況和簽字的時候不一樣了。${ask}`];
  if(r===2)return['最後一次談判',`代表團又坐上去莫斯科的夜車。桌上還是同一張地圖,鉛筆線往我們這邊移了一段,上一條線沒有擦乾淨。${ask}`];
  const B=['EST','LAT','LIT'].filter(alive).map(nm);return['莫斯科的邀請',`莫斯科請我國派代表去,說要談幾件具體的事。${B.length?`${B.join('、')}的代表,這幾個星期都去過了。`:''}\n\n桌上攤著一張地圖。對方用鉛筆在列寧格勒旁邊畫了一條線,說城市搬不動,國界可以。${ask}`]}
function ftFoot(r){const fin=S.player==='FIN',U=nm('SOV'),F=nm('FIN'),L=[];if(fin){L.push(`・簽字:照上面勾選的換地,${r===3?'這次不用打仗':'今年冬天不用打仗'}。讓出的地連同要塞歸${U},駐軍撤到最近的省份。戰爭支持 −${FT.WS*100}%,穩定度下降(讓得越多降越多)。`);
    if(r===1&&!ftNoWait())L.push(`・再讓我們想想:穩定度 −${FT.WAIT*100}%。大約三個星期後談最後一次,${U}會要得更多,拿來換的會更少。`);
    L.push(r===3?`・拒絕:戰爭支持 +${FT.WS*100}%、穩定度 +${FT.NOSTAB*100}%。${U}會立刻開戰。`:`・不談了:戰爭支持 +${FT.WS*100}%、穩定度 +${FT.NOSTAB*100}%。${U}不會再派人來談。接下來要做什麼,它沒有說。`)}
  else{L.push(`・簽字:照上面勾選的換地。冬季戰爭不會發生,之後想打${F},要自己找理由。不戰而得土地,別國會記得(前例 +1)。`);if(!ftNoWait())L.push('・下個月再談:11 月初還有一次機會。');L.push(`・不談了:不會再和${F}談國界。`)}return L.join('\n')}
let _ftS=null,_ftR=0;/* 這一局、這一次的視窗已經開過;讀檔後會重開 */
function ftShow(){const T=S.ft,r=T.r,me=S.player,ai=me==='FIN'?'SOV':'FIN';_ftS=S;_ftR=r;const[D,O]=me==='FIN'?ftDemand(r):[[],[]],g=new Set(D),w=new Set(O),G=ftGive(),W=ftSwap();
  const sel=()=>[G.filter(i=>g.has(i)),W.filter(i=>w.has(i))],R=()=>ftRows(ai,...sel(),r),bad=()=>{const[a,b]=sel();return!a.length&&!b.length?'還沒有勾任何一塊地。':ftBad(a,b)},ok=()=>!bad()&&pnSum(R())>=PN.OK;
  const [title,text]=ftText(r),opts=[['簽字',()=>{if(ok())ftSign(...sel(),r);else ftShow()}]];if(!ftNoWait())opts.push([me==='FIN'?'再讓我們想想':'下個月再談',ftWait]);opts.push([r===3?'拒絕':'不談了',()=>ftNo(r)]);
  const K=typeof window!=='undefined'&&window.pnKit;if(!K||typeof showEvent!=='function'){showEvent(ai,title,text+'\n\n'+ftFoot(r),opts);return}
  const all=G.concat(W),bl=all.map((i,id)=>({id,ps:[i],c:S.prov[i].c,o:S.prov[i].c==='FIN'?'SOV':'FIN',v:PV[i]})),keep=()=>new Set(bl.filter(L=>!g.has(L.ps[0])&&!w.has(L.ps[0])).map(L=>L.id));
  const row=i=>{const id=all.indexOf(i),on=g.has(i)||w.has(i),q=S.prov[i],tag=D.includes(i)?`${nm('SOV')}要的`:O.includes(i)?`${nm('SOV')}願意換的`:'';return`<label class="row small" data-pnr="${id}" style="gap:8px"><input type="checkbox" data-ftc="${i}" ${on?'checked':''}><span class="grow">${pname(i)} <span class="mut">勝利點 ${PV[i]}${q.fort?`・要塞 ${q.fort} 級`:''}${q.civ+q.mil?`・工廠 ${q.civ+q.mil}`:''}</span></span>${tag?`<span class="mut">${tag}</span>`:''}</label>`};
  const right=()=>{const rs=R(),s=pnSum(rs),b=bad(),[a]=sel();return`<h3 style="margin:0 0 4px">${nm(ai)}怎麼想(滿 ${PN.OK} 分就簽)</h3>${K.rows(rs)}${K.sum(s)}<p class="small" style="margin:6px 0;color:${!b&&s>=PN.OK?'#9fc77e':'#e8c07a'}">${b||(s>=PN.OK?`${nm(ai)}會簽。`:`${nm(ai)}不會簽,還差 ${PN.OK-s} 分。`)}</p>${me==='FIN'&&a.length?`<p class="small mut" style="margin:6px 0">簽字後我國:穩定度 −${Math.round(ftCost(a)*100)}%、戰爭支持 −${FT.WS*100}%。</p>`:''}`};
  const html=`<div class="ftv" style="display:flex;flex-wrap:wrap;gap:16px"><div style="flex:1 1 380px;min-width:0"><div class="btns" style="margin:0 0 6px;justify-content:flex-start"><button data-pnv="0">現在</button><button data-pnv="1">簽字後</button></div><canvas class="pncv" width="840" height="520" style="width:100%;border:1px solid #3c4434;border-radius:6px;display:block"></canvas><p class="small mut" style="margin:4px 0 0">金框:簽字後會換主人的省份。</p></div><div style="flex:1 1 300px;min-width:0"><div data-z="r">${right()}</div></div><div style="flex:1 1 100%;display:flex;flex-wrap:wrap;gap:16px"><div style="flex:1 1 300px;min-width:0"><h3 style="margin:0 0 4px">${me==='FIN'?'我國':nm('FIN')}讓出</h3>${G.map(row).join('')}</div><div style="flex:1 1 300px;min-width:0"><h3 style="margin:0 0 4px">${me==='SOV'?'我國':nm('SOV')}拿來換</h3>${W.map(row).join('')}</div></div></div><p class="small mut" style="margin:10px 0;white-space:pre-line">${ftFoot(r)}</p>`;
  showEvent(ai,title,text,opts,{html,ok:'簽字',get confirm(){const[a,b]=sel();return ok()?`條約的內容:\n・${me==='FIN'?'我國':nm('FIN')}讓出:${ftL(a)}\n・${me==='FIN'?'我國':nm('FIN')}得到:${ftL(b)}\n\n確定要簽字嗎?`:'這份條件對方不會簽。'},
    init(m){const v=m.querySelector('.ftv'),bt=m.querySelector('[data-i="0"]');if(!v)return;const map=K.map(v,{bl,kind:()=>'pick',pick:keep}),up=()=>{v.querySelector('[data-z="r"]').innerHTML=right();if(bt)bt.disabled=!ok();map()};
      v.addEventListener('change',e=>{const c=e.target.closest('[data-ftc]');if(!c)return;const i=+c.dataset.ftc,Q=G.includes(i)?g:w;c.checked?Q.add(i):Q.delete(i);up()});if(bt)bt.disabled=!ok()}})}
/* ---------- 簽字以後:1940 年夏天,蘇聯再看一次形勢 ---------- */
function ftBack(){const T=S.ft,q=ftRatio();let p=FT.R0+FT.RF*(T.dl.f||0)+FT.RD.find(x=>q>=x[0])[1]-FT.RL*ftFort()+FT.RW[sovWestReady()?0:1]-FT.RG*ftGuar().length-(ftBusy().length?FT.RB:0);return Math.max(.05,Math.min(.9,p))}
/* 蘇軍在哪一段最多:寫線索用 */
function ftSpot(){const n={};for(const u of S.units)if(u.tag==='SOV'&&!u.sea)n[u.p]=(n[u.p]||0)+1;let b=-1,bv=-1;for(let i=0;i<NL;i++)if(S.prov[i].c==='FIN'&&ftTouch(i,'SOV')){const v=NB[i].reduce((s,x)=>s+(x<NL&&S.prov[x].c==='SOV'?n[x]||0:0),0);if(v>bv){bv=v;b=i}}return b}
function ftClue(m){log(m,'warn');if(typeof chron==='function')chron(m,'dip');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('world',m,true)}
function ftAfter(){const T=S.ft;if(T.done||S.player!=='FIN')return;const U=N_('SOV'),off=()=>{T.done=1;if(U&&U.plan&&U.plan.t==='FIN')U.plan=null};
  if(!ftCan()){if(T.mass!=null||S.day>T.rd+180)off();return}const x=rh('ftalk','back');
  if(T.mass==null){if(S.day<T.rd-FT.MASS)return;if(x>=ftBack()+FT.CLUE){T.done=1;return}T.mass=S.day;if(!U.plan)U.plan={t:'FIN',d:S.day};ftClue(`偵察報告:${pname(ftSpot())}對面的蘇軍又多了起來。晚上聽得到火車聲,一列接一列,都沒有鳴笛。`);return}
  if(S.day<T.mass+FT.MASS)return;
  if(x<ftBack()&&ftDemand(3)[0].length){T.r=3;T.ask=true;ftShow();return}
  off();ftClue(`偵察報告:${pname(ftSpot())}對面的蘇軍走了一大半。莫斯科說那是演習。`)}
function ftDay(){if(!ftOn())return;const T=S.ft=S.ft||{r:0};
  if(T.ask){if(!alive('SOV')||!alive('FIN')||atWar('SOV','FIN')){T.ask=false;T.end=T.end||'no';return}if(_ftS!==S||_ftR!==T.r)ftShow();return}
  if(T.end==='deal')return ftAfter();if(T.end||S.fired.winter||!ftCan())return;
  if(!T.r){if(S.day<dayOf(...FT.D1)||S.day<(S.firedD.pact||0)+FT.PACT||S.player==='FIN'&&!ftDemand(1)[0].length)return;T.r=1;T.d1=S.day}
  else if(T.r===1&&T.st==='stall'){if(S.day<dayOf(...FT.D2)||S.day<T.d1+FT.GAP)return;T.r=2}else return;
  T.ask=true;ftShow()}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{ftDay()}catch(e){if(!window._ftErr){window._ftErr=1;console.error(e)}}return r}}
/* 還在談的時候,冬季戰爭先等著 */
if(typeof EVX!=='undefined'&&EVX.winter)EVX.winter.trig=()=>!(ftOn()&&S.ft&&!S.ft.end&&(S.ft.ask||S.ft.st==='stall'&&S.ft.r===1));
Object.assign(window,{ftDay,ftShow,ftRows,ftBack,ftSign});
