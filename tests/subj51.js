// 傀儡國不跑擴張事件、不做進攻準備;單一事件出錯不影響當天其他步驟
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const{b,p}=await open(1);const r=await p.evaluate(()=>{const o=[],ok=(n,c,x)=>o.push((c?'ok   ':'FAIL ')+n+(x!=null?' '+x:''));
 const fresh=()=>{newGame('ENG',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.showEvent=()=>{};S.evReq={};S.fired=S.fired||{};S.firedD=S.firedD||{}};
 const run=id=>{const ev=EVENTS.concat(EXP_EVENTS).find(e=>e.id===id);let e=null;try{runEventX(ev,EVX[id]||ev.x||{})}catch(x){e=x.message}return e};
 /* 重現:德國是法國傀儡,和波蘭同陣營,天氣可以開戰 */
 fresh();S.day=dayOf(1941,5,1);S.evReq.weiss=1101;const G=N_('GER');G.over='FRA';G.plan={t:'POL',d:S.day-90};
 ok('傀儡德國的白色方案不出錯',run('weiss')===null);ok('傀儡德國的白色方案直接取消',S.fired.weiss===true&&S.firedD.weiss===-1);ok('沒有對波蘭宣戰',!atWar('GER','POL'));
 G.plan={t:'SOV',d:S.day};planTarget(G);ok('傀儡國不做進攻準備',G.plan===null);
 for(const[t,id]of[['ITA','grc'],['JAP','pearl'],['SOV','baltic'],['SOV','winter']]){fresh();S.day=dayOf(1941,12,20);S.evReq[id]=1;N_(t).over='FRA';S.fired.pactOK=true;run(id);ok('傀儡 '+t+' 的 '+id+' 取消',S.firedD[id]===-1)}
 /* 不是傀儡但和目標同陣營:不出錯、不進攻、也不取消 */
 fresh();S.day=dayOf(1941,6,1);S.evReq.weiss=1101;const al0=allied;const wx=planWxOK;planWxOK=()=>true;allied=(a,b)=>(a==='GER'&&b==='POL'||a==='POL'&&b==='GER')||al0(a,b);
 ok('和波蘭同陣營時不出錯',run('weiss')===null);ok('也不進攻',!atWar('GER','POL')&&!S.fired.weiss);allied=al0;
 /* 一般德國照舊 */
 fresh();S.day=dayOf(1939,9,1);S.evReq.weiss=1101;N_('GER').plan={t:'POL',d:S.day-70};ok('一般德國照常進攻波蘭',run('weiss')===null&&atWar('GER','POL'));planWxOK=wx;
 /* 單一事件出錯 */
 fresh();let after=0,errs=[];const le=window.loopErr;window.loopErr=e=>errs.push(e.message);EXP_EVENTS.push({id:'_t1',x:{trig:()=>null.d},cond:()=>true,run(){}},{id:'_t2',x:{},cond:()=>true,run(){after++}});
 let th=null;const d0=S.day;try{step();step()}catch(e){th=e.message}
 ok('一個事件出錯,後面的事件照跑',after===1);ok('出錯會通知一次,不會每天重複',errs.length===1,errs.length);ok('日子照常前進',th===null&&S.day===d0+2,th);window.loopErr=le;
 return o});console.log(r.join('\n'));console.log('errs',JSON.stringify(p._errs||[]));const f=r.filter(x=>x.startsWith('FAIL')).length;console.log((r.length-f)+' 過 '+f+' 失敗');await b.close();process.exit(f?1:0)})();
