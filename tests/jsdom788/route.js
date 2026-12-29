// 國策路線提醒:快收起、收起、開放各寫一次原因並自動暫停;規則不變。node tests/jsdom788/route.js <存檔>
const fs=require('fs');const U=require('./open');const G=U.open(process.env.APP||__dirname+'/../../app');const {w,ev}=G;let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+JSON.stringify(x)))};
function main(){w.__sv=JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).data);
  ev(`window.reset=(done,vh)=>{applySaveText(__sv);const N=N_('ITA');N.focus.done=N.focus.done.filter(x=>!done.includes(x));N.focus.cur=null;N._vh=vh;N.rtS=undefined;N.rtSet=undefined;S.apD={};UI.started=true;UI.pauseList=[];S.speed=3;return N};window.last=()=>{const l=UI.pauseList.filter(x=>x.k==='route');const s=S.speed;UI.pauseList=[];S.speed=3;return l.map(x=>x.msg).concat(['速度 '+s])}`);
  ok('開關在選單裡,預設開',ev(`!!document.querySelector('[data-ap="route"]')&&document.querySelector('[data-ap="route"]').checked&&UI.ap.route`));
  ev('applySaveText(__sv)');const T=ev(`(()=>{const T=rtTable(N_('ITA'));return Object.keys(T).map(k=>[k,T[k].fs.map(f=>f[0]+':'+f[1]).slice(0,3)])})()`);console.log(JSON.stringify(T));
  const h0=ev(`rtTable(N_('ITA'))['地中海帝國'].fs[0][0]`),h1=ev(`rtTable(N_('ITA'))['地中海僵局'].fs[0][0]`);w.h0=h0;w.h1=h1;
  // 雅典、開羅不在手上時,只看攻勢;五個月前佔下 30 點,下個月就算不到了
  ev(`window.go=vh=>{const N=reset([h0,h1],vh);for(const c of ['雅典','開羅']){const p=provByCity(c);S.prov[p].c='ENG'}N.hLost=0;return N}`);
  ev(`{const N=go([[5,0],[5,0],[35,0],[35,0],[35,0],[35,0],[35,0],[35,0]]);routeTick(N,true);window.g1=condOK(CND.warGood(),N)}`);ok('第一次只記錄',ev('last()').length===1,ev('g1'));
  ev(`routeTick(N_('ITA'),true)`);let m=ev('last()');ok('快收起:提醒並暫停',/再一個月沒有進展,國策路線「地中海帝國」會收起/.test(m[0])&&m.includes('速度 0'),m);
  ev(`routeTick(N_('ITA'),true)`);ok('180 天內不再暫停',ev('last()').length===1);
  ev(`{const N=N_('ITA');N._vh=N._vh.concat([[35,0]]).slice(-8);routeTick(N,true)}`);m=ev('last()');ok('收起與開放寫在同一則,有原因',/「地中海帝國」收起了,因為過去半年沒有再佔下多少土地。.*「地中海僵局」開放了,因為/.test(m[0]),m);
  ev(`{const N=go([[5,0],[5,0],[35,0],[35,0],[35,0],[35,0],[35,0],[35,0]]);N.focus.done.push(...rtTable(N)['地中海帝國'].fs.map(f=>f[0]));routeTick(N,true);routeTick(N,true)}`);ok('這條路線的國策都做完了,收起也沒差,不說話',ev('last()').length===1);
  ev(`{const N=go([[5,0],[5,0],[35,0],[35,0],[35,0],[35,0],[35,0],[35,0]]);UI.ap.route=false;routeTick(N,true);routeTick(N,true)}`);ok('關掉開關就只寫戰報',ev('last()').join()==='速度 3'&&ev(`S.log.some(l=>/快收起|會收起/.test(l.m||l.t||l[1]||JSON.stringify(l)))`));ev('UI.ap.route=true');
  // 剛開放、下個月又會收起:寫在同一則;收起當天已經說過就不再暫停,只寫戰報
  ev(`{const N=go([[35,0],[35,0],[35,0],[35,0],[35,0],[35,0],[35,0],[35,0]]);routeTick(N,true);N._vh=[[35,0],[35,0],[5,0],[35,0],[35,0],[35,0],[35,0],[35,0]].slice(0);N._vh=[[30,0],[5,0],[35,0],[35,0],[35,0],[35,0],[35,0],[35,0]];routeTick(N,true)}`);m=ev('last()');ok('剛開放又快收起,寫在同一則',/「地中海帝國」開放了,.*再一個月沒有進展就會收起/.test(m[0]),m);
  ev(`{const N=N_('ITA');N._vh=N._vh.concat([[35,0]]).slice(-8);S.day+=31;S.log.length=0;for(const k in S.apD)if(k.startsWith('rto:'))delete S.apD[k];S.apD['rto:地中海僵局']=S.day;routeTick(N,true)}`);m=ev('last()');ok('說過會收起,收起當天只寫戰報',m.length===1&&ev(`JSON.stringify(S.log).includes('「地中海帝國」收起了')`),m);
  // 每一國每條路線的原因都寫得出來
  const R=ev(`(()=>{const out=[];for(const t of ['GER','ENG','FRA','ITA','SOV','USA','JAP','CHI']){const N=N_(t),T=rtTable(N);for(const k in T)for(const p of rtParts(T[k].c))out.push(t+' '+k+':'+rtOn(p,N)+' / '+rtOff(p,N))}return out})()`);console.log(R.join('\n'));ok('沒有空白或 undefined',!R.some(x=>x.includes('undefined')||x.includes(': /')||x.endsWith('/ ')),R.length)}
setTimeout(()=>{try{main()}catch(e){bad++;console.log('ERR',e.stack)}console.log('errs',JSON.stringify(G.errs.slice(0,4)));process.exit(bad?1:0)},4000);
