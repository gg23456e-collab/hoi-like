// 重建(0.55):戰後的兩個決議「重建城市」「援助重建」。設計:docs/待辦.md「重建」。CAPT=norebuild 關閉
'use strict';
/* 開啟條件和戰後國策相同(postOpen);一次一座城、一次一國。工程記在 N.rb={c:{p,left},a:{t,left}},只有沒有戰爭的日子才會前進 */
const RB_PP=50,RB_DAYS=90,RB_VP=5,RB_AI=150;
const rbOn=()=>!!S.exp&&window.CAPT!=='norebuild';
const rbCityOK=(tag,i)=>{const q=S.prov[i];return P[i].tag===tag&&q.capD!=null&&q.c===tag&&q.o===tag&&PV[i]>=RB_VP};
/* 本土曾被佔領、現在在我國手上的城市(不含做過的;正在做的也留在名單裡,才看得到進度) */
function rbCities(N){if(!rbOn())return[];const L=[];for(let i=0;i<NL;i++)if(rbCityOK(N.tag,i)&&!(N.decDone||[]).includes('rb_city:'+i))L.push(i);return L.sort((a,b)=>PV[b]-PV[a]||a-b).map(String)}
function rbLands(N){return rbOn()?postAidList(N,999).filter(t=>!(N.decDone||[]).includes('rb_aid:'+t)):[]}
const rbSeen=N=>!N.war.length&&(postLastWar(N)!=null||dateOf(S.day).y>=POST_YEAR);
const rbVis=(L,k)=>({f:N=>rbOn()&&rbSeen(N)&&(!!(N.rb&&N.rb[k])||L(N).length>0),t:k==='c'?`沒有戰爭,而且有曾被佔領的本土城市(勝利點 ${RB_VP} 以上)`:'沒有戰爭,而且有本土曾被佔領的國家'});
function rbStart(k,t){return N=>{N.rb=N.rb||{};N.rb[k]=k==='c'?{p:+t,left:RB_DAYS}:{t,left:RB_DAYS}}}
function rbTxt(N,k){const w=N.rb&&N.rb[k];if(!w)return '';return `正在${k==='c'?`重建${pname(w.p)}`:`援助${nm(w.t)}`},還要 ${w.left} 天${N.war.length?'(交戰中暫停,和平後繼續)':''}`}
/* 對方在自己手上、旁邊沒有敵軍的最大港口;沒有港口就走鐵路 */
/* 先找和首都連在一起的港口,沒有才用海外的(荷蘭的機器原本在巴達維亞卸船) */
function rbPort(t){const cap=N_(t).capital,H=new Set();if(cap!=null&&cap>=0){H.add(cap);for(const i of H)for(const q of NB[i])if(q<NL&&P[q].tag===t)H.add(q)}
  let b=-1;const v=i=>(H.has(i)?1e4:0)+PV[i];for(let i=0;i<NL;i++)if(P[i].tag===t&&S.prov[i].c===t&&P[i].s.length&&!hostileAdj(t,i)&&(b<0||v(i)>v(b)))b=i;return b}
/* 兩國首都之間有走得到的陸路(只走兩國和同盟的地方):坐火車,到首都;不然在對方的港口卸船 */
function rbLand(a,b){const A=N_(a).capital,B=N_(b).capital;if(A==null||B==null||A<0||B<0)return false;const H=new Set([A]);for(const i of H){if(i===B)return true;for(const q of NB[i])if(q<NL&&!H.has(q)){const c=S.prov[q].c;if(c===a||c===b||allied(a,c)||allied(b,c))H.add(q)}}return false}
function rbAt(a,t){const c=N_(t).capital;if(rbLand(a,t))return `在${pname(c)}到站`;const h=rbPort(t);return h>=0?`在${pname(h)}卸船`:`運到${pname(c)}`}
function rbSay(N,m){if(N.tag!==S.player)return;log(m,'good');if(typeof chron==='function')chron(m,'aid')}
function rbDoneCity(N,p){const q=S.prov[p];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q.civ++;const one=!N.rbN&&pname(p)!=='南京';N.rbN=(N.rbN||0)+1;rbSay(N,`${pname(p)}的重建完工了。${one?'工廠的煙囪又開始冒煙。':''}`)}
function rbDoneAid(N,t){postBuild(N_(t),1);N.aidB=N.aidB||{};if(N.aidB[t]==null)N.aidB[t]=S.day;const at=rbAt(N.tag,t);
  rbSay(N,`我國援助${nm(t)}重建,第一批機器${at}。`);if(t===S.player){const m=`${nm(N.tag)}援助我國重建,第一批機器${at}。`;log(m,'good');if(typeof chron==='function')chron(m,'aid')}}
