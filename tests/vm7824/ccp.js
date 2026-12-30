// 國共合作:SAVE=<延安 1937-12-31 存檔> node ccp.js。玩家中共在共產國際時,接受要真的換陣營
require('../vm789/lib.js')((G,ev,w)=>{let ok=0,no=0;const T=(n,c)=>{c?ok++:no++;console.log(c?'✓':'✗',n)};
 const J=c=>JSON.parse(ev(`JSON.stringify(${c})`));
 const go=pre=>{G.load();ev('window.__ev=null;showEvent=window.showEvent=(t,ti,x,o)=>{if(/國共合作/.test(ti))window.__ev={x,o}};1');ev(pre||'1');ev("EXP_EVENTS.find(e=>e.id==='kmt_ccp').run();1")};
 const n0=()=>ev("S.log.filter(l=>l.msg==='中共加入抗日統一戰線。').length"),pi=n=>ev(`P.findIndex((p,k)=>k<NL&&pname(k)==='${n}')`);
 go();console.log(ev('__ev.x'));T('寫出離開共產國際',/離開共產國際/.test(ev('__ev.x')));let c=n0();ev('__ev.o[0][1]()');
 T('真的加入',J("[N_('PRC').fac,S.fac.CN.m.includes('PRC'),S.fac.CO.m.includes('PRC')]").join()==='CN,true,false');T('能進西安、太原',ev(`canEnter('PRC',${pi('西安')})&&canEnter('PRC',${pi('太原')})`));T('國軍能進延安',ev(`canEnter('CHI',${pi('延安')})`));T('戰報寫一次',n0()===c+1);T('仍和日本交戰',ev("atWar('PRC','JAP')"));
 for(let i=0;i<60;i++)ev('step()');T('60 天後還在統一戰線(中間做完「靠攏蘇聯」)',ev("N_('PRC').fac")==='CN'&&ev("N_('PRC').focus.done.includes('n_com')&&N_('PRC').lend===2&&!N_('PRC').cnStay"));console.log('  延安守軍:',ev(`JSON.stringify((S.at[${pi('延安')}]||[]).reduce((o,u)=>(o[u.tag]=(o[u.tag]||0)+1,o),{}))`));
 go();c=n0();ev('__ev.o[1][1]()');T('拒絕:留在共產國際、沒有戰報',ev("N_('PRC').fac")==='CO'&&n0()===c);
 go("leaveFaction('PRC');N_('PRC').war.slice().forEach(e=>makePeace('PRC',e,true));1");console.log(ev('__ev.x'));ev('__ev.o[0][1]()');T('沒有陣營、還沒參戰:加入並對日宣戰',ev("N_('PRC').fac")==='CN'&&ev("atWar('PRC','JAP')"));
 go("N_('PRC').over='SOV';1");c=n0();ev('__ev.o[0][1]()');T('附屬國加入不了就不寫戰報',ev("N_('PRC').fac")==='CO'&&n0()===c);
 console.log(ok,'過',no,'失敗')},1);
