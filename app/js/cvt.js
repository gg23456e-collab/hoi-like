// ---------- 師團改編(0.56,所有國家相同) ----------
// 現有的師換成另一個範本:只補差額,多的裝備完成時退回。師名、集團軍、將領不變。
// u.cv={t:新範本, d:還要幾天, d0:總天數, s0:開始時兵力, pd:{裝備:[數量,代數]}, mp:已付人力, m0:原本是不是手動指揮}
// 期間:不能移動和進攻、組織度最高 CV_ORG;被攻擊、斷補給時暫停;用舊編制防守。
const CV_ORG=.5,CV_MIN=7;
const CV_FAM={inf:'i',mot:'i',mech:'i',mtn:'i',arm:'t',marm:'t',harm:'t'};
/* 改了多少:新範本裡有幾成的營不一樣。同類的營(輕坦換中坦、步兵換機械化)算一半 */
function cvShare(A,B){let tot=0,ch=0;const fa={},fb={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k]||0,b=B[k]||0,m=Math.min(a,b);tot+=b;const f=CV_FAM[k];if(b>m){ch+=b-m;if(f)fb[f]=(fb[f]||0)+b-m}if(a>m&&f)fa[f]=(fa[f]||0)+a-m}
  for(const f in fb)ch-=Math.min(fb[f],fa[f]||0)*.5;return tot?ch/tot:0}
function cvDays(N,u,t){const B=N.tpl[t];if(!B)return CV_MIN;const A=N.tpl[u.tp]||N.tpl[u.type]||B;return Math.max(CV_MIN,Math.round(tplStats(N,t).days*cvShare(A.b,B.b)))}
/* 不能改編的原因(和解散同一組條件) */
function cvWhy(u,t){if(u.cv)return '已經在改編';if((UT(u),u.tp)===t)return '已經是這個編制';if(u.path.length)return '正在移動';return disbandWhy(u)}
/* 一個師的差額:need 要補的、back 退回的(照目前兵力) */
function cvDiff(N,u,t,s){s=s==null?u.str:s;const a=UT(u),b=tplStats(N,t),need={},back={};for(const k of new Set([...Object.keys(a.eq),...Object.keys(b.eq)])){const d=((b.eq[k]||0)-(a.eq[k]||0))*s;if(d>1e-6)need[k]=d;else if(d<-1e-6)back[k]=-d}return{need,back,mp:(b.mp-a.mp)*s}}
/* 整批的估算:兵力最完整的先改;n = 庫存和人力夠改幾個 */
function cvPlan(N,us,t,max){const no={},ok=[];for(const u of us){const w=cvWhy(u,t);if(w)no[w]=(no[w]||0)+1;else ok.push(u)}ok.sort((a,b)=>b.str-a.str||a.id-b.id);
  const L=max==null?ok:ok.slice(0,Math.max(0,max)),st={},need={},back={};let mp=0,mpU=0,n=0,full=false,days=0;const go=[];
  for(const u of L){const d=cvDiff(N,u,t);for(const k in d.need)need[k]=(need[k]||0)+d.need[k];for(const k in d.back)back[k]=(back[k]||0)+d.back[k];mp+=d.mp;
    if(!full){let c=d.mp<=0||mpU+d.mp<=N.mp;for(const k in d.need)if(!OPT_EQ[k]&&(st[k]||0)+d.need[k]>(N.stock[k]||0)+1e-6)c=false;if(c){for(const k in d.need)st[k]=(st[k]||0)+d.need[k];mpU+=Math.max(0,d.mp);n++;go.push(u);days=Math.max(days,cvDays(N,u,t))}else full=true}}
  if(!go.length)for(const u of L)days=Math.max(days,cvDays(N,u,t));
  return{ok,L,go,n,no,need,back,mp,days:Math.ceil(days/(1+(mods(N).trainSpd||0)))}}
