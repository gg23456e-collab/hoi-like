/* 0.83.1:六個小修正 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p,errs}=await open(831);console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));window.showEvent=()=>{};window.ltrShow=()=>{};
 const ng=me=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir()};const at=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i;return -1};
 /* 1 併入時被日本佔著的省份 */ng('CHI');const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='XSM')L.push(i);declareWar('JAP','CHI',{force:true});declareWar('JAP','XSM',{force:true});const a=L[0],f=L[1];cityInit();S.prov[a].c='JAP';cityScan('e');rebuildIndex();const n0=cityLog(a).length;integrateWarlord(N_('CHI'),'XSM');
 ok('併入成功',!N_('XSM').alive);ok('被佔的省份沒有多一行',S.prov[a].c==='JAP'&&cityLog(a).length===n0,S.prov[a].c+'/'+S.prov[a].o+' '+cityLog(a).map(x=>x.s).join(';'));ok('沒被佔的照樣記併入',/併入/.test(cityLog(f).map(x=>x.s).join()),cityLog(f).map(x=>x.s).join(';'));
 S.city.L[a].push([S.day,'JAP',0,'JAP','a',{},0]);ok('舊存檔多記的不顯示',cityLog(a).length===n0);
 /* 2 求援方向 */ng('CHI');declareWar('FRA','GER',{force:true});declareWar('JAP','CHI',{force:true});const F=N_('FRA');ok('情況成立:法國能援助我國、我國不能援助法國',aidOK('FRA','CHI')&&!aidOK('CHI','FRA'));
 const src=aiAid+'';ok('檢查方向和答應時相同',src.includes('!aidOK(Pl.tag,D.tag)')&&src.includes('aidOK(Pl.tag,X.tag)')&&!src.includes('aidOK(D.tag,Pl.tag)'));
 /* 3 瀋陽的信 */ng('CHI');const m=ltrP('奉天');ltrS().mk=1;S.prov[m].c=S.prov[m].o='CHI';N_('MAN').alive=false;ltrS().last=-999;UI.pauseList=[];UI.evOpen=false;for(let i=0;i<200&&!mailBox().some(q=>/舊站牌/.test(q.x));i++){UI.evq=[];S.day++;ltrDaily()}const q=mailBox().find(q=>/舊站牌/.test(q.x));ok('瀋陽來信:中華民國郵票、瀋陽郵戳',q&&q.t==='CHI'&&q.c==='瀋陽'&&q.h==='瀋陽來信',q?JSON.stringify(q):JSON.stringify([ltrOn(),ltrS().q.map(x=>x.id),ltrS().last,S.day,UI.evOpen,alive('MAN'),S.prov[m].c]));
 /* 6 延安 */ng('CHI');const E=[];window.showEvent=(a,t,x)=>E.push(x);const ev={ok:false,why:[]};for(let i=0;i<3;i++)wlReply(N_('CHI'),'PRC',ev);wlReply(N_('CHI'),'GXC',ev);wlReply(N_('CHI'),'GXC',ev);ok('延安第一次、第二次說不同的話',/窯洞/.test(E[0])&&/再喝一杯/.test(E[1])&&/住滿了/.test(E[2]))/* 0.84.1 起第三次換一句 */;ok('其他地方軍照舊',/隊伍我們自己帶/.test(E[3])&&E[3]===E[4]);
 return o.join('\n')}));
 /* 4、5 畫面 */console.log(await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(x!=null?' | '+x:''));newGame('CHI',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();
  const cv=document.getElementById('map')||document.querySelector('canvas');let hit='';const R=cv.getBoundingClientRect();for(let y=20;y<R.height&&!hit;y+=40)for(let x=20;x<R.width;x+=40){UI._pvT=-1e9;cv.dispatchEvent(new PointerEvent('pointermove',{clientX:R.left+x,clientY:R.top+y,bubbles:true}));const e=[...document.querySelectorAll('div')].find(d=>!d.hidden&&/^屬於.+空域 ·/.test(d.textContent)&&d.className==='small mut');if(e){hit=e.parentNode.textContent;break}}
  ok('海域提示寫出空域',/屬於.+空域.+海軍轟炸機 0 架.+制空權/.test(hit),hit);
  return o.join('\n')}));
 console.log('errs',JSON.stringify(errs));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
