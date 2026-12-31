/* 0.83:本土和敵國接壤的盟友,會被問要不要一起打 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p,errs}=await open(83);console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));let A=[];window.showEvent=()=>{};const ask0=window.ask;
 const ng=(me,ws)=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();computeSupply();computeAir();S.fac.AX=S.fac.AX||{n:'軸心國',leader:'GER',m:[],c:'#555'};for(const t of['GER','ITA'])if(!N_(t).fac)joinFaction(t,'AX');S.nbq=[];S.wjoin=[];N_('BUL').ws=ws;N_('HUN').ws=.9};
 const ev=(id)=>EVENTS.find(e=>e.id===id);
 const st=t=>N_(t).war.join(',')||'無';
 /* 1 加入陣營後 */ng('SWI',.6);declareWar('ITA','GRE',{force:true});joinFaction('BUL','AX');joinFaction('HUN','AX');allyCallDay();ok('保加利亞加入後和接壤的希臘開戰',atWar('BUL','GRE'),st('BUL'));ok('匈牙利不接壤,不參戰',!N_('HUN').war.length,st('HUN'));
 ng('SWI',.6);window.CAPT='oldnb';declareWar('ITA','GRE',{force:true});joinFaction('BUL','AX');allyCallDay();ok('舊規則沒有人問',!atWar('BUL','GRE'));window.CAPT=undefined;
 /* 支持度不夠:觀望 */ng('SWI',.32);declareWar('ITA','GRE',{force:true});joinFaction('BUL','AX');allyCallDay();const w0=S.wjoin.some(x=>x.t==='BUL');let d=0;while(!atWar('BUL','GRE')&&d<120){S.day++;d++;allyCallDay()}ok('支持度 32% 先觀望,之後參戰',w0&&d===60,d+' 天');
 ng('SWI',.1);declareWar('ITA','GRE',{force:true});joinFaction('BUL','AX');for(let i=0;i<150;i++){S.day++;allyCallDay()}ok('支持度 10% 不參戰',!atWar('BUL','GRE'));
 /* 2 對希臘宣戰 */ng('SWI',.6);for(const t of['BUL','JAP'])joinFaction(t,'AX');S.nbq=[];N_('JAP').ws=.9;N_('ENG').guar.push('GRE');declareWar('ITA','ENG',{force:true});S.nbq=[];declareWar('ITA','GRE',{call:'nb',force:true});allyCallDay();ok('義大利對希臘宣戰:保加利亞參戰',atWar('BUL','GRE'),st('BUL'));ok('日本沒有被拖去打英國',!atWar('JAP','ENG'),st('JAP'));
 ng('SWI',.6);joinFaction('BUL','AX');declareWar('ITA','GRE',{force:true});S.nbq=[];declareWar('GER','GRE',{call:'nb',force:true});allyCallDay();ok('義大利已經在打時,德國宣戰也會問',atWar('BUL','GRE'));
 ng('SWI',.6);joinFaction('BUL','AX');N_('BUL').guar.push('GRE');S.nbq=[];declareWar('ITA','GRE',{call:'nb',force:true});allyCallDay();ok('電腦保證過它就不跟',!atWar('BUL','GRE'));
 ok('兩個希臘事件都會問',/call:'nb'/.test(ev('grc').run+'')&&/'GRE',\{call:'nb'/.test(ev('yugo').run+''));
 /* 玩家 */const N0=()=>{A=[];window.ask=(t,ti,tx,op)=>{A.push({t,ti,tx,op})};try{ask=window.ask}catch(e){}};
 ng('BUL',.6);N0();declareWar('ITA','GRE',{force:true});ok('加入前的說明寫出希臘',/希臘/.test(nbNote('BUL','AX')),nbNote('BUL','AX').trim());joinFaction('BUL','AX');allyCallDay();const q=A.find(x=>x.ti==='盟友的戰爭');ok('玩家跳出視窗、還沒開戰',!!q&&!atWar('BUL','GRE'),q&&q.tx.replace(/\n+/g,' / '));
 if(q){const w=N_('BUL').ws;q.op[0][1]();ok('不參戰沒有代價',N_('BUL').ws===w&&!atWar('BUL','GRE'));q.op[1][1]();ok('參戰立刻開戰',atWar('BUL','GRE'))}
 A=[];allyCallDay();ok('不會重複問',!A.length);
 return o.join('\n')}));console.log('errs',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
