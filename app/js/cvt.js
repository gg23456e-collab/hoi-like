// ---------- 師團改編(0.56,所有國家相同) ----------
// 現有的師換成另一個範本:只補差額,多的裝備完成時退回。師名、集團軍、將領不變。
// u.cv={t:新範本, d:還要幾天, d0:總天數, s0:開始時兵力, pd:{裝備:[數量,代數]}, mp:已付人力, m0:原本是不是手動指揮}
// 期間:不能移動和進攻、組織度最高 CV_ORG;被攻擊、斷補給時暫停;用舊編制防守。
/* 開關(玩家和電腦同一個):沒設=只開放沒有戰車營的編制互相改編(0.86.0);window.CVTON=1 全部開放、0 全部關閉。
   含戰車營的還不開放:電腦改裝甲師的 48 局莫斯科失守 10 次(沒有改編 64 局 4 次),要單獨重測 */
const cvOn=()=>typeof window!=='undefined'&&(window.CVTON==null||!!window.CVTON);
const cvAll=()=>typeof window!=='undefined'&&!!window.CVTON;
const cvTk=T=>!!T&&Object.keys(T.b||{}).some(k=>T.b[k]&&CV_FAM[k]==='t');
/* 編制本身能不能改(空字串=可以) */
function cvBar(N,from,to){if(cvAll())return'';if(to!=null&&cvTk(N.tpl&&N.tpl[to]))return '還不能改成有戰車營的編制';if(from!=null&&cvTk(N.tpl&&N.tpl[from]))return '有戰車營的師還不能改編';return''}
/* 按鈕按不下去的原因(空字串=可以按)。us=選取的師;從範本卡片來的 us=null */
function cvNo(N,us,to){if(to!=null){const w=cvBar(N,null,to);if(w)return w;if(!tplCanUse(N,N.tpl[to]))return '這個範本需要的科技還沒研究'}
  const L=(us||S.units.filter(u=>u.tag===N.tag&&!u.sea)).filter(u=>(UT(u),to==null||u.tp!==to));if(!L.length)return us?'沒有選取自己的師':'沒有其他編制的師';
  if(to==null&&!Object.keys(N.tpl||{}).some(k=>!cvBar(N,null,k)&&tplCanUse(N,N.tpl[k])&&L.some(u=>u.tp!==k)))return '沒有別的編制可以改';
  const no={};for(const u of L){const w=u.cv?'已經在改編':cvBar(N,u.tp,to)||(u.path.length?'正在移動':disbandWhy(u));if(!w)return'';no[w]=(no[w]||0)+1}
  return Object.entries(no).sort((a,b)=>b[1]-a[1])[0][0]}
const CV_ORG=.5,CV_MIN=7;
const CV_FAM={inf:'i',mot:'i',mech:'i',mtn:'i',arm:'t',marm:'t',harm:'t'};
/* 改了多少:新範本裡有幾成的營不一樣。同類的營(輕坦換中坦、步兵換機械化)算一半 */
function cvShare(A,B){let tot=0,ch=0;const fa={},fb={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k]||0,b=B[k]||0,m=Math.min(a,b);tot+=b;const f=CV_FAM[k];if(b>m){ch+=b-m;if(f)fb[f]=(fb[f]||0)+b-m}if(a>m&&f)fa[f]=(fa[f]||0)+a-m}
  for(const f in fb)ch-=Math.min(fb[f],fa[f]||0)*.5;return tot?ch/tot:0}
