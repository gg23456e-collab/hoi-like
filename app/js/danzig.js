// 德國來要但澤(劇情,只給玩但澤自由市的人):德國和波蘭開戰那天,德國來要求併入;波蘭在那之前就不在(或成了別國的附屬國),德國直接來要。德國一直沒打波蘭,就不會來。
// 電腦操控的但澤(0.84.0):德國和波蘭開戰那天宣布併入德國(史實 1939/9/1)。CAPT=olddan 恢復以前不併入。規則和史實在 docs/但澤.md。CAPT=nodanzig 關閉
// 狀態 S.dz={ask:等玩家回答, g:第一次發現波蘭不在的日子, end:'yes'|'no', nd:拒絕的日子(信寄出後清掉)}
'use strict';
const DZ={GONE:30/* 波蘭不在滿幾天才來 */,G0:[1939,6,1]/* 波蘭不在時最早的日子,和「白色方案」最早的日子相同 */,BORN:[1920,11]/* 自由市成立 */,NOTE:5/* 拒絕後幾天寄信 */,NOTEX:45/* 超過就不寄 */};
const dzOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nodanzig')&&S.player==='DAN'&&alive('DAN')&&!N_('DAN').ai;
/* 德國來得了嗎:德國還在、不是附屬國、走的是原本的擴張路線;雙方還沒開戰,也不是盟友;但澤沒有宗主國 */
const dzCan=()=>alive('GER')&&!eventBlocked('weiss')&&!N_('DAN').over&&!atWar('GER','DAN')&&!allied('GER','DAN')&&!S.conf;
const dzPolGone=()=>!alive('POL')||!!N_('POL').over;
const dzFoes=()=>N_('GER').war.filter(t=>t!=='DAN'&&alive(t));
/* 拒絕以後加入哪個陣營:正在和德國打仗的陣營。先看波蘭那一邊,再看同盟國,最後看其他。但澤已經有陣營就不換 */
function dzFac(){const D=N_('DAN'),F=dzFoes();if(D.fac||exitLock('DAN'))return null;const L=[atWar('GER','POL')&&alive('POL')?N_('POL').fac:null,'AL',...F.map(t=>N_(t).fac)];
  return L.find(k=>k&&S.fac[k]&&S.fac[k].m.some(t=>F.includes(t)&&N_(t).major)&&!S.fac[k].m.some(t=>t==='GER'||atWar('DAN',t)))||null}
const dzNm=(L,n)=>L.length>n?`${L.slice(0,n).map(nm).join('、')}等 ${L.length} 國`:L.map(nm).join('、');
const dzDiv=t=>S.units.reduce((n,u)=>n+(u.tag===t&&!u.sea?1:0),0);
/* 拒絕以後誰在我國這邊 */
function dzSide(){const F=dzFoes(),k=dzFac(),D=N_('DAN'),key=k||D.fac,big=(a,b)=>N_(b).major-N_(a).major||N_(b).cMil-N_(a).cMil,now=callPlan('GER','DAN').now;
  const al=key?S.fac[key].m.filter(t=>t!=='DAN'&&alive(t)&&(F.includes(t)||now.includes(t))).sort(big):[],oth=[...new Set(F.concat(now))].filter(t=>!al.includes(t)).sort(big),L=[];
  if(al.length)L.push(k?`我國馬上加入${S.fac[k].n},和${dzNm(al,3)}站在同一邊。`:`同陣營的${dzNm(al,3)}和我國一起作戰。`);
  if(oth.length)L.push(`${dzNm(oth,3)}也在和德國打仗,不過${al.length?'和我國不是同一個陣營':'沒有和我國結盟'},彼此的軍隊不能進入對方的土地。`);
  return L.length?L.join('\n'):'現在沒有別的國家在和德國打仗,我國要自己打。'}
function dzText(){const w=atWar('GER','POL'),d=(S.warStart||{})[['GER','POL'].sort().join('-')],P0=N_('POL');
  const a=w?(S.day-(d??S.day)<=1?'德國和波蘭開戰了。中午以前,':'德國正在和波蘭打仗。今天早上,'):alive('POL')&&P0&&P0.over?`波蘭現在聽${nm(P0.over)}的。今天早上,`:'波蘭已經不在了。今天早上,';
  return `${a}德國的代表到了市政廳,帶來一份文件。\n\n文件很短,有一條寫著:但澤立刻成為德國的一部分。日期已經填好了,簽名的地方是空的。`}
