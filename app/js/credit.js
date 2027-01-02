// ---------- 戰報裡坦克和空軍的功勞(0.78.25,只寫文字,不影響任何規則、亂數或電腦判斷;CAPT=nocr 關閉) ----------
/* 做法:玩家或盟友參與的戰鬥,每天結算時用同一套公式多算幾次「如果沒有……」:
     d 守方沒有飛機、a 攻方沒有飛機、t 攻方沒有裝甲師(讓後面排隊的師補上來)。
   守軍每天損失的組織度除以實際的,就是快慢的比例;打完再換算成天數。
   只加總在 t.cr(戰鬥追蹤,打完就丟),戰報只留下寫好的那一句 rec.cr。 */
const CRO={DAYS:3,/* 打滿幾天才寫 */AIR:2,/* 空軍至少差幾天 */AIRR:1.1,/* 攻勢失敗時,戰力比至少差幾成 */ARM:1.5,/* 沒有裝甲師要花幾倍時間 */PV:3,BIG:15,/* 小仗不寫:勝利點 3 以上的省份,或雙方合計 15 師以上 */ARMD:.5/* 裝甲師上場的日子占幾成 */};
function crOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nocr')}
/* 暫時把 tag 這一方在這個空域的飛機拿掉,算完放回去;和雙方都同盟的國家(大混戰時會有)兩邊都幫,不算誰的功勞 */
function crNoAir(tag,foe,p,fn){const z=PAZ[p],r=S.zair&&S.zair[z];if(!r)return fn();const cut=o=>{const x={};for(const t in o||{})if(!allied(tag,t)||allied(foe,t))x[t]=o[t];return x};
  S.zair[z]={F:cut(r.F),C:cut(r.C),T:r.T};try{return fn()}finally{S.zair[z]=r}}
/* b:這一天的戰鬥;pa、pd:上場的 [師,戰力](結算前) */
function crDay(b,G,pa,pd,apA,nbz,fl){const t=BT.get(b.E);if(!t||!t.sn||!crOn())return;const E=b.E,A=pa.map(x=>x[0]),D=pd.map(x=>x[0]);
  let a0=0,d0=0;for(const x of pa)a0+=x[1];for(const x of pd)d0+=x[1];d0=Math.max(.1,d0);const F=Math.max(.1,1-FORT_ORG*fl);
  const dep=on=>{if(!depthOn())return 1;let w=0;const s=new Set(on);for(const u of G)if(!s.has(u)&&u.org>.3&&(on===A||u.type!=='arm'))w+=UT(u).w;return depthF(w,b.wA*13,E)};
  let h=0;for(const d of D)h+=1-UT(d).hard*.4*(1-Math.min(1,apA/(UT(d).arml||6)));h/=D.length||1;
  const dmg=(r,co,dp)=>Math.min(.3,dp*.055*Math.min(6,r)*h)*F+co,air=()=>[zoneMod(b.at,E,nbz),zoneMod(b.dt,E,nbz),casOrg(b.at,E,nbz)];
  const p0=dep(A),z0=air(),r0=a0*z0[0]/(d0*z0[1]),c=t.cr=t.cr||{n:0,x:0,d:0,a:0,t:0,r:0,rd:0,ra:0,k:0,ap:0,al:0,g:{},m:{}};
  for(const k in c)if(typeof c[k]==='number')c[k]=+c[k].toFixed(4);/* 會跟著存檔,不留一長串小數 */c.n++;c.x+=dmg(r0,z0[2],p0);c.r+=Math.log(r0);
  {const z=crNoAir(b.dt,b.at,E,air),r=a0*z[0]/(d0*z[1]);c.d+=dmg(r,z[2],p0);c.rd+=Math.log(r)}
  {const z=crNoAir(b.at,b.dt,E,air),r=a0*z[0]/(d0*z[1]);c.a+=dmg(r,z[2],p0);c.ra+=Math.log(r)}
  const T=A.filter(u=>u.type==='arm');if(!T.length){c.t+=dmg(r0,z0[2],p0);return}
  /* 沒有裝甲師:其餘的師重新排進戰場寬度(少了一個方向,寬度也變窄) */
  const R=G.filter(u=>u.type!=='arm'),w=Math.max(1,Math.round((WIDTH[PT[E]]||8)*flankMult(b.at,Math.max(1,new Set(R.map(u=>u.p)).size),E)))*13,L=R.map(u=>[u,unitPow(u,E,true)]).sort((x,y)=>y[1]-x[1]),on=[];let s=0,v=0;
  for(const x of L){const q=UT(x[0]).w;if(on.length&&s+q>w)continue;on.push(x[0]);s+=q;v+=x[1]}
  c.t+=dmg(v*z0[0]/(d0*z0[1]),z0[2],dep(on));c.k++;{const q={};for(const u of T)q[u.tag]=(q[u.tag]||0)+1;for(const k in q){c.g[k]=(c.g[k]||0)+q[k];c.m[k]=Math.max(c.m[k]||0,q[k])}}/* 各國的裝甲師:師×天,和同時上場最多幾師 */
  c.ap+=D.reduce((q,u)=>q+UT(u).ap,0)/(D.length||1);c.al+=T.reduce((q,u)=>q+(UT(u).arml||6),0)/T.length}