function cvDays(N,u,t){const B=N.tpl[t];if(!B)return CV_MIN;const A=N.tpl[u.tp]||N.tpl[u.type]||B;return Math.max(CV_MIN,Math.round(tplStats(N,t).days*cvShare(A.b,B.b)))}
/* 不能改編的原因(和解散同一組條件) */
function cvWhy(u,t){if(u.cv)return '已經在改編';if((UT(u),u.tp)===t)return '已經是這個編制';const w=cvBar(N_(u.tag),u.tp,t);if(w)return w;if(u.path.length)return '正在移動';return disbandWhy(u)}
/* 一個師的差額:need 要補的、back 退回的(照目前兵力) */
function cvDiff(N,u,t,s){s=s==null?u.str:s;const a=UT(u),b=tplStats(N,t),need={},back={};for(const k of new Set([...Object.keys(a.eq),...Object.keys(b.eq)])){const d=((b.eq[k]||0)-(a.eq[k]||0))*s;if(d>1e-6)need[k]=d;else if(d<-1e-6){const x=k==='art'?(a.eq.art||0)*s*ayG(u)-(b.eq.art||0)*s:-d;if(x>1e-6)back[k]=x}}return{need,back,mp:(b.mp-a.mp)*s}}
/* 整批的估算:兵力最完整的先改;n = 庫存和人力夠改幾個 */
function cvPlan(N,us,t,max){const no={},ok=[];for(const u of us){const w=cvWhy(u,t);if(w)no[w]=(no[w]||0)+1;else ok.push(u)}ok.sort((a,b)=>b.str-a.str||a.id-b.id);
  const L=max==null?ok:ok.slice(0,Math.max(0,max)),st={},need={},back={};let mp=0,mpU=0,n=0,full=false,days=0;const go=[];
  for(const u of L){const d=cvDiff(N,u,t);for(const k in d.need)need[k]=(need[k]||0)+d.need[k];for(const k in d.back)back[k]=(back[k]||0)+d.back[k];mp+=d.mp;
    if(!full){let c=d.mp<=0||mpU+d.mp<=N.mp;for(const k in d.need)if(!OPT_EQ[k]&&(st[k]||0)+d.need[k]>(N.stock[k]||0)+1e-6)c=false;if(c){for(const k in d.need)st[k]=(st[k]||0)+d.need[k];mpU+=Math.max(0,d.mp);n++;go.push(u);days=Math.max(days,cvDays(N,u,t))}else full=true}}
  if(!go.length)for(const u of L)days=Math.max(days,cvDays(N,u,t));
  return{ok,L,go,n,no,need,back,mp,days:Math.ceil(days/(1+(mods(N).trainSpd||0)))}}
function cvGive(N,k,v,g){if(v>1e-6)genAdd(N,k,v,isGenEq(k)&&genOn()?Math.max(0,Math.min(GEN_EQ[k].f.length-1,Math.floor((g==null?genDef(N,k):g)+1e-6))):null)}
function cvTake(N,pd,k,v){const x=Math.min(N.stock[k]||0,v);if(!(x>0))return;const g=pay(N,{eq:{[k]:x}},1,'tr')[k];const o=pd[k];pd[k]=o?[o[0]+x,g==null||o[1]==null?o[1]:(o[1]*o[0]+g*x)/(o[0]+x)]:[x,g==null?null:g]}
function cvStart(N,us,t){let n=0;if(!cvOn())return 0;for(const u of us){if(cvWhy(u,t))continue;const d=cvDiff(N,u,t);if(d.mp>0&&N.mp<d.mp)continue;if(Object.keys(d.need).some(k=>!OPT_EQ[k]&&(N.stock[k]||0)+1e-6<d.need[k]))continue;
    const days=cvDays(N,u,t),pd={};for(const k in d.need)cvTake(N,pd,k,d.need[k]);const mp=Math.max(0,d.mp);N.mp-=mp;u.cv={t,d:days,d0:days,s0:u.str,pd,mp,m0:u.man?1:0};u.man=true;u.path=[];u.att=null;u.org=Math.min(u.org,CV_ORG);n++}
  return n}
/* 取消:已付的裝備和人力退回,天數不保留 */
function cvCancel(N,u){const c=u.cv;if(!c)return;for(const k in c.pd)cvGive(N,k,c.pd[k][0],c.pd[k][1]);N.mp+=c.mp;if(!c.m0)u.man=false;u.cv=undefined;delete u.cv}
function cvDone(N,u){const c=u.cv;if(!N.tpl[c.t]){cvCancel(N,u);return false}
  /* 期間補充過或受過損失:照現在的兵力結算,多付的退回,不夠的補上,補不到就少一點兵力 */
  let d=cvDiff(N,u,c.t);for(const k in d.need){const h=(c.pd[k]||[0])[0];if(d.need[k]>h+1e-6)cvTake(N,c.pd,k,d.need[k]-h)}
  let r=1;if(u.str>c.s0)for(const k in d.need)if(!OPT_EQ[k])r=Math.min(r,((c.pd[k]||[0])[0]+1e-6)/d.need[k]);if(d.mp>c.mp){const x=Math.min(Math.max(0,N.mp),d.mp-c.mp);N.mp-=x;c.mp+=x}
  const a=UT(u),s1=u.str,s2=r<1?Math.max(Math.min(s1,c.s0),s1*r):s1,b=tplStats(N,c.t);let ga=1;
  for(const k of new Set([...Object.keys(a.eq),...Object.keys(b.eq)])){const old=(a.eq[k]||0)*s1*(k==='art'?ayG(u):1),p=c.pd[k]||[0,null],nw=(b.eq[k]||0)*s2;if(p[0]>0&&isGenEq(k)&&genOn())genMix(u,k,old,p[0],p[1]);const ex=old+p[0]-nw;if(ex>0)cvGive(N,k,ex,isGenEq(k)&&genOn()?genU(u,k):null);if(k==='art')ga=nw>0?Math.min(1,(old+p[0])/nw):1}if(ayOn())aySet(u,ga);
  const give=a.mp*s1+c.mp-b.mp*s2;if(give>0)N.mp+=give;
  u.str=s2;u.tp=c.t;u.type=b.cat;if(N._tkW){const M=N._tkW.m=N._tkW.m||{};if(b.cat==='arm')M[u.id]=[s2,c.t,tkOf(b.eq)];else(N._tkW.x0=N._tkW.x0||{})[u.id]=1}/* 損失從改編完成時算起 */if(!c.m0)u.man=false;delete u.cv;return true}
