// 小國也能談和(0.110.0,所有國家相同):打不下來的仗,兵多的一方也會想停;提議的一方可以割讓邊境的省份。CAPT=nocede 恢復
const CDP={D:365/* 僵持滿幾天,兵力優勢不再扣分 */,F:1.5/* 兵力是對方幾倍以上才算打不下來 */,P:5,E:90,MAX:20};
const cdOn=()=>!(typeof window!=='undefined'&&window.CAPT==='nocede');
/* 兵力優勢的扣分:僵持滿一年就歸零 */
const spPow=(x,y,fs)=>cdOn()&&fs<0&&spStall(x,y)>=CDP.D?0:fs;
const spStall=(x,y)=>S.day-(S.warStart[pnKey(x,y)]||0)<PN.NEWD?0:pnStall(x,y);
/* 兵力多出一半以上,還是一直打不下來 */
function spTired(x,y,f){if(!cdOn()||f<CDP.F)return[];const d=spStall(x,y)-CDP.D,v=Math.min(CDP.MAX,CDP.P*Math.floor(d/CDP.E));return v>0?[[`兵力多出一半以上,還是 ${d+CDP.D} 天打不下來`,v]]:[]}
/* a 可以割讓給 b 的省份:自己擁有而且控制、停戰以後和 b 那一邊接壤;首都不行 */
function cdList(a,b,bl,kind,pick){if(!cdOn()||!pnOn())return[];const B=new Set(pnSide(b)),A=N_(a),fo=new Map();for(const L of bl)if(!L.cd){const o=pnKeeps(L,kind,pick)?L.c:L.o;for(const i of L.ps)fo.set(i,o)}
  const own=i=>fo.has(i)?fo.get(i):S.prov[i].o,rv=new Set(bl.rev?bl.rev.L.flatMap(r=>r.ps):[]),r=[];
  for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===a&&q.c===a&&i!==A.capital&&[...NB[i]].some(n=>n<NL&&!rv.has(n)&&B.has(own(n))))r.push(i)}return r.sort((p,q)=>PV[q]-PV[p]||p-q)}
/* 把割讓的省份接在地塊清單後面(cd:不管選哪一種條件都會割讓) */
function cdAdd(bl,a,b,ps){if(!ps.length)return bl;const r=[...bl,...ps.map((i,j)=>({id:bl.length+j,n:pname(i),ps:[i],o:a,c:b,v:PV[i],cd:1}))];if(bl.rev)r.rev=bl.rev;return r}
const cdOf=bl=>bl.filter(L=>L.cd);
const cdTxt=bl=>{const c=cdOf(bl);return c.length?`${nm(c[0].o)}另外割讓${c.slice(0,4).map(L=>L.n).join('、')}${c.length>4?` 等 ${c.length} 省`:''}給${nm(c[0].c)}`:''};
/* 電腦要割多少:挑剛好夠分的(need、max:佔自己勝利點的 %),不夠就回傳空的 */
function cdPick(ps,V,need,max){let v=0;const r=[],pool=ps.filter(i=>PV[i]>0);while(v/V*100<need){const left=pool.filter(i=>!r.includes(i)&&(v+PV[i])/V*100<=max);if(!left.length)return[];const ok=left.filter(i=>(v+PV[i])/V*100>=need),i=ok.length?ok[ok.length-1]:left[0];r.push(i);v+=PV[i]}return r}
/* 電腦 a 想割地向 b 求和:原本的條件談不成才用。a 自己扣完還要滿 PN.OK;b 是電腦時要剛好滿,b 是玩家時讓到估計會答應、或自己讓得起的程度 */
function cdAI(a,b,ba,bb,bl,hum){if(!cdOn()||ba<PN.OK)return null;const V=pnVP(a);let best=null;for(const k of PN_AI){const sa=ba+pnSum(pnTerms(a,b,bl,k)),sb=bb+pnSum(pnTerms(b,a,bl,k)),max=Math.min(PN.GAIN,sa-PN.OK);let need=PN.OK-sb;if(max<1||!hum&&need>max)continue;if(hum)need=Math.max(1,Math.min(need,max*.8));
    const ps=cdPick(cdList(a,b,bl,k),V,Math.max(1,need),max);if(!ps.length)continue;const B2=cdAdd(bl,a,b,ps),s2=ba+pnSum(pnTerms(a,b,B2,k)),t2=bb+pnSum(pnTerms(b,a,B2,k));
    if(s2<PN.OK||!hum&&t2<PN.OK||hum&&(pnWait(a,b,pnCost(b,a,B2,k),k)||pnOnlyOn(a,b)&&!pnCedes(a,b,B2,k)))continue;if(!best||s2>best.s)best={k,s:s2,bl:B2}}return best}