/* 沒有戰爭時已經不可能完工(城市割讓、對方滅亡或成為敵人):取消,點數退回,次數也還回來 */
function rbCancel(N,k,key,why){delete N.rb[k];N.pp=(N.pp||0)+RB_PP;N.decDone=(N.decDone||[]).filter(x=>x!==key);if(N.decDoneD)delete N.decDoneD[key];if(N.tag===S.player)log(`${why},重建取消,退回 ${RB_PP} 政治點數。`,'warn')}
function rbDay(){if(!rbOn())return;for(const N of Object.values(S.nations)){const R=N.rb;if(!R||!N.alive||N.war.length)continue;let ch=false;
  if(R.c){const w=R.c;if(!rbCityOK(N.tag,w.p))rbCancel(N,'c','rb_city:'+w.p,`${pname(w.p)}已經不在我國手上`);else if(--w.left<=0){delete R.c;rbDoneCity(N,w.p);ch=true}}
  if(R.a){const w=R.a,T=N_(w.t);if(!T||!T.alive||T.war.some(x=>allied(N.tag,x)))rbCancel(N,'a','rb_aid:'+w.t,T&&T.alive?`${nm(w.t)}正在和我國的盟友交戰`:`${nm(w.t)}已經不存在`);
    else if(w.left>1)w.left--;else if(postLand(w.t)){delete R.a;rbDoneAid(N,w.t);ch=true}/* 對方的城市都在前線旁時,等到有安全的地方才完工 */}
  if(ch)refreshAll()}}
const rbBusy=k=>N=>N.rb&&N.rb[k]?`${rbTxt(N,k)}。一次只能進行${k==='c'?'一座城市':'一個國家'}`:true;
Object.assign(DECISIONS,{
  rb_city:{n:t=>t?`重建城市:${pname(+t)}`:'重建城市',d:`把打壞的城市修好。${RB_DAYS} 天完工,一次一座;途中再開戰就暫停,和平後接著做。每座城市只能重建一次。`,cat:'pol',cost:RB_PP,once:true,open:true,tn:t=>pname(+t),tu:'座',
    vis:rbVis(rbCities,'c'),avail:L_POST,targets:rbCities,tok:rbBusy('c'),noT:`沒有其他曾被佔領、還沒重建的本土城市(勝利點 ${RB_VP} 以上)`,note:(t,N)=>rbTxt(N,'c'),
    fx:t=>[['fn',`${RB_DAYS} 天後,${t?pname(+t):'那座城市'}民用工廠 +1(建築格滿了就多一格)`,rbStart('c',t)]],
    ai:N=>(N.pp||0)>=RB_AI},
  rb_aid:{n:t=>t?`援助重建:${nm(t)}`:'援助重建',d:`幫助本土曾被佔領的國家重建。${RB_DAYS} 天完成,一次一國;途中我國再開戰就暫停,和平後接著做。每國只能援助一次。加入陣營的 +10 分不會疊加,用國策「一起重建」援助過的也算。`,cat:'dip',cost:RB_PP,once:true,open:true,
    vis:rbVis(rbLands,'a'),avail:L_POST,targets:rbLands,tok:rbBusy('a'),noT:'沒有其他本土曾被佔領、還沒援助過的國家',note:(t,N)=>[rbTxt(N,'a'),N.aidB&&N.aidB[t]!=null?'已經援助過,只有工廠,加入陣營的 +10 分不會再加':''].filter(Boolean).join(';'),
    fx:t=>[['fn',`${RB_DAYS} 天後,${t?nm(t):'對方'}最大的城市民用工廠 +1${t&&S.player&&N_(S.player).aidB&&N_(S.player).aidB[t]!=null?'':';加入我國陣營的意願 +10'}`,rbStart('a',t)]],
    ai:(N,t)=>(N.pp||0)>=RB_AI&&!rbCities(N).length&&(allied(N.tag,t)||N_(t).over===N.tag)},
});
