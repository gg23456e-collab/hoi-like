// 戰爭貢獻紀錄(和會第 1 階段:只記錄與顯示,還不換算成點數)
// S.ctb[敵國][我國] = [擊傷, 自身損失, 投入兵力, 援助, 擊沉, 擊落]
// ・打誰的兵算對誰:傷害記在被打的那一國名下
// ・同一場戰鬥有多國參戰時,按各師戰力比例分
// ・志願軍算派出國的
const CTB_K=[
  {k:'dmg',n:'擊傷敵軍',s:'擊傷',u:'師',dg:1,d:'對這個國家的部隊造成的兵力損失,換算成師(戰鬥、撤退、被殲滅都算)。同一場戰鬥有幾國一起打時,按各師戰力分。'},
  {k:'loss',n:'自身損失',s:'損失',u:'師',dg:1,d:'和這個國家作戰時,自己損失的兵力(換算成師)。'},
  {k:'dd',n:'投入兵力',s:'兵力',u:'師·月',dg:0,d:'面對這個國家的前線師團數 × 時間(和它的領土相鄰、或在它的領土上)。'},
  {k:'aid',n:'援助',s:'援助',u:'工廠日',dg:0,d:'送給正在和這個國家作戰的國家的裝備與工廠(飛機的造價只算一半)。受援國同時有幾個敵人時平均分。'},
  {k:'nav',n:'擊沉艦艇',s:'擊沉',u:'工廠日',dg:0,d:'擊沉這個國家的艦艇,以造船成本計(戰艦遠比驅逐艦重)。'},
  {k:'air',n:'擊落敵機',s:'擊落',u:'架',dg:0,d:'空戰中擊落這個國家的飛機。'}];
const CTB_DMG=0,CTB_LOSS=1,CTB_DD=2,CTB_AID=3,CTB_NAV=4,CTB_AIR=5;
function cTag(u){return u.vol&&alive(u.vol)?u.vol:u.tag}
function ctbAdd(en,t,i,v){if(!(v>0)||!en||!t||en===t)return;const C=S.ctb||(S.ctb={});const E=C[en]||(C[en]={});const a=E[t]||(E[t]=[0,0,0,0,0,0]);a[i]+=v}
// 一個師損失 dS:按 by(攻方或守方的 [師,戰力] 清單)的戰力比例,記給造成傷害的國家
function ctbHit(by,u,dS,E){if(!(dS>0)||!by.length)return;let sw=0;for(const x of by)sw+=x[1];if(!(sw>0))return;
  for(const[a,w]of by){const s=dS*w/sw;const t=cTag(a);ctbAdd(u.tag,t,CTB_DMG,s);ctbAdd(a.tag,cTag(u),CTB_LOSS,s);
    if(E!=null){const D=S.pdmg||(S.pdmg={});const o=D[E]||(D[E]={});o[t]=(o[t]||0)+s}}}
// 戰鬥:守方的損失記給攻方(也記進這個省份的持有權);攻方的損失記給守方
function ctbBattle(E,pa,pd,s0){for(const[d]of pd)ctbHit(pa,d,s0.get(d)-d.str,E);for(const[a]of pa)ctbHit(pd,a,s0.get(a)-a.str,null)}
// 投入兵力:每 5 天,前線的師(和敵國領土相鄰或在敵國領土上)記給所面對的敵國
function ctbFront(){if(S.day%5)return;for(const u of S.units){if(u.sea)continue;const N=N_(u.tag);if(!N||!N.war.length)continue;const en=new Set();
    const c0=S.prov[u.p]&&S.prov[u.p].c;if(c0&&atWar(u.tag,c0))en.add(c0);for(const y of NB[u.p]){if(y>=NL)continue;const c=S.prov[y].c;if(c&&atWar(u.tag,c))en.add(c)}
    if(!en.size)continue;const v=5/30*u.str/en.size;const t=cTag(u);for(const e of en)ctbAdd(e,t,CTB_DD,v)}
  // 國策、事件給的援助(舊的租借):援助方每 5 天記一次實際付出的工廠
  for(const N of Object.values(S.nations)){if(!N.alive||!N.lendOut)continue;for(const t in N.lendOut){if(!alive(t)||!(N.lendOut[t]>0))continue;const en=N_(t).war.filter(alive);for(const e of en)ctbAdd(e,N.tag,CTB_AID,N.lendOut[t]*5/en.length)}}}
// 佔領時凍結持有權:佔領者先拿 20%(走進去也算),其餘 80% 按這個省份的擊傷比例分;沒有人打過就全部給佔領者
function ctbCapture(p,old){const q=S.prov[p];const D=S.pdmg&&S.pdmg[p];if(S.pdmg)delete S.pdmg[p];
  if(q.c===q.o||!atWar(q.c,old)){delete q.hs;return}
  const hs={};hs[q.c]=.2;let tot=0;const ok={};if(D)for(const t in D)if(alive(t)&&(t===q.c||atWar(t,old))){ok[t]=D[t];tot+=D[t]}
  if(tot>0)for(const t in ok)hs[t]=(hs[t]||0)+.8*ok[t]/tot;else hs[q.c]=1;
  for(const t in hs)hs[t]=Math.round(hs[t]*1000)/1000;q.hs=hs}
// ---- 顯示用 ----
const CTB_PAL=['#e0a63a','#4f9fe8','#e2683a','#3fb68e','#c56bd6','#8fb339','#e05a77','#5ec4d4','#b08a5a','#9a9ae8'];
/* 同一個國家投降後改成對方的傀儡政府(例如波蘭):貢獻是投降前立下的,用原本的國名,並註明 */
const ctbName=(t,en)=>{const N=N_(t);return N&&N.pup&&N.pup===N.over&&(t===en||N.pup===en||allied(t,en))?`${nm0(t)}(投降前)`:nm(t)};
// 對某國的貢獻:回傳 {rows:[{t,v:[6 項]}], tot:[6 項]},依擊傷排序
function ctbOf(en){const E=S.ctb&&S.ctb[en];if(!E)return null;const rows=Object.entries(E).map(([t,v])=>({t,v})).filter(r=>r.v.some(x=>x>.005));
  if(!rows.length)return null;const tot=CTB_K.map((_,i)=>rows.reduce((s,r)=>s+r.v[i],0));
  rows.sort((a,b)=>(b.t===S.player)-(a.t===S.player)||b.v[0]-a.v[0]||b.v[2]-a.v[2]);return{rows,tot}}
