// 人物系統(測試版,S.exp):各國的領袖、顧問、元帥與將軍。設計稿:docs/人物系統設計稿.md 與 docs/人物設計稿-*.md。
// 舊版(非測試版)仍用 people.js 的通用顧問與固定日期的換領袖事件。
// 各國資料在 people_data.js:PEOPLE2[tag]={leaders,adv,gens,newGens,delGens}
'use strict';
const PEOPLE2={};
// ---------- 領袖特質(測試版,只有小效果) ----------
// m:固定修正;mf(N):依情況的修正;fd:國策天數(all 全部、branch、line、focus)
const LTRAIT2={};
// ---------- 新增的修正鍵(說明文字) ----------
Object.assign(SPIRIT_KEYS,{airOut:'飛機產出',nonAirOut:'其他生產線產出',armCost:'戰車生產成本',effGrow:'生產效率成長',occRes:'佔領區抵抗',
  relocN:'搬遷工廠數',relocFast:'搬遷停工時間縮短',convoy:'運輸船隊受攻擊的損失',tension:'世界緊張度(每月)',lendGive:'租借給他國的裝備',dismiss:'將領被撤職的機率',sub:'潛艇攻擊',homeAir:'本土空域的戰鬥機',medNav:'地中海海域的海戰',bomb:'戰略轟炸效果',cas:'近接支援效果'});
Object.assign(SPIRIT_BAD,{armCost:1,occRes:1,convoy:1,tension:1,dismiss:1});
const AIR_EQ={ftr:1,bmb:1,cas:1,nav:1,trp:1};
function p2On(N){return !!(S&&S.exp&&N&&PEOPLE2[N.tag]&&!N.p2rev)}/* 戰敗後重建的臨時政府不用人物系統 */
function p2St(N){return N.p2||(N.p2={gone:{},warn:{},lock:{},half:{},once:{},ld:{}})}
function p2Adv(t){const D=PEOPLE2[t];return D&&D.adv||[]}
function p2AdvById(t,id){return p2Adv(t).find(a=>a.id===id)}
function p2Focus(N,id){return !!(N&&N.focus&&N.focus.done.includes(id))}
function p2FocusName(t,id){const f=focusById(t,id);return f?f[1]:id}
function p2Date(y,m,d){return S.day>=dayOf(y,m||1,d||1)}
// ---------- 效果文字 ----------
function p2ModText(m){if(!m)return '';return Object.entries(m).map(([k,v])=>{if(k==='tension')return `${SPIRIT_KEYS[k]} +${v}%`;if(k==='relocN')return `${SPIRIT_KEYS[k]} +${v}`;
  if(k.startsWith('add_')||k==='lend')return `${SPIRIT_KEYS[k]} ${v>0?'+':''}${v}`;if(k==='ppg')return `${SPIRIT_KEYS[k]} ${v>0?'+':''}${v}`;
  return `${SPIRIT_KEYS[k]||k} ${v>0?'+':''}${Math.round(v*100)}%`}).join(',')}
function p2FdText(t,fd){if(!fd)return [];const out=[];const pc=v=>`${v>0?'+':''}${Math.round(v*100)}%`;
  if(fd.all)out.push(`所有國策天數 ${pc(fd.all)}`);
  for(const[b,v]of Object.entries(fd.branch||{}))out.push(`${BRANCH_N[b]||b}分支國策天數 ${pc(v)}`);
  for(const[l,v]of Object.entries(fd.line||{}))out.push(`「${{army:'陸軍',navy:'海軍',air:'空軍'}[l]||l}優先」線的國策天數 ${pc(v)}`);
  for(const[f,v]of Object.entries(fd.focus||{}))out.push(`「${p2FocusName(t,f)}」天數 ${pc(v)}`);
  return out}
