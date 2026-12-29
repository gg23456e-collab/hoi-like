// 沒有艦隊的國家:近海規則多開放哪些外國省份
require('../vm789/lib')((G,ev)=>{for(const m of ['1936','save']){if(m==='save')G.load();else ev(`newGame('SWI',{exp:true})`);
 console.log(m,ev(`(()=>{const F=new Set(S.fleets.map(f=>f.tag));const o=[];for(const N of Object.values(S.nations)){const X=N.tag;if(!N.alive||F.has(X))continue;const by={};let n=0;for(let i=0;i<NL;i++){const t=P[i].tag;if(t===X||[...NB[i]].some(y=>y<NL&&S.prov[y].o===X))continue;if(confNear(X,{ps:[i]})){(by[t]=by[t]||[]).push(pname(i));n++}}if(n)o.push(nm(X)+' '+n+':'+Object.entries(by).map(([t,L])=>nm(t)+' '+L.slice(0,4).join('/')+(L.length>4?'…':'')).join(', '))}return '\\n'+o.join('\\n')})()`))}
});
