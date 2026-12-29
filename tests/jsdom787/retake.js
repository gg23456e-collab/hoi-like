// 本土被佔、自動收復派不出兵時的說明:node retake.js <1943/12 義大利存檔.json>
const fs=require('fs');const U=require('./open');const E=[];process.on('unhandledRejection',e=>E.push('UR '+(e&&e.stack)));
const G=U.open(process.env.APP||__dirname+'/../../app');const {w,ev}=G;
const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+JSON.stringify(x)));
function main(){
  w.__sv=JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).data);
  ev(`window.L=[];window.PH=[];{const o=window.log;window.log=function(m){L.push(m);return o.apply(this,arguments)}};window.autoPauseHit=(k,m)=>PH.push([k,m])`);
  ev(`window.prep=()=>{applySaveText(__sv);UI.started=true;L.length=0;PH.length=0;const N=N_('ITA');window.N=N;N._rtN={};N.autoDef=true;N.autoRetake=true;
    window.B=provByCity('塔蘭托');window.C=provByCity('開羅');if(B<0)throw new Error('塔蘭托');
    /* 塔蘭托被英國 6 個師佔住 */S.prov[B].c='ENG';S.prov[B].capD=S.day;for(const u of S.units)if(u.tag==='ITA'&&u.p===B)u.p=N.capital;let k=0;for(const u of S.units)if(u.tag==='ENG'&&!u.sea&&k<6){u.p=B;u.path=[];u.att=null;k++}
    rebuildIndex();refreshAll();}`);
  ev('prep()');ok('塔蘭托原本是義大利的',ev(`homeLostList('ITA').includes(B)`),ev(`homeLostList('ITA').map(pname)`));
  // 1 全部有任務:義大利本土的集團軍設目標,其餘手動
  ev(`{const H=landId()[N.capital];for(const A of N.armies){A.obj=C;A.reserve=false}const A9=N.armies.find(A=>A.n==='第9集團軍');A9.obj=B;for(const u of S.units)if(u.tag==='ITA'&&u.army==null&&!u.gar)u.man=true;
     let k=0;for(const u of S.units)if(u.tag==='ITA'&&u.army===A9.id){u.p=N.capital;u.man=k++%4===0;u.path=[];u.att=null}rebuildIndex()}`);
  const pos=ev(`JSON.stringify(S.units.map(u=>[u.path,u.att,u.man,u.army]))`);ev('playerRetake(N)');
  const m1=ev(`L.filter(x=>/沒有派兵收復/.test(x))`);ok('一個能調的都沒有時也會說',m1.length===1,m1);
  ok('寫出集團軍與目標',/第9集團軍正要收復「塔蘭托」 \d+ 師、第8集團軍目標「開羅」 \d+ 師/.test(m1[0]));ok('隔著海的分開寫',/另外 \d+ 個師隔著海或敵區\(例如第2集團軍目標「開羅」 \d+ 師\)/.test(m1[0]));
  ok('沒有動到部隊',ev(`JSON.stringify(S.units.map(u=>[u.path,u.att,u.man,u.army]))`)===pos);
  ev('playerRetake(N)');ok('30 天內不重複',ev(`L.filter(x=>/沒有派兵收復/.test(x)).length`)===1);
  // 2 每 30 天的提醒
  ev(`L.length=0;S.hlSig=null;S.hlD={};for(const p of homeLostList('ITA'))S.hlD[p]=S.day-14;homeLostTick(N)`);ok('本國領土提醒也寫原因、照樣暫停',ev('PH.length')===1&&/沒有空閒的預備隊/.test(ev('PH[0][1]')),ev('PH[0]&&PH[0][1].split("\u2063")[0]'));
  // 3 關掉自動收復
  ev(`PH.length=0;S.hlSig=null;N.autoRetake=false;homeLostTick(N)`);ok('沒開自動收復時的說法',/自動收復沒有開啟/.test(ev('PH[0][1]')));
  // 4 有空閒的師:照原本派兵或說敵軍太強,不寫「沒有空閒」
  ev(`prep();for(const A of N.armies)if(A.n==='第9集團軍'){A.obj=null;A.front=null;for(const u of S.units)if(u.army===A.id){u.p=N.capital;u.man=false;u.path=[];u.att=null;u.org=.9;u.str=1}}rebuildIndex();N._rt={};PH.length=0;S.hlSig=null;S.hlD={};for(const p of homeLostList('ITA'))S.hlD[p]=S.day-14;homeLostTick(N);playerRetake(N)`);
  ok('有空閒的師時不說沒有',!/沒有空閒/.test(ev('PH.map(x=>x[1]).join()+L.join()')),ev(`[PH[0]&&PH[0][1].split("\u2063")[0],L.filter(x=>/收復/.test(x)).map(x=>x.split("\u2063")[0])]`));
}
setTimeout(()=>{try{main()}catch(e){console.log('ERR',e.stack)}console.log('errs',JSON.stringify([...G.errs,...E].slice(0,4)));process.exit()},4000);
