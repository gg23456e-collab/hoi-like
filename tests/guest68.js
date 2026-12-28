// 非交戰國的駐軍被圍:滿 60 天繳械離開
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(68);
 const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  const war=(a,c)=>{if(!atWar(a,c)){N_(a).war.push(c);N_(c).war.push(a)}};
  /* 汪清:滿洲國控制,四周都給中國;德國是日本陣營的盟友,在裡面 */
  const mk=(me,gw)=>{newGame(me,{exp:true});UI.started=true;computeSupply();rebuildIndex();const w=582;for(const t of['JAP','GER'])if(N_(t).fac!=='AX')joinFaction(t,'AX');war('CHI','JAP');war('CHI','MAN');if(gw)war('CHI','GER');for(const q of NB[w])if(q<NL)S.prov[q].c='CHI';S.prov[w].c='MAN';const us=S.units.filter(u=>u.tag==='GER').slice(0,3);for(const u of us){u.p=w;u.path=[];u.sea=null;u.str=.1}S.units=S.units.filter(u=>u.p!==w||us.includes(u));rebuildIndex();S.sup.GER[w]=0;for(const u of us)u._sf=null;S.log=[];S.day++;/* 連通區域每天只算一次 */return{w,us}};
  const run=(n,x)=>{for(let i=0;i<n;i++){S.day++;ntrDay()}};const ms=()=>S.log.map(l=>l.msg).join('|');
  let x=mk('CHI');ok('前提:同陣營、斷補給、擋著門',allied('GER','MAN')&&!inSupply(x.us[0])&&!!guestBlock('CHI',x.w),[allied('GER','MAN'),inSupply(x.us[0]),guestBlock('CHI',x.w)]);
  const mp0=N_('GER').mp,eq0=JSON.stringify(N_('GER').stock);ntrDay();run(59);ok('59 天:還在',S.units.includes(x.us[0]),ms());run(1);ok('60 天:離開,門開了',!S.units.some(u=>u.p===x.w&&u.tag==='GER')&&!guestBlock('CHI',x.w)&&canEnter('CHI',x.w),ms());
  ok('人力回國、裝備不帶走',N_('GER').mp>mp0&&JSON.stringify(N_('GER').stock)===eq0,[mp0,N_('GER').mp]);o.push('戰報:'+ms());
  x=mk('CHI',true);ntrDay();run(70);ok('和圍城國交戰:不離開',S.units.includes(x.us[0]),ms());
  x=mk('CHI');ntrDay();run(40);S.sup.GER[x.w]=5;run(1);S.sup.GER[x.w]=0;run(40);ok('中途恢復補給:重新算',S.units.includes(x.us[0]),ms());
  x=mk('GER');ntrDay();run(30);ok('玩家的駐軍:30 天提醒',ms().includes('再 30 天沒有補給'),ms());run(30);ok('玩家的駐軍:60 天離開並寫明',ms().includes('已經繳械離開。人力回國'),ms());o.push('戰報:'+ms());
  x=mk('SWI');S.prov[x.w].c='GER';ntrDay();run(70);ok('在自己的土地上:不適用',S.units.includes(x.us[0]));
  window.CAPT='nointern';x=mk('CHI');ntrDay();run(70);ok('CAPT 關閉',S.units.includes(x.us[0]));window.CAPT='';
  return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
