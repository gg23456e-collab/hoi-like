// 國策樹、西班牙內戰與志願軍、和平會議
'use strict';
// ---------- 國策效果小工具 ----------
/* 受援國成了別人的附屬國,而宗主國既不是援助方的盟友、也沒有共同的敵人:國策和事件的援助不送(所有國家相同) */
function lendFoe(a,t){const o=N_(t)&&N_(t).over;return !!(o&&o!==a&&alive(o)&&!allied(a,o)&&!allied(a,t)&&!N_(t).war.some(e=>atWar(a,e)))}
const FX={
  build(N,k,n){const own=[];S.prov.forEach((q,i)=>{if(q.c===N.tag&&q.o===N.tag&&!hostileAdj(N.tag,i))own.push(i)});own.sort((a,b)=>PV[b]-PV[a]);
    let left=n;for(let r=0;r<4&&left>0;r++)for(const i of own){if(left<=0)break;const q=S.prov[i];if(k==='dock'&&!P[i].s.length)continue;if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q[k]++;left--}refreshAll()},
  pp(N,v){N.pp=Math.min(999,(N.pp||0)+v)},ws(N,v){N.ws=clamp((N.ws||0)+v,0,1)},stab(N,v){N.stab=clamp((N.stab||0)+v,0,1)},
  mp(N,v){N.mp+=v},tech(N,id){if(S.exp&&typeof docMapGrant==='function')id=docMapGrant(N,id);/* 學說:換成本國路線的同一層 */const T=TECH[id];if(!T)return;const LN=(TECH_LINES.find(x=>x[0]===T.l)||[0,''])[1];
    // 已經研究完成:改為下一項同類研究時間減半;正在研究:直接完成,已投入的進度轉成下一項同類研究時間減半
    if(has(N,id)){FX.rb(N,T.l);if(N.tag===S.player)log(`「${T.n}」已經研究完成,改為下一項${LN}研究時間減半。`,'good');return}
    const r=N.res.find(x=>x.id===id);N.done.push(id);N.res=N.res.filter(x=>x.id!==id);N._m=null;if(typeof TECH_DONE!=='undefined'&&TECH_DONE[id])TECH_DONE[id](N);
    if(r&&r.prog>0){FX.rb(N,T.l);if(N.tag===S.player)log(`「${T.n}」由國策直接完成;原本投入的研究進度改為下一項${LN}研究時間減半。`,'good')}if(r&&N.tag===S.player&&typeof autoPauseHit==='function'&&Object.keys(TECH).some(id=>techAvail(N,id)))autoPauseHit('res',`「${T.n}」由國策直接完成,研究槽空出`)},
  slot(N){N.slots++;N._m=null},stock(N,k,v){N.stock[k]=(N.stock[k]||0)+v},
  div(N,n,type){const p=deployProv(N);if(p<0)return;n=confFit(N,n);for(let i=0;i<n;i++)genGift(N,addUnit(N.tag,type||'inf',p,1,.8))},
  // at=[緯度,經度,地名]:有地區意義的國策(例如大西洋護航)把艦艇放在離該地最近的本國沿岸海域;該海域敵方較強時照一般規則
  ships(N,o,at){/* 和新艦下水同一規則:預定海域敵方較強時,改到最近的安全本國沿岸海域 */let z=null;
    if(at){let bd=1e9;for(let i=0;i<NL;i++){if(S.prov[i].c!==N.tag||!P[i].s.length)continue;const d=(P[i].lat-at[0])**2+((P[i].lon-at[1])*Math.cos(at[0]*Math.PI/180))**2;if(d<bd){bd=d;z=P[i].s[0]}}
      if(z!=null&&S.exp){const c=seaControl(N.tag,z);if(c.en>c.mine)z=null}}
    let LZ={};if(z==null){LZ=launchZone(N);z=LZ.z!=null?LZ.z:N.homeZone}if(z==null)return;addFleet(N.tag,z,{dd:o.dd||0,cl:o.cl||0,bb:o.bb||0,cv:o.cv||0,ss:o.ss||0},'patrol');
    if(N.tag===S.player&&LZ.moved!=null)log(`國策獲得的艦艇:${SEA(LZ.moved).name}有較強的敵方艦隊,改在${SEA(z).name}下水。`,'warn');else if(N.tag===S.player&&LZ.danger)log(`國策獲得的艦艇在${SEA(z).name}下水,但附近沒有安全的本國海域,請盡快調離。`,'warn')},
  // 把本國艦艇交給別國:從艦艇最多的艦隊扣起,交出的數量以實際擁有的為準,在對方的下水海域成軍
  giveShips(N,t,o){if(!alive(t)||lendFoe(N.tag,t))return;const got={};for(const[k,v]of Object.entries(o)){let need=v;const fs=S.fleets.filter(f=>f.tag===N.tag&&(f.ships[k]||0)>0).sort((a,b)=>b.ships[k]-a.ships[k]);
      for(const f of fs){if(need<=0)break;const x=Math.min(need,f.ships[k]);if(f.dmg&&f.ships[k])f.dmg[k]*=1-x/f.ships[k];f.ships[k]-=x;if(f.dmg&&!f.ships[k])f.dmg[k]=0;need-=x;got[k]=(got[k]||0)+x}}
    S.fleets=S.fleets.filter(f=>Object.values(f.ships).some(v=>v>0));const n=Object.values(got).reduce((a,b)=>a+b,0);
    if(n)FX.ships(N_(t),got);if(N.tag===S.player||t===S.player)log(n?`${nm(N.tag)}交給${nm(t)} ${Object.entries(got).map(([k,v])=>SHIPS[k].n+' '+v+' 艘').join('、')}。`:`${nm(N.tag)}沒有可以交出的艦艇。`,n?'good':'warn')},
  claim(N,t){if(alive(t)&&!allied(N.tag,t)&&!atWar(N.tag,t)){const o=justOld(N,t);N.justDone={tgt:t,until:S.day+365};if(N.tag===S.player)log(`國策帶來對${nm(t)}的戰爭藉口,一年內可以宣戰。${o?`原本對${nm(o)}的戰爭藉口作廢。`:''}`,'good')}},
  fort(N,nb,lv){const ps=[];S.prov.forEach((q,i)=>{if(i<NL&&q.c===N.tag&&!colonial(N.tag,i)&&NB[i].some(x=>x<NL&&nb.includes(S.prov[x].c)))ps.push(i)});focusQueueForts(N,ps,lv,'邊境要塞')},/* 排工程,不直接變出要塞;只算本土 */
  join(N,fk){if(S.fac[fk]&&N.fac!==fk&&!N.war.some(e=>S.fac[fk].m.some(m=>allied(m,e)&&false)))joinFaction(N.tag,fk)},
  guar(N,t){if(typeof plNoGuar==='function'&&plNoGuar(N.tag,t))return;if(alive(t)&&guarSubj(t)){if(N.tag===S.player)log(guarWhy(N,t)+'。','warn');return}const nw=alive(t)&&!N.guar.includes(t);if(nw)N.guar.push(t);if(N.guarB)delete N.guarB[t];if(nw&&N.tag===S.player&&!atWar(N.tag,t))guarMail(t,!!(N.guarBrkT&&N.guarBrkT[t]));/* 國策給的保證不扣點 */},
  lend(N,t,v,lab){if(!alive(t))return;if(N&&hasSpirit(N,'usa_neutral')){if(N.tag===S.player)log(`中立法生效中:不能援助${nm(t)}。`,'warn');return}if(N&&lendFoe(N.tag,t)){if(N.tag===S.player)log(`${nm(t)}現在是${nm(N_(t).over)}的附屬國,取消這項援助。`,'warn');return}N_(t).lend+=v;
    /* 援助方用自己的軍工廠生產援助物資(所有國家同一規則,扣援助量的一半、最少 1 座):記在 lendOut,受援國投降後自動停止扣除 */
    const cost=aidCost(v);if(N&&N.tag!==t){N.lendOut=N.lendOut||{};N.lendOut[t]=(N.lendOut[t]||0)+cost}
    if(S.player&&(N&&N.tag===S.player||t===S.player||allied(S.player,t)))log(`${lab?lab+':':''}${nm(t)}獲得${N?nm(N.tag)+' ':''}${v} 座軍工廠的援助${N&&N.tag===S.player?`(我國軍工廠 −${cost})`:''}。`,'good')},
  rb(N,line,mul){N.rboost=N.rboost||{};N.rboost[line]=mul||.5},
  lead(N,name,tr){N.leader=name;N.ltr=tr||null;N._m=null},
  ideo(N,i){N.ideo=i;N._m=null},
  // 加入陣營盟友進行中的戰爭(陣營本身是防禦性的,需要國策明確參戰)
  joinWars(N){const f=N.fac&&S.fac[N.fac];if(!f)return;for(const m of f.m)for(const e of N_(m).war.slice())if(!atWar(N.tag,e)&&!allied(N.tag,e)&&alive(e))declareWar(N.tag,e,{silent:true})},
  joinAllies(N,then,force/* 停戰改投陣營時已經談好,不再詢問 */){const fk=Object.keys(S.fac).find(k=>S.fac[k].m.some(m=>m==='ENG'||m==='FRA')&&!S.fac[k].m.some(m=>atWar(m,N.tag)));if(fk&&N.fac!==fk){if(force)joinFaction(N.tag,fk);else joinAsk(N.tag,fk,then)}},
  spy(N){const s=spyOf(N);if(s.ag<SPY_MAX)s.ag++},
  // 撤軍停戰:歸還佔領的領土並與這些國家簽和約
  withdraw(N,tags){const set=new Set(tags.filter(alive));S.prov.forEach((q,i)=>{if(i<NL&&q.c===N.tag&&set.has(q.o))q.c=q.o});
    for(const t of set)if(atWar(N.tag,t))makePeace(N.tag,t);for(const t of [...N.war])if(set.has(t))makePeace(N.tag,t);S.dirtyMap=true;refreshAll()},
  resist(occTag,v){const R=resArr();S.prov.forEach((q,i)=>{if(i<NL&&P[i].tag===occTag&&q.c!==occTag&&occupiedForeign(i))R[i]=Math.min(1,R[i]+v)})},
};
// 國策條件小工具:年份、交戰中;O() 合併選項
const O=(...a)=>Object.assign({},...a);
const fy=y=>({cond:()=>dateOf(S.day).y>=y,ct:y+' 年起'});
const fw=t=>({cond:()=>!!N_(t)&&N_(t).war.length>0,ct:'交戰中'});
function neighborTags(N){const nb=new Set();S.prov.forEach((q,i)=>{if(i<NL&&q.c===N.tag)for(const x of NB[i])if(x<NL&&S.prov[x].c!==N.tag)nb.add(S.prov[x].c)});return [...nb]}
// [id, 名稱, 說明, 欄 x, 列 y, 前置[], 互斥[], 效果(N)]
const FOCUS={
 GER:[
  ['g_4yp','四年計畫','民用工廠 +2,政治點數 +50',0,0,[],[],N=>{FX.build(N,'civ',2);FX.pp(N,50)}],
  ['g_reich','帝國工程','民用工廠 +2',0,1,['g_4yp'],[],N=>FX.build(N,'civ',2)],
  ['g_synth','合成燃料廠','完成「合成燃料」,下一項工業科技研究時間減半',0,2,['g_reich'],[],N=>{FX.tech(N,'synth');FX.rb(N,'ind')}],
  ['g_hgw','赫爾曼・戈林工廠','完成「鋼鐵冶煉」,軍工廠 +1',0,3,['g_synth'],[],N=>{FX.tech(N,'steel1');FX.build(N,'mil',1)}],
  ['g_wareco','戰時經濟','軍工廠 +2',0,4,['g_hgw'],[],N=>FX.build(N,'mil',2)],
  ['g_speer','軍備部改組','軍工廠 +3,下一項工業科技研究時間減半',0,5,['g_wareco'],[],N=>{FX.build(N,'mil',3);FX.rb(N,'ind')},{cond:()=>dateOf(S.day).y>=1941,ct:'1941 年起'}],
  ['g_rearm','重整軍備','軍工廠 +2',1,0,[],[],N=>FX.build(N,'mil',2)],
  ['g_draft','擴大徵兵','人力 +200k,步兵師 +2',1,1,['g_rearm'],[],N=>{FX.mp(N,200);FX.div(N,2)}],
  ['g_panzer','裝甲兵團','完成「中型戰車」,下一項裝甲科技研究時間減半',1,2,['g_draft'],[],N=>{FX.tech(N,'arm2');FX.rb(N,'arm')}],
  ['g_mot','摩托化部隊','完成「摩托化步兵」,卡車 +200',1,3,['g_panzer'],[],N=>{FX.tech(N,'mot1');FX.stock(N,'mot',200)}],
  ['g_blitz','閃擊戰學說','完成「閃擊戰」,下一項學說研究時間減半',1,4,['g_mot'],[],N=>{FX.tech(N,'mob2');FX.rb(N,'doc')}],
  ['g_total','總體戰','軍工廠 +2,戰爭支持度 +10%',1,5,['g_blitz'],[],N=>{FX.build(N,'mil',2);FX.ws(N,.1)},{cond:()=>N_('GER').war.length>0,ct:'交戰中'}],
  ['g_luft','空軍擴張','戰鬥機 +150、近接支援機 +80',2,0,[],[],N=>{FX.stock(N,'ftr',150);FX.stock(N,'cas',80)}],
  ['g_condor','禿鷹軍團經驗','完成「空地協同」,下一項空軍科技研究時間減半',2,1,['g_luft'],[],N=>{FX.tech(N,'cs1');FX.rb(N,'air')}],
  ['g_radar','空防雷達','完成「地面管制攔截」,防空砲效果提升(完成「防空學說」)',2,2,['g_condor'],[],N=>{FX.tech(N,'gci');FX.tech(N,'aa1')}],
  ['g_jet','噴射機計畫','研究槽 +1,下一項空軍科技研究時間減半',2,3,['g_radar'],[],N=>{FX.slot(N);FX.rb(N,'air')},{cond:()=>dateOf(S.day).y>=1940,ct:'1940 年起'}],
  ['g_navy','重建海軍','造船廠 +2',3,0,[],[],N=>FX.build(N,'dock',2)],
  ['g_z','Z 計畫','獲得 1 艘戰艦、2 艘巡洋艦',3,1,['g_navy'],['g_u'],N=>FX.ships(N,{bb:1,cl:2})],
  ['g_u','潛艇戰','獲得 8 艘潛艇,完成「破交戰」',4,1,['g_navy'],['g_z'],N=>{FX.ships(N,{ss:8});FX.tech(N,'trd1')}],
  ['g_atl','大西洋之戰','下一項海軍科技研究時間減半,造船廠 +1',3,2,[['g_z','g_u']],[],N=>{FX.rb(N,'nav');FX.build(N,'dock',1)}],
  ['g_rhine','萊茵蘭再軍事化','戰爭支持度 +5%,政治點數 +50',5,0,[],[],N=>{FX.ws(N,.05);FX.pp(N,50)},{days:35}],
  ['g_axis','羅馬—柏林軸心','邀請義大利加入軸心國',5,1,['g_rhine'],[],N=>{if(alive('ITA')&&!N_('ITA').fac&&N.fac)joinFaction('ITA',N.fac)},{days:35}],
  ['g_anschluss','德奧合併','獲得對奧地利的戰爭藉口',5,2,['g_axis'],[],N=>FX.claim(N,'AUS'),{days:35}],
  ['g_sudeten','蘇台德問題','獲得對捷克斯洛伐克的戰爭藉口',5,3,['g_anschluss'],[],N=>FX.claim(N,'CZE'),{days:35}],
  ['g_pact','德蘇互不侵犯','政治點數 +100,穩定度 +5%',5,4,['g_sudeten'],[],N=>{FX.pp(N,100);FX.stab(N,.05)},{days:35}],
  ['g_danzig','但澤或戰爭','獲得對波蘭的戰爭藉口',5,5,['g_pact'],[],N=>FX.claim(N,'POL'),{days:35}],
  ['g_east','東方生存空間','獲得對蘇聯的戰爭藉口,戰爭支持度 +10%',5,6,['g_danzig'],[],N=>{FX.claim(N,'SOV');FX.ws(N,.1)},{days:35,cond:()=>dateOf(S.day).y>=1941,ct:'1941 年起'}],
  ['g_bk','黑色樂隊','國防軍內部的反對派開始串連。政治點數 +100',6,0,[],['g_anschluss'],N=>FX.pp(N,100),{days:35,alt:1}],
  ['g_coup','國防軍政變','推翻希特勒:改由軍政府執政、退出軸心國,歷史上的德國擴張事件不再發生。穩定度 −15%',6,1,['g_bk'],[],N=>{FX.lead(N,'路德維希・貝克');FX.ideo(N,'neu');if(N.fac)leaveFaction(N.tag);N.altGov=1;FX.stab(N,-.15);log('德國發生政變!希特勒政權被推翻。','big')},{days:35,alt:1,cond:()=>!N_('GER').war.some(e=>N_(e).major),ct:'未與大國交戰'}],
  ['g_kaiser','恢復帝制','德皇家族復位,穩定度 +20%,戰爭支持度 +10%',6,2,['g_coup'],['g_weimar'],N=>{FX.lead(N,'威廉皇太子');FX.stab(N,.2);FX.ws(N,.1)},{days:35,alt:1}],
  ['g_weimar','民主復興','恢復議會民主,成為民主國家,穩定度 +15%',7,2,['g_coup'],['g_kaiser'],N=>{FX.lead(N,'卡爾・格德勒');FX.ideo(N,'dem');FX.stab(N,.15)},{days:35,alt:1}],
  ['g_reconcile','與英法和解','民主德國可加入同盟國;否則政治點數 +150',6,3,[['g_kaiser','g_weimar']],[],N=>{if(N.ideo==='dem')FX.joinAllies(N);else FX.pp(N,150)},{days:35,alt:1}],
 ],
 ENG:[
  ['e_rearm','重整軍備','軍工廠 +2',0,0,[],[],N=>FX.build(N,'mil',2)],
  ['e_shadow','影子工廠','軍工廠 +2',0,1,['e_rearm'],[],N=>FX.build(N,'mil',2)],
  ['e_ind','帝國工業','民用工廠 +2',0,2,['e_shadow'],[],N=>FX.build(N,'civ',2)],
  ['e_tank','戰車研發','下一項裝甲科技研究時間減半,完成「改良輕型戰車」',0,3,['e_ind'],[],N=>{FX.rb(N,'arm');FX.tech(N,'arm1b')}],
  ['e_commando','突擊隊','完成「山地與特種部隊」',0,4,['e_tank'],[],N=>FX.tech(N,'mtn1')],
  ['e_arsenal','戰時生產','軍工廠 +3',0,5,['e_commando'],[],N=>FX.build(N,'mil',3),{cond:()=>N_('ENG').war.length>0,ct:'交戰中'}],
  ['e_raf','皇家空軍擴編','戰鬥機 +200',1,0,[],[],N=>FX.stock(N,'ftr',200)],
  ['e_radar','本土雷達網','完成「地面管制攔截」,下一項空軍科技研究時間減半',1,1,['e_raf'],[],N=>{FX.tech(N,'gci');FX.rb(N,'air')}],
  ['e_bomber','轟炸機司令部','轟炸機 +100,完成「戰略轟炸理論」',1,2,['e_radar'],[],N=>{FX.stock(N,'bmb',100);FX.tech(N,'sb1')}],
  ['e_tizard','蒂澤德科研代表團','研究槽 +1',1,3,['e_bomber'],[],N=>FX.slot(N),{cond:()=>dateOf(S.day).y>=1940,ct:'1940 年起'}],
  ['e_fleet','本土艦隊','造船廠 +2,獲得 4 艘驅逐艦',2,0,[],[],N=>{FX.build(N,'dock',2);FX.ships(N,{dd:4})}],
  ['e_asw','反潛戰','完成「聲納與反潛」',2,1,['e_fleet'],[],N=>FX.tech(N,'asw1')],
  ['e_faa','艦隊航空隊','海軍轟炸機 +100,完成「航艦打擊」',2,2,['e_asw'],[],N=>{FX.stock(N,'nav',100);FX.tech(N,'cvd1')}],
  ['e_convoy','護航體系','完成「護航艦隊」,下一項海軍科技研究時間減半',2,3,['e_faa'],[],N=>{FX.tech(N,'convoy');FX.rb(N,'nav')}],
  ['e_mulberry','人工港','完成「兩棲登陸艇」',2,4,['e_convoy'],[],N=>FX.tech(N,'lnd1'),{cond:()=>dateOf(S.day).y>=1941,ct:'1941 年起'}],
  ['e_empire','帝國防務會議','穩定度 +5%,人力 +100k',3,0,[],[],N=>{FX.stab(N,.05);FX.mp(N,100)},{days:35}],
  ['e_dom','自治領動員','加拿大、澳大利亞、紐西蘭、南非各獲得 2 個步兵師',3,1,['e_empire'],[],N=>{for(const t of['CAN','AST','NZL','SAF'])if(alive(t))FX.div(N_(t),2)}],
  ['e_india','印度軍擴編','英屬印度獲得 4 個步兵師',3,2,['e_dom'],[],N=>{if(alive('RAJ'))FX.div(N_('RAJ'),4)}],
  ['e_ultra','超級機密','完成「密碼破譯」,特工 +1',3,3,['e_india'],[],N=>{FX.tech(N,'crypto');FX.spy(N)}],
  ['e_appease','綏靖政策','穩定度 +5%,政治點數 +50',4,0,[],['e_early'],N=>{FX.stab(N,.05);FX.pp(N,50)},{days:35}],
  ['e_guar','保證波蘭','保證波蘭獨立,戰爭支持度 +5%',4,1,['e_appease'],[],N=>{FX.guar(N,'POL');FX.ws(N,.05)},{days:35,cond:()=>dateOf(S.day).y>=1939,ct:'1939 年起'}],
  ['e_cabinet','戰時內閣','戰爭支持度 +10%,政治點數 +100',4,2,[['e_guar','e_czech']],[],N=>{FX.ws(N,.1);FX.pp(N,100)},{days:35,cond:()=>N_('ENG').war.length>0,ct:'交戰中'}],
  ['e_special','英美特殊關係','獲得 3 座軍工廠的美國援助',4,3,['e_cabinet'],[],N=>{N.lend+=3},{days:35}],
  ['e_early','提早對抗','邱吉爾提早出任首相,戰爭支持度 +15%',5,0,[],['e_appease'],N=>{FX.lead(N,'邱吉爾','堅持到底');FX.ws(N,.15)},{days:35,alt:1}],
  ['e_czech','保證捷克','保證捷克斯洛伐克獨立,德國無法用慕尼黑會議取得蘇台德',5,1,['e_early'],[],N=>{FX.guar(N,'CZE');N.altEarly=1},{days:35,alt:1}],
  ['e_grand','大同盟','邀請蘇聯加入同盟國',5,2,['e_czech'],[],N=>{if(alive('SOV')&&N.fac&&!atWar('SOV',N.tag)){if(N_('SOV').fac)leaveFaction('SOV');joinFaction('SOV',N.fac);log('蘇聯加入了同盟國。','big')}},{days:35,alt:1}],
  ['e_fed','帝國聯邦','軍工廠 +3,穩定度 +10%',5,3,['e_grand'],[],N=>{FX.build(N,'mil',3);FX.stab(N,.1)},{alt:1}],
 ],
 FRA:[
  ['f_nat','軍工國有化','軍工廠 +1,政治點數 +50',0,0,[],[],N=>{FX.build(N,'mil',1);FX.pp(N,50)}],
  ['f_front','人民陣線改革','民用工廠 +2,穩定度 +5%',0,1,['f_nat'],['f_right'],N=>{FX.build(N,'civ',2);FX.stab(N,.05)}],
  ['f_matignon','馬提尼翁協議','穩定度 +10%',0,2,[['f_front','f_right']],[],N=>FX.stab(N,.1),{days:35}],
  ['f_plan','重整軍備計畫','軍工廠 +2',0,3,['f_matignon'],[],N=>FX.build(N,'mil',2),{cond:()=>dateOf(S.day).y>=1939,ct:'1939 年起'}],
  ['f_colind','殖民地工業','民用工廠 +2',0,4,['f_plan'],[],N=>FX.build(N,'civ',2)],
  ['f_maginot','強化馬奇諾防線','德國邊境排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%),軍工廠 +1',1,0,[],[],N=>{FX.fort(N,['GER'],1);FX.build(N,'mil',1)}],
  ['f_gaulle','戴高樂裝甲理論','下一項裝甲科技研究時間減半',1,1,['f_maginot'],[],N=>FX.rb(N,'arm')],
  ['f_dcr','裝甲預備師','完成「改良輕型戰車」,坦克 +100',1,2,['f_gaulle'],[],N=>{FX.tech(N,'arm1b');FX.stock(N,'tank',100)}],
  ['f_mot','摩托化騎兵','完成「摩托化步兵」,卡車 +150',1,3,['f_dcr'],[],N=>{FX.tech(N,'mot1');FX.stock(N,'mot',150)}],
  ['f_colonial','殖民地動員','人力 +200k,步兵師 +2',1,4,['f_mot'],[],N=>{FX.mp(N,200);FX.div(N,2)},{cond:()=>N_('FRA').war.length>0,ct:'交戰中'}],
  ['f_total','總動員','軍工廠 +3,戰爭支持度 +10%',1,5,['f_colonial'],[],N=>{FX.build(N,'mil',3);FX.ws(N,.1)},{cond:()=>N_('FRA').war.length>0,ct:'交戰中'}],
  ['f_air','重建空軍','戰鬥機 +150',2,0,[],[],N=>FX.stock(N,'ftr',150)],
  ['f_dewo','新型戰鬥機','下一項空軍科技研究時間減半,完成「防空學說」',2,1,['f_air'],[],N=>{FX.rb(N,'air');FX.tech(N,'aa1')}],
  ['f_navy','海軍擴建','造船廠 +1,獲得 1 艘戰艦',2,2,['f_dewo'],[],N=>{FX.build(N,'dock',1);FX.ships(N,{bb:1})}],
  ['f_rich','黎塞留級戰艦','完成「快速戰艦」,下一項海軍科技研究時間減半',2,3,['f_navy'],[],N=>{FX.tech(N,'bb2');FX.rb(N,'nav')}],
  ['f_radio','無線電通訊','下一項學說研究時間減半,研究槽 +1',2,4,['f_rich'],[],N=>{FX.rb(N,'doc');FX.slot(N)},{cond:()=>dateOf(S.day).y>=1940,ct:'1940 年起'}],
  ['f_little','小協約國外交','政治點數 +100,穩定度 +5%',3,0,[],[],N=>{FX.pp(N,100);FX.stab(N,.05)},{days:35}],
  ['f_nonint','不干涉西班牙','穩定度 +5%',3,1,['f_little'],[],N=>FX.stab(N,.05),{days:35}],
  ['f_sov','法蘇互助條約','政治點數 +100',3,2,['f_nonint'],['f_latin'],N=>FX.pp(N,100),{days:35}],
  ['f_eng','英法同盟','戰爭支持度 +10%',3,3,['f_sov'],[],N=>FX.ws(N,.1),{days:35}],
  ['f_bureau','第二局','特工 +1,完成「密碼破譯」',3,4,['f_eng'],[],N=>{FX.spy(N);FX.tech(N,'crypto')},{days:35}],
  ['f_right','右翼聯盟','拉羅克上台,法國轉為威權政府並退出同盟國',4,1,['f_nat'],['f_front'],N=>{FX.lead(N,'拉羅克');FX.ideo(N,'fas');if(N.fac)leaveFaction(N.tag);FX.stab(N,-.1)},{days:35,alt:1}],
  ['f_latin','拉丁集團','與義大利結盟(加入義大利所在的陣營)',4,2,['f_right'],['f_sov'],N=>{const f=alive('ITA')&&N_('ITA').fac;if(f&&!atWar(N.tag,'ITA'))joinAsk(N.tag,f);else FX.pp(N,100)},{days:35,alt:1}],
  ['f_empire','法蘭西帝國','軍工廠 +2,戰爭支持度 +15%',4,3,['f_latin'],[],N=>{FX.build(N,'mil',2);FX.ws(N,.15)},{alt:1}],
 ],
 SOV:[
  ['s_5y','第二個五年計畫','民用工廠 +3',0,0,[],[],N=>FX.build(N,'civ',3)],
  ['s_stakh','斯達漢諾夫運動','下一項工業科技研究時間減半,政治點數 +50',0,1,['s_5y'],[],N=>{FX.rb(N,'ind');FX.pp(N,50)}],
  ['s_3y','第三個五年計畫','軍工廠 +2',0,2,['s_stakh'],[],N=>FX.build(N,'mil',2)],
  ['s_rail','西伯利亞鐵路','民用工廠 +1,軍工廠 +1',0,3,['s_3y'],[],N=>{FX.build(N,'civ',1);FX.build(N,'mil',1)}],
  ['s_ural','烏拉爾工業區','軍工廠 +2',0,4,['s_rail'],[],N=>FX.build(N,'mil',2)],
  ['s_evac','工業疏散計畫','完成「分散工業」',0,5,['s_ural'],[],N=>FX.tech(N,'disp'),{cond:()=>dateOf(S.day).y>=1941||N_('SOV').war.length>0,ct:'1941 年起或交戰中'}],
  ['s_purge','繼續清洗','穩定度 +10%,政治點數 +100,但紅軍戰力不變',1,0,[],['s_officers'],N=>{FX.stab(N,.1);FX.pp(N,100)},{days:35}],
  ['s_officers','平反軍官','大清洗的戰力懲罰減半',2,0,[],['s_purge'],N=>{N.unpurge=true},{days:35}],
  ['s_deep','深度作戰理論','完成「閃擊戰」,下一項學說研究時間減半',1,1,[['s_purge','s_officers']],[],N=>{FX.tech(N,'mob2');FX.rb(N,'doc')}],
  ['s_t34','T-34 計畫','完成「中型戰車」,下一項裝甲科技研究時間減半',1,2,['s_deep'],[],N=>{FX.tech(N,'arm2');FX.rb(N,'arm')}],
  ['s_winter','冬季戰備','完成「彈性防禦」',1,3,['s_t34'],[],N=>FX.tech(N,'dfn2')],
  ['s_mass','大規模動員','人力 +500k,步兵師 +4',1,4,['s_winter'],[],N=>{FX.mp(N,500);FX.div(N,4)},{cond:()=>N_('SOV').war.length>0,ct:'交戰中'}],
  ['s_guards','近衛部隊','下一項學說研究時間減半,戰爭支持度 +10%',1,5,['s_mass'],[],N=>{FX.rb(N,'doc');FX.ws(N,.1)}],
  ['s_vvs','紅軍空軍','戰鬥機 +200',2,1,[],[],N=>FX.stock(N,'ftr',200)],
  ['s_il2','伊爾-2 攻擊機','近接支援機 +150,完成「改良近接支援機」',2,2,['s_vvs'],[],N=>{FX.stock(N,'cas',150);FX.tech(N,'cas2')}],
  ['s_lrbomb','遠程航空軍','轟炸機 +80,下一項空軍科技研究時間減半',2,3,['s_il2'],[],N=>{FX.stock(N,'bmb',80);FX.rb(N,'air')}],
  ['s_pacific','太平洋艦隊','造船廠 +2,獲得 4 艘潛艇',3,0,[],[],N=>{FX.build(N,'dock',2);FX.ships(N,{ss:4})}],
  ['s_bigfleet','大艦隊計畫','造船廠 +1,獲得 2 艘巡洋艦',3,1,['s_pacific'],[],N=>{FX.build(N,'dock',1);FX.ships(N,{cl:2})}],
  ['s_mongol','蒙古防衛','步兵師 +2,裝甲師 +1',3,2,['s_bigfleet'],[],N=>{FX.div(N,2);FX.div(N,1,'arm')}],
  ['s_comintern','共產國際','政治點數 +100,穩定度 +5%',4,0,[],[],N=>{FX.pp(N,100);FX.stab(N,.05)},{days:35}],
  ['s_spain','援助西班牙','政治點數 +50,戰爭支持度 +5%',4,1,['s_comintern'],[],N=>{FX.pp(N,50);FX.ws(N,.05)},{days:35}],
  ['s_pact','莫洛托夫—里賓特洛甫','政治點數 +100,穩定度 +5%',4,2,['s_spain'],['s_cs'],N=>{FX.pp(N,100);FX.stab(N,.05)},{days:35,cond:()=>dateOf(S.day).y>=1939,ct:'1939 年起'}],
  ['s_baltic','波羅的海安全區','獲得對愛沙尼亞的戰爭藉口',4,3,['s_pact'],[],N=>FX.claim(N,'EST'),{days:35}],
  ['s_fin','列寧格勒安全','獲得對芬蘭的戰爭藉口',4,4,['s_baltic'],[],N=>FX.claim(N,'FIN'),{days:35}],
  ['s_rodina','保衛祖國','戰爭支持度 +15%,人力 +300k',4,5,[['s_fin','s_popfront']],[],N=>{FX.ws(N,.15);FX.mp(N,300)},{days:35,cond:()=>atWar('SOV','GER'),ct:'與德國交戰中'}],
  ['s_partisan','游擊戰','被佔領的蘇聯領土抵抗 +30%',4,6,['s_rodina'],[],N=>FX.resist(N.tag,.3),{days:35}],
  ['s_cs','集體安全','加入英法所在的陣營,不再與德國簽訂互不侵犯條約',5,2,['s_spain'],['s_pact'],N=>{FX.joinAllies(N);N.altCS=1},{days:35,alt:1}],
  ['s_czech','保衛捷克','保證捷克斯洛伐克與波蘭獨立',5,3,['s_cs'],[],N=>{FX.guar(N,'CZE');FX.guar(N,'POL')},{days:35,alt:1}],
  ['s_popfront','人民陣線外交','政治點數 +150,穩定度 +10%',5,4,['s_czech'],[],N=>{FX.pp(N,150);FX.stab(N,.1)},{days:35,alt:1}],
 ],
 ITA:[
  ['i_heavy','重工業','軍工廠 +2',0,0,[],[],N=>FX.build(N,'mil',2)],
  ['i_autarky','自給自足','民用工廠 +2,完成「合成燃料與橡膠」',0,1,['i_heavy'],[],N=>{FX.build(N,'civ',2);FX.tech(N,'synth')}],
  ['i_terni','特爾尼鋼鐵廠','民用工廠 +1,完成「鋼鐵冶煉」',0,2,['i_autarky'],[],N=>{FX.build(N,'civ',1);FX.tech(N,'steel1')}],
  ['i_ansaldo','安薩爾多兵工廠','軍工廠 +2',0,3,['i_terni'],[],N=>FX.build(N,'mil',2)],
  ['i_fiat','飛雅特卡車','完成「摩托化步兵」,卡車 +100',0,4,['i_ansaldo'],[],N=>{FX.tech(N,'mot1');FX.stock(N,'mot',100)}],
  ['i_total','全國動員','軍工廠 +2,戰爭支持度 +10%',0,5,['i_fiat'],[],N=>{FX.build(N,'mil',2);FX.ws(N,.1)},O(fw('ITA'))],
  ['i_empire','新羅馬帝國','戰爭支持度 +5%,政治點數 +50',1,0,[],[],N=>{FX.ws(N,.05);FX.pp(N,50)},{days:35}],
  ['i_alpini','阿爾卑斯山地兵','完成「山地與特種部隊」',1,1,['i_empire'],[],N=>FX.tech(N,'mtn1')],
  ['i_officer','軍官團改革','下一項學說研究時間減半,戰爭支持度 +5%',1,2,['i_alpini'],[],N=>{FX.rb(N,'doc');FX.ws(N,.05)}],
  ['i_africa','北非攻勢','步兵師 +3,裝甲師 +1',1,3,['i_officer'],[],N=>{FX.div(N,3);FX.div(N,1,'arm')},O(fy(1939))],
  ['i_ariete','公羊裝甲師','完成「改良輕型戰車」,下一項裝甲科技研究時間減半',1,4,['i_africa'],[],N=>{FX.tech(N,'arm1b');FX.rb(N,'arm')}],
  ['i_mare','我們的海','造船廠 +2,獲得 2 艘潛艇',2,0,[],[],N=>{FX.build(N,'dock',2);FX.ships(N,{ss:2})}],
  ['i_littorio','利托里奧級戰艦','完成「快速戰艦」,獲得 1 艘戰艦',2,1,['i_mare'],[],N=>{FX.tech(N,'bb2');FX.ships(N,{bb:1})}],
  ['i_mas','MAS 突擊艇隊','獲得 2 艘驅逐艦、2 艘潛艇',2,2,['i_littorio'],[],N=>FX.ships(N,{dd:2,ss:2})],
  ['i_regia','皇家空軍','戰鬥機 +120',2,3,['i_mas'],[],N=>FX.stock(N,'ftr',120)],
  ['i_sm79','SM.79 魚雷轟炸機','海軍轟炸機 +100,完成「魚雷轟炸機」',2,4,['i_regia'],[],N=>{FX.stock(N,'nav',100);FX.tech(N,'navb1')}],
  ['i_aquila','天鷹號航艦','完成「航空母艦」,獲得 1 艘航空母艦',2,5,['i_sm79'],[],N=>{FX.tech(N,'cv1');FX.ships(N,{cv:1})},O(fy(1941))],
  ['i_axis','羅馬—柏林軸心','加入德國的陣營(會立刻加入它的戰爭)',3,1,['i_empire'],['i_stresa'],N=>{if(alive('GER')&&N_('GER').fac&&!atWar('ITA','GER'))joinFaction('ITA',N_('GER').fac)},{days:35}],
  ['i_spain','援助佛朗哥','政治點數 +50,戰爭支持度 +5%',3,2,['i_axis'],[],N=>{FX.pp(N,50);FX.ws(N,.05)},{days:35}],
  ['i_alb','阿爾巴尼亞','獲得對阿爾巴尼亞的戰爭藉口',3,3,['i_spain'],[],N=>FX.claim(N,'ALB'),O(fy(1939),{days:35})],
  ['i_steel','鋼鐵條約','政治點數 +100,戰爭支持度 +5%',3,4,['i_alb'],[],N=>{FX.pp(N,100);FX.ws(N,.05)},{days:35}],
  ['i_greece','希臘問題','獲得對希臘的戰爭藉口',3,5,['i_steel'],[],N=>FX.claim(N,'GRE'),O(fy(1940),{days:35})],
  ['i_stresa','斯特雷沙陣線','與英法站在一起對抗德國:不加入軸心國,歷史上的軸心國事件不再發生',4,1,['i_empire'],['i_axis'],N=>{N.altStresa=1;if(N.fac&&N.fac==='AX')leaveFaction(N.tag);FX.stab(N,.05)},{days:35,alt:1}],
  ['i_danube','多瑙河保護','保證奧地利與南斯拉夫獨立',4,2,['i_stresa'],[],N=>{FX.guar(N,'AUS');FX.guar(N,'YUG')},{days:35,alt:1}],
  ['i_brenner','布倫納防線','與德國接壤的省份排 2 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%)',4,3,['i_danube'],[],N=>FX.fort(N,['GER','AUS'],2),{alt:1}],
  ['i_allies','加入同盟國','加入英法所在的陣營',4,4,['i_brenner'],[],N=>FX.joinAllies(N),O(fy(1938),{days:35,alt:1})],
  ['i_tyrol','解放奧地利','獲得對德國的戰爭藉口,戰爭支持度 +10%',4,5,['i_allies'],[],N=>{FX.claim(N,'GER');FX.ws(N,.1)},O(fy(1939),{days:35,alt:1})],
 ],
 USA:[
  ['u_deal','新政','民用工廠 +3',0,0,[],[],N=>FX.build(N,'civ',3)],
  ['u_tva','田納西河谷管理局','民用工廠 +2',0,1,['u_deal'],[],N=>FX.build(N,'civ',2)],
  ['u_arsenal','民主兵工廠','軍工廠 +4',0,2,['u_tva'],[],N=>FX.build(N,'mil',4),O(fy(1939))],
  ['u_osrd','科學研究發展局','研究槽 +1',0,3,['u_arsenal'],[],N=>FX.slot(N),O(fy(1941))],
  ['u_wpb','戰時生產局','軍工廠 +4,穩定度 +5%',0,4,['u_osrd'],[],N=>{FX.build(N,'mil',4);FX.stab(N,.05)},O(fw('USA'))],
  ['u_liberty','自由輪','造船廠 +3,完成「護航艦隊」',0,5,['u_wpb'],[],N=>{FX.build(N,'dock',3);FX.tech(N,'convoy')}],
  ['u_draft','義務兵役法','人力 +300k,戰爭支持度 +5%',1,1,['u_deal'],[],N=>{FX.mp(N,300);FX.ws(N,.05)},O(fy(1940))],
  ['u_army','陸軍擴編','步兵師 +4',1,2,['u_draft'],[],N=>FX.div(N,4)],
  ['u_motor','全摩托化陸軍','完成「摩托化步兵」,卡車 +300',1,3,['u_army'],[],N=>{FX.tech(N,'mot1');FX.stock(N,'mot',300)}],
  ['u_sherman','雪曼戰車','完成「中型戰車」,下一項裝甲科技研究時間減半',1,4,['u_motor'],[],N=>{FX.tech(N,'arm2');FX.rb(N,'arm')}],
  ['u_airborne','空降師','完成「傘兵」,運輸機 +100',1,5,['u_sherman'],[],N=>{FX.tech(N,'para1');FX.stock(N,'trp',100)}],
  ['u_navy','兩洋海軍','造船廠 +3,獲得 1 艘航空母艦',2,0,[],[],N=>{FX.build(N,'dock',3);FX.ships(N,{cv:1})}],
  ['u_vinson','文森法案','獲得 1 艘戰艦、2 艘巡洋艦',2,1,['u_navy'],[],N=>FX.ships(N,{bb:1,cl:2})],
  ['u_essex','艾塞克斯級航艦','完成「航空母艦 II」,下一項海軍科技研究時間減半',2,2,['u_vinson'],[],N=>{FX.tech(N,'cv2');FX.rb(N,'nav')},O(fy(1940))],
  ['u_aac','陸軍航空隊','戰鬥機 +200、轟炸機 +80',2,3,['u_essex'],[],N=>{FX.stock(N,'ftr',200);FX.stock(N,'bmb',80)}],
  ['u_b17','空中堡壘','完成「中型轟炸機」與「戰略轟炸理論」',2,4,['u_aac'],[],N=>{FX.tech(N,'bmb2');FX.tech(N,'sb1')}],
  ['u_p51','野馬戰鬥機','完成「改良戰鬥機」,戰鬥機 +200',2,5,['u_b17'],[],N=>{FX.tech(N,'ftr2b');FX.stock(N,'ftr',200)},O(fy(1942))],
  ['u_neutral','中立法','穩定度 +10%',3,0,[],[],N=>FX.stab(N,.1),{days:35}],
  ['u_quar','防疫隔離演說','戰爭支持度 +5%',3,1,['u_neutral'],[],N=>FX.ws(N,.05),O(fy(1937),{days:35})],
  ['u_cash','現購自運','英國獲得 2 座軍工廠的援助',3,2,['u_quar'],[],N=>FX.lend(N,'ENG',2),O(fy(1939),{days:35})],
  ['u_lend','租借法案','英國、中國各獲得 4 座軍工廠的援助',3,3,['u_cash'],[],N=>{FX.lend(N,'ENG',4);FX.lend(N,'CHI',4)},O(fy(1941),{days:35})],
  ['u_charter','大西洋憲章','戰爭支持度 +10%,政治點數 +100',3,4,['u_lend'],[],N=>{FX.ws(N,.1);FX.pp(N,100)},O(fy(1941),{days:35})],
  ['u_pac','太平洋戰略','獲得 2 艘戰艦',3,5,['u_charter'],[],N=>FX.ships(N,{bb:2}),O(fw('USA'))],
  ['u_inter','介入主義','戰爭支持度 +15%:美國可以提早參戰',4,2,['u_quar'],[],N=>{FX.ws(N,.15);N.altInter=1},{days:35,alt:1}],
  ['u_destroyer','驅逐艦換基地','英國獲得 1 座軍工廠的援助,美國獲得 4 艘驅逐艦',4,3,['u_inter'],[],N=>{FX.lend(N,'ENG',1);FX.ships(N,{dd:4})},O(fy(1940),{days:35,alt:1})],
  ['u_escort','大西洋護航','完成「聲納與反潛」,獲得 4 艘驅逐艦',4,4,['u_destroyer'],[],N=>{FX.tech(N,'asw1');FX.ships(N,{dd:4})},{alt:1}],
  ['u_joinal','加入同盟國','加入英法所在的陣營(會立刻加入它們的戰爭)',4,5,['u_escort'],[],N=>FX.joinAllies(N,()=>FX.joinWars(N)),O(fy(1940),{days:35,alt:1})],
 ],
 JAP:[
  ['j_man','滿洲開發','民用工廠 +2,軍工廠 +1',0,0,[],[],N=>{FX.build(N,'civ',2);FX.build(N,'mil',1)}],
  ['j_5y','重要產業五年計畫','民用工廠 +2',0,1,['j_man'],[],N=>FX.build(N,'civ',2)],
  ['j_mob','國家總動員法','軍工廠 +3',0,2,['j_5y'],[],N=>FX.build(N,'mil',3),O(fy(1938))],
  ['j_synth','人造石油','完成「合成燃料與橡膠」',0,3,['j_mob'],[],N=>FX.tech(N,'synth')],
  ['j_zaibatsu','財閥合作','軍工廠 +2',0,4,['j_synth'],[],N=>FX.build(N,'mil',2)],
  ['j_total','戰時體制','軍工廠 +2,戰爭支持度 +10%',0,5,['j_zaibatsu'],[],N=>{FX.build(N,'mil',2);FX.ws(N,.1)},O(fw('JAP'))],
  ['j_kodo','二二六事件善後','穩定度 +10%,政治點數 +50',1,0,[],[],N=>{FX.stab(N,.1);FX.pp(N,50)},{days:35}],
  ['j_kwan','關東軍增強','步兵師 +2',1,1,['j_kodo'],[],N=>FX.div(N,2)],
  ['j_order','東亞新秩序','戰爭支持度 +10%',1,2,['j_kwan'],['j_peace'],N=>FX.ws(N,.1),{days:35}],
  ['j_tank','九七式戰車','完成「改良輕型戰車」',1,3,['j_order'],[],N=>FX.tech(N,'arm1b')],
  ['j_south','南進','獲得對荷蘭的戰爭藉口(南方資源)',1,4,['j_tank'],['j_north'],N=>FX.claim(N,'NET'),O(fy(1940),{days:35})],
  ['j_north','北進','獲得對蘇聯的戰爭藉口',2,4,['j_tank'],['j_south'],N=>FX.claim(N,'SOV'),O(fy(1939),{days:35,alt:1})],
  ['j_para','挺進部隊','完成「傘兵」',1,5,[['j_south','j_north']],[],N=>FX.tech(N,'para1')],
  ['j_yamato','大和級戰艦','造船廠 +2,獲得 1 艘戰艦',3,0,[],[],N=>{FX.build(N,'dock',2);FX.ships(N,{bb:1})}],
  ['j_kantai','艦隊決戰','完成「艦隊決戰」,獲得 2 艘巡洋艦',3,1,['j_yamato'],[],N=>{FX.tech(N,'fd1');FX.ships(N,{cl:2})}],
  ['j_long','九三式魚雷','完成「驅逐艦 II」,下一項海軍科技研究時間減半',3,2,['j_kantai'],[],N=>{FX.tech(N,'dd2');FX.rb(N,'nav')},O(fy(1940))],
  ['j_kido','機動部隊','獲得 1 艘航空母艦,完成「航艦打擊」',3,3,['j_long'],[],N=>{FX.ships(N,{cv:1});FX.tech(N,'cvd1')}],
  ['j_zero','零式艦上戰鬥機','戰鬥機 +150,完成「戰鬥機」(1940)',4,0,[],[],N=>{FX.stock(N,'ftr',150);FX.tech(N,'ftr2')}],
  ['j_navair','海軍航空隊','海軍轟炸機 +150',4,1,['j_zero'],[],N=>FX.stock(N,'nav',150)],
  ['j_anti','反共產國際協定','政治點數 +100',5,0,[],[],N=>FX.pp(N,100),{days:35}],
  ['j_tri','三國同盟','加入德國的陣營',5,1,['j_anti'],[],N=>{if(alive('GER')&&N_('GER').fac&&!atWar('JAP','GER'))joinFaction('JAP',N_('GER').fac)},O(fy(1940),{days:35})],
  ['j_indo','進駐印度支那','政治點數 +50,戰爭支持度 +5%',5,2,['j_tri'],[],N=>{FX.pp(N,50);FX.ws(N,.05)},O(fy(1940),{days:35})],
  ['j_sphere','大東亞共榮圈','戰爭支持度 +10%,政治點數 +100',5,3,['j_indo'],[],N=>{FX.ws(N,.1);FX.pp(N,100)},O(fy(1941),{days:35})],
  ['j_peace','和平派內閣','宇垣一成組閣,軍部失勢:盧溝橋、南進與偷襲珍珠港等歷史事件不再發生',6,2,['j_kwan'],['j_order'],N=>{N.altPeace=1;FX.lead(N,'宇垣一成');FX.stab(N,.05)},{days:35,alt:1}],
  ['j_withdraw','撤出中國','與中國及其盟友停戰,歸還佔領的中國領土',6,3,['j_peace'],[],N=>FX.withdraw(N,['CHI','PRC','SHX','GXC','YUN','XSM']),{days:35,alt:1}],
  ['j_trade','日美通商','民用工廠 +3,美英荷解除石油禁運',6,4,['j_withdraw'],[],N=>{FX.build(N,'civ',3);if(S.embargo)for(const k in S.embargo)S.embargo[k]=S.embargo[k].filter(x=>x!=='JAP')},{alt:1}],
  ['j_taisho','大正民主復興','日本轉為民主政體,穩定度 +10%,政治點數 +100',6,5,['j_trade'],[],N=>{FX.ideo(N,'dem');FX.stab(N,.1);FX.pp(N,100);if(N.fac==='AX')leaveFaction(N.tag)},{days:35,alt:1}],
 ],
 CHI:[
  ['c_life','新生活運動','穩定度 +10%',0,0,[],[],N=>FX.stab(N,.1),{days:35}],
  ['c_ncr','資源委員會','民用工廠 +2',0,1,['c_life'],[],N=>FX.build(N,'civ',2)],
  ['c_move','工廠內遷','軍工廠 +2',0,2,['c_ncr'],[],N=>FX.build(N,'mil',2)],
  ['c_cq','戰時首都重慶','穩定度 +10%,政治點數 +100',0,3,['c_move'],[],N=>{FX.stab(N,.1);FX.pp(N,100)},{days:35}],
  ['c_arsenal','兵工署擴建','軍工廠 +2',0,4,['c_cq'],[],N=>FX.build(N,'mil',2)],
  ['c_yumen','玉門油田','完成「石油精煉」,民用工廠 +1',0,5,['c_arsenal'],[],N=>{FX.tech(N,'oil1');FX.build(N,'civ',1)},O(fy(1939))],
  ['c_german','德國顧問團','完成「牽引火砲」,步兵師 +3',1,0,[],[],N=>{FX.tech(N,'art2');FX.div(N,3)}],
  ['c_huangpu','黃埔精神','下一項學說研究時間減半,戰爭支持度 +5%',1,1,['c_german'],[],N=>{FX.rb(N,'doc');FX.ws(N,.05)}],
  ['c_corps','整軍計畫','步兵師 +4',1,2,['c_huangpu'],[],N=>FX.div(N,4),O(fy(1937))],
  ['c_mob','全面動員','人力 +500k',1,3,['c_corps'],[],N=>FX.mp(N,500)],
  ['c_expe','中國遠征軍','步兵師 +3,完成「山地與特種部隊」',1,4,['c_mob'],[],N=>{FX.div(N,3);FX.tech(N,'mtn1')},O(fy(1941))],
  ['c_xforce','X 部隊','完成「步兵武器 II」與「支援武器」',1,5,['c_expe'],[],N=>{FX.tech(N,'inf2');FX.tech(N,'sup1')},O(fy(1942))],
  ['c_air','空軍建設','戰鬥機 +80',2,0,[],[],N=>FX.stock(N,'ftr',80)],
  ['c_sov','中蘇互不侵犯條約','蘇聯援助:戰鬥機 +150,獲得 3 座軍工廠的外援',2,1,['c_air'],['c_ger','c_usa'],N=>{aidGift(N,'ftr',150);N.lend+=3},{days:35}],
  ['c_ger','延續中德合作','德國援助:完成「輕型戰車」與「改良輕型戰車」,裝甲師 +1',3,1,['c_air'],['c_sov','c_usa'],N=>{FX.tech(N,'arm1');FX.tech(N,'arm1b');FX.div(N,1,'arm')},{days:35}],
  ['c_usa','爭取美援','美國援助:獲得 5 座軍工廠的外援',4,1,['c_air'],['c_sov','c_ger'],N=>{N.lend+=5},O(fy(1938),{days:35})],
  ['c_flying','飛虎隊','戰鬥機 +150',2,2,[['c_sov','c_ger','c_usa']],[],N=>aidGift(N,'ftr',150),O(fy(1941))],
  ['c_hump','駝峰航線','獲得 3 座軍工廠的外援',2,3,['c_flying'],[],N=>{N.lend+=3},O(fy(1942))],
  ['c_front','抗日統一戰線','穩定度 +5%,戰爭支持度 +10%,步兵師 +3',3,2,[['c_sov','c_ger','c_usa']],[],N=>{FX.stab(N,.05);FX.ws(N,.1);FX.div(N,3)},{days:35}],
  ['c_warlord','收編地方軍閥','政治點數 +100,穩定度 +5%',3,3,['c_front'],[],N=>{FX.pp(N,100);FX.stab(N,.05)},{days:35}],
  ['c_burma','滇緬公路','獲得 3 座軍工廠的外援',3,4,['c_warlord'],[],N=>{N.lend+=3},O(fy(1938))],
  ['c_league','向國際聯盟申訴','戰爭支持度 +10%,政治點數 +50',3,5,['c_burma'],[],N=>{FX.ws(N,.1);FX.pp(N,50)},O(fw('CHI'),{days:35})],
  ['c_cairo','開羅會議','戰爭支持度 +10%,穩定度 +10%',3,6,['c_league'],[],N=>{FX.ws(N,.1);FX.stab(N,.1)},O(fy(1943),{days:35})],
  ['c_ccp','聯共抗日到底','與中國共產黨合併:共產黨的領土與部隊併入中華民國,人力 +300k',5,3,['c_front'],[],N=>{if(alive('PRC')&&!atWar('CHI','PRC'))annex('CHI','PRC','國共兩黨合組聯合政府,共產黨的軍隊與根據地併入中華民國。');FX.mp(N,300)},{days:35,alt:1}],
  ['c_land','土地改革','穩定度 +15%,人力 +300k',5,4,['c_ccp'],[],N=>{FX.stab(N,.15);FX.mp(N,300)},{alt:1}],
  ['c_people','人民戰爭','日本佔領區的抵抗 +30%,步兵師 +4',5,5,['c_land'],[],N=>{FX.resist(N.tag,.3);FX.div(N,4)},{alt:1}],
  ['c_coal','聯合政府','中國轉為民主政體,政治點數 +150,穩定度 +10%',5,6,['c_people'],[],N=>{FX.ideo(N,'dem');FX.pp(N,150);FX.stab(N,.1)},{days:35,alt:1}],
 ],
 _gen:[
  ['n_ind','工業擴張','民用工廠 +1',0,0,[],[],N=>FX.build(N,'civ',1)],
  ['n_ind2','基礎建設','民用工廠 +1,政治點數 +50',0,1,['n_ind'],[],N=>{FX.build(N,'civ',1);FX.pp(N,50)}],
  ['n_res','資源開發','下一項工業科技研究時間減半,民用工廠 +1',0,2,['n_ind2'],[],N=>{FX.rb(N,'ind');FX.build(N,'civ',1)}],
  ['n_mil','國防工業','軍工廠 +1',0,3,['n_res'],[],N=>FX.build(N,'mil',1)],
  ['n_mil2','兵工廠擴建','軍工廠 +1',0,4,['n_mil'],[],N=>FX.build(N,'mil',1),O(fy(1938))],
  ['n_draft','徵兵制度','人力 +50k,步兵師 +2',1,0,[],[],N=>{FX.mp(N,50);FX.div(N,2)}],
  ['n_officer','軍官學校','下一項學說研究時間減半',1,1,['n_draft'],[],N=>FX.rb(N,'doc')],
  ['n_air','空軍','戰鬥機 +50',1,2,['n_officer'],[],N=>FX.stock(N,'ftr',50)],
  ['n_war','戰爭準備','戰爭支持度 +10%,軍工廠 +1',1,3,['n_air'],[],N=>{FX.ws(N,.1);FX.build(N,'mil',1)}],
  ['n_unity','民族團結','穩定度 +10%',2,0,[],[],N=>FX.stab(N,.1),{days:35}],
  ['n_police','情報機構','特工 +1',2,1,['n_unity'],[],N=>FX.spy(N),{days:35}],
  ['n_fort','邊境要塞','與鄰國接壤的省份排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%)',2,2,['n_police'],[],N=>FX.fort(N,neighborTags(N),1)],
  ['n_neutral','武裝中立','穩定度 +10%,戰爭支持度 +5%',3,3,['n_fort'],['n_ax','n_al','n_com'],N=>{if(window.CAPT==='oldnf')FX.fort(N,neighborTags(N),1);/* 0.44.0 起不再加要塞:小國邊境原本兩項國策疊到 2–3 級(比利時和馬其諾一樣),德國走低地國家也打不進去 */FX.stab(N,.1);FX.ws(N,.05)},{days:35}],
  ['n_neutral2','中立外交','政治點數 +100,穩定度 +5%',3,4,['n_neutral'],[],N=>{FX.pp(N,100);FX.stab(N,.05)},{days:35}],
  ['n_ax','靠攏軸心國','加入德國的陣營(會立刻加入它的戰爭)',4,3,['n_fort'],['n_neutral','n_al','n_com'],N=>{const f=alive('GER')&&N_('GER').fac;if(f&&!S.fac[f].m.some(m=>atWar(m,N.tag))){joinAsk(N.tag,f,()=>FX.joinWars(N))}else FX.pp(N,100)},{days:35,alt:1}],
  ['n_al','靠攏同盟國','加入英法所在的陣營(會立刻加入它們的戰爭)',5,3,['n_fort'],['n_neutral','n_ax','n_com'],N=>FX.joinAllies(N,()=>FX.joinWars(N)),{days:35,alt:1}],
  ['n_com','靠攏蘇聯','轉為共產政體,獲得蘇聯 2 座軍工廠的援助;蘇聯有陣營時加入',6,3,['n_fort'],['n_neutral','n_ax','n_al'],N=>{FX.ideo(N,'com');N.lend+=2;if(N.cnStay){/* 做到一半時加入了抗日統一戰線:留在統一戰線(0.78.24) */delete N.cnStay;if(N.fac==='CN'){log('「靠攏蘇聯」完成:得到 2 座軍工廠的援助,我國留在統一戰線。','');return}}const f=alive('SOV')&&N_('SOV').fac;if(f&&!S.fac[f].m.some(m=>atWar(m,N.tag)))joinAsk(N.tag,f)},{days:35,alt:1}],
  ['n_aid','盟國軍援','獲得 2 座軍工廠的援助,戰鬥機 +50',5,4,[['n_ax','n_al','n_com']],[],N=>{N.lend+=2;aidGift(N,'ftr',50)},{alt:1}],
 ],
};
const FOCUS_DAYS=70;
function focusList(t){if(typeof hasFocus2==='function'&&hasFocus2(t))return compileFocus2(t);return FOCUS[t]||FOCUS._gen}
function focusById(t,id){return focusList(t).find(f=>f[0]===id)}
function focusOpt(f){return f[8]||{}}
// 天數;新版國策的軍事方向(line)不是主力時 ×1.5
/* 剩餘天數:國策速度加成(focusSpd)算進去,和 focusDay 每天的進度一致 */function focusRate(N){return Math.max(.2,1+(mods(N).focusSpd||0))}
function focusDays(f,N,raw){const o=focusOpt(f);if(o.inst)return 0;let d=o.days||FOCUS_DAYS;if(o.line&&N&&N.mainForce&&o.line!==N.mainForce||o.theater&&N&&N.theaterPri&&o.theater!==N.theaterPri)d=Math.round(d*1.5);/* 非主力方向,或美國另一個戰區(優先國策完成後):×1.5;兩種都符合時也只算一次 */if(N&&N.fdm&&N.fdm[f[0]])d=Math.round(d*N.fdm[f[0]]);
  // 測試版:人物的天數增減(相加,最多 −50%);進行中的國策用開始時鎖定的天數
  if(N&&S.exp&&!raw){if(N.focus&&N.focus.cur===f[0]&&N.focus.lockD)return N.focus.lockD;const pm=p2FocusMod(N,f).pct;if(pm)d=Math.max(1,Math.round(d*(1+pm)))}
  return d}
