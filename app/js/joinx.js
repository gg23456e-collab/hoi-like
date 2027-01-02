// 盟軍跟玩家一起進攻(0.107.0):和電腦盟友之間的「旁邊的盟友一起算」(ai.js besideUs)同一套條件,玩家帶頭時也適用。CAPT=nopj 關閉
// 只算已經站在目標旁邊、和對方交戰、沒有別的任務、扣掉留守以後有空的電腦盟友。合起來超過它們自己進攻時要的戰力比,就和玩家同一天進攻。
// 不從別處調兵、不集結,玩家也不能指揮它們。玩家停手、或打成僵局時,它們也會停。
'use strict';
const PJ_RE=4;/* 已經在打的,每 4 天再看一次(和電腦思考的間隔相同) */
const pjOn=()=>!!(S&&S.exp&&S.player)&&besideOn()&&!(typeof window!=='undefined'&&window.CAPT==='nopj')&&!N_(S.player).ai;
/* us:玩家會打 e 的師(還沒走到旁邊的,當成已經到了)。回傳 {all 旁邊的盟軍師, war 其中在交戰的, go 會一起打的, r 合起來的戰力比, need 它們要的, on 已經在打的} */
function pjPlan(us,e){const me=S.player,N=N_(me),x=S.prov[e].c,R={all:0,war:0,go:[],on:0,r:0,need:0};
  for(const q of NB[e])if(q<NL&&friendly(me,q))for(const u of S.at[q]||[])if(!u.sea&&u.tag!==me&&allied(me,u.tag)&&N_(u.tag).ai){R.all++;if(atWar(u.tag,x)&&canStrike(u.tag,q,e))R.war++}
  if(!R.war)return R;const{out,on}=besideUs(N,e,false);R.on=on.length;if(!out.length)return R;R.out=out.length;
  const L=us.filter(u=>!u.sea&&u.tag===me),far=L.filter(u=>!NB[u.p].includes(e)),X=L.concat(on),U=X.concat(out),zm=zoneMod(me,e,1),dirs=new Set(U.filter(u=>!far.includes(u)).map(u=>u.p)).size+(far.length?1:0);
  const W=Math.round((WIDTH[PT[e]]||8)*flankMult(me,Math.max(1,dirs),e))*13,ds=defEstPow(me,e,null)*zoneMod(x,e,1),A=capPow(U.map(u=>[u,unitPow(u,e,true)*zm]),W)*depthEst(U,W,e),c={};
  for(const u of out)c[u.tag]=(c[u.tag]||0)+1;const lead=Object.keys(c).sort((a,b)=>c[b]-c[a]||(a<b?-1:1))[0];R.r=A/Math.max(1,ds);R.need=awNeed(N_(lead),e,[...new Set(out.map(u=>u.p))],{});
  if(!(ds<=0)&&!(R.r>R.need))return R;let w=0;for(const u of X)w+=UT(u).w;const cap=W*1.3;/* 和電腦一樣:派到約戰場寬度的 1.3 倍 */
  for(const[u]of out.map(u=>[u,unitPow(u,e,true)]).sort((a,b)=>b[1]-a[1]||a[0].id-b[0].id)){const k=UT(u).w;if(w+k>cap)continue;R.go.push(u);w+=k}if(!R.go.length)R.full=true;return R}
const pjBy=g=>{const c={};for(const u of g)c[u.tag]=(c[u.tag]||0)+1;return Object.keys(c).sort((a,b)=>c[b]-c[a]||(a<b?-1:1)).map(t=>`${nm(t)} ${c[t]}`).join('、')};
/* 下令前的滑鼠提示、下令後的回饋:旁邊的盟軍會不會一起打 */
function pjTxt(us,e){if(!pjOn()||e>=NL||!atWar(S.player,S.prov[e].c)||!us.some(u=>!u.sea&&u.tag===S.player)||!(S.at[e]||[]).some(u=>!u.sea&&atWar(S.player,u.tag)))return'';const R=pjPlan(us,e);if(!R.all)return'';
  const far=us.some(u=>!u.sea&&!NB[u.p].includes(e))?'部隊到旁邊時會再算一次。':'';
  if(R.go.length)return `旁邊的盟軍 ${R.go.length} 個師會一起打(${pjBy(R.go)}),合起來戰力比約 ${R.r.toFixed(2)}。${far}`;
  const h=`旁邊有盟軍 ${R.all} 個師,`;
  if(!R.war)return h+`但它們沒有和${nm(S.prov[e].c)}交戰,或不能從那裡進攻。`;
  if(R.on)return h+`其中 ${R.on} 個已經在打這裡。`;
  if(!R.out)return h+'現在不會一起打:要留守、正在恢復,或有別的任務。';
  if(R.full)return h+'不用一起打:戰場寬度已經站滿。';
  return h+`現在不會一起打:合起來戰力比約 ${R.r.toFixed(2)},它們要 ${R.need.toFixed(2)} 以上才會進攻。${far}`}
/* 每天移動之前 */
function pjDay(){if(!pjOn())return;const me=S.player,T=new Map();if(N_(me).war.length)for(const u of S.units){if(u.tag!==me||u.sea||u.cv)continue;const e=u.att!=null?u.att:u.path.length===1&&NB[u.p].includes(u.path[0])&&hostileAt(me,u.path[0])?u.path[0]:null;if(e!=null&&e<NL&&atWar(me,S.prov[e].c)){const a=T.get(e)||[];a.push(u);T.set(e,a)}}
  /* 玩家停手、打成僵局:跟著打的也停(快打贏時讓它們打完) */
  for(const u of S.units){if(u.pj==null)continue;const e=u.pj,go=u.att===e||u.path.length===1&&u.path[0]===e;if(!go){delete u.pj;continue}const b=(S.battles||[]).find(b=>b.E===e&&b.us.includes(u)),st=b&&battleStalled(b);
    if(st||!T.has(e)&&!(b&&b.r>=1)){u.att=null;u.path=[];delete u.pj;if(st){const X=N_(u.tag);(X._stop=X._stop||{})[e]=S.day}}}
  const C=S.pjD=S.pjD||{};for(const e in C)if(!T.has(+e))delete C[e];
  for(const[e,us]of T){if(C[e]!=null&&(S.day-C[e])%PJ_RE)continue;const first=C[e]==null;if(first)C[e]=S.day;if(!(S.at[e]||[]).some(u=>!u.sea&&atWar(me,u.tag)))continue;const R=pjPlan(us,e);if(!R.go.length)continue;
    for(const u of R.go){u.path=[e];u.rd=null;u.prog=0;u.pj=e;mvNote(u,'at','和玩家一起進攻')}log(`${pname(e)}:旁邊的盟軍 ${R.go.length} 個師跟著我軍一起進攻(${pjBy(R.go)})。`,'good','mil')}}
{const o=window.step;window.step=function(){try{pjDay()}catch(e){if(!window._pjErr){window._pjErr=1;console.error(e)}}return o.apply(this,arguments)}}