function dzFoot(){const D=N_('DAN'),n=dzDiv('DAN'),pl=['ftr','cas','bmb','nav'].reduce((s,k)=>s+Math.round(D.stock[k]||0),0),one=S.prov.filter(q=>q.c==='DAN').length===1,sp=!D.war.some(alive)&&(D.ws||0)<.5;/* 通用規則:遭到突襲 */
  return `後果:\n・接受併入:但澤成為德國的一部分,不會打仗。我國的 ${n} 個師${pl?`和 ${pl} 架飛機`:''}交給德國,這一局到這裡結束。\n・拒絕:德國立刻向我國宣戰。德國有 ${dzDiv('GER')} 個師,我國有 ${n} 個師。\n${dzSide()}${one?`\n我國只有${pname(D.capital)}這一個省份,被攻下就會投降,這一局也會結束。`:''}${sp?`\n戰爭支持不到 50%,開戰後的前 90 天會「遭到突襲」(${spiritEffectText('surprised',D.deepDef?.5:1)})。`:''}`}
let _dzS=null;/* 這一局的視窗已經開過;讀檔後會重開 */
function dzShow(){_dzS=S;showEvent('GER','德國來要但澤',dzText()+'\n\n'+dzFoot().replace(/\n(?!・)/g,'\n　 '),[['接受併入',dzYes],['拒絕',dzNo]],{html:'',w:760,ok:'接受併入',confirm:'但澤會成為德國的一部分,這一局到這裡結束。\n\n確定要接受嗎?'})}
const DZ_MAIL='今天麵包照常出爐。客人問該用哪種錢付,我說,先吃吧。';
function dzYes(){const T=S.dz,x=dateOf(S.day),c=N_('DAN').capital;T.ask=false;T.end='yes';if(!alive('GER')||!alive('DAN'))return;
  const ti='國內來信',w=`${x.y}年${x.m}月,但澤自由市併入德國。`;chron('但澤自由市接受德國的要求,併入德國。','dip');mailAdd('DAN',ti,DZ_MAIL,w,pname(c));chron(`${ti}:${DZ_MAIL}`,'mail');log(`${ti}:${DZ_MAIL}`,'');
  const q=mailBox()[mailBox().length-1];annex('GER','DAN','但澤自由市接受德國的要求,併入德國。');S.over=true;S.speed=0;
  const m=(x.y-DZ.BORN[0])*12+x.m-DZ.BORN[1],end=()=>showGameOver(`但澤自由市在${dstr(S.day)}併入德國。從1920年11月成立算起,一共 ${Math.floor(m/12)} 年${m%12?` ${m%12} 個月`:''}。`,{go:1,h:'但澤併入德國',sub:'這一局的回顧'});
  showEvent('DAN',ti,`${DZ_MAIL}\n\n(${w})`,[['收下',end]],{mail:q,html:''})}
function dzNo(){const T=S.dz;T.ask=false;T.end='no';T.nd=S.day;if(!alive('GER')||!alive('DAN')||atWar('GER','DAN'))return;
  const m='我國拒絕併入德國。德國的代表把文件收回公事包,筆留在桌上。';log(m,'big');chron(m,'dip');
  /* 先加入陣營再開戰:開戰的規則就和一般的盟國遭到攻擊相同 */const k=dzFac();if(k)joinFaction('DAN',k);
  if(hasNap('GER','DAN')){S.nap=S.nap.filter(x=>!(x.a==='GER'&&x.b==='DAN'||x.a==='DAN'&&x.b==='GER'));log('德國撕毀與但澤自由市的互不侵犯條約。','big')}
  declareWar('GER','DAN',{force:true})}