function focusAvail(N,f){const F=N.focus||{done:[]};if(F.done.includes(f[0])||F.cur===f[0])return false;
  if(!f[5].every(r=>Array.isArray(r)?r.some(x=>F.done.includes(x)):F.done.includes(r)))return false;if(f[6].some(x=>F.done.includes(x)||F.cur===x))return false;const o=focusOpt(f);if(o.cond&&!o.cond())return false;return true}
// 玩家:有條件的國策在條件剛達成時通知(前置已完成、條件從未達成變成達成);讀檔後第一次只記錄不通知
const FOK=new WeakMap();/* 不存進存檔 */
function focusUnlockCheck(N){if(!N||!N.focus)return;const ok=new Set();
  for(const f of focusList(N.tag)){const o=focusOpt(f);if(!o.cond||!focusAvail(N,f))continue;ok.add(f[0])}
  const prev=FOK.get(N)||(N.focus.okL?new Set(N.focus.okL):null)/* 讀檔後接著比(原本讀檔第一天只記錄,當天開戰多出來的國策不會通知) */;FOK.set(N,ok);N.focus.okL=[...ok];if(!prev)return;/* 同一項國策只通知一次(條件來回閃動時不重複通知) */const told=N.focus.told=N.focus.told||[];const nw=[...ok].filter(id=>!prev.has(id)&&!told.includes(id));if(!nw.length)return;told.push(...nw);
  /* 互斥:清單裡有彼此互斥的國策時註明只能選其一 */const exc=nw.some(id=>{const f=focusById(N.tag,id);return f&&f[6].some(x=>nw.includes(x))});
  const isLate=id=>{const f=focusById(N.tag,id);return !!(f&&focusOpt(f).late)};const nmOf=id=>(focusById(N.tag,id)||[0,id])[1];const isPost=id=>{const f=focusById(N.tag,id);return !!(f&&focusOpt(f).post)};const nE=nw.filter(id=>!isLate(id)&&!isPost(id)).map(nmOf),nL=nw.filter(isLate).map(nmOf),nP=nw.filter(isPost).map(nmOf);if(nP.length)N.focus.newP=1;if(nL.length)N.focus.newL=1;if(nE.length)N.focus.newE=1;
  const names=[...nE,...nL,...nP].join('、');log(`新的國策條件達成,可以開始:${[nE.length?nE.join('、')+(focusList(N.tag).some(f=>focusOpt(f).late)?'(在國策樹的「前期」分頁)':''):'',nL.length?nL.join('、')+'(在國策樹的「中後期」分頁)':'',nP.length?nP.join('、')+'(在國策樹的「戰後」分頁)':''].filter(Boolean).join(';')}。${exc?'其中有些彼此互斥,只能選其中一項。':''}`,'good');
  if(typeof toast==='function')toast(`可以開始新的國策:${names}`,'good')}
