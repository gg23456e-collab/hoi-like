// 1944 存檔全電腦,指定國家當天投降,往後走 N 天
require('../vm789/lib')((G,ev)=>{G.load();const t=process.argv[2],by=process.argv[3],n=+process.argv[4];ev("S.player='SWI';for(const N of Object.values(S.nations))N.ai=true;S.conf=null;S.warQ=[];window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};computeSupply();rebuildIndex();computeAir()");
const st=()=>ev("JSON.stringify(['ROM','BUL','GER','HUN','ITA','JAP'].map(t=>{const N=N_(t);return[t,N.alive?N.ideo+'/'+N.leader+'/'+(N.over||'-')+'/'+(N.fac||'-')+'/'+S.units.filter(u=>u.tag===t).length:'亡',N.war.join('+')]}))");
console.log('前',st());ev(`window.CR=[];{const o=confApply;confApply=function(c){const r=o.apply(this,arguments);CR.push(c.t+': '+c.lots.filter(L=>L.win).map(L=>L.n+':'+L.win).join(' '));return r}}capitulate('${t}','${by}')`);console.log('當天',st());
let e=0;for(let i=0;i<n;i++){try{ev('step()')}catch(x){if(!e++)console.log('ERR',String(x).slice(0,200))}}
console.log(n+'天後',st(),ev("JSON.stringify(CR)"),ev("dstr(S.day)"),'錯',e,(G.errs||[]).length);
console.log('兵力',ev("JSON.stringify(['ENG','FRA','USA','SOV','GER','ITA','CHI','JAP'].map(t=>[t,S.units.filter(u=>u.tag===t).length,S.prov.slice(0,NL).filter(p=>p.c===t).length]))"))})