/* 每天移動之前:改編中的師不移動、不進攻(任何自動命令都一樣) */
function cvHold(){for(const u of S.units)if(u.cv&&!u.sea){if(u.path.length)u.path=[];if(u.att!=null)u.att=null;u.man=true}}
const cvPaused=u=>u._bt===S.day||!!u.sea||!inSupply(u);
/* 每天戰鬥之後 */
function cvTick(){let R=null;for(const u of S.units){const c=u.cv;if(!c)continue;const N=N_(u.tag);if(!N)continue;if(u.org>CV_ORG)u.org=CV_ORG;if(cvPaused(u))continue;c.d-=1+(mods(N).trainSpd||0);if(c.d<=0){const t=c.t;if(cvDone(N,u)&&u.tag===S.player){R=R||{};const q=R[t]=R[t]||{n:0,p:new Set()};q.n++;q.p.add(u.p)}}}
  if(R)for(const t in R){const q=R[t],P0=[...q.p];log(`改編完成:${q.n} 個師改成${tplStats(N_(S.player),t).n}(${P0.slice(0,3).map(pname).join('、')}${P0.length>3?' 等地':''})。組織度會慢慢恢復。`,'good','mil')}}
const cvLeft=u=>Math.ceil(u.cv.d/(1+(mods(N_(u.tag)).trainSpd||0)));
function cvTxt(u){return u.cv?`改編成${(N_(u.tag).tpl[u.cv.t]||{}).n||'新編制'}中,${cvPaused(u)?'暫停(正在挨打或斷補給),':''}剩 ${cvLeft(u)} 天`:''}
/* ---------- 電腦使用改編(所有國家相同,規則和玩家一樣) ----------
   一、戰時動員率到門檻、不能再練新師時(和平時期不換:那時碰到的只是平時的動員門檻),用後方最弱的步兵師改成裝甲師(原本坦克堆在倉庫:1941/12 英國動員率 42.4%、中坦 119 輛開不了訓)。要換幾個看養不養得起(gen.js tankCarry:庫存加 12 個月產量,夠不夠補所有裝甲師 12 個月的損失),不寫死比例。
   二、裝甲師已經約兩成(練新師的上限),或戰時動員滿了練不了新的,才把後方的舊型裝甲師換成現在的裝甲師範本(輕坦換中坦);還練得出新裝甲師時,坦克先留給新師。
   只動後方:兩省以內沒有敵方省份或敵軍;守軍、待命登陸、志願軍、精銳、增援中的師不動。倉庫先留現有的師要補的。每 10 天最多全軍 3%。
   首都受威脅時全部停下;本土丟掉 5% 以上時不拿步兵換裝甲。CAPT='nocv' 關閉 */
const CV_STEP=10,CV_R=.03;
function cvRear(u,t){if(cvWhy(u,t||'arm')||u.hg!=null||u.og!=null||u.gar||u.vol||u.elite||u._xf||u._stg>S.day||u._rf>S.day||cgLock(u))return false;
  for(const q of NB[u.p])if(q<NL)for(const r of NB[q])if(r<NL&&(atWar(u.tag,S.prov[r].c)||hostileUnits(u.tag,r).length))return false;return true}