function startFocus(N,id){N.focus=N.focus||{cur:null,prog:0,done:[]};const f=focusById(N.tag,id);if(!f||!focusAvail(N,f))return false;if(focusOpt(f).inst){const F=N.focus;F.done.push(id);(F.doneD=F.doneD||{})[id]=S.day;try{f[7](N)}catch(e){console.error(e)}if(N.tag===S.player)log(`國策生效:${f[1]}(${f[2]})`,'good');return true}if(N.focus.cur)return false;N.focus.cur=id;N.focus.lockD=null;if(S.exp)N.focus.lockD=focusDays(f,N);
  const sv=N.focus.saved;N.focus.prog=sv&&sv[id]||0;if(sv)delete sv[id];return true}
// 取消目前的國策:進度保留在該國策上,之後再選會接著做
function cancelFocus(N){const F=N.focus;if(!F||!F.cur)return false;F.lockD=null;if(F.prog>0){F.saved=F.saved||{};F.saved[F.cur]=F.prog}F.cur=null;F.prog=0;return true}
function focusDay(N){if(S.exp&&S.day%7===0&&N.focus)focusBypass(N);const F=N.focus;if(!F||!F.cur)return;F.prog+=focusRate(N);const cf=focusById(N.tag,F.cur);if(F.prog>=(cf?focusDays(cf,N):FOCUS_DAYS)){const f=focusById(N.tag,F.cur);F.done.push(F.cur);(F.doneD=F.doneD||{})[F.cur]=S.day;F.cur=null;F.prog=0;F.lockD=null;
    if(f){try{f[7](N)}catch(e){console.error(e)}if(N.tag===S.player){log(`國策完成:${f[1]}(${f[2]})`,'good');if(typeof autoPauseHit==='function')autoPauseHit('focus',`國策「${f[1]}」完成`)}}}}
