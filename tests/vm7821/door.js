// 門框那家人的第二封信。SAVE = 收過第一封的存檔(芬蘭 1945-06-22);也用同一份存檔去掉第一封來對照
require('./lib')((G,ev)=>{const R=[];const ok=(n,b,x)=>{R.push(b);console.log(b?'過':'沒過',n,x??'')};
 const go=(door,days,again,big)=>{G.load();return JSON.parse(ev(`(()=>{__reseed(9);UI.ap={};UI.evq=[];UI.evOpen=false;const me=S.player;if(!${door})delete S.hm.u[HM_DOOR];S.mail=S.mail.filter(m=>m.d<S.day);if(${big||0})N_(me).stat.mpLoss+=60;const d0=S.day;
  const end=()=>{for(const e of N_(me).war.slice())makePeace(me,e);if(N_(me).war.length)throw Error('還在打:'+N_(me).war)};end();const L=[];
  const run=n=>{for(let i=0;i<n;i++){S.day++;UI.evq=[];UI.evOpen=false;UI.pauseList=[];hmTrack();hmSend()}};run(${days});
  if(${again}){/* 再打一場四年的仗又停戰 */N_(me).war=['SOV'];S.warStart[['SOV',me].sort().join('-')]=S.day;run(1400);N_(me).war=[];run(${days})}
  return JSON.stringify(S.mail.filter(m=>m.h.startsWith('國內來信')&&m.d>=d0).map(m=>[m.d-d0,m.x,m.c,m.w]))})()`))};
 const D='重新刻了一條線';let r=go(1,70,0);ok('收過第一封:停戰後收到,而且排第一',r.length&&r[0][1].includes(D),JSON.stringify(r));ok('郵戳有城市',!!(r[0]&&r[0][2]),r[0]&&r[0][2]);
 r=go(0,70,0,1);ok('沒收過、傷亡大:不寄這封,照舊寄另外兩封',r.length&&!r.some(x=>x[1].includes(D)),JSON.stringify(r));
 r=go(1,70,1);ok('同一局只寄一次',r.filter(x=>x[1].includes(D)).length===1,JSON.stringify(r.map(x=>[x[0],x[1]])));
 r=go(0,70,0);ok('沒收過、傷亡小:和舊版一樣都不寄',r.length===0,JSON.stringify(r));r=go(1,70,0,1);ok('收過、傷亡大:先寄這封',r.length&&r[0][1].includes(D),JSON.stringify(r.map(x=>x[1])));
 console.log(R.filter(x=>x).length+'/'+R.length)},9);
