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
 N._m=null;const m0={...mods(N)};N.pp=80;const w0=S.wt=50;F('post_trial')[7](N);N._m=null;let m=mods(N);ok(near(N.pp,30)&&near((m.stab||0)-(m0.stab||0),.05)&&near((m.ws||0)-(m0.ws||0),.05)&&S.wt===w0,'公開審判:點數 −50、穩定度與戰爭支持 +5%');
 S.fac.t3={n:'測試',leader:'SOV',m:['SOV']};const q=()=>inviteScore('GER','t3').parts.filter(x=>/審判|追究/.test(x[0]));ok(JSON.stringify(q().map(x=>x[1]))==='[-15]','意願 −15:'+JSON.stringify(q()));N.focus.done.push('post_trial');ok(!av(N,'post_mercy'),'另一項鎖定');
 const d0=S.day;S.day+=365;spiritDay(N);ok(!hasSpirit(N,'post_trial'),'一年後結束');S.day=d0;removeSpirit(N,'post_trial');N.trialB=null;N._m=null;N.pp=80;F('post_mercy')[7](N);N._m=null;m=mods(N);ok(N.pp===80&&S.wt===45&&near((m.stab||0)-(m0.stab||0),-.05)&&near((m.ws||0)-(m0.ws||0),-.05),'翻過去:緊張度 50 → 45、穩定度與戰爭支持 −5%');ok(JSON.stringify(q().map(x=>x[1]))==='[15]','意願 +15:'+JSON.stringify(q()));
 N=ng('GER');peace();war('GER','POL');cap('POL');peace();ok(!postFoes(N).includes('POL'),'自己先宣戰的不能審判');
 N=ng('CHI');peace();war('JAP','CHI');cap('JAP');peace();N.focus.done.push('post_home','post_own');N.ai=true;S.day+=45;let h=-1;for(let i=0;i<NL;i++){if(P[i].tag==='CHI'){S.prov[i].capD=null;h=i}}ok(!av(N,'post_trial')&&av(N,'post_mercy'),'電腦:本土沒被打過就翻過去');S.prov[h].capD=5;ok(av(N,'post_trial')&&!av(N,'post_mercy'),'電腦:本土被打過就審判');
 /* 英國的情況:英國對德宣戰(因為波蘭) */N=ng('ENG');peace();war('GER','POL');war('ENG','GER');cap('GER');peace();R.push('看 英國先對德國宣戰時的對象:'+JSON.stringify(postFoes(N)));
 N=ng('SOV');peace();war('GER','SOV');cap('GER');peace();N.focus.done.push('post_army','post_own');S.day+=45;for(let i=0;i<2;i++)step();return R.join('\n')}));
await p.evaluate(()=>document.querySelectorAll('[data-tab]')[0].click());await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-act="focus"]').click());await p.waitForTimeout(200);await p.click('[data-ftab="post"]');if(process.argv[2]){await p.waitForTimeout(12000);await p.screenshot({path:process.argv[2]})}
console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