// AI 選國策的順序:新版國策可指定 ai 優先順序,否則由上往下
function aiPri(f){const o=focusOpt(f);return o.ai!=null?o.ai:f[4]}
// 新版:以原本的順序為準,看「有沒有用」與「局勢」前後移(所有國家同一套規則)
function aiFocusPri(N,f,lw){let p=aiPri(f);if(!S.exp||!T_ON('afoc'))return p;const o=focusOpt(f);
  if(o.line&&N.mainForce&&o.line!==N.mainForce||o.theater&&N.theaterPri&&o.theater!==N.theaterPri)p+=10;/* 非主力方向:天數 ×1.5 */
  if(o.line==='navy'&&N.cDock<8)p+=10;if(o.line==='army'&&lw)p-=8;return p}
function aiFocus(N){N.focus=N.focus||{cur:null,prog:0,done:[]};if(SMALL_TREE[N.tag])for(const x of focusList(N.tag))if(focusOpt(x).inst&&focusAvail(N,x))startFocus(N,x[0]);if(N.focus.cur)return;const lw=S.exp&&landWar(N);/* 測試用:window.ALTF=國家代號 時,該國電腦會走非歷史國策(而且優先),用來測非歷史路線的強度 */const alt=window.ALTF===N.tag;const ap=x=>aiFocusPri(N,x,lw)-(alt&&focusOpt(x).alt?50:0);const f=focusList(N.tag).filter(x=>(alt||!focusOpt(x).alt||focusOpt(x).aiAlt&&focusOpt(x).aiAlt(N))&&focusAvail(N,x)).sort((a,b)=>ap(a)-ap(b))[0];if(f)startFocus(N,f[0])}
// ---------- 西班牙內戰 ----------
function nationalistSide(i){const q=P[i];if(q.lat<36.1||q.lon<-9.5||q.lat<30)return true;// 摩洛哥、加那利等
  if(q.lon>.3)return false;// 加泰隆尼亞
  if(q.lon>-1.6&&q.lat<40.6)return false;// 瓦倫西亞、穆爾西亞
  if(q.lat>42.9&&q.lon>-7.2&&q.lon<-1.7)return false;// 巴斯克、阿斯圖里亞斯
  if(q.lat>39.6&&q.lat<41&&q.lon>-4.3&&q.lon<-2.6)return false;// 馬德里
  if(q.lat>37&&q.lat<39.6&&q.lon>-4.4&&q.lon<-1.6)return false;// 拉曼查、安達魯西亞東部
  return true}
