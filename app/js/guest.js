// 非交戰國的駐軍被圍:和圍城的國家沒有交戰、又斷補給滿 60 天,就繳械離開(人力回國,裝備留下)。所有國家同一條規則。設計:docs/待辦.md「非交戰國駐軍被圍」。CAPT=nointern 關閉
'use strict';
const NTR_WARN=30,NTR_DAYS=60;
/* 這支部隊是不是被「沒有和它交戰的國家」圍住:在盟友的土地上、和有補給的地方完全斷開;會進攻這塊地的國家都沒有和它交戰。回傳圍城的國家,不成立回傳 null */
function ntrFoes(u,C){if(u.sea||u.dead)return null;const c=S.prov[u.p].c,t=u.tag;if(c===t||!withus(c,t)||inSupply(u))return null;
  const K=C[t]=C[t]||{LD:friendComp(t),m:{}},k=K.LD[u.p];if(K.m[k]===undefined){const s=S.sup&&S.sup[t],E=new Set();let sup=false;for(let i=0;i<NL&&!sup;i++){if(K.LD[i]!==k)continue;if(s&&s[i]>0)sup=true;const h=S.prov[i].c;for(const q of NB[i])if(q<NL&&K.LD[q]!==k&&atWar(h,S.prov[q].c))E.add(S.prov[q].c)}K.m[k]=sup||!E.size||[...E].some(e=>atWar(t,e))?null:[...E]}
  return K.m[k]}
function ntrDay(){if(!S.exp||window.CAPT==='nointern')return;const C={},out={},warn={};
  for(const u of S.units){const E=ntrFoes(u,C);if(!E){if(u.nt!=null)delete u.nt;continue}if(u.nt==null)u.nt=S.day;const d=S.day-u.nt,k=u.tag+'|'+u.p;if(d>=NTR_DAYS)(out[k]=out[k]||{E,us:[]}).us.push(u);else if(d===NTR_WARN&&u.tag===S.player)(warn[k]=warn[k]||{E,us:[]}).us.push(u)}
  for(const k in warn){const{E,us}=warn[k],p=us[0].p,m=`我國 ${us.length} 個師在${pname(p)}被${E.map(nm).join('、')}圍住,已經 ${NTR_WARN} 天沒有補給。我國和${E.length>1?'它們':nm(E[0])}沒有交戰,再 ${NTR_DAYS-NTR_WARN} 天沒有補給,這些師會繳械離開:人力回國,裝備留下。`;log(m,'warn','mil');if(window.autoPauseHit)window.autoPauseHit('enc',m,false,p)}
  for(const k in out){const{E,us}=out[k],t=us[0].tag,p=us[0].p,N=N_(t);for(const u of us)if(u.cv)cvCancel(N,u);const G=disbandGain(us),X=new Set(us);for(const u of us){if(u.type==='arm'&&N._tkW)(N._tkW.x0=N._tkW.x0||{})[u.id]=1;u.dead=true}
    N.mp+=G.mp;S.units=S.units.filter(u=>!X.has(u));if(S.at[p])S.at[p]=S.at[p].filter(u=>!X.has(u));N._mobD=null;S.ntN=(S.ntN||0)+us.length;(S.ntL=S.ntL||[]).push([S.day,t,p,us.length,E.join()]);/* 最近 20 次,查問題用 */if(S.ntL.length>20)S.ntL.shift();
    const c=S.prov[p].c,me=S.player,why=`被圍 ${NTR_DAYS} 天沒有補給,和${E.map(nm).join('、')}又沒有交戰`;
    if(t===me){const m=`我國在${pname(p)}的 ${us.length} 個師${why},已經繳械離開。人力回國 ${Math.round(G.mp)}k,裝備留下。`;log(m,'warn','mil');if(window.autoPauseHit)window.autoPauseHit('enc',m,false,p)}
    else if(E.includes(me)||c===me)log(`${nm(t)}在${pname(p)}的 ${us.length} 個師${why},已經繳械離開。${E.includes(me)&&!guestBlock(me,p)?`現在可以進攻${pname(p)}了。`:''}`,E.includes(me)?'good':'warn','mil')}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{ntrDay()}catch(e){if(!window._ntrErr){window._ntrErr=1;console.error(e)}}return r}}
Object.assign(window,{ntrDay,ntrFoes});