// ---------- 下令時的天數(只顯示):我軍約幾天後開打,敵軍的師最快幾天能趕到 ----------
/* 走到「下一步就是 to」要幾天:和 moveUnits 同一套速度(每天的進度、進入敵區的倍率),每一省無條件進位 */
function crWalk(u,path,to){let x=u.p,d=0;const v=Object.create(u);for(const y of path){if(y===to)break;v.p=x;const r=marchRate(v,y);if(!(r>0))return null;d+=Math.max(1,Math.ceil((travelDays(x,y,u.type,UT(u).spd)*marchTm(v,y)-(x===u.p&&u.path[0]===y?u.prog||0:0))/r));x=y}return d}
/* 這個師約幾天後對 r 開打(下令後隔天才會動,所以至少 1 天);path 是下令後的路線,還沒下令就先找一條 */
function crEta(u,r){if(u.att===r||NB[u.p].includes(r)&&!(u.path.length&&u.path[0]!==r))return 1;const p=u.path.includes(r)?u.path:findPath(u.tag,u.p,r,u.type);if(!p||!p.length)return null;const d=crWalk(u,p,r);return d==null?null:d+1}
/* 能來增援的敵軍:先看隔壁的省份,隔壁沒有才往外找到 CRNEAR 省。只看地圖上看得到的位置,往哪裡走看不到,所以說的是「趕得到」,不是「會來」。
   正在進攻別處、在海上的不算。回傳 {near 是不是隔壁, L 每個師最快幾天,由快到慢} */
const CRNEAR=3;
function crNear(r){const me=S.player,seen=new Set([r]);let ring=[r];for(let h=1;h<=CRNEAR;h++){const nx=[],L=[];for(const x of ring)for(const y of NB[x])if(y<NL&&!seen.has(y)&&atWar(me,S.prov[y].c)){seen.add(y);nx.push(y)}
    for(const p of nx){const pc={};for(const u of S.at[p]||[]){if(u.sea||u.att!=null||!atWar(me,u.tag)||(u.org||0)<.1||!canEnter(u.tag,r))continue;const k=u.tag+u.type,pa=pc[k]!==undefined?pc[k]:pc[k]=findPath(u.tag,p,r,u.type,true,true);if(!pa||!pa.length)continue;const d=crWalk(u,pa,-1);if(d!=null)L.push(d)}}
    if(L.length)return{near:h===1,L:L.sort((a,b)=>a-b)};ring=nx}
  return{near:false,L:[]}}
/* 給下令回饋和滑鼠提示用的一兩句話;days 有給就用它(登陸,天數別處已經寫了),否則照走路算;late:順便寫最後到的(滑鼠提示用,下令回饋另有「抵達時間不同」) */
function crOrderTxt(us,r,days,late){if(typeof window!=='undefined'&&window.CAPT==='nocr'||!S.player||!atWar(S.player,S.prov[r].c))return'';const me=S.player;
  const n=(S.at[r]||[]).filter(u=>!u.sea&&atWar(me,u.tag)).length,W=us.filter(u=>!u.sea&&u.tag===me),X=[];
  /* 每個師:走到開打(沒有守軍就是走到佔領);途中先遇到別的敵軍時,記下在哪裡先打 */
  if(days==null)for(const u of W){if(u.att===r){X.push([1,r]);continue}const p=u.path.includes(r)?u.path.slice(0,u.path.indexOf(r)+1):NB[u.p].includes(r)?[r]:findPath(u.tag,u.p,r,u.type);if(!p||!p.length)continue;const m=p.find(q=>q!==r&&hostileAt(me,q)),to=m!=null?m:r,d=crWalk(u,p,m!=null||n?to:-1);if(d!=null)X.push([d+(m!=null||n?1:0),to])}
  X.sort((a,b)=>a[0]-b[0]);if(days==null&&!X.length)return'';const dir=X.filter(x=>x[1]===r).map(x=>x[0]),T=days!=null?days:dir[0];
  if(T==null)return`${X[0][0]<=1?"明天就":`約 ${X[0][0]} 天後`}會先在途中的${pname(X[0][1])}開打。`;/* 之後要多久才到,看那一仗打多久,算不準就不寫 */
  const v=days!=null?'上岸':n?'開打':'佔領',{near,L:E}=crNear(r),k=E.filter(d=>d<=T).length,w=near?'隔壁':'附近';
  return(days!=null?'':n?(T<=1?'明天就開打':`約 ${T} 天後開打`)+(late&&dir[dir.length-1]>T+2?`(最後一個師約 ${dir[dir.length-1]} 天後到)`:'')+`,守軍現在 ${n} 師。`:`那裡現在沒有守軍,最快約 ${T} 天後佔領。`)
    +(!E.length?`附近 ${CRNEAR} 省內看不到能來增援的敵軍。`:`${w}有 ${E.length} 個敵軍師能來增援,最快 ${E[0]} 天到,${!k?`${v}前趕不到`:k===E.length?`${v}前${k>1?'都':''}趕得到`:`其中 ${k} 個${v}前趕得到`}(會不會來看不出來)。`)}
