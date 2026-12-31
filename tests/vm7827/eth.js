// SAVE=<衣索比亞 1936/3/5> node tests/vm7827/eth.js   月報(她的 1、2 月)、入口、只剩一個、全斷、再打通再斷、清單文字
require('../vm789/lib')((G,ev)=>{let f=0;const ok=(c,m,x)=>{console.log(c?'ok  ':'FAIL',m,x==null?'':x);if(!c)f++};
 if(process.env.SAVE){G.load();ev("S.capAt=[[54,'ITA',P.findIndex((p,i)=>i<NL&&pname(i)==='阿迪斯阿貝巴')]];N_('ETH').alive=true;1");
  const top=d=>ev(`(()=>{const D=S.day;S.day=${d};S.mTop=null;chronTop();S.day=D;return S.mTop.msg})()`);
  ok(top(60)==='義大利開始進攻首都阿迪斯阿貝巴。這個月還丟了內格勒、哈勒爾。','1936/2 月報',top(60));ok(/馬卡萊/.test(top(31)),'1936/1 月報',top(31));ev('S.log=[]');ok(/哈勒爾/.test(top(60)),'戰報清空也查得到')}
 ev(`__reseed(7);newGame('ETH',{exp:true});UI.started=true;computeSupply();rebuildIndex();window.__ap=[];window.autoPauseHit=(k,m)=>__ap.push(k+'|'+m);window.pv=n=>P.findIndex((p,i)=>i<NL&&pname(i)===n);1`);
 // 入口和路線一致
 const eq=()=>ev(`(()=>{let n=0,b=[];const T=Object.keys(S.nations).filter(alive);for(const a of T)for(const c of T){if(a===c||atWar(a,c))continue;_AR.d=-1;const g=aidGates(a,c),r=aidRoute(a,c);if(g){n++;if(!!g.length!==!!r.days)b.push(a+'>'+c)}}return n+' '+b.join(',')})()`);
 let e=eq();ok(/^\\d+ $/.test(e)||/^\d+ $/.test(e),'入口和路線一致(開局)',e);
 ev(`S.aidQ=[{id:1,k:'eq',f:'RAJ',t:'ETH',e:'inf',n:200,arr:S.day+60},{id:2,k:'eq',f:'FRA',t:'ETH',e:'inf',n:200,arr:S.day+66}];1`);const L=()=>ev('S.aidQ.map(aidGateTxt).join(" / ")'),lg=()=>ev('S.log.filter(l=>/入口|進不來/.test(l.msg)).map(l=>dstr(l.d)+l.msg).join("\\n")');
 ok(/共|等/.test(L()),'清單',L());const take=n=>ev(`S.prov[pv('${n}')].c='ITA';aidGateDay();1`),back=n=>ev(`S.prov[pv('${n}')].c='ETH';aidGateDay();1`);ev('aidGateDay()');
 for(const n of['馬卡萊','德塞','季馬']){take(n)}ok(!lg(),'剩兩個以上不說',L());take('內格勒');ok(/只剩哈勒爾一個入口/.test(lg())&&!ev('__ap.length'),'只剩一個:只寫戰報',lg());ok(/只剩這一個入口/.test(L()),'清單',L());ev('aidGateDay()');ok(lg().split('\n').length===1,'不重複');
 take('哈勒爾');ok(ev('__ap.length')===1,'全斷暫停一次',ev('__ap[0]'));console.log(L());ev('aidGateDay();aidGateDay()');ok(ev('__ap.length')===1,'不重複');e=eq();ok(/^\d+ $/.test(e),'入口和路線一致(全斷)',e);
 back('德塞');take('德塞');ok(ev('__ap.length')===2,'打通以後再斷,再停一次',ev('__ap[1]'));back('德塞');ev(`S.aidQ.pop();1`);take('德塞');console.log(ev('__ap[2]'));
 // 只斷法國:哈勒爾…法國只能從吉布地進來時
 console.log(f?`有 ${f} 項沒過`:'全部通過')},9);
