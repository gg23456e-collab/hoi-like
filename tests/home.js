// 0.48.3 國內來信:每一封只在事實成立時出現,事實變了就不寄
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));window.showEvent=()=>{};window.ask=()=>{};window.ltrShow=()=>{};const pv=provByCity;
 const init=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();hmTrack()};const war=(a,b,ago)=>{for(const[x,y]of[[a,b],[b,a]])if(!N_(x).war.includes(y))N_(x).war.push(y);S.warStart[[a,b].sort().join('-')]=S.day-ago;hmTrack()};
 const has=s=>hmList().find(x=>x[2].includes(s));const T=(n,s,yes,show)=>{const x=has(s);ok(n,!!x===yes,yes?x&&[x[2],x[3],x[4]]:x)};
 init('SOV');ok('開局沒有信',!hmList().length,hmList());
 // 被殲滅
 war('SOV','GER',200);const N=N_('SOV');N.armies=[{id:900,n:'第11集團軍'}];const kiev=pv('基輔');for(let i=0;i<5;i++)hmLoss({tag:'SOV',army:900,p:kiev});T('剛被殲滅還不寄','哪個部隊',false);S.day+=30;T('30 天後寄','哪個部隊',true);T('包裹寫地點','寄去基輔',true);S.day+=60;T('太久就不寄','哪個部隊',false);
 // 首都
 T('首都沒危險','埋起來',false);const c=N.capital,y=NB[c].find(x=>x<NL),y2=NB[y].find(x=>x<NL&&x!==c&&!NB[c].includes(x)&&km(c,x)<=250);const u=S.units.find(u=>u.tag==='GER'&&!u.sea);const pu=u.p;S.prov[y2].c='GER';u.p=y2;rebuildIndex();T('隔一省:學校','埋起來',true);T('隔一省:還聽不到砲聲','砲聲',false);S.prov[y].c='GER';u.p=y;rebuildIndex();T('隔壁但超過 100 公里:沒有砲聲','砲聲',false);BT.set(c,{at:'GER',seen:S.day,d0:S.day,a:new Map(),d:new Map()});T('首都正在打仗:砲聲','砲聲',true);BT.clear();S.prov[y].c=S.prov[y2].c='SOV';u.p=pu;rebuildIndex();T('敵軍退了就不寄','埋起來',false);
 // 收復
 const sm=pv('斯摩棱斯克')>=0?pv('斯摩棱斯克'):pv('明斯克');S.prov[sm].c='GER';S.prov[sm].capD=S.day;hmTrack();S.day+=100;hmTrack();T('被佔領的家鄉','託人帶出來',true);S.prov[sm].c='SOV';hmTrack();S.day+=20;T('收復,沒打仗','鑰匙還能用',true);T('收復後不再寄佔領的信','託人帶出來',false);S.hm.back[sm].b=true;T('收復,打過仗','門還在',true);S.prov[sm].c='GER';hmTrack();T('又丟了就不寄','門還在',false);S.prov[sm].c='SOV';hmTrack();
 // 清洗與東遷
 T('沒停止清洗','樓梯',false);N.focus.done.push('sov_halt');hmTrack();S.day+=40;T('停止清洗後','樓梯',true);hmMoved(N,5,2,pv('斯維爾德洛夫斯克'));S.day=dayOf(1941,7,1);S.hm.rel.d=S.day-20;T('夏天東遷寫露天','露天開工',true);S.day=dayOf(1941,12,20);S.hm.rel.d=S.day-20;T('冬天東遷寫雪','雪裡開工',true);hmMoved(N,0,0,0);
 // 傷亡
 S.hm.mp=[[S.day-300,0]];N.stat.mpLoss=100;T('傷亡不高不寄','郵差',false);N.stat.mpLoss=1000;T('傷亡很高','郵差',true);
 // 三年、轟炸、停戰
 S.warStart['GER-SOV']=S.day-1200;S.hm.ws=S.day-1200;N.bombDmg=0;T('三年沒被炸:身高','門框',true);T('三年沒被炸:不寫燈光','窗戶是亮的',false);N.bombDmg=.08;T('三年被炸:燈光','窗戶是亮的',true);T('地下室','地下室',true);
 for(const t of N.war.slice()){N_(t).war=N_(t).war.filter(x=>x!=='SOV')}N.war=[];hmTrack();T('停戰當天不寄','椅子搬回',false);S.day+=20;T('停戰後','椅子搬回',true);T('停戰後沒有戰時的信','地下室',false);war('SOV','JAP',0);T('又開戰就不寄','椅子搬回',false);
 // 各國
 init('ENG');war('ENG','GER',30);T('英國名牌','名牌',true);S.day+=200;T('英國名牌過期','名牌',false);
 init('FRA');war('FRA','GER',100);T('法國玫瑰','玫瑰',true);S.prov[pv('里爾')].c='GER';hmTrack();T('里爾丟了就不寫玫瑰','玫瑰',false);
 init('GER');war('GER','SOV',150);S.day=dayOf(1941,12,20);S.warStart['GER-SOV']=S.day-150;T('德軍不在蘇聯境內','滑雪衣',false);S.units.find(u=>u.tag==='GER'&&!u.sea).p=pv('明斯克');T('德軍在蘇聯過冬','滑雪衣',true);
 init('USA');war('USA','JAP',200);const L=N_('USA').lines;for(const l of L)if(['ftr','cas','bmb','nav'].includes(l.eq))l.f=0;T('美國沒做飛機','機翼',false);L.push({eq:'ftr',f:3});T('美國做飛機','機翼',true);
 init('JAP');war('JAP','CHI',800);N_('JAP').lines.push({eq:'ftr',f:3});T('日本 1941 以前','鍋子',false);S.day=dayOf(1941,10,1);S.warStart['CHI-JAP']=S.day-800;S.hm.ws=S.day-800;T('日本鍋子','鍋子',true);
 init('CHI');war('CHI','JAP',300);let k=0;for(let i=0;i<NL&&k<9;i++)if(PV[i]>=5&&P[i].tag==='CHI'&&!['南京','重慶'].includes(pname(i))){S.prov[i].c='JAP';S.prov[i].capD=S.day-200;k++}S.prov[pv('南京')].c='JAP';S.prov[pv('南京')].capD=S.day-250;hmTrack();T('中國學校',' 黑板'.trim(),true);ok('南京不寫信',!hmList().some(x=>x[3]==='南京'));hmMoved(N_('CHI'),3,1,pv('重慶'));S.day+=20;T('木船','木船',true);
 init('ITA');war('ITA','ENG',400);T('義大利大衣','大衣',true);
 // 寄送:間隔、上限、進信箱
 UI.evOpen=false;UI.evq=[];UI.pauseList=[];const box=()=>(S.mail||[]).filter(x=>/^國內來信/.test(x.h)).length,b0=box();hmSend();ok('寄出一封並進信箱',box()===b0+1,(S.mail||[]).slice(-1));S.day+=60;hmSend();ok('120 天內不再寄',box()===b0+1);for(let i=0;i<40;i++){S.day+=130;S.hm.cat={};S.hm.u={};const n0=S.mail.length;hmSend();/* 不佔額度的類別(收復、物價…)不算 */if(S.mail.length>n0&&Object.keys(S.hm.cat).some(hmFree))S.mail[S.mail.length-1].free=1}const yc={};for(const m of S.mail)if(/^國內來信/.test(m.h)&&!m.free){const y=dateOf(m.d).y;yc[y]=(yc[y]||0)+1}ok('每年最多 1 封(不佔額度的不算),後面幾年也收得到',Object.values(yc).every(x=>x===1)&&Object.keys(yc).length>5,yc);
 return R});
console.log(r.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