// ---------- 句子 ----------
/* 打完(或打下當天)寫一句;沒有明顯作用就回傳 ''。won:攻方打贏 */
/* 我國被打不穿的裝甲師突破:提醒可以改編成反戰車步兵師(0.104.1)。同一天的不同視窗都寫,之後 180 天內不再寫;已經有打得穿的步兵師就不寫 */
function crAtTip(t){const me=S.player,N=me&&N_(me);if(!N||t.dt!==me||N.ai)return'';if(S.atTip!=null&&S.day!==S.atTip&&S.day-S.atTip<180)return'';if(S.units.some(u=>u.tag===me&&!u.dead&&UT(u).cat==='inf'&&UT(u).ap>=5))return'';S.atTip=S.day;
  return has(N,'at1')?'(可以在陸軍頁把步兵師改編成「反戰車步兵師」,不用另外的裝備種類)':'(研究「反戰車砲 I」以後,可以把步兵師改編成「反戰車步兵師」)'}
function crTxt(t,won){const c=t&&t.cr;if(!c||!crOn()||c.n<CRO.DAYS||PV[t.E]<CRO.PV&&t.maxA+t.maxD<CRO.BIG||!(c.x>0))return'';
  const me=S.player,mine=g=>g===me||allied(me,g),atk=mine(t.at),n=c.n,out=[],Q=x=>(+x).toFixed(2),R=Math.exp(c.r/n);
  /* 裝甲師:攻方打贏、多半日子有裝甲師上場,而且沒有它們要花 1.5 倍以上的時間 */
  if(won&&c.k>=n*CRO.ARMD&&c.x>=c.t*CRO.ARM){const g=Object.keys(c.g).sort((a,b)=>c.g[b]-c.g[a])[0];
    out.push(`${g===me?'我軍':t.nm&&t.nm[g]||nm(g)} ${c.m[g]} 個裝甲師突破了防線${c.ap<=c.al*.75?',守軍的火力打不穿它們'+crAtTip(t):''}`)}
  /* 飛機:攻方打贏時換算成天數;沒打贏時只寫戰力比 */
  /* 兩邊的飛機都有明顯作用時,先寫我方的 */
  if(won){const dd=n-n*c.x/Math.max(c.x,c.d),da=c.a>0?n*c.x/c.a-n:99,D=Math.floor(dd),A=Math.floor(da),/* 真的拿掉飛機重跑時,相差的天數多半比這個估計多,所以無條件捨去,寫「至少」 */o1=dd>=CRO.AIR,o2=da>=CRO.AIR;
    if(atk){if(o2)out.push(da>n?'有飛機助攻,省下一半以上的時間':`有飛機助攻,至少提早 ${A} 天打下`);else if(o1)out.push(`守軍有空中掩護,至少多擋了 ${D} 天`)}
    else if(o1)out.push(`有空中掩護,至少多守了 ${D} 天`);else if(o2)out.push(da>n?'敵機助攻,少守了一半以上的時間':`敵機助攻,至少提早 ${A} 天失守`)}
  else{const rd=Math.exp(c.rd/n);if(rd>=R*CRO.AIRR)out.push(atk?`守軍有空中掩護,我軍的平均戰力比從 ${Q(rd)} 降到 ${Q(R)}`:`有空中掩護,敵軍的平均戰力比從 ${Q(rd)} 降到 ${Q(R)}`)}
  return out.join(';')}
/* 我方的地方失守時:用正在打的這一仗,或 10 天內剛打輸的那一仗 */
function crLost(p,tag){const t=BT.get(p);if(t&&(t.at===tag||allied(t.at,tag))){const x=crTxt(t,true);return x?x+'。':''}
  const r=(S.btLog||[]).slice().reverse().find(r=>r.E===p);return r&&r.won&&r.cr&&S.day-r.d1<=10&&(r.at===tag||allied(r.at,tag))?r.cr+'。':''}
/* 守住的時候原本戰報完全不寫:勝利點 3 以上或首都,空軍真的有幫忙才寫;同一省 30 天一次(記在 rec.cl) */
function crHeld(r){const me=S.player;if(r.won||!r.cr||!(r.dt===me||(r.td||[]).includes(me))||PV[r.E]<3&&N_(me).capital!==r.E)return;const c=S.prov[r.E].c;if(c!==me&&!allied(me,c))return;
  if((S.btLog||[]).some(x=>x!==r&&x.E===r.E&&x.cl&&S.day-x.cl<30))return;r.cl=S.day;log(`${pname(r.E)}守住了,${btNm(r)(r.at)}打了 ${r.d1-r.d0} 天沒有打下來。${r.cr}。`,'good','mil')}
