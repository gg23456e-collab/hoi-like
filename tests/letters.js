// 各國來信:逐封造出情境,確認 37 封都會排進待寄,而且間隔、敵國、關閉暫停等規則成立。用法:APP=app node tests/letters.js
const {open}=require('./sim/h.js');(async()=>{const{b,p}=await open(1);const r=await p.evaluate(()=>{const out=[];
const run=(me,f)=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;UI.pauseList=null;document.getElementById('modal').hidden=true;rebuildIndex();refreshAll();computeSupply();computeAir();ltrScan();
  const L=ltrS(),H={L,day:n=>{S.day+=n;rebuildIndex();refreshAll();ltrScan()},war:(a,c)=>{for(const[x,y]of[[a,c],[c,a]])if(!N_(x).war.includes(y))N_(x).war.push(y);S.warStart[[a,c].sort().join('-')]=S.day},
    peace:(a,c)=>{N_(a).war=N_(a).war.filter(x=>x!==c);N_(c).war=N_(c).war.filter(x=>x!==a)},own:(n,t)=>{S.prov[ltrP(n)].c=t},fac:(t,k)=>{const o=N_(t).fac;if(o)S.fac[o].m=S.fac[o].m.filter(x=>x!==t);N_(t).fac=k;if(k&&!S.fac[k].m.includes(t))S.fac[k].m.push(t)},
    kill:(t,m)=>{const N=N_(t);N.alive=false;for(const e of N.war.slice())H.peace(t,e);S.caps=S.caps||[];S.caps.push({d:S.day,t,main:m})},unit:(t,n,k)=>{const u=S.units.filter(u=>u.tag===t&&!u.sea).slice(0,k||1);for(const x of u){x.p=ltrP(n);x.path=[]}},cap:t=>pname(ltrCap(t))};f(H);return L};
const T={
sov_join:['ENG',H=>{ltrMark('fac','SOV');H.fac('SOV',N_('ENG').fac);H.day(1)}],
sov_london:['ENG',H=>{ltrMark('fac','SOV');H.war('ENG','GER');H.own('倫敦','GER');H.day(1)}],
sov_inv:['ENG',H=>{ltrMark('fac','SOV');H.day(5);H.war('SOV','GER');H.day(1)}],
sov_berlin:['ENG',H=>{ltrMark('fac','SOV');H.war('ENG','GER');H.day(1);H.own('柏林','ENG');H.day(1)}],
sov_first:['ENG',H=>{ltrMark('fac','SOV');H.war('ENG','GER');H.day(1);H.own('柏林','SOV');H.day(1)}],
fac_ask:['ENG',H=>{ltrMark('fac','SOV');H.war('ENG','ITA');H.day(1);H.own(H.cap('ITA'),'ENG');H.day(1)}],
annex:['CHI',H=>{ltrMark('annex','GXC');H.war('CHI','JAP');H.own('廣州','JAP');H.day(1);H.own('廣州','CHI');H.day(1)}],
nanjing:['CHI',H=>{ltrMark('peace','JAP');H.war('CHI','JAP');H.own('南京','JAP');H.day(1);H.own('南京','CHI');H.day(1)}],
chq_lost:['CHI',H=>{ltrMark('peace','JAP');H.war('CHI','JAP');H.own('重慶','JAP');H.day(1)}],
chq_five:['USA',H=>{S.aidBy={CHI:S.day};H.war('CHI','JAP');H.day(1826);while(dateOf(S.day).m!==11)S.day++;H.day(1)}],
ref_back:['FRA',H=>{ltrMark('aidref','USA');H.war('FRA','GER');H.own('巴黎','GER');H.day(1);H.own('巴黎','FRA');H.day(1)}],
cze_back:['ENG',H=>{ltrMark('guar','CZE');H.day(1);H.kill('CZE','GER');H.day(1);H.war('ENG','GER');H.day(1);N_('CZE').alive=true;H.day(1)}],
cze_help:['ENG',H=>{N_('ENG').guar.push('CZE');H.day(1);H.war('CZE','GER');H.war('ENG','GER');H.day(1)}],
cze_no:['ENG',H=>{N_('ENG').guar.push('CZE');H.day(1);N_('ENG').guar=[];H.day(1)}],
guar_dead:['ENG',H=>{N_('ENG').guar.push('POL');H.day(1);N_('ENG').guar=[];H.kill('POL','GER');H.day(1)}],
paris:['USA',H=>{H.fac('FRA',null);H.war('USA','GER');H.own('巴黎','GER');H.day(400);H.own('巴黎','USA');H.day(1)}],
athens:['ENG',H=>{H.war('ENG','ITA');H.own('雅典','ITA');H.day(1);H.own('雅典','ENG');H.day(1)}],
helped_thr:['FRA',H=>{S.aidBy={POL:S.day};H.war('FRA','GER');for(const q of NB[ltrP('巴黎')])if(q<NL)S.prov[q].c='GER';H.day(1)}],
helped_end:['FRA',H=>{S.aidBy={POL:S.day};H.war('FRA','GER');H.day(1);H.day(400);H.peace('FRA','GER');H.day(1)}],
swe_bill:['ENG',H=>{N_('ENG').trade=[{from:'SWE',r:'st',amt:5}];H.war('ENG','GER');H.day(1);H.day(400);H.peace('ENG','GER');H.day(1)}],
ally_map:['FRA',H=>{H.fac('ENG','AL');H.fac('FRA','AL');H.own('里爾','ENG');const q=NB[ltrP('巴黎')].find(x=>x<NL);S.prov[q].c='ENG';H.war('FRA','GER');H.day(1);H.day(800);H.peace('FRA','GER');H.day(1)}],
addr:['FRA',H=>{H.war('FRA','GER');H.own('巴黎','GER');H.day(1);H.day(31)}],
ally_guard:['FRA',H=>{H.fac('ENG','AL');H.fac('FRA','AL');H.war('FRA','GER');H.unit('ENG','巴黎',2);const Q=NB[ltrP('巴黎')].filter(x=>x<NL);for(const q of Q)S.prov[q].c='GER';for(let i=0;i<20;i++)H.day(1);for(const q of Q)S.prov[q].c='FRA';H.day(25)}],
no_cap:['ENG',H=>{ltrMark('aidno','POL',{al:0,cl:0});H.war('POL','GER');H.day(1);H.own('華沙','GER');H.day(1);if(H.L.seen.no_cap!=null)throw Error('首都失守就寄了');H.kill('POL','GER');H.day(1)}],
no_ally:['ENG',H=>{H.fac('POL',null);ltrMark('aidno','POL',{al:0,cl:0});H.fac('POL',N_('ENG').fac);H.day(1)}],
no_live:['ENG',H=>{H.fac('POL',null);ltrMark('aidno','POL',{al:0,cl:0});H.war('POL','GER');H.day(200);H.peace('POL','GER');H.day(1)}],
no_need:['ENG',H=>{ltrMark('aidno','POL',{al:0,cl:0});ltrNeed('POL')}],
left:['FRA',H=>{H.fac('FRA',null);ltrMark('left','ENG',{top:1});H.war('ENG','GER');H.day(50)}],
jap_year:['USA',H=>{N_('JAP').over='USA';N_('JAP').overD=S.day;H.day(365);while(dateOf(S.day).m!==4)S.day++;H.day(1)}],
ger_side:['USA',H=>{N_('GER').over='USA';H.war('USA','SOV');H.war('GER','SOV');const q=NB[ltrP('列寧格勒')].find(x=>x<NL&&S.prov[x].c==='SOV');S.prov[q].c='USA';H.unit('GER','列寧格勒',1);for(const t of['GER','USA'])S.units.find(u=>u.tag===t&&!u.sea).p=q;while(S.day%5)S.day++;H.day(0)}],
swi:['FRA',H=>{H.war('FRA','GER');H.day(740);while(S.day%5)S.day++;H.day(0)}],
tur:['ENG',H=>{H.war('ENG','GER');H.day(1);S.day+=740;N_('GER').alive=true;for(let i=0;i<NL;i++)if(S.prov[i].o==='GER')S.prov[i].c='ENG';S.prov[ltrP('慕尼黑')].c='GER';while(S.day%5)S.day++;H.day(0)}],
both_cap:['USA',H=>{H.fac('ENG','AL');H.fac('USA','AL');H.war('USA','GER');H.war('ENG','GER');H.day(1);H.unit('ENG','柏林',3);S.btLog=(S.btLog||[]).concat([{E:provByCity('柏林'),at:'USA',dt:'GER',ta:['USA','ENG'],d0:S.day-5,d1:S.day,won:true,f:[]}]);H.own('柏林','USA');H.day(1)}],
ally_back:['ENG',H=>{H.fac('ENG','AL');H.fac('BEL','AL');H.day(1);H.kill('BEL','GER');H.day(1);N_('BEL').alive=true;H.day(1)}],
ita_city:['USA',H=>{N_('ITA').over='USA';H.war('USA','GER');H.day(1);H.own('慕尼黑','ITA');H.day(1)}],
switch:['ENG',H=>{H.war('ENG','ROM');H.day(1);H.peace('ENG','ROM');H.fac('ROM',N_('ENG').fac);H.war('ENG','GER');H.day(1);H.own('慕尼黑','ROM');H.day(1)}],
};
for(const k in T){let L;try{L=run(T[k][0],T[k][1])}catch(e){out.push('錯 '+k+' '+e.stack.slice(0,200));continue}const ids=L.q.map(q=>q.id);out.push((ids.includes(k)?'過 ':'錯 ')+k+(ids.length>1||!ids.includes(k)?' ['+ids+']':'')+' '+(L.q.find(q=>q.id===k)||{w:''}).w)}
// 滿洲國(由 ltrDaily 判斷)
{const L=run('CHI',H=>{H.war('CHI','MAN');H.war('CHI','JAP');H.day(1);H.own('奉天','CHI');H.day(1);H.kill('MAN','CHI');S.day++;ltrDaily()});out.push(((S.chron||[]).some(c=>c.k==='mail'&&/瀋陽/.test(c.msg))?'過 ':'錯 ')+'man_sign '+UI.evOpen)}
// 規則:隔 60 天、敵國不寄、視窗開著不寄、關掉暫停只寫紀錄
{run('ENG',()=>{});const mail=()=>(S.chron||[]).filter(c=>c.k==='mail').length,close=()=>{UI.evq=[];UI.evOpen=false};
 ltrQ('a','FRA','a','甲','起因',{pri:1});ltrQ('b','POL','b','乙','起因',{pri:3});ltrSend();out.push((mail()===1&&S.chron.slice(-1)[0].msg.includes('乙')?'過':'錯')+' 優先寄重要的');close();
 S.day+=59;ltrSend();out.push((mail()===1?'過':'錯')+' 59 天不寄');S.day+=1;UI.evOpen=true;ltrSend();out.push((mail()===1?'過':'錯')+' 視窗開著順延');close();UI.pauseList=[{k:'navb',pr:5}];ltrSend();out.push((mail()===1?'過':'錯')+' 重要暫停當天順延');UI.pauseList=null;
 N_('ENG').war.push('FRA');N_('FRA').war.push('ENG');ltrSend();out.push((mail()===1?'過':'錯')+' 敵國不寄');N_('ENG').war=[];N_('FRA').war=[];UI.ap.mail=false;ltrSend();out.push((mail()===2&&!UI.evOpen?'過':'錯')+' 關掉暫停只寫紀錄');out.push((ltrQ('a','FRA','a','甲','x')===false?'過':'錯')+' 每句一局一次');
 const j=JSON.parse(JSON.stringify(S.ltr));out.push((j.seen.a!=null?'過':'錯')+' 可以存檔')}
return out});console.log(r.join('\n'));console.log('錯誤',p._errs||[],'失敗',r.filter(x=>x.startsWith('錯')).length,'/',r.length);await b.close()})().catch(e=>{console.log(e.stack.slice(0,600));process.exit(1)})