function p2SpText(sp){if(!sp)return [];return Object.entries(sp).map(([id,v])=>`精神「${SPIRITS[id]?SPIRITS[id].n:id}」${v<0?'減輕':'加重'} ${Math.round(Math.abs(v)*100)}%`)}
// 一位顧問的完整效果說明(陣列;每項標明在職或一次)
function p2AdvEffects(t,a){const L=[];const m=p2ModText(a.m);if(m)L.push(m);if(a.x)L.push(a.x);L.push(...p2FdText(t,a.fd));L.push(...p2SpText(a.sp));return L}
// ---------- 狀態 ----------
// 'hired' 在職、'gone' 已離開、'hidden' 尚未登場、'avail' 可聘用
function p2AdvState(N,a){const st=p2St(N);if(st.gone[a.id])return 'gone';if((N.adv||[]).includes(a.id))return 'hired';if(a.in&&!a.in.c(N))return 'hidden';return 'avail'}
function p2Hired(N){return (N.adv||[]).map(id=>p2AdvById(N.tag,id)).filter(Boolean)}
function p2Has(t,id){const N=N_(t);return !!(N&&N.alive&&(N.adv||[]).includes(id))}
function p2Cost(N,a){return Math.round((a.cost||150)*(p2St(N).half[a.role]?.5:1))}
function p2Role(N,role){return p2Hired(N).find(a=>a.role===role)}
// 聘用:同職位已有人時直接換人(不鎖定);被迫離開後的下一位半價
function p2Hire(N,id){const a=p2AdvById(N.tag,id);if(!a)return '找不到這位顧問。';const s=p2AdvState(N,a);
  if(s==='hired')return '已經在職。';if(s==='gone')return `${a.n}已經離開。`;if(s==='hidden')return `${a.n}尚未登場(${a.in.t})。`;
  const st=p2St(N);if(st.lock[a.role]>S.day)return `這個職位剛解聘,${st.lock[a.role]-S.day} 天後才能再聘。`;
  const c=p2Cost(N,a);if((N.pp||0)<c)return `政治點數不足(需要 ${c})。`;
  N.adv=(N.adv||[]).filter(x=>{const b=p2AdvById(N.tag,x);return b&&b.role!==a.role});N.adv.push(id);N.pp-=c;delete st.half[a.role];N._m=null;
  if(a.once&&!st.once[a.id]){st.once[a.id]=1;try{a.once.run(N)}catch(e){console.error(e)}}
  if(N.tag===S.player)log(`聘用${a.n}(${ADV_ROLE2[a.role]})。`,'good');return true}
// 解聘:不花點數,同職位 30 天內不能再聘
function p2Dismiss(N,id){if(!(N.adv||[]).includes(id))return false;const a=p2AdvById(N.tag,id);N.adv=N.adv.filter(x=>x!==id);N._m=null;
  if(a){p2St(N).lock[a.role]=S.day+30;if(N.tag===S.player)log(`解聘${a.n}。${ADV_ROLE2[a.role]}的職位 30 天內不能再聘。`,'')}return true}
const ADV_ROLE2={pol:'政治',ind:'工業',res:'科學',army:'陸軍參謀',air:'空軍',nav:'海軍'};
// 被迫離開(辭職、撤換、召回、清洗…):職位立刻可以再聘,下一位半價
function p2Leave(N,a,why,quiet){const st=p2St(N);if(st.gone[a.id])return;st.gone[a.id]={why,d:S.day};delete st.warn[a.id];
  const was=(N.adv||[]).includes(a.id);if(was){N.adv=N.adv.filter(x=>x!==a.id);st.half[a.role]=true;N._m=null}
  const sy=pStory(a.id,'o',N);if(!quiet&&N.tag===S.player&&was){pNotify(`${a.n}離開`,`${sy?sy+'\n':''}${a.n}(${ADV_ROLE2[a.role]})離開了:${why}。這個職位可以立刻再聘,下一位半價。`,sy?`${sy}(${ADV_ROLE2[a.role]}顧問,${why};這個職位下一位半價)`:'');return}
  /* 沒聘用的人離開:自己國家的寫一則人物通知;其他大國只寫在職的,而且只進戰報 */
  if(N.tag===S.player){if(a.out&&a.out.msg||a.in&&!(st.seen&&st.seen[a.id]))return;/* 已經有事件說明,或根本還沒登場 */log(`${sy||a.n+'離開了。'}(沒有聘用的${ADV_ROLE2[a.role]}顧問,${why};${a.back?`${a.back.t}後可以再聘用`:'之後不能聘用'})`,'mut','ppl')}
  else if(was&&HIST_TAGS.includes(N.tag))log(`${nm(N.tag)}:${sy||`${a.n}(${ADV_ROLE2[a.role]})離開,${why}。`}`,'','ppl')}
/* 人物訊息:全部歸在戰報的「人物」分類。pNotify 用在需要玩家處理的事(在職顧問、將領離開),照舊跳出視窗;其他只跳小通知,不暫停 */
function pNotify(title,text,msg){if(typeof window!=='undefined')window._pModal=1;try{log(msg||title+':'+text.replace(/\n/g,''),'big','ppl')}finally{if(typeof window!=='undefined')window._pModal=0}if(typeof showEvent==='function')showEvent(null,title,text,[['了解',()=>{}]])}
/* 登場通知(只有玩家的國家):條件從不成立變成成立時說一次。開局或讀舊存檔的第一天只記下現況,不通知 */
function p2Arrive(N,st){if(N.tag!==S.player)return;const first=!st.seen;const W=st.seen=st.seen||{};
  for(const a of p2Adv(N.tag)){if(!a.in||W[a.id]||st.gone[a.id]||!a.in.c(N))continue;W[a.id]=1;if(first)continue;const c=p2Cost(N,a);
    log(`${pStory(a.id,'i',N)||a.n+'登場。'}(${ADV_ROLE2[a.role]}顧問,可以聘用,${c} 政治點數)`,'good','ppl')}}
