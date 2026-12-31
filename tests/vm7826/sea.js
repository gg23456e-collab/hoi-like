// 敵方海路補給的說明在別國存檔裡寫什麼:SAVE=… node tests/vm7826/sea.js
require('../vm789/lib')((G,ev)=>{console.log(G.load());const J=c=>JSON.parse(ev(`JSON.stringify(${c})`));
 const all=J(`(()=>{const o={};for(let i=0;i<NL;i++)if(atWar(S.player,S.prov[i].c)&&pktAge(S.prov[i].c,i)<0){const x=seaFedTxt(S.prov[i].c,i),k=x?x[0]+' ‖ '+x[1]:'-';(o[k]=o[k]||[]).push(pname(i)+'('+nm(S.prov[i].c)+(S.sup[S.prov[i].c][i]>0?'':'・無補給')+')')}return o})()`);for(const k in all)console.log('·',k,'→',all[k].length,all[k].slice(0,5).join('、'));
 console.log('破交',J("[N_(S.player).raid,has(N_(S.player),'asw1'),has(N_(S.player),'convoy'),has(N_(S.player),'de1')]"))},7);