function spanishCivilWar(){if(!alive('SPA')||N_('SPA').war.length)return;const R=N_('SPA');const NS=makeNation('NSP');
  Object.assign(NS,{pp:40,adv:[],tpl:defaultTpls(),trade:[],armies:[],wing:{},focus:{cur:null,prog:0,done:[]}});initMorale(NS);NS.ws=.8;NS.stab=.6;
  S.prov.forEach((q,i)=>{if(q.o==='SPA'&&q.c==='SPA'&&nationalistSide(i)){q.o='NSP';q.c='NSP'}});
  let k=0;for(const u of S.units)if(u.tag==='SPA'&&S.prov[u.p].c==='NSP'){u.tag='NSP';u.army=null;k++}
  // 國民軍至少要有一半兵力
  const rep=S.units.filter(u=>u.tag==='SPA');while(k<rep.length/1.2&&rep.length){const u=rep.pop();const ps=S.prov.map((q,i)=>i).filter(i=>S.prov[i].c==='NSP');u.tag='NSP';u.army=null;u.p=ps[Math.floor(rh('scw',u.id)*ps.length)];k++}
  for(const N of[R,NS]){const ps=S.prov.map((q,i)=>i).filter(i=>S.prov[i].o===N.tag).sort((a,b)=>PV[b]-PV[a]);N.capital=ps.includes(MAP.caps[N.tag])?MAP.caps[N.tag]:ps[0]}
  const sev=provByCity('塞維亞');if(sev>=0&&S.prov[sev].o==='NSP')NS.capital=sev;
  {const ps=S.prov.map((q,i)=>i).filter(i=>S.prov[i].c==='NSP'&&!colonial('SPA',i));for(let j=0;j<4;j++)addUnit('NSP','inf',ps[j%ps.length],1,.9)}
  NS.stock.inf=600;NS.stock.art=60;NS.stock.ftr=40;R.stock.ftr=Math.max(R.stock.ftr,40);
  for(const f of S.fleets)if(f.tag==='SPA'&&rh('scwf',f.id)<.4)f.tag='NSP';
  NS.homeP=S.prov.map((q,i)=>i).filter(i=>S.prov[i].o==='NSP');refreshAll();declareWar('NSP','SPA');S.scw=true;
  log('西班牙內戰爆發!佛朗哥領導的國民軍起兵反抗共和政府。各國可以派遣志願軍。','big')}