// ---------- 修正加總(由 peopleMods 呼叫) ----------
/* 畫面上顯示的特質名稱:有 nf 的看當下的情況(近衛的聲明是開戰以後才發表的) */const ltrNm=N=>{const l=LTRAIT2[N.ltr];return l&&l.nf?l.nf(N):N.ltr};
function p2Mods(N,m){const add=o=>{if(o)for(const[k,v]of Object.entries(o))m[k]=(m[k]||0)+v};
  const lt=LTRAIT2[N.ltr];if(lt){add(lt.m);if(lt.mf)add(lt.mf(N))}
  for(const a of p2Hired(N)){add(a.m);if(a.mf)add(a.mf(N));
    if(a.sp)for(const[id,dv]of Object.entries(a.sp)){const D=SPIRITS[id];if(D&&hasSpirit(N,id))for(const[k,v]of Object.entries(D.m))if(typeof v==='number')m[k]=(m[k]||0)+v*dv}}}
// ---------- 國策天數:相加,最多 −50%;開始時鎖定 ----------
function p2FdOf(fd,f,tag){if(!fd)return 0;const o=focusOpt(f);let v=fd.all||0;if(fd.branch&&o.branch&&fd.branch[o.branch])v+=fd.branch[o.branch];if(fd.line&&o.line&&fd.line[o.line])v+=fd.line[o.line];if(fd.focus&&fd.focus[f[0]])v+=fd.focus[f[0]];return v}
function p2FocusMod(N,f){const src=[];if(!p2On(N))return{pct:0,src};const lt=LTRAIT2[N.ltr];
  if(lt){const v=p2FdOf(lt.fd,f);if(v)src.push([N.leader,v])}
  for(const a of p2Hired(N)){const v=p2FdOf(a.fd,f);if(v)src.push([a.n,v])}
  let pct=src.reduce((s,x)=>s+x[1],0);pct=Math.max(-.5,pct);return{pct,src}}
// ---------- 領袖 ----------
// leaders:[{n,tr,c(N),msg}],由後往前找第一個條件成立的人
function p2LeaderCheck(N){const D=PEOPLE2[N.tag];if(!D||!D.leaders||N.noLd)return;let L=null;for(let i=D.leaders.length-1;i>=0;i--){const x=D.leaders[i];if(!x.c||x.c(N)){L=x;break}}
  if(!L||(N.leader===L.n&&N.ltr===L.tr))return;/* 領袖不往回退(所有國家相同):原本法國的戰爭一結束,雷諾的條件不成立,達拉第又上任一次 */{const cur=D.leaders.findIndex(x=>x.n===N.leader);if(cur>D.leaders.indexOf(L))return}const first=N._p2l==null;N.leader=L.n;N.ltr=L.tr;N._p2l=1;N._m=null;const st=p2St(N);(st.ld=st.ld||{})[L.n]=S.day;
  if(!first&&L.msg){if(N.tag===S.player||allied(S.player,N.tag))log(L.msg,'big','ppl');else log(L.msg,HIST_TAGS.includes(N.tag)?'lead':'','ppl');/* 別國換領袖只寫進日誌,不暫停 */}}
// ---------- 每日 ----------
function p2Day(N){if(!p2On(N))return;const st=p2St(N);p2LeaderCheck(N);p2Arrive(N,st);
  for(const a of p2Adv(N.tag)){
    if(st.gone[a.id]){if(a.back&&a.back.c(N)){delete st.gone[a.id];if(N.tag===S.player)log(`${pStory(a.id,'b',N)||a.n+'回來了。'}(${ADV_ROLE2[a.role]}顧問,可以再次聘用:${a.back.t})`,'good','ppl')}continue}
    if(!a.out||!a.out.c)continue;const hit=a.out.c(N);
    if(!hit){if(st.warn[a.id]&&a.out.notice){delete st.warn[a.id]}continue}
    const hired=(N.adv||[]).includes(a.id);
    if(a.out.notice&&hired){if(!st.warn[a.id]){st.warn[a.id]=a.out.at?-1:S.day+30;if(N.tag===S.player)pNotify(`${a.n}即將離開`,`${a.n}(${ADV_ROLE2[a.role]})${a.out.at?'即將':'將在 30 天後'}離開:${a.out.t}。可以先準備接任人選。`);continue}}
    if(a.out.at?!a.out.at(N):(a.out.notice&&hired&&S.day<st.warn[a.id]))continue;
    if(a.out.msg&&N.tag===S.player)pNotify(a.n,a.out.msg);
    p2Leave(N,a,a.out.t,!hired)}
  const m=mods(N);if(m.tension)S.wt=Math.min(100,S.wt+m.tension/30);
  p2GenDay(N)}