function cvGive(N,k,v,g){if(v>1e-6)genAdd(N,k,v,isGenEq(k)&&genOn()?Math.max(0,Math.min(GEN_EQ[k].f.length-1,Math.floor((g==null?genDef(N,k):g)+1e-6))):null)}
function cvTake(N,pd,k,v){const x=Math.min(N.stock[k]||0,v);if(!(x>0))return;const g=pay(N,{eq:{[k]:x}},1,'tr')[k];const o=pd[k];pd[k]=o?[o[0]+x,g==null||o[1]==null?o[1]:(o[1]*o[0]+g*x)/(o[0]+x)]:[x,g==null?null:g]}
function cvStart(N,us,t){let n=0;for(const u of us){if(cvWhy(u,t))continue;const d=cvDiff(N,u,t);if(d.mp>0&&N.mp<d.mp)continue;if(Object.keys(d.need).some(k=>!OPT_EQ[k]&&(N.stock[k]||0)+1e-6<d.need[k]))continue;
    const days=cvDays(N,u,t),pd={};for(const k in d.need)cvTake(N,pd,k,d.need[k]);const mp=Math.max(0,d.mp);N.mp-=mp;u.cv={t,d:days,d0:days,s0:u.str,pd,mp,m0:u.man?1:0};u.man=true;u.path=[];u.att=null;u.org=Math.min(u.org,CV_ORG);n++}
  return n}
/* 取消:已付的裝備和人力退回,天數不保留 */
function cvCancel(N,u){const c=u.cv;if(!c)return;for(const k in c.pd)cvGive(N,k,c.pd[k][0],c.pd[k][1]);N.mp+=c.mp;if(!c.m0)u.man=false;u.cv=undefined;delete u.cv}
function cvDone(N,u){const c=u.cv;if(!N.tpl[c.t]){cvCancel(N,u);return false}
  /* 期間補充過或受過損失:照現在的兵力結算,多付的退回,不夠的補上,補不到就少一點兵力 */
  let d=cvDiff(N,u,c.t);for(const k in d.need){const h=(c.pd[k]||[0])[0];if(d.need[k]>h+1e-6)cvTake(N,c.pd,k,d.need[k]-h)}
  let r=1;if(u.str>c.s0)for(const k in d.need)if(!OPT_EQ[k])r=Math.min(r,((c.pd[k]||[0])[0]+1e-6)/d.need[k]);if(d.mp>c.mp){const x=Math.min(Math.max(0,N.mp),d.mp-c.mp);N.mp-=x;c.mp+=x}
  const a=UT(u),s1=u.str,s2=r<1?Math.max(Math.min(s1,c.s0),s1*r):s1,b=tplStats(N,c.t);
  for(const k of new Set([...Object.keys(a.eq),...Object.keys(b.eq)])){const old=(a.eq[k]||0)*s1,p=c.pd[k]||[0,null],nw=(b.eq[k]||0)*s2;if(p[0]>0&&isGenEq(k)&&genOn())genMix(u,k,old,p[0],p[1]);const ex=old+p[0]-nw;if(ex>0)cvGive(N,k,ex,isGenEq(k)&&genOn()?genU(u,k):null)}
  const give=a.mp*s1+c.mp-b.mp*s2;if(give>0)N.mp+=give;
  u.str=s2;u.tp=c.t;u.type=b.cat;if(!c.m0)u.man=false;delete u.cv;return true}
/* 每天移動之前:改編中的師不移動、不進攻(任何自動命令都一樣) */
function cvHold(){for(const u of S.units)if(u.cv&&!u.sea){if(u.path.length)u.path=[];if(u.att!=null)u.att=null;u.man=true}}
const cvPaused=u=>u._bt===S.day||!!u.sea||!inSupply(u);
/* 每天戰鬥之後 */
function cvTick(){let R=null;for(const u of S.units){const c=u.cv;if(!c)continue;const N=N_(u.tag);if(!N)continue;if(u.org>CV_ORG)u.org=CV_ORG;if(cvPaused(u))continue;c.d-=1+(mods(N).trainSpd||0);if(c.d<=0){const t=c.t;if(cvDone(N,u)&&u.tag===S.player){R=R||{};const q=R[t]=R[t]||{n:0,p:new Set()};q.n++;q.p.add(u.p)}}}
  if(R)for(const t in R){const q=R[t],P0=[...q.p];log(`改編完成:${q.n} 個師改成${tplStats(N_(S.player),t).n}(${P0.slice(0,3).map(pname).join('、')}${P0.length>3?' 等地':''})。組織度會慢慢恢復。`,'good','mil')}}
const cvLeft=u=>Math.ceil(u.cv.d/(1+(mods(N_(u.tag)).trainSpd||0)));
function cvTxt(u){return u.cv?`改編成${(N_(u.tag).tpl[u.cv.t]||{}).n||'新編制'}中,${cvPaused(u)?'暫停(正在挨打或斷補給),':''}剩 ${cvLeft(u)} 天`:''}
if(typeof window!=='undefined')Object.assign(window,{cvShare,cvDays,cvWhy,cvDiff,cvPlan,cvStart,cvCancel,cvHold,cvTick,cvTxt,cvPaused});