const VOL_MAX=4;
function volunteers(from,to,n){const N=N_(from);if(!N||!alive(to)||atWar(from,to)||N.war.length&&!S.scw)return '目前無法派遣志願軍。';
  const sent=S.units.filter(u=>u.vol===from).length+volWait(from).length;if(sent>=VOL_MAX)return `志願軍已達上限(${VOL_MAX} 個師)。`;
  /* 路線和送裝備相同(0.103.0):路不通就不能派,走同樣的天數。CAPT=oldvolrt 恢復成當天到 */const rt=volRouteOn()?aidRoute(from,to):null;if(rt&&!rt.days)return `志願軍到不了${nm(to)}:${rt.why}。`;
  const us=S.units.filter(u=>u.tag===from&&!u.volGo&&!u.sea&&u.att==null&&!hostileAdj(from,u.p)).sort((a,b)=>(a.type==='arm')-(b.type==='arm')).slice(0,Math.min(n,VOL_MAX-sent));
  if(!us.length)return '沒有可派遣的師團。';const p=deployProv(N_(to));if(p<0)return '目的地無法部署。';
  if(rt){for(const u of us)u.volGo={t:to,arr:S.day+rt.days};log(`${nm(from)}派往${nm(to)}的 ${us.length} 個師志願軍出發${volWay(rt)},約 ${rt.days} 天後抵達。`,(from===S.player||to===S.player)?'good':'');return true}
  for(const u of us){u.vol=from;u.tag=to;u.army=null;u.p=p;u.path=[];u.att=null}
  log(`${nm(from)}向${nm(to)}派出 ${us.length} 個師的志願軍。`,(from===S.player||to===S.player)?'good':'');return true}