// ---------- 將領 ----------
// GSP[名字]:{sp 專屬文字, bad 缺點文字, out 離開文字, pow(u,E,att) 戰力倍率, orgR(u) 組織恢復倍率, spd(u) 移動倍率, loss 攻方損失倍率,
//   dis:{p,days,c} 撤退時撤職, cap:{p,why,back} 部隊全滅時被俘/殉國, pp:[點數,天數], nosup 缺補給懲罰倍率(0.5=減半), dunk 撤退無路時從海上撤出的機率,
//   amph 登陸戰攻擊, marMax 當元帥時可統領的集團軍數, rtb 撤退後 10 天組織恢復倍率, occ 佔領省份的抵抗成長倍率, rules:[{c,act,t}] 登場/離開/升遷}
const GSP={};
function p2G(g){return g&&(GSP[g.tag+':'+g.n]||GSP['*:'+g.n])}
function p2GenUsable(g){return g&&!g.hide&&!g.gone&&!(g.away&&g.away>S.day)}
function p2ArmyGens(u){const A=armyOfU(u);if(!A)return [];const L=[];const g=A.gen&&S.gens[A.gen];if(g)L.push(g);const M=A.mar&&S.gens[A.mar];if(M)L.push(M);return L}
function p2GenPow(u,E,att){if(!S.exp)return 1;let v=1;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.pow)v*=X.pow(u,E,att,g)}return v}
function p2GenOrg(u){if(!S.exp)return 1;let v=1;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.orgR)v*=X.orgR(u,g)}if(u.rtb&&u.rtb.until>S.day)v*=u.rtb.v;return v}
function p2GenSpd(u){if(!S.exp)return 1;let v=1;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.spd)v*=X.spd(u,g)}return v}
function p2GenLoss(u){if(!S.exp)return 1;let v=1;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.loss)v*=X.loss}return v}
function p2NoSup(u){if(!S.exp)return .55;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.nosup)return 1-.45*X.nosup}return .55}
// 輔助判斷
// 效能:不建立暫存陣列;找到 3 個不同的進攻省份就提早結束(結果與逐一篩選相同)
const p2Encircling=(att,E)=>{const dt=S.prov[E].c;if(!NB[E].some(q=>q<NL&&friendly(dt,q)))return true;
  let a=-1,b=-1;for(const x of S.units){if(x.att!==E||!allied(x.tag,att))continue;const q=x.p;if(q===a||q===b)continue;if(a<0)a=q;else if(b<0)b=q;else return true}return false};
const p2Encircled=(u,E)=>NB[E].filter(q=>q<NL&&friendly(u.tag,q)).length===0||!inSupply(u);
const p2Abroad=(u,E)=>P[E].tag!==u.tag&&!(u.tag==='CHI'&&['CHI','SHX','GXC','YUN','XSM','PRC'].includes(P[E].tag));
const p2Island=E=>NB[E].filter(q=>q<NL).length===0;
// 撤退成功:撤職判定、撤退後組織恢復
function p2Retreated(d,from,how,by0){if(!S.exp)return;{const st=N_(d.tag)&&N_(d.tag).stat;if(st)st.ret=(st.ret||0)+1/* 打輸撤退的次數(政變結局用) */}/* 撤職訊息寫出是哪一仗:哪個師在哪一省被誰擊退、撤到哪裡 */const why=()=>{if(from==null)return '戰敗撤退,被撤職';const en=[...new Set((S.at[from]||[]).filter(x=>!x.sea&&atWar(d.tag,x.tag)).map(x=>x.tag))];const by=en.length?en.map(nm).join('、'):by0&&N_(by0)?nm(by0):(atWar(d.tag,S.prov[from].c)?nm(S.prov[from].c):'');/* 敵軍已經離開那一省時,用這一仗的攻方 */return `戰敗撤退,被撤職(麾下一個${UT(d).n}在${pname(from)}${how==='突圍'?'被包圍後突圍':by?`被${by}擊退`:'被擊退'},撤到${pname(d.p)};個性「撤退時有機率被撤職」)`};for(const g of p2ArmyGens(d)){const X=p2G(g);if(!X)continue;
    if(X.rtb)d.rtb={until:S.day+10,v:X.rtb};
    /* 元帥統帥好幾個集團軍:5 天內麾下有 3 個師以上被擊退才擲撤職機率(一個師被擊退不算);集團軍將領照舊。CAPT=olddis 恢復 */const A0=armyOfU(d);if(A0&&A0.mar===g.id&&A0.gen!==g.id&&window.CAPT!=='olddis'){const q=(g._rq||[]).filter(t=>S.day-t<5);q.push(S.day);Object.defineProperty(g,'_rq',{value:q,writable:true,configurable:true,enumerable:false});if(q.length<3)continue}
    if(X.dis&&(!X.dis.c||X.dis.c(N_(d.tag)))&&!(g._dis>S.day-15)){g._dis=S.day;const p=X.dis.p*(1+(mods(N_(d.tag)).dismiss||0));if(rh('dis',g.id,S.day)<p)p2GenAway(g,X.dis.days,why())}}}