/* 拒絕以後麵包店的信:還在和德國打仗、但澤還守著、城裡有要塞才寄(信裡說的事要在當天成立);同一天已經有別的信或視窗就延後 */
const DZ_NOTE='麵包店今天多烤了一爐,送去要塞。門口貼了一張紙:今天賣完了,明天還有。';
function dzNote(){const T=S.dz,D=N_('DAN'),c=D.capital,q=S.prov[c];if(T.nd==null||S.day<T.nd+DZ.NOTE)return;if(S.day>T.nd+DZ.NOTEX||!atWar('GER','DAN')||q.c!=='DAN'){delete T.nd;return}
  if(!(q.fort>0)||S.hm&&S.hm.last===S.day||S.ltr&&S.ltr.last===S.day)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  const x=dateOf(T.nd),ti='國內來信',w=`${x.y}年${x.m}月,我國拒絕併入德國。`;delete T.nd;mailAdd('DAN',ti,DZ_NOTE,w,pname(c));chron(`${ti}:${DZ_NOTE}`,'mail');log(`${ti}:${DZ_NOTE}`,'');if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow('DAN',ti,`${DZ_NOTE}\n\n(${w})`)}
function dzDay(){if(!dzOn())return;const T=S.dz=S.dz||{};if(T.end){if(T.end==='no')dzNote();return}
  if(T.ask){if(!alive('GER')||atWar('GER','DAN')||allied('GER','DAN')){T.ask=false;return}if(_dzS!==S)dzShow();return}
  if(!dzCan())return;
  if(!atWar('GER','POL')){if(!dzPolGone()){delete T.g;return}if(T.g==null)T.g=S.day;if(S.day<T.g+DZ.GONE||S.day<dayOf(...DZ.G0))return}
  T.ask=true;dzShow()}
/* 電腦操控的但澤:德國和波蘭開戰那天併入德國。已經有陣營(不是德國那邊)、有宗主國、正和德國打仗、德國不走原本的路線時不會。S.dza={d:併入的日子, x:信} */
const DZ_AI=['以前排隊買麵包,大家講好幾種話。今天很安靜。','招牌沒有換。換的是每天早上來買麵包的人。','價目表上寫了兩種錢。老闆娘說,先都收。'];
function dzAuto(){if(!S.exp||typeof window!=='undefined'&&(window.CAPT==='nodanzig'||window.CAPT==='olddan'))return;if(S.dza){dzBread();return}
  const D=N_('DAN');if(S.player==='DAN'||!D||!D.alive||!alive('GER')||!atWar('GER','POL'))return;
  const w=(S.warStart||{})[['GER','POL'].sort().join('-')];if(w==null||S.day-w>1)return;/* 只在開戰那天;讀到已經打了一陣子的存檔不補 */
  if(eventBlocked('weiss')||D.over||D.war.includes('GER')||S.conf||D.fac&&D.fac!==N_('GER').fac)return;
  const m='德國和波蘭開戰當天,但澤自由市宣布併入德國。',c=D.capital;S.dza={d:S.day,c};annex('GER','DAN',m);chron(m,'dip');
  if(S.player==='GER'){S.dza.x=DZ_AI[Math.floor(rh('dzbread')*DZ_AI.length)%DZ_AI.length];if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('world',m)}}
/* 玩家是德國:幾天後收到麵包店的信(三句隨機一句,一局一封)。但澤還在德國手上才寄 */
function dzBread(){const T=S.dza;if(!T.x||S.day<T.d+DZ.NOTE)return;if(S.player!=='GER'||S.day>T.d+DZ.NOTEX||S.prov[T.c].c!=='GER'){delete T.x;return}
  if(S.hm&&S.hm.last===S.day||S.ltr&&S.ltr.last===S.day)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  const x=dateOf(T.d),t=T.x,city=pname(T.c),ti=`國內來信(${city})`,w=`${x.y}年${x.m}月,但澤自由市併入德國。`;delete T.x;mailAdd('GER',ti,t,w,city);chron(`${ti}:${t}`,'mail');log(`${ti}:${t}`,'');if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow('GER',ti,`${t}\n\n(${w})`)}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{dzAuto();dzDay()}catch(e){if(!window._dzErr){window._dzErr=1;console.error(e)}}return r}}
Object.assign(window,{dzDay,dzShow,dzSide,dzYes,dzNo});