function returnVolunteers(host,why,from){const back={};for(const u of S.units){if(u.vol&&u.tag===host&&(!from||u.vol===from)){const H=N_(u.vol);if(!H||!H.alive){u.vol=null;continue}const p=deployProv(H);if(p<0)continue;const R=back[u.vol]=back[u.vol]||{n:0,v:0,p};R.n++;u.tag=u.vol;u.vol=null;if(u.ctv){u.ctv=null;u.elite=true;u.nm='西班牙老兵';R.v++}/* 義大利「援助佛朗哥」 */u.army=null;u.p=p;u.path=[];u.att=null;u.sea=null}}
  /* 志願軍回國時告訴玩家(原本沒有任何訊息,不知道部隊去了哪裡) */if(S.player&&back[S.player]){const R=back[S.player];log(`派往${nm(host)}的志願軍 ${R.n} 個師回國${why?`(${why})`:''},部署在${pname(R.p)}${R.v?`;其中 ${R.v} 個師成為精銳「西班牙老兵」(攻防 +15%)`:''}。`,'good','mil')}}
function volTick(){if(S.scwDone&&NATION_DEF.NSP)NATION_DEF.NSP[0]='西班牙';
  /* 志願軍留到接受國不再打仗為止;接受國和派出國自己打起來也回國。原本只認西班牙內戰,派去其他戰爭的 10 天內就被送回來。CAPT=oldvol 恢復 */
  if(typeof window!=='undefined'&&window.CAPT==='oldvol'){for(const u of S.units)if(u.vol&&!(atWar(u.tag,'SPA')||atWar(u.tag,'NSP')))returnVolunteers(u.tag);return}
  for(const u of S.units){if(!u.vol)continue;const H=N_(u.tag);if(!H||!H.war.length)returnVolunteers(u.tag,`${nm(u.tag)}已經停戰`);else if(atWar(u.tag,u.vol))returnVolunteers(u.tag,`${nm(u.tag)}和${nm(u.vol)}已經開戰`,u.vol)}}