// 撤退無路:敦克爾克式撤出
function p2Dunkirk(d){if(!S.exp||!P[d.p].s.length)return false;for(const g of p2ArmyGens(d)){const X=p2G(g);if(X&&X.dunk&&rh('dk',d.id,S.day,g.id)<X.dunk){const N=N_(d.tag);const p=deployProv(N);if(p<0)return false;
    const from0=d.p;S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);d.p=p;(S.at[p]=S.at[p]||[]).push(d);d.path=[];d.att=null;d.entr=0;d.org=0;d.str*=.6;if(d.tag===S.player)log(`${g.n}指揮部隊從海上撤出,一個師團逃過被殲滅的命運。`,'good');else if(typeof evacEnemyNote==='function')evacEnemyNote(d,from0);return true}}return false}
// 師團被殲滅後:集團軍全滅時將領被俘(一般 20%)
function p2UnitDead(d){if(!S.exp||d.army==null)return;const N=N_(d.tag);if(!N||!N.armies)return;const A=N.armies.find(a=>a.id===d.army);if(!A||!A.gen)return;
  if(S.units.some(u=>u.tag===d.tag&&u.army===A.id))return;const g=S.gens[A.gen];if(!g||g.generic||g.gone)return;const X=p2G(g)||{};const c=X.cap||{p:.2,why:'被俘'};
  if(rh('cap',g.id,S.day)<c.p){if(c.back){p2GenAway(g,c.back,c.why)}else{g.gone=c.why;p2GenGone(g,c.why)}}}
function p2GenGone(g,why,temp,late){const N=N_(g.tag);if(!N)return;const sy=gStory(g,'c')&&!/^:/.test(why)?gStory(g,'c'):gStory(g,'o');if(g.tag===S.player){const w=why.replace(/^:/,'');sy?pNotify(`${g.n}離開`,`${sy}\n(${w}${temp?'':',不會再回來'})`,`${sy}(${w}${temp?'':',不會再回來'})`):pNotify(`${g.n}${why}`,`${g.n}${why}${temp?'。':',不會再回來。'}`,`${g.n}${why}${temp?'。':',不會再回來。'}`)}else if(!late&&!g.generic&&HIST_TAGS.includes(g.tag))log(`${nm(g.tag)}將領:${sy||`${g.n}${why}。`}`,'','ppl');p2Handover(N,g,why)}
function p2GenAway(g,days,why){g.away=S.day+days;g._awy=why;const N=N_(g.tag);if(N){const pa=(N.armies||[]).filter(A=>A.gen===g.id||A.mar===g.id).map(A=>[A.n,A.mar===g.id?1:0]);if(pa.length)g._prevA=pa;else delete g._prevA}const ho=N?p2Handover(N,g,why,true):'';if(g.tag===S.player){const sy=/被俘|殉國/.test(why)?gStory(g,'c'):gStory(g,'a');log(`${sy}${g.n}${why},${days} 天後回來。${ho}`,'warn','ppl');if(typeof autoPauseHit==='function')autoPauseHit('gen',`將領${g.n}${why},${days} 天後回來`)}}
// 指揮交接:離開的將領所指揮的集團軍,交給目前沒在指揮、能力最高的將領
function p2Handover(N,g,why,ret){const arms=(N.armies||[]).filter(A=>A.gen===g.id||A.mar===g.id);if(!arms.length)return '';
  for(const A of arms){if(A.gen===g.id)A.gen=null;if(A.mar===g.id){A.mar=null;A._hm=g.id}}organize(N);
  /* 接替的人合成一句(原本每個集團軍各一行):將軍的集團軍寫誰接手;元帥寫新元帥接任哪些集團軍 */
  const gp=[],mp={};
  for(const A of arms){if(A._hm===g.id){const m=A.mar&&S.gens[A.mar];const k=m?m.n:'(無人)';(mp[k]=mp[k]||[]).push(A.n)}else{const ng=A.gen&&S.gens[A.gen];gp.push(`${A.n}由${ng?ng.n:'(無人)'}`)}delete A._hm}
  const parts=[];if(gp.length)parts.push(gp.join('、')+'指揮');for(const k in mp)parts.push(`元帥由${k}接任(${mp[k].join('、')})`);
  const txt=parts.length?'接替:'+parts.join(';')+'。':'';if(ret)return txt;if(N.tag===S.player&&txt)log(`${g.n}離開後的${txt}`,'','ppl')}
