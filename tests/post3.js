// 戰後國策:審判(0.48)。用法:H=.../tests/sim/h.js APP=.../app node tests/post3.js [截圖路徑]
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const R=[],ok=(c,t)=>R.push((c?'過 ':'錯 ')+t),near=(a,b)=>Math.abs(a-b)<1e-6;window.ask=()=>{};window.showEvent=()=>{};
 const ng=t=>{newGame(t,{exp:true});UI.started=true;const s=document.getElementById('start');if(s)s.hidden=true;rebuildIndex();refreshAll();computeSupply();computeAir();const N=N_(t);N.focus=N.focus||{cur:null,prog:0,done:[]};S.day=dayOf(1940,2,1);return N};
 const peace=()=>{for(const X of Object.values(S.nations))for(const y of X.war.slice())makePeace(X.tag,y)};
 const F=id=>focusById(S.player,id),av=(N,id)=>focusAvail(N,focusById(N.tag,id));
 const war=(a,b)=>declareWar(a,b,{force:true,silent:true}),cap=t=>(S.caps=S.caps||[]).push({t,d:S.day+10});
 let N=ng('SOV');peace();N.focus.done.push('post_army','post_own');ok(!av(N,'post_trial')&&!av(N,'post_mercy'),'沒有對象不能選');ok(/目前沒有/.test(focusOpt(F('post_trial')).ct),'卡片寫目前沒有');
 war('GER','SOV');ok(!postFoes(N).length,'還沒投降不算');cap('GER');ok(!av(N,'post_trial'),'交戰中不能選');peace();ok(postFoes(N).join()==='GER'&&av(N,'post_trial')&&av(N,'post_mercy'),'德國先宣戰、後來投降:可以選');ok(focusOpt(F('post_trial')).ct.includes('德國'),focusOpt(F('post_trial')).ct);
 N.focus.done=['post_army'];ok(!av(N,'post_trial'),'第二組沒完成不能選');N.focus.done.push('post_aid');ok(av(N,'post_trial'),'第二組任一項都可以');
 removeSpirit(N,'purge');/* 大清洗會每天恢復一點,不列入這裡的比較 */N._m=null;const m0={...mods(N)};N.pp=80;const w0=S.wt=50;F('post_trial')[7](N);N._m=null;let m=mods(N);ok(near(N.pp,30)&&near((m.stab||0)-(m0.stab||0),.05)&&near((m.ws||0)-(m0.ws||0),.05)&&S.wt===w0,'公開審判:點數 −50、穩定度與戰爭支持 +5%');
 S.fac.t3={n:'測試',leader:'SOV',m:['SOV']};const q=()=>inviteScore('GER','t3').parts.filter(x=>/審判|追究/.test(x[0]));ok(JSON.stringify(q().map(x=>x[1]))==='[-15]','意願 −15:'+JSON.stringify(q()));N.focus.done.push('post_trial');ok(!av(N,'post_mercy'),'另一項鎖定');
 const d0=S.day;S.day+=365;spiritDay(N);ok(!hasSpirit(N,'post_trial'),'一年後結束');S.day=d0;removeSpirit(N,'post_trial');N.trialB=null;N._m=null;N.pp=80;F('post_mercy')[7](N);N._m=null;m=mods(N);ok(N.pp===80&&S.wt===45&&near((m.stab||0)-(m0.stab||0),-.05)&&near((m.ws||0)-(m0.ws||0),-.05),'翻過去:緊張度 50 → 45、穩定度與戰爭支持 −5%');ok(JSON.stringify(q().map(x=>x[1]))==='[15]','意願 +15:'+JSON.stringify(q()));
 N=ng('GER');peace();war('GER','POL');cap('POL');peace();ok(!postFoes(N).includes('POL'),'自己先宣戰的不能審判');
 N=ng('CHI');peace();war('JAP','CHI');cap('JAP');peace();N.focus.done.push('post_home','post_own');N.ai=true;S.day+=45;let h=-1;for(let i=0;i<NL;i++){if(P[i].tag==='CHI'){S.prov[i].capD=null;h=i}}ok(!av(N,'post_trial')&&av(N,'post_mercy'),'電腦:本土沒被打過就翻過去');S.prov[h].capD=5;ok(av(N,'post_trial')&&!av(N,'post_mercy'),'電腦:本土被打過就審判');
 /* 英國的情況:英國對德宣戰(因為波蘭) */N=ng('ENG');peace();war('GER','POL');war('ENG','GER');cap('GER');peace();ok(!postFoes(N).length,'沒有保證波蘭、自己宣戰:不算');
 for(const how of['guar','ally']){N=ng('ENG');peace();N.guar=[];for(const X of Object.values(S.nations))if(X.tag!=='ENG')X.guar=[];if(how==='guar')N.guar.push('POL');else{N.fac=N.fac||'t4';S.fac[N.fac]=S.fac[N.fac]||{n:'測試',leader:'ENG',m:['ENG']};S.fac[N.fac].m.push('POL');N_('POL').fac=N.fac}
  war('GER','POL');war('ENG','GER');const had=atWar('ENG','GER');cap('GER');cap('ENG');peace();ok(had&&postFoes(N).join()==='GER','英國因'+(how==='guar'?'保證國':'盟友')+'被攻擊而參戰:可以審判德國 '+postFoes(N));ok(!postFoes(N_('GER')).includes('ENG')&&!postFoes(N_('GER')).includes('POL'),'反過來德國不能審判英國、波蘭');
  if(how==='guar'){const g=S.aggr;delete S.aggr;ok(!postFoes(N).length,'新局不用推算');delete S.aggrD;ok(postFoes(N).join()==='GER','舊存檔用現在的保證推算');S.aggr=g;S.aggrD=0}}
 N=ng('ENG');peace();N.guar=['POL'];war('ENG','GER');war('GER','POL');cap('GER');peace();ok(!postFoes(N).length,'英國先打德國,德國後來才打波蘭:不算');
 N=ng('SOV');peace();war('GER','SOV');cap('GER');peace();N.focus.done.push('post_army','post_own');S.day+=45;for(let i=0;i<2;i++)step();return R.join('\n')}));
await p.evaluate(()=>document.querySelectorAll('[data-tab]')[0].click());await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-act="focus"]').click());await p.waitForTimeout(200);await p.click('[data-ftab="post"]');if(process.argv[2]){await p.waitForTimeout(12000);await p.screenshot({path:process.argv[2]})}
console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
