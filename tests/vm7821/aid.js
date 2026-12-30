// 援助那句、最後一封電報。SAVE = 芬蘭 1945-06-22 的存檔。
require('./lib')((G,ev,w)=>{const R=[];const ok=(n,b,x)=>{R.push(b);console.log(b?'過':'沒過',n,x??'')};
 const load=()=>{G.load();ev(`__reseed(5);UI.ap={};UI.evq=[];window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};1`)};
 const last=re=>ev(`S.log.concat().filter(l=>${re}.test(l.msg)).map(l=>l.d+' '+l.msg)`);
 const N0=()=>ev('S.day');
 // ---- 起義復國 4 天就投降 ----
 const up=(rev,days)=>{load();ev(`delete S.aidSaid.HUN;S.log=[];S.chron=S.chron.filter(x=>x.k!=='aid');if(alive('CZE'))capitulate('CZE','SOV');S.log=[];S.revived=${rev?'{CZE:1}':'{}'};
  var ps=S.prov.map((q,i)=>i).filter(i=>i<NL&&S.prov[i].c==='HUN').slice(0,1);reviveNation('CZE',ps,null,null,null);declareWar('CZE','HUN');S.warStart[['CZE','HUN'].sort().join('-')]=S.day-${days};if(!atWar('CZE','HUN'))throw Error('沒開戰');capitulate('CZE','GER')`);
  return{said:ev(`S.log.filter(l=>l.msg.includes('匈牙利的敵人')).map(l=>l.msg)`),used:ev(`S.aidSaid.HUN!=null`)}};
 let r=up(1,4);ok('起義 4 天就投降:不說,次數留著',r.said.length===0&&!r.used,JSON.stringify(r));
 r=up(0,4);ok('不是起義的國家:照說',r.said.length===1&&r.used,r.said[0]);
 r=up(1,400);ok('起義後撐了 400 天:照說',r.said.length===1,r.said[0]);
 r=up(1,4);ev(`capitulate('SOV','HUN')`);{const s=ev(`S.log.filter(l=>l.msg.includes('匈牙利的敵人')).map(l=>l.msg)`);ok('之後真正的敵人投降:還會說',s.length===1,s[0])}
 // ---- 最後一封電報(義大利:1943 年拒絕過,還沒投降) ----
 const mail=()=>ev(`JSON.stringify([ltrS().q.filter(q=>q.id==='no_cap').map(q=>[q.t,q.x,q.f,q.n,q.c]),mailBox().filter(q=>q.t==='ITA'&&/最後一封/.test(q.x)).map(q=>[q.h,q.x,q.c,q.n,dstr(q.d)])])`);
 const prep=()=>{load();ev(`delete ltrS().seen.no_cap;ltrS().q=[];S.mail=S.mail.filter(q=>!/最後一封/.test(q.x));1`);return ev(`JSON.stringify([N_('ITA').alive,atWar('FIN','ITA'),pname(ltrCap('ITA')),S.prov[ltrCap('ITA')].c,ltrS().m['aidno:ITA'],ltrS().fw.ITA||null])`)};
 console.log('義大利現況',prep());
 prep();ev(`ltrDaily();S.prov[ltrCap('ITA')].c='ENG';S.day++;ltrDaily();S.day++;ltrDaily()`);ok('首都失守、還沒投降:不寄',mail()==='[[],[]]',mail());
 const cap=ev(`capitulate('ITA','ENG');S.day++;ltrDaily();JSON.stringify(S.caps.filter(c=>c.t==='ITA'))`);ok('投降以後:排進待寄或寄出',JSON.stringify(JSON.parse(mail())).includes('義大利最後一封電報'),mail()+cap);
 ev(`UI.evq=[];UI.evOpen=false;UI.pauseList=[];ltrS().last=-999;S.day++;ltrDaily()`);{const m=JSON.parse(mail())[1][0];ok('寄出的信:國名和郵戳',m&&m[0]==='義大利來信',JSON.stringify(m)+' 現在叫 '+ev(`nm('ITA')`))}
 prep();ev(`S.caps.push({d:S.day-200,t:'ITA',main:'ENG',n:'義大利'});ltrDaily();1`);ok('很久以前投降的不補寄',mail()==='[[],[]]',mail());
 console.log(R.filter(x=>x).length+'/'+R.length)},9);
