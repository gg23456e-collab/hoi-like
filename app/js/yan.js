// 戰後談一次(0.95.0):日本投降滿 30 天,國民政府和延安都還在、還是盟友時談一次。內容是遊戲寫的,不是史料原文。CAPT=oldyan 關閉
'use strict';
/* NEED:一起打過的仗(bond.js)要多少才談得成聯合政府;HOLD:簽字後多久兩邊的師數都不能變多;NAP:互不侵犯幾天;IDEO:守住以後意識形態對立減輕多少;NO:不談或我方違約之後的意願 */
const YAN={WAIT:30,NEED:8,HOLD:365,NAP:1825,COST:-.08,GAIN:.1,IDEO:.3,NO:-.1,WARN:30};
const YAN_SAY={open:'桌子借到了。這次想借久一點。',coal:'窯洞留著。以後有人來開會,總要有地方住。',split:'窯洞還是我們自己住。門不鎖,來之前說一聲就好。',none:'茶涼了。杯子洗好了,放在原來的地方。',brk:'點名點到後面,多了幾個師。我們以為是數錯了。'};
const yanOn=()=>!!(S&&S.exp)&&!(typeof window!=='undefined'&&window.CAPT==='oldyan');
const yanFoe=t=>t==='CHI'?'PRC':'CHI';
/* 師數:現有的(含派出去的志願軍)加上正在訓練的 */
const yanDiv=t=>S.units.filter(u=>!u.dead&&(u.vol?u.vol===t:u.tag===t)).length+((N_(t)&&N_(t).train)||[]).length;
const yanCoal=()=>!!(S.yan&&S.yan.k==='coal');
const yanPc=x=>`${x>0?'+':'−'}${Math.abs(Math.round(x*100))}%`;
Object.assign(SPIRITS,{
  yan_coal:{n:'聯合政府',d:'兩邊坐同一張桌子,帳還是分開記。',m:{stab:YAN.COST},txtF:N=>yanLine(N.tag)},
  yan_held:{n:'坐下來的一年',d:'簽過字的兩邊,都守住了一年。',m:{stab:YAN.GAIN},end:N=>alive(yanFoe(N.tag))&&!allied(N.tag,yanFoe(N.tag)),endTxt:'國民政府和延安不再是盟友'},
});
function yanLine(t){const Y=S.yan;if(!Y||Y.k!=='coal'||!Y.cap[t])return'';const o=yanFoe(t),x=dateOf(Y.d+YAN.HOLD);return `守到 ${x.y}/${x.m}/${x.d}:我國 ${yanDiv(t)} 個師(上限 ${Y.cap[t]}),${nm(o)} ${yanDiv(o)} 個師(上限 ${Y.cap[o]}),都包括訓練中的師`}
/* 什麼時候談:日本投降滿 30 天,兩邊都不再和日本交戰,也都不是附屬國 */
function yanReady(){if(S.yan||S.conf||!alive('CHI')||!alive('PRC')||!allied('CHI','PRC'))return false;const C=N_('CHI'),R=N_('PRC');if(C.over||R.over||atWar('CHI','JAP')||atWar('PRC','JAP'))return false;
  const c=(S.caps||[]).filter(c=>c.t==='JAP').pop(),w=S.warStart&&S.warStart['CHI-JAP'];return !!c&&S.day-c.d>=YAN.WAIT&&w!=null&&w<=c.d}
function yanCoalGo(){const d=S.day;S.yan={k:'coal',d,cap:{CHI:yanDiv('CHI'),PRC:yanDiv('PRC')},w:{}};yanSeen();for(const t of['CHI','PRC'])addSpirit(N_(t),'yan_coal',YAN.HOLD);yanTell(`${nm('CHI')}和${nm('PRC')}組成聯合政府。`,YAN_SAY.coal)}
function yanSplitGo(){S.yan={k:'split',d:S.day};leaveFaction('PRC');addNap('CHI','PRC',YAN.NAP);yanTell(`${nm('CHI')}和${nm('PRC')}各過各的,簽訂互不侵犯條約,為期五年。`,YAN_SAY.split)}
function yanNone(){S.yan={k:'none',d:S.day};if(['CHI','PRC'].includes(S.player))yanTell(`${nm('CHI')}和${nm('PRC')}沒有談。兩邊還是盟友。`,YAN_SAY.none)}
/* 延安的話:玩國民政府時是對方說的,玩延安時是我們說的。玩家是其中一方時跳一個視窗,其他人只寫進日誌 */
function yanTell(h,q,more){const me=S.player,mine=me==='CHI'||me==='PRC',say=q&&mine?`${me==='CHI'?'延安':'我們回覆'}:「${q}」`:'';log(h+say,'big','dip');if(!mine)return;if(typeof chron==='function')chron(h,'dip');
  if(typeof showEvent==='function')showEvent(null,'國民政府和延安',[h,say,more].filter(Boolean).join('\n\n'),[['了解',()=>{}]])}