function p2GenDay(N){const D=PEOPLE2[N.tag];
  for(const g of gensOf(N.tag)){if(g.away&&g.away<=S.day){g.away=0;if(g.tag===S.player){let t='';if(g._prevA&&g._prevA.length){const now=g._prevA.map(([n,m])=>{const A=(N.armies||[]).find(x=>x.n===n);if(!A||A.gen===g.id||A.mar===g.id)return null;const k=m?A.mar:A.gen;return `${n}目前由${k&&S.gens[k]?S.gens[k].n:'(無人)'}${m?'擔任元帥':'指揮'}`}).filter(Boolean);if(now.length)t=`原本指揮${g._prevA.map(x=>x[0]).join('、')};${now.join('、')}。要換回來請到陸軍頁換將領。`}log(`${/被俘/.test(g._awy||'')?gStory(g,'b'):''}${g.n}回到部隊,可以再指派。${t}`,'good','ppl')}delete g._prevA}
    const X=p2G(g);if(!X)continue;
    const pp=X.ppf?X.ppf(g):X.pp;if(pp&&S.day%pp[1]===0&&(N.armies||[]).some(A=>A.gen===g.id||A.mar===g.id))N.pp=Math.max(0,(N.pp||0)-pp[0]);
    for(const r of X.rules||[]){const k=r.id||r.act;if((g.done||{})[k])continue;if(!r.c(N,g))continue;(g.done=g.done||{})[k]=1;
      if(r.act==='show'){g.hide=false;if(N.tag===S.player)log(`${gStory(g,'i')||g.n+'登場。'}(可以指派:${r.t})`,'good','ppl')}
      else if(r.act==='gone'){g.gone=r.t;p2GenGone(g,`:${r.t}`,(X.rules||[]).some(b=>b.act==='back'),r.at&&S.day-r.at()>30)}/* 事情早就發生(例如國家復國後才補上):不再當新聞 */
      else if(r.act==='away')p2GenAway(g,r.days,r.t);
      else if(r.act==='back'){g.gone=null;g.away=0;if(N.tag===S.player)log(`${gStory(g,'b')||g.n+r.t+'。'}(可以再指派)`,'good','ppl')}
      else if(r.act==='mar'){g.mar=true;if(r.sk)g.sk=Math.max(g.sk,r.sk);if(N.tag===S.player)log(`${gStory(g,'m')||g.n+'晉升元帥。'}(${r.t})`,'good','ppl');organize(N)}
      else if(r.act==='move'){const T=N_(r.to);if(T&&T.alive){p2Handover(N,g,'調往'+nm(r.to));g.tag=r.to;g.hide=false;g.mar=false;if(r.sk)g.sk=Math.max(g.sk,r.sk);if(r.tr)g.tr=r.tr.slice();if(r.to===S.player||N.tag===S.player)log(`${gStory(g,'v')}${g.n}${typeof r.t==='function'?r.t(N,g):r.t}。`,'good','ppl')}}}}}
// 開局:套用各國資料(新增、移除將領;領袖;隱藏未登場的人)
function initPeople2(){for(const[t,D]of Object.entries(PEOPLE2)){const N=N_(t);if(!N)continue;
    for(const nmx of D.delGens||[])for(const g of gensOf(t))if(g.n===nmx)delete S.gens[g.id];
    let n=0;for(const x of D.newGens||[]){const id='p2_'+t+'_'+(n++);S.gens[id]={id,tag:t,n:x[0],mar:!!x[1],sk:x[2],tr:x.slice(3),xp:0}}
    for(const g of gensOf(t)){const X=p2G(g);if(!X)continue;if(X.set){if(X.set.mar!=null)g.mar=X.set.mar;if(X.set.sk)g.sk=X.set.sk;if(X.set.tr)g.tr=X.set.tr.slice()}if(X.hide)g.hide=true}
    N.adv=[];p2St(N);p2LeaderCheck(N)}}
// ---------- AI ----------
// 每個職位選 ai 數字最小、可聘用的人;已在職的人 ai 數字比可聘用的大時換人
function p2AI(N){const order=N.war.length?['army','ind','air','res','nav','pol']:['ind','res','army','air','pol','nav'];
  for(const r of order){if(r==='nav'&&!N.cDock)continue;const cur=p2Role(N,r);
    const c=p2Adv(N.tag).filter(a=>a.role===r&&a.ai!=null&&p2AdvState(N,a)==='avail').sort((a,b)=>a.ai-b.ai)[0];
    if(!c)continue;if(cur&&(cur.ai==null?99:cur.ai)<=c.ai)continue;if((N.pp||0)<p2Cost(N,c)+(cur?40:0))continue;if(p2Hire(N,c.id)===true)return}}
