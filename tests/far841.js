/* 0.84.1:沒有寄出的家書、延安第三次婉拒、援助單位 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(841);console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));const SH=[],EV=[];window.ltrShow=(t,h,x)=>SH.push(h);window.showEvent=(a,t,x)=>EV.push(x);window.ask=()=>{};
 const ng=me=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.pauseList=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir()};const at=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i;return -1};
 const kill=(t,n,by,x)=>farLoss(Object.assign({tag:t,p:at(n)},x||{}),by),go=n=>{for(let i=0;i<n;i++){S.day++;farSend()}},L=()=>mailBox().filter(q=>q.h==='沒有寄出的信');
 ng('CHI');kill('GER','吉林','CHI');ok('德國師在吉林被國軍殲滅:記下',!!S.far&&S.far.t==='GER');go(2);ok('當天和隔天不寄',!L().length);go(3);const q=L()[0];ok('收到信',!!q,JSON.stringify(q));
 ok('郵票是德國的,沒有郵戳',/mstamp/.test(postHTML(q))&&!/mpost/.test(postHTML(q)));kill('ITA','琅勃拉邦','CHI');go(20);ok('一局只有一封',L().length===1&&S.far.end===1);
 ng('CHI');kill('JAP','吉林','CHI');ok('日本師不算遠',!S.far);kill('GER','吉林','SOV');ok('別國殲滅的不算',!S.far);kill('SOV','吉林','CHI');ok('自己的土地就在附近不算',!S.far);kill('JAP','吉林','CHI',{vol:'GER'});ok('志願軍算派出國',S.far&&S.far.t==='GER');S.far.d-=100;go(1);ok('太久沒寄成就作廢,以後可以再撿到',!S.far&&!L().length);
 ng('GER');kill('JAP','柏林','GER');ok('玩德國、日本師在柏林也一樣',S.far&&S.far.t==='JAP');
 const T=new Set();for(let i=1;i<30;i++){ng('CHI');S.seed=i*31;kill('GER','吉林','CHI');go(4);T.add(L()[0]&&L()[0].x)}ok('三句都抽得到',T.size===3&&!T.has(undefined));
 ng('CHI');window.CAPT='nofar';kill('GER','吉林','CHI');ok('可以關閉',!S.far);window.CAPT=undefined;
 /* 真的殲滅一次 */ng('CHI');declareWar('CHI','GER',{force:true});const u=S.units.find(u=>u.tag==='GER'),g=at('吉林');S.at[u.p]=S.at[u.p].filter(x=>x!==u);u.p=g;S.prov[g].c='MAN';S.at[g]=[u];for(const x of NB[g])if(x<NL)S.prov[x].c='CHI';computeSupply();u.rtd=null;const bk=breakout,se=seaEvac;breakout=()=>false;seaEvac=()=>false;retreat(u,'CHI');breakout=bk;seaEvac=se;ok('實際殲滅會記下',u.dead?S.far&&S.far.t==='GER':false,'殲滅 '+!!u.dead);
 /* 延安 */ng('CHI');EV.length=0;for(let i=0;i<4;i++)wlReply(N_('CHI'),'PRC',{ok:false,why:[]});ok('延安四次婉拒',/自己住/.test(EV[0])&&/再喝一杯/.test(EV[1])&&/住滿了/.test(EV[2])&&/住滿了/.test(EV[3]));
 ng('CHI');EV.length=0;ltrMark('annex','PRC');wlReply(N_('CHI'),'PRC',{ok:false,why:[]});ok('舊存檔婉拒過一次:接第二句',/再喝一杯/.test(EV[0]));EV.length=0;for(let i=0;i<3;i++)wlReply(N_('CHI'),'YUN',{ok:false,why:[]});ok('雲南照舊',EV.every(x=>/菜已經涼了/.test(x)));
 /* 援助 */aidTrack('CHI','GRE',600,90);const h=aidResultHTML(N_('CHI'),N_('GRE'));ok('援助頁用工廠日',/約 600 工廠日/.test(h)&&/約 90 工廠日/.test(h)&&!/工業點|座·天/.test(h)&&/不全是援助造成的/.test(h),h.replace(/<[^>]+>/g,' '));
 return o.join('\n')}));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