/* 步兵師改成山地師、工兵師:想要幾成照練新師的同一個判斷(aiWantMtn、aiWantEng),已經有的不夠時,把後方的步兵師改過去。只在戰時;首都受威脅時全部停下,本土危急時不開始新的 */
function aiCvInf(N){if(!N.war.length)return;const us=S.units.filter(u=>u.tag===N.tag&&(UT(u),true));if(capThreat(N)){for(const u of us)if(u.cv)cvCancel(N,u);return}
  if(homeDanger(N)||aiUnderstrength(N))return;const want=[[aiWantAt,'p_at'],[aiWantMtn,'p_mtn'],[aiWantEng,'p_eng']];if(!want.some(([f])=>f(N,us.length)))return;
  const gap={};for(const u of us)if(!u.sea&&u.str<1){const e=UT(u).eq;for(const k in e)gap[k]=(gap[k]||0)+e[k]*(1-u.str)}
  let left=Math.max(1,Math.round(us.length*CV_R));const L=us.filter(u=>u.tp==='inf'&&cvRear(u,'p_mtn')).sort((a,b)=>a.str-b.str||a.id-b.id),W=N._cvN=N._cvN||{i:0,t:0};
  for(const[f,t]of want)for(const u of L){if(left<=0||!f(N,us.length))break;if(u.cv||!tplCanUse(N,N.tpl[t]))continue;const d=cvDiff(N,u,t,1);if(d.mp>0&&N.mp<d.mp+5)continue;if(Object.keys(d.need).some(k=>!OPT_EQ[k]&&(N.stock[k]||0)<d.need[k]+(gap[k]||0)))continue;
    const m=cvStart(N,[u],t);left-=m;W[t]=(W[t]||0)+m}}
function aiConvert(N){if(!cvOn()||!S.exp||window.CAPT==='nocv'||N._cvd!=null&&S.day-N._cvd<CV_STEP)return;N._cvd=S.day;aiCvInf(N);if(!cvAll())return;const T=N.tpl&&N.tpl.arm;if(!T||!has(N,'arm1')||!tplCanUse(N,T))return;
  const us=S.units.filter(u=>u.tag===N.tag&&(UT(u),true));if(capThreat(N)){for(const u of us)if(u.cv)cvCancel(N,u);return}
  if(aiUnderstrength(N)||confCapped(N))return;
  const tp=tplStats(N,'arm'),mn=Object.keys(TANK_EQ).filter(k=>tp.eq[k]).sort((a,b)=>tp.eq[b]-tp.eq[a])[0];if(!mn||!((N.stock[mn]||0)>0))return;
  /* 現有的師還缺多少:先留給補充 */const gap={};for(const u of us)if(!u.sea&&u.str<1){const e=UT(u).eq;for(const k in e)gap[k]=(gap[k]||0)+e[k]*(1-u.str)}
  const arm=us.filter(u=>u.type==='arm'||u.cv&&u.cv.t==='arm').length,room=Math.floor(us.length/5)-arm-N.train.filter(t=>isArmT(t.t)).length,full=mobInfo(N,tp.mp).pen>(N.war.length?AI_MOB_WAR:0);
  let left=Math.max(1,Math.round(us.length*CV_R));const go=(L,keep)=>{let n=0;for(const u of L){if(left<=0)break;if(keep&&tankCarry(N,'arm')<arm+N.train.filter(t=>isArmT(t.t)).length+n+1)break;const d=cvDiff(N,u,'arm',1);if(d.mp>0&&N.mp<d.mp+5)continue;if(Object.keys(d.need).some(k=>!OPT_EQ[k]&&(N.stock[k]||0)<d.need[k]+(gap[k]||0)))continue;const m=cvStart(N,[u],'arm');n+=m;left-=m}return n};
  const W=N._cvN=N._cvN||{i:0,t:0};const main=u=>{const e=UT(u).eq;return Object.keys(TANK_EQ).filter(k=>e[k]).sort((a,b)=>e[b]-e[a])[0]};
  if(full&&N.war.length&&!homeDanger(N)){const L=us.filter(u=>u.type==='inf'&&u.tp!=='p_mtn'&&u.tp!=='p_eng'&&u.tp!=='p_at'&&cvRear(u)).sort((a,b)=>a.str-b.str||a.id-b.id);W.i+=go(L,true)}
  /* 新裝甲師優先:還練得出新裝甲師時,坦克先留給新師,舊的不換 */if(left>0&&(room<=0||full&&N.war.length))W.t+=go(us.filter(u=>u.type==='arm'&&u.tp!=='arm'&&main(u)!==mn&&cvRear(u)).sort((a,b)=>b.str-a.str||a.id-b.id),false)}
if(typeof window!=='undefined')Object.assign(window,{cvOn,cvAll,cvBar,cvNo,aiCvInf,aiConvert,cvRear,cvShare,cvDays,cvWhy,cvDiff,cvPlan,cvStart,cvCancel,cvHold,cvTick,cvTxt,cvPaused});
