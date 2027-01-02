// 他們回家了(0.105.1):我國投降時有盟軍在我國被俘,等抓走他們的國家投降或停戰、我國也沒有戰爭滿 30 天,由被俘最多、現在還在的國家寄一封信。一局一次。只影響玩家收到的文字。CAPT=nopow 關閉
'use strict';
const PW_D=30,PW_MIN=1;
const pwOn=()=>!!S&&!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nopow');
/* 說同一種話的國家:不寫「用貴國的話」 */const PW_LANG=[['ENG','USA','CAN','AST','NZL','SAF'],['CHI','PRC','SHX','GXC','YUN','XSM','SIK'],['GER','AUS','DAN']];
const pwSame=(a,b)=>PW_LANG.some(L=>L.includes(a)&&L.includes(b));
/* 投降當天記下:out = {國家:{lost}}、by = 抓走他們的國家 */
function pwMark(t,by,out){if(!pwOn()||t!==S.player||!by)return;const m={};for(const k in out)if(out[k].lost>=PW_MIN)m[k]=out[k].lost;if(!Object.keys(m).length)return;
  const o=S.pow||(S.pow={m:{}});o.d=S.day;for(const k in m)o.m[k]={n:(o.m[k]?o.m[k].n:0)+m[k],by};delete o.ok}
function pwTxt(k,n){const me=S.player,x=nm(k).replace('英屬',''),c=N_(k).capital,c0=N_(me).capital,L=landMass(),sea=c==null||c0==null||c<0||c0<0||L[c]!==L[c0]||km(c,c0)>3000;/* 太遠的也坐船 */
  return `戰俘營的門開了。當年在貴國被俘的 ${n} 個師,還活著的人已經${sea?'上船':'上了火車,'}回${x}。\n清點名冊的時候,有一個人問,那個國家後來怎麼樣了。我們說,還在。\n${pwSame(me,k)?'他託我們說一聲「謝謝」。他說當年走得太急,一直沒有機會說。':'他用貴國的話說了一聲「謝謝」。他說那是在那裡學會的,一直沒有機會說。'}`}
function pwDay(){const o=S.pow;if(!o||o.sent||!pwOn()||!ltrOn())return;const me=S.player;if(N_(me).war.length){delete o.ok;return}
  const k=Object.keys(o.m).filter(k=>alive(k)&&!atWar(me,k)&&(!alive(o.m[k].by)||!atWar(k,o.m[k].by))).sort((a,b)=>o.m[b].n-o.m[a].n||(a<b?-1:1))[0];if(!k){delete o.ok;return}
  if(o.ok==null)o.ok=S.day;if(S.day-o.ok<PW_D)return;if(ltrQ('pow_home',k,'pow_home',pwTxt(k,o.m[k].n),`${ltrYm(o.d)},我國投降,盟軍有 ${Object.values(o.m).reduce((a,x)=>a+x.n,0)} 個師在我國被俘。`,{pri:4,ttl:400}))o.sent=S.day}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{pwDay()}catch(e){if(!window._pwErr){window._pwErr=1;console.error(e)}}return r}}
