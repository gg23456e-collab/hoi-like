// 0.46.3 的修正:H=tests/sim/h.js APP=app [SV=<日本 1943 年底存檔>] node tests/fix463.js
const {open}=require(process.env.H),fs=require('fs');(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(async()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=()=>{};const wait=()=>new Promise(r=>setTimeout(r,30));
 const ng=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir()};
 // 結束畫面與回憶錄
 ng('JAP');for(const N of Object.values(S.nations))N.war=[];const wh=provByCity('武漢'),nj=provByCity('南京');for(const i of[wh,nj])S.prov[i].c='JAP';for(const i of[wh,wh,nj])addUnit('JAP','inf',i,1,1);S.units.filter(u=>u.tag==='JAP'&&u.p===nj).forEach(u=>u.gar=true);rebuildIndex();
 /* 0.97.0 起會變空的省各留一個師 */const A0=epiAway(),B=epiBare(A0);ok(!B.length&&A0.left.length===1&&A0.left[0].p===wh&&A0.go.some(u=>u.p===wh),'會變空的省留一個師:'+A0.left.map(u=>pname(u.p)).join('、'));
 epiShow({d:S.day,h:'測試',s:'測試',n:['一','二','三']},true);let bs=[...document.querySelectorAll('#modal .btns button')];ok(/讓部隊回家/.test(bs[0].textContent)&&bs[0].classList.contains('pri')&&bs.length===4,bs.map(x=>x.textContent).join(' | '));
 bs[0].click();await wait();const tx=document.getElementById('modal').textContent;ok(/1 個省會變成沒有守軍,各留一個師/.test(tx),'確認視窗寫出留下的師');UI.evOpen=false;UI.evq=[];
 chron('測試','mail');__ui.showMemoir(0);ok(parseInt(getComputedStyle(document.getElementById('memo')).paddingLeft)>=16,'回憶錄有留白');document.querySelector('#modal [data-close]').click();
 // 柿子
 const q=epiLetters({cap:N_('JAP').capital,own:[],hasCap:true,s:S.day,lost:0,gens:0,hold:null})[2];const E=epiS(),n=()=>S.chron.filter(c=>/柿子/.test(c.msg)).length;const at=(y,m,d)=>{S.day=dayOf(y,m,d);E.q=[{...q,d:0}];UI.evOpen=false;UI.evq=[];if(S.ltr)S.ltr.last=0;epiMail();return n()};
 ok(at(1945,1,31)===0&&E.q.length===1,'一月不寄,留著');ok(at(1945,10,5)===1,'十月寄');UI.evOpen=false;UI.evq=[];document.getElementById('modal').hidden=true;
 // 三國同盟
 ng('JAP');const F=FOCUS2.JAP().find(f=>f.id==='jap_tri');declareWar('GER','ENG');ok(F.avail.f(N_('JAP')),'平常可以選');declareWar('JAP','GER',{force:true});ok(atWar('JAP','GER')&&!F.avail.f(N_('JAP')),F.avail.t);
 // 條約
 ng('JAP');addNap('JAP','SOV',31);S.log=[];napDay();const a0=S.log.length;S.day++;napDay();const a1=S.log.map(l=>l.msg).join();S.day+=30;S.log=[];napDay();ok(!a0&&/30 天到期/.test(a1)&&/今天到期/.test(S.log.map(l=>l.msg).join()),a1);
 // 德國局:傀儡波蘭、日本盟友、美國援助德國的傀儡英國
 ng('GER');const GF=FOCUS2.GER(),dz=GF.find(f=>f.id==='ger_danzig'),cn=GF.find(f=>f.id==='ger_china'),G=N_('GER');ok(!dz.bypass.f(G)&&cn.avail.f(G),'開局:兩項都照常');N_('POL').over='GER';ok(dz.bypass.f(G),'波蘭是自己的傀儡:略過');joinFaction('GER','AX');joinFaction('JAP','AX');ok(allied('GER','JAP')&&!cn.avail.f(G),'日本是盟友:不能選親華');
 ng('USA');const U=N_('USA'),E2=N_('ENG');U.spirits=(U.spirits||[]).filter(s=>s.id!=='usa_neutral');const l0=E2.lend,dd=()=>S.fleets.filter(f=>f.tag==='USA').reduce((s,f)=>s+f.ships.dd,0),d0=dd();FX.lend(U,'ENG',1,'測試');ok(E2.lend===l0+1,'平常:照送');E2.over='GER';FX.lend(U,'ENG',4,'測試');FX.giveShips(U,'ENG',{dd:4});ok(E2.lend===l0+1&&dd()===d0,'德國的傀儡英國:不送,軍艦也不送');
 const k=N_('CAN').lend;FX.lend(E2,'CAN',1);N_('ENG').over=null;FX.lend(U,'CAN',1);ok(N_('CAN').lend>=k+1,'自治領不受影響(宗主國不是敵人時另看)');
 // 和會
 ng('JAP');S.log=[];const X=N_('CHI');S.conf={t:'POL',d:S.day,parts:['JAP','GER'],pts:{JAP:50,GER:0},pts0:{JAP:50,GER:0},lots:[{id:0,kind:'eq',n:'裝備一批',amt:{},ga:{},hold:{},bids:{},win:null,price:0,base:5,raw:1}],decl:{JAP:{0:1},GER:{}},keep:{},round:2,stage:'bid',hist:[],offers:[]};
 const btn=document.createElement('button');btn.dataset.cf='skip';UI.confOn=true;const el=document.getElementById('conf');UI.cf={decl:{},bids:{},cash:{},gov:false,m:{}};const go=()=>{el.append(btn);btn.click()};const dlg=()=>[...document.querySelectorAll('[role=dialog]')].find(x=>/表態想要的/.test(x.textContent));
 go();await wait();const d=dlg();ok(!!d&&S.conf.round===2,d?d.textContent.slice(0,60):'沒有詢問');if(d){const no=[...d.querySelectorAll('button')].find(x=>/回去/.test(x.textContent));no.click();await wait();ok(S.conf.round===2,'回去出價:還在這一輪');go();await wait();[...dlg().querySelectorAll('button')].find(x=>x.textContent==='不出價').click();await wait();ok(S.conf.round>2,'確定不出價:進下一輪')}
 return out.join('\n')}));
if(process.env.SV)console.log(await p.evaluate(async t=>{await saveImport('s7',t);await loadFrom('s7');computeSupply();rebuildIndex();computeAir();const o=[dstr(S.day)+' '+S.player+' 交戰 '+N_(S.player).war];const c0=JSON.stringify(S.prov.map(q=>q.c));for(const n of['拿坡里','羅馬','塔蘭托','安科納','摩加迪休','羅德島','班加西','卡利亞里']){const i=provByCity(n);if(i>=0)o.push(n+' '+S.prov[i].c+' '+landSupTxt(S.player,i))}
 o.push((c0===JSON.stringify(S.prov.map(q=>q.c))?'過':'錯')+' 沒有改到控制者');const i=provByCity('拿坡里');S.units=S.units.filter(u=>u.p!==i);S.prov[i].c=S.player;for(let k=0;k<5;k++)addUnit(S.player,'inf',i,1,1);rebuildIndex();computeSupply();const us=S.units.filter(u=>u.p===i);o.push('實際補給 '+(S.sup[S.player][i]>0?'有':'無')+' '+supCutTxt(S.player,us));return o.join('\n')},fs.readFileSync(process.env.SV,'utf8')));
console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
