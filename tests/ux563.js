// 通知不蓋住視窗(H=… APP=… node tests/ux563.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));const out=[];
for(const[w,h]of[[1920,1080],[1400,900],[1280,720]]){await p.setViewportSize({width:w,height:h});out.push(...await p.evaluate(async w=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+w+' '+n+' '+JSON.stringify(x===undefined?0:x)),sl=ms=>new Promise(r=>setTimeout(r,ms)),$=x=>document.getElementById(x);
 newGame('CHI',{exp:true});UI.started=true;$('start').hidden=true;UI.evq=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir();renderTop();renderPane(true);
 const z=e=>+getComputedStyle(e).zIndex,hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2,rc=e=>e.getBoundingClientRect();
 const ts=()=>{$('toasts').innerHTML='';for(let i=0;i<2;i++)toast('通知測試 '+i+':前線部隊正在後撤,請確認補給')};
 const act=a=>()=>{const d=document.createElement('button');d.dataset.act=a;$('pane').appendChild(d);d.click();d.remove()},shut=()=>{$('modal').hidden=true;$('modal').innerHTML='';UI.evOpen=false;UI.evq=[]};
 S.mail=[];mailAdd('CHI','測試來信','內容','');for(let i=0;i<20;i++)chron('大事 '+i,'big');
 const back=async(n,f)=>{f();await sl(60);ts();await sl(300);ok(n+':通知在後面',!$('modal').hidden&&z($('toasts'))<z($('modal')));shut()};
 const low=async(n,f)=>{f();await sl(60);ts();await sl(300);const T=[...document.querySelectorAll('#toasts .toast')].map(rc),h2=$('modal').querySelector('h2');ok(n+':通知在最下面,看得到、不蓋標題',z($('toasts'))>z($('modal'))&&T.every(t=>t.top>innerHeight*.7&&t.bottom<=innerHeight&&!(h2&&hit(t,rc(h2)))),T.map(t=>Math.round(t.top)));shut()};
 await back('長事件',()=>showEvent('CHI','長事件','內容\n'.repeat(18),[['一',()=>{}],['二',()=>{}]]));await back('戰報',()=>showReport());await back('回憶錄',()=>showMemoir(0));await back('信箱',()=>showMail(0));await back('說明',()=>$('helpb').click());await back('更新內容',()=>$('verb').click());
 await low('科技樹',act('tree'));await low('國策樹',act('focus'));await low('存檔',()=>$('saveb').click());
 $('conf').hidden=false;ts();await sl(300);{const c=rc($('conf')),t=[...document.querySelectorAll('#toasts .toast')].map(rc);ok('和會:通知在最下面',t.every(x=>x.top>innerHeight*.7),t.map(x=>Math.round(x.top)))}
 showEvent('CHI','和會中的事件','內容',[['好',()=>{}]]);ok('和會中又開事件:退到後面',z($('toasts'))<z($('modal')));shut();$('conf').hidden=true;
 ts();await sl(300);const td=$('todo');td.hidden=false;if(!td.innerHTML)td.innerHTML='<button style="width:260px">提醒</button>';const over=()=>[...document.querySelectorAll('#toasts .toast')].some(t=>[...td.children].some(k=>hit(rc(t),rc(k))));ok('不和提醒清單疊在一起',!over(),[rc($('toasts')).right,rc(td).left].map(Math.round));
 const pi=$('pinfo'),ph=pi.hidden;pi.hidden=false;ok('省份面板開著時也不疊',!over()&&rc($('toasts')).left>=rc(pi).right,[rc(pi).right,rc($('toasts')).left,rc($('toasts')).right,rc(td).left].map(Math.round));pi.hidden=true;ok('沒有視窗時在最上層',z($('toasts'))===60);return R},w))}
console.log(out.join('\n'));if(er.length)console.log('ERR',er.slice(0,3));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,600));process.exit(1)})
