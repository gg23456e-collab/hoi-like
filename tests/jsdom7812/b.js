// 同一天連續宣戰不再多問;盟友投降的信(木箱那封之後)
require('./lib')(async(G,ev,w,ok,wait)=>{let r0;
 const mk=(me,x='')=>ev(`__reseed(5);newGame('${me}',{exp:true});rebuildIndex();refreshAll();UI_.started=true;UI_.evOpen=false;S.speed=0;window.Q=[];window.showEvent=(t,h,x,o)=>{Q.push([h,x.split('\\n')[0],o.map(y=>y[0]),o])};
  S.day=dayOf(1940,6,9);for(const e of HIST_EVENTS_)S.fired[e]=true;delete S.fired.itawar;
  for(const t of['ENG','FRA'])joinFaction(t,'AL');joinFaction('ITA','AX');for(const t of['ENG','FRA'])declareWar('GER',t);Q.length=0;${x}`);
 ev(`window.HIST_EVENTS_=(typeof EVENTS!=='undefined'?EVENTS:HIST).map(e=>e.id)`);
 const q=()=>ev(`JSON.stringify(Q.filter(x=>/遭到進攻|參戰/.test(x[0])).map(x=>x.slice(0,3)))`);
 const run=()=>ev(`S.fired.itawar=true;_o=runEvents;runEvents=function(){_o();EVENTS.find(e=>e.id==='itawar').run()};window.step();runEvents=_o;[atWar('ITA','FRA'),atWar('ITA','ENG'),dstr(S.day)].join()`);
 console.log('5 英國:義大利同一天向法國、英國宣戰');mk('ENG');r0=run();console.log('   ',r0,q());ok(/^true,true/.test(r0)&&q()==='[]','開戰了,沒有多問');
 console.log('  只向法國宣戰時照問');mk('ENG');ev(`S.fired.itawar=true;_o=runEvents;runEvents=function(){_o();declareWar('ITA','FRA')};window.step();runEvents=_o`);console.log('   ',q(),ev(`atWar('ITA','ENG')`));ok(/也向法國宣戰/.test(q())&&!ev(`atWar('ITA','ENG')`),'有問、還沒開戰');
 if(/宣戰/.test(q())){ev(`Q.find(x=>/遭到進攻/.test(x[0]))[3][1][1]()`);ok(ev(`atWar('ITA','ENG')`),'選宣戰就開戰')}
 console.log('  不在推進日期時宣戰:馬上問');mk('ENG');ev(`declareWar('ITA','FRA')`);ok(/也向法國宣戰/.test(q()),'有問');
 console.log('  同一天打兩個盟友:只問一次');mk('ENG',`joinFaction('BEL','AL');declareWar('GER','BEL');Q.length=0`);ev(`S.fired.itawar=true;_o=runEvents;runEvents=function(){_o();declareWar('ITA','FRA');declareWar('ITA','BEL')};window.step();runEvents=_o`);console.log('   ',q());ok(JSON.parse(q()).length===1&&/法國、比利時/.test(q()),'合成一次');

 const BL='東西收到了。木箱沒有丟,現在是教室的椅子。',BB='最後一班郵車把信退回來了。信封背面有人用鉛筆寫:椅子還在。';
 const fall=(t,box,n=100,war)=>{ev(`window.ltrShow=()=>{};${box?`mailAdd('${t}',nm('${t}')+'來信','${BL}','x');`:''}ltrS().last=S.day;window.step();window.step();capitulate('${t}')`);ev(`for(let i=0;i<${n};i++){if(S.conf)S.conf=null;UI_.pauseList=null;UI_.evOpen=false;UI_.evq=[];S.fired.itawar=true;${war?`if(i>=5){N_('${t}').alive=true;N_('${t}').over='GER';N_('${t}').pup='GER';for(const[a,b]of[['ENG','${t}'],['${t}','ENG']])if(!N_(a).war.includes(b))N_(a).war.push(b)}`:''}window.step()}`);
  return ev(`JSON.stringify(mailBox().filter(q=>/椅子還在|沒有再開機/.test(q.x)).map(q=>[dstr(q.d),q.h,q.c,q.x,q.w,/title="([^"]*)"/.exec(postHTML(q))[1]]))`)};
 console.log('6 盟友投降的信');mk('ENG');let r=fall('FRA',0);console.log('   ',r);ok(/沒有再開機/.test(r)&&!/椅子還在/.test(r),'沒收過木箱那封:照舊');
 mk('ENG');r=fall('FRA',1);console.log('   ',r);ok(r.includes(BB)&&!/沒有再開機/.test(r),'收過木箱那封:寄退信');
 mk('ENG');r=fall('FRA',1,100,1);console.log('   ',ev(`nm('FRA')+atWar('ENG','FRA')`),r);ok(r.includes(BB),'投降後變成敵國:照樣寄');
 mk('ENG',`joinFaction('BEL','AL');declareWar('GER','BEL');N_('BEL').major=1;`);ev(`for(const t of['FRA','BEL'])mailAdd(t,nm(t)+'來信','${BL}','x');window.step();window.step();capitulate('FRA');S.conf=null;capitulate('BEL')`);r=ev(`JSON.stringify(ltrS().q.map(q=>q.t+q.id))`);console.log('   ',r);ok(r==='["FRAbox_back","BELally_fall"]','兩國都寄過木箱那封:退信只有第一國,第二國照舊');
})