const yanOk=()=>typeof bondOf==='function'&&bondOf('PRC').v>=YAN.NEED;
function yanText(me){const o=yanFoe(me),b=bondOf('PRC'),ok=yanOk(),x=exitPreview('PRC'),who=me==='PRC'?'我國':nm('PRC'),L=b.L.map(x=>x[0].replace(/^援助對方/,me==='PRC'?'收到援助':'援助對方').replace('我方',me==='PRC'?'國民政府':'我方')+' '+bondN(x[1])).join('、');
  const ev=x.n?`${who}留在盟友土地上的 ${x.n} 個師要撤回去${x.lost?`,其中 ${x.lost} 個師沒有路回去,會被俘`:''}。`:'';
  return `日本投降了。${me==='CHI'?`延安派人來借一張桌子。\n\n「${YAN_SAY.open}」`:`重慶同意談,我們派人過去借一張桌子。\n\n「${YAN_SAY.open}」`}\n\n一起打過的仗:${bondN(b.v)}${L?`(${L})`:''}。聯合政府要 +${YAN.NEED} 以上,${ok?`${nm(o)}會答應`:`${nm(o)}現在不會答應`}。\n\n`+
  (ok?`・聯合政府:兩邊還是盟友,部隊和土地各自保留。雙方穩定度的目標 ${yanPc(YAN.COST)},為期一年;這一年兩邊的師數都不能比今天多(我國 ${yanDiv(me)} 個,${nm(o)} ${yanDiv(o)} 個,訓練中的也算)。守滿一年,雙方穩定度的目標 ${yanPc(YAN.GAIN)},直到不再是盟友為止;${me==='CHI'?'以後邀請延安併入時,意識形態對立從 −60 減為 −30':'以後國民政府邀請併入時,意識形態對立從 −60 減為 −30'}。有一方超過,聯合政府就解散,沒有守滿的好處,穩定度要等一年期滿才恢復${me==='CHI'?';超過的是我國時,以後邀請延安的意願 −10':''}。\n`:'')+
  `・各過各的:${who}退出陣營,兩邊簽五年互不侵犯條約,期間國民政府不能邀請延安併入。${ev}\n・不談:兩邊還是盟友,什麼都不變。以後不會再談,${me==='CHI'?'邀請延安併入的意願 −10':'國民政府邀請併入的意願 −10'}。\n\n三個選擇都不會引發內戰。這樣的談判只有一次。`.replace('三個',ok?'三個':'兩個')}
function yanAsk(){const me=S.player,ok=yanOk();if(me!=='CHI'&&me!=='PRC'||N_(me).ai){if(ok)yanCoalGo();else yanNone();return}/* 電腦對電腦:交情夠就簽,不夠就維持現狀 */
  S.yan={k:'ask',d:S.day};const live=f=>()=>{if(alive('CHI')&&alive('PRC')&&allied('CHI','PRC'))f();else S.yan={k:'none',d:S.day}};
  ask(me,'借一張桌子',yanText(me),[...(ok?[['聯合政府',live(yanCoalGo)]]:[]),['各過各的',live(yanSplitGo)],['不談',live(yanNone)]],0)}
/* 地方軍併入國民政府時帶來的師不算增兵:記著他們原本有幾個師 */
function yanSeen(){const Y=S.yan;for(const t of BOND_T)if(t!=='PRC'&&alive(t))Y.w[t]=yanDiv(t)}
function yanEnd(k){S.yan={k,d:S.yan.d,e:S.day}}
function yanHold(){const Y=S.yan;if(!alive('CHI')||!alive('PRC')||!allied('CHI','PRC')){yanEnd('gone');return}
  for(const t in Y.w)if(!alive(t)){if(N_(t)&&N_(t).anx==='CHI')Y.cap.CHI+=Y.w[t];delete Y.w[t]}yanSeen();
  for(const t of['CHI','PRC'])if(S.units.filter(u=>!u.dead&&(u.vol?u.vol===t:u.tag===t)).length>Y.cap[t]){const n=Y.cap[t];yanEnd(t==='CHI'?'brkC':'brkP');const h=`${nm(t)}的師超過了簽字時的 ${n} 個,聯合政府解散。兩邊還是盟友。`;yanTell(h,t==='CHI'&&S.player==='CHI'?YAN_SAY.brk:'',`穩定度要等簽字滿一年才恢復。${t==='CHI'?'以後國民政府邀請延安併入的意願 −10。':''}`);return}
  if(S.day-Y.d>=YAN.HOLD){yanEnd('held');for(const t of['CHI','PRC']){removeSpirit(N_(t),'yan_coal','守滿一年');addSpirit(N_(t),'yan_held')}yanTell(`聯合政府守滿一年,${nm('CHI')}和${nm('PRC')}的穩定度目標 ${yanPc(YAN.GAIN)}。`,'');return}
  const me=S.player;if(Y.cap[me]&&yanDiv(me)>Y.cap[me]&&!(S.day-Y.warn<YAN.WARN)){Y.warn=S.day;log(`加上訓練中的,我國有 ${yanDiv(me)} 個師,超過聯合政府約定的 ${Y.cap[me]} 個。新的師編成以後,聯合政府就會解散;取消訓練就不會。`,'warn','dip')}}
/* 電腦守約:師數到了上限就不再訓練 */
function yanCap(N){return yanOn()&&yanCoal()&&S.yan.cap[N.tag]!=null&&yanDiv(N.tag)>=S.yan.cap[N.tag]}
/* 對「邀請加入國民政府」的影響:[意識形態對立減輕, 其他, 原因] */
function yanEval(){const k=yanOn()&&S.yan&&S.yan.k;return k==='held'?[YAN.IDEO,0,'']:k==='none'?[0,YAN.NO,'戰後沒有談']:k==='brkC'?[0,YAN.NO,'聯合政府時我方增兵']:[0,0,'']}
function yanDay(){if(!yanOn())return;if(yanCoal()){yanHold();return}if(S.day%5===0&&yanReady())yanAsk()}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{yanDay()}catch(e){if(!window._yanErr){window._yanErr=1;console.error(e)}}return r}}