// ---------- 人物對國策的影響(國策卡顯示) ----------
// 從各人物的 in/out/back 規則中的 f(國策 id)整理
const p2Fin=(f,id)=>f!=null&&[].concat(f).includes(id);
const p2Dly=x=>typeof x==='number'?`${x} 天後`:x;
function p2FocusImpact(t,fid){const D=PEOPLE2[t];if(!D)return null;const lose=[],later=[],gain=[],back=[],keep=[];
  // 「可保住」要靠的國策和這張卡互斥時不寫(例:葉若夫主義的卡片不該寫「完成停止清洗可保住」)
  const F=focusById(t,fid),ex=new Set(F&&F[6]||[]),sv=(save,k)=>save&&![].concat(k||[]).some(x=>ex.has(x))?';'+save:'';
  for(const a of D.adv||[]){if(a.out&&p2Fin(a.out.f,fid))(a.out.delay?later:lose).push(a.out.delay?`${a.n}(${p2Dly(a.out.delay)}${sv(a.out.save,a.out.keep)})`:a.n);
    if(a.in&&p2Fin(a.in.f,fid))gain.push(a.n);if(a.back&&p2Fin(a.back.f,fid))back.push(a.n);if(a.out&&p2Fin(a.out.keep,fid))keep.push(a.n)}
  for(const[k,X]of Object.entries(GSP)){if(!k.startsWith(t+':')&&!k.startsWith('*:'))continue;const n=k.slice(k.indexOf(':')+1);
    for(const r of X.rules||[]){if(p2Fin(r.keep,fid))keep.push(n);if(!p2Fin(r.f,fid))continue;if(r.act==='gone'||r.act==='away')(r.delay?later:lose).push(r.delay?`${n}(${p2Dly(r.delay)}${sv(r.save,r.keep)})`:n+(r.act==='away'&&r.days?`(暫時,${r.days} 天)`:''));
      else if(r.act==='show'||r.act==='mar')gain.push(n);else if(r.act==='back')back.push(n)}}
  if(!lose.length&&!later.length&&!gain.length&&!back.length&&!keep.length)return null;return{lose,later,gain,back,keep}}