const SCW_EVENTS=[
 {id:'scw',d:[1936,7,17],cond:()=>alive('SPA')&&N_('SPA').ideo==='dem',run(){spanishCivilWar()}},
 {id:'vol_ax',d:[1936,8,20],cond:()=>S.scw&&alive('NSP')&&atWar('NSP','SPA'),run(){for(const[t,n]of[['GER',2],['ITA',3]])if(alive(t)&&N_(t).ai)volunteers(t,'NSP',n)}},
 {id:'scw_end',d:[1939,4,1],cond:()=>S.scw&&alive('SPA')&&alive('NSP')&&atWar('NSP','SPA')&&N_('SPA').ai&&cwHold()>=.5/* 國民軍要守住起兵時一半以上的土地 */,run(){log('共和政府的抵抗瓦解,馬德里陷落。','big');capitulate('SPA')}},
 {id:'vol_co',d:[1936,10,15],cond:()=>S.scw&&alive('SPA')&&atWar('NSP','SPA'),run(){if(alive('SOV')&&N_('SOV').ai)volunteers('SOV','SPA',2)}},
];
// ---------- 和平會議 ----------
/* 復國後加入我方陣營:照規則不會自動參加進行中的戰爭,寫清楚 */
function reviveNote(t){if(!S.player||t===S.player||!allied(S.player,t))return;const W=N_(S.player).war.filter(e=>e!==t&&alive(e)&&!N_(e).over&&!atWar(t,e));if(W.length)log(`${nm(t)}復國後是我們的盟友,但還沒有和${W.slice(0,3).map(nm).join('、')}${W.length>3?'等國':''}交戰:加入陣營不會自動參加已經在打的戰爭。它參戰以前,我軍可以通過它的領土,不能從那裡發動進攻。`,'')}
function reviveNation(t,provs,over,ideo,fac,quiet/* 呼叫的地方馬上會讓它參戰:由那邊再說明 */){const N=makeNation(t);N.alive=true;N.war=[];delete N.anx;N.guar=[];N.over=over||null;N.overD=over?S.day:null;delete N.pup;delete N.noLd;delete N.exitD;delete N.tmpG;N._sjw=0;/* 傀儡成立的日子:滿 SUBJ_WAIT 天後跟著宗主國參戰 */if(ideo)N.ideo=ideo;else if(!over&&fac&&S.fac[fac]&&alive(S.fac[fac].leader))N.ideo=N_(S.fac[fac].leader).ideo;/* 復國後加入陣營:政體跟著陣營領袖(原本留著當傀儡時的政體) */N.leader=over?'臨時政府':N.leader;N.ltr=null;N._m=null;if(over)N.p2rev=true;
  N.pp=N.pp||0;N.adv=[];N.lines=[];N.cons=[];N.train=[];N.ships=[];N.just=null;N.justDone=null;N.tpl=N.tpl||defaultTpls();N.trade=[];N.armies=[];N.wing={};N.focus=N.focus||{cur:null,prog:0,done:[]};initMorale(N);
  for(const i of provs){S.prov[i].o=t;S.prov[i].c=t}
  const ps=provs.slice().sort((a,b)=>PV[b]-PV[a]);N.capital=ps.includes(MAP.caps[t])?MAP.caps[t]:ps[0];
  const n=Math.max(2,Math.ceil(provs.length/4));for(let k=0;k<n;k++)addUnit(t,'inf',ps[k%ps.length],1,.8);
  if(fac&&S.fac[fac]){if(N.fac)leaveFaction(t);S.fac[fac].m.push(t);N.fac=fac}
  if(S.player&&t!==S.player&&over!==S.player)(S.rvN=S.rvN||{})[t]=S.day;/* 復國的國家:我國手上還有它的土地時提醒(rvDay) */
  if(fac&&!over&&!quiet)reviveNote(t);
  refreshAll();return N}
function winnerSide(main){const f=factionOf(main);return f?f.m.filter(alive):[main]}
function liberations(t,owned,main){const side=new Set(winnerSide(main));const by={};
  for(const i of owned){const X=P[i].tag;if(X===t||alive(X)||!NATION_DEF[X])continue;if(!side.has(S.prov[i].o))continue;(by[X]=by[X]||[]).push(i)}return by}
function doPuppet(t,main,owned){const side=new Set(winnerSide(main));const core=owned.filter(i=>P[i].tag===t&&side.has(S.prov[i].o));if(!core.length)return false;
  const M=N_(main);reviveNation(t,core,main,M.ideo,M.fac);log(`${nm(main)}在${nm(t)}扶植了傀儡政權。`,'big');return true}
function doLiberate(t,owned,main){const L=liberations(t,owned,main);const M=N_(main);let n=0;
  for(const[X,ps]of Object.entries(L)){reviveNation(X,ps,M.ideo==='com'?main:null,M.ideo==='com'?'com':null,M.fac);n++;log(`${nm(X)}在和平會議中重獲獨立。`,'big')}return n}
// 西班牙內戰期間援助共和政府(內戰結束時收回)
function scwAid(N,v){if(!alive('SPA')||!S.scw)return;const b=N_('SPA').lend;FX.lend(N,'SPA',v);S.scwLend=(S.scwLend||0)+(N_('SPA').lend-b)}
function peaceConference(t,main,owned){if(!alive(main))return;if(t==='SPA'&&main==='NSP'||t==='NSP'&&S.scw&&alive('SPA')){S.scwDone=t==='SPA';S.scw=false;if(S.scwLend){const Sp=N_('SPA');if(Sp)Sp.lend-=S.scwLend;S.scwLend=0}for(const X of Object.values(S.nations))if(X.lendOut&&X.lendOut.SPA)delete X.lendOut.SPA;/* 內戰期間的援助結束 */if(t==='SPA'){NATION_DEF.NSP[0]='西班牙';log('西班牙內戰結束,佛朗哥建立了新政權。','big')}else log('共和政府贏得了西班牙內戰。','big');return}const M=N_(main);const T=N_(t);
  if(t==='SPA'||t==='NSP'||(t==='FRA'&&alive('VIC')))return;
  const libs=Object.keys(liberations(t,owned,main));
  const choose=mode=>{if(mode==='puppet')doPuppet(t,main,owned);if(mode==='lib'||mode==='puppet+lib'){doLiberate(t,owned,main);if(mode==='puppet+lib')doPuppet(t,main,owned)}};
  if(main===S.player){
    const opts=[['吞併:保留各國佔領的領土',()=>{}],['建立傀儡政權:'+nm(t)+'的本土成為你的附庸',()=>{choose('puppet');refreshAll()}]];
    if(libs.length)opts.push([`解放 ${libs.map(nm).join('、')}`,()=>{choose('lib');refreshAll()}]);
    if(typeof showEvent==='function')showEvent(main,'和平會議',`${nm(t)}已經投降。戰勝國將決定它的命運:目前領土由各佔領國暫管。\n・吞併:你佔領的省份留在你手上,但算佔領區,工廠只有部分產出,而且會出現抵抗運動。\n・傀儡政權:${nm(t)}的本土交還給它,它成為你的附庸、加入你的陣營、一起作戰;你不再直接管這些省份,也不用面對抵抗運動。${libs.length?'\n・解放:把被'+nm(t)+'佔有的國家('+libs.map(nm).join('、')+')重新建國。':''}`,opts);return}
  // AI 戰勝國
  if(M.ideo==='dem')choose(libs.length?'puppet+lib':'puppet');
  else if(M.ideo==='com')choose(libs.length?'puppet+lib':'puppet');
  else if(T.major)choose('puppet')}