// 攻下省份:佔領政策寬厚的將領(今村均)降低抵抗成長
/* 勝仗寫出是誰打的:在這一省(或正在進攻這一省)師數最多的集團軍與它的將領,例如「勒布指揮的第 13 集團軍」;沒有集團軍時回傳空字串 */
/* 駐守的師離開集團軍時記下原本的集團軍(只給將領台詞用) */
function gqOld(u){if(u.army!=null)u.a0=u.army}
function p2CreditA(tag,p,ids,past){const c={};for(const u of S.units){if(u.tag!==tag||u.sea||(u.army==null&&!(past&&u.gar&&u.a0!=null))||(ids?!ids.has(u.id):u.p!==p&&u.att!==p))continue;const k=u.lent&&u.lent.e===p?u.lent.a:u.army!=null?u.army:u.a0;c[k]=(c[k]||0)+1}/* 借來進攻這一省的師算在借用的集團軍 */const id=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(id==null)return null;const N=N_(tag);const A=N&&N.armies&&N.armies.find(a=>String(a.id)===id);if(!A)return null;const g=A.gen&&S.gens&&S.gens[A.gen];return {A,g:g||null}}
function p2Credit(tag,p,ids){const r=p2CreditA(tag,p,ids);if(!r)return '';return r.g&&!r.g.generic?`${r.g.n}指揮的${r.A.n}`:r.A.n}/* 沒有名字的通用將領只寫集團軍 */
/* 將領戰績(玩家的集團軍):進攻次數、攻下次數、殲滅師數,記在將領身上(調職後跟著走) */
function p2Rec(tag,p,k,ids){const r=p2CreditA(tag,p,ids);if(!r||!r.g)return;const R=r.g.rec=r.g.rec||{b:0,w:0,k:0};R[k]=(R[k]||0)+1}
/* 將領攻下的城市(玩家的集團軍):記省份和日期,最多保留最近 30 座,總數另計 */
function p2RecCity(tag,p,ids){if(window.CAPT==='oldgc'||!(P[p].c&&P[p].c.length))return;const r=p2CreditA(tag,p,ids);if(!r||!r.g)return;const R=r.g.rec=r.g.rec||{b:0,w:0,k:0};const L=R.c=R.c||[];L.push([p,S.day]);if(L.length>30)L.splice(0,L.length-30);R.cn=(R.cn||0)+1}
function p2Captured(u,p){if(!S.exp)return;u.brk=S.day+7;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.occ){S.prov[p].occK=X.occ;return}}}
// 登陸戰:麥克阿瑟等
function p2Amph(u){let v=1;for(const g of p2ArmyGens(u)){const X=p2G(g);if(X&&X.amph)v*=1+X.amph}return v}
// ---------- 戰鬥情況的判斷 ----------
// 所在空域有我方飛機(巴爾博)
function p2AirHere(tag,E){const r=S.zair&&S.zair[PAZ[E]];if(!r)return false;return Object.keys(r.F).some(t=>allied(tag,t)&&(r.F[t]>0||r.C[t]>0))}
// 離首都 km 公里內(朱可夫)
function p2NearCap(tag,E,k){const N=N_(tag);return !!N&&N.capital!=null&&km(N.capital,E)<=k}
// 兵力較少時進攻(韋維爾):攻方師團數少於守方
function p2Fewer(u,E){const a=S.units.filter(x=>x.att===E&&allied(x.tag,u.tag)).length;const d=(S.at[E]||[]).filter(x=>!x.sea&&atWar(u.tag,x.tag)).length;return a<d}
// 與盟軍同一場戰鬥(亞歷山大)
function p2WithAlly(u,E,att){return att?S.units.some(x=>x.att===E&&x.tag!==u.tag&&allied(x.tag,u.tag)):(S.at[E]||[]).some(x=>!x.sea&&x.tag!==u.tag&&allied(x.tag,u.tag))}
// 國家層級的省份防禦加成(日丹諾夫:列寧格勒)
let P2_LEN=null;
function p2ProvDef(u,E){if(!S.exp||!p2Has('SOV','SOV_zhdanov')||u.tag!=='SOV')return 1;if(P2_LEN==null)P2_LEN=provByCity('列寧格勒');return E===P2_LEN?1.15:1}
// 地中海海域(坎寧安)
let P2_MED=null;
function p2MedNav(f){const N=N_(f.tag);if(!S.exp||!N||!N.alive)return 1;const v=mods(N).medNav;if(!v)return 1;
  if(!P2_MED){P2_MED=new Set();Z.forEach((z,i)=>{if(/地中海|阿爾沃蘭|第勒尼安|利古里亞|利比亞海|愛琴|愛奧尼亞|亞得里亞/.test(z.name||''))P2_MED.add(i+NL)})}
  return P2_MED.has(f.z)?1+v:1}
// 本土空域的戰鬥機(道丁):空域內有本國原有的省份
function p2HomeAir(N,z){if(!S.exp)return 1;const m=mods(N);const v=m.homeAir||0,aw=m.awayAir||0,pv=m.pvoAir||0;if(!v&&!aw&&!pv)return 1;
  const home=AZ[z]&&AZ[z].p.some(p=>P[p].tag===N.tag&&S.prov[p].c===N.tag);let r=home?1+v:1+aw;/* awayAir:本國以外空域(法國「本土防空」) */
  if(pv&&home&&pvoZones(N).includes(+z))r+=pv;/* 國土防空軍:首都空域 + 本國工廠最多的 3 個空域 */
  return Math.max(.1,r)}
// 國土防空軍保護的空域:首都所在空域,加上本國(核心且自己控制)工廠最多的 3 個空域;每天算一次
function pvoZones(N){if(N._pvoD===S.day&&Array.isArray(N._pvo))return N._pvo;/* 用陣列:存檔後讀回也不會壞 */const f={};
  for(let p=0;p<S.prov.length;p++){const q=S.prov[p];if(q.c!==N.tag||P[p].tag!==N.tag)continue;const n=(q.civ||0)+(q.mil||0)+(q.dock||0);if(n)f[PAZ[p]]=(f[PAZ[p]]||0)+n}
  const s=new Set(Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>+x[0]));if(N.capital!=null&&PAZ[N.capital]!=null)s.add(PAZ[N.capital]);N._pvo=[...s];N._pvoD=S.day;return N._pvo}
// 第十四航空隊:中國境內空域(滿洲國以外)
const CHINA_AIR=new Set([...CHINA_AREA].filter(t=>t!=='MAN'));
function inChinaAir(z){return !!(AZ[z]&&AZ[z].p.some(p=>CHINA_AIR.has(P[p].tag)))}
// 日本「本土防空」/義大利「本土防空」:空域裡有這個國家的本國核心領土
function homeZone(tag,z){return !!(AZ[z]&&AZ[z].p.some(p=>P[p].tag===tag&&S.prov[p].c===tag))}
