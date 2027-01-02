// 新版國策(實驗模式):每國一個檔案 js/focus/XXX.js,以宣告式資料寫成,編譯成舊版國策格式後共用國策引擎與介面。
'use strict';
// 各國檔案登錄:FOCUS2.GER = () => [ {...}, ... ](用函式延遲建立,遊戲開始後才編譯)
const FOCUS2={};
// 實驗模式的事件設定:EVX[事件id]={early,trig,byFocus,lapse,run(可省略,省略則用原本的 run)};EXP_EVENTS:只在實驗模式出現的新事件
const EVX={},EXP_EVENTS=[];
// 天數三級
const TIER_DAYS={s:35,m:70,l:105},TIER_N={s:'短',m:'標準',l:'重大'};
// 中後期國策(late:1)的天數:短 50、標準 100、重大 150
const TIER_DAYS_L={s:50,m:100,l:150};
const BRANCH_N={pol:'政治',ind:'工業',mil:'軍事',dip:'外交'};
// 效果庫:每種效果有說明文字 t 與執行 run。國策的 fx 是 [種類, 參數...] 的清單,說明由此自動產生。
const EFX={
  spirit:{t:(id,days)=>`獲得精神「${SPIRITS[id].n}」${days?`(${days} 天)`:''}:${spiritEffectText(id)}${SPIRITS[id].endTxt?`;移除條件:${SPIRITS[id].endTxt}`:''}`,run:(N,id,days)=>addSpirit(N,id,days)},
  unspirit:{t:id=>`移除精神「${SPIRITS[id].n}」`,run:(N,id)=>removeSpirit(N,id,'國策')},
  spiritLv:{t:(id,d)=>{const P=S.player&&N_(S.player);const has=!P||!P.spirits||P.spirits.some(x=>x.id===id);return `精神「${SPIRITS[id].n}」${d<0?'減輕':'加重'} ${Math.round(Math.abs(d)*100)}%(強度歸零即移除${has?'':';目前沒有這個精神,這項沒有效果'})`},run:(N,id,d)=>{const s=N.spirits&&N.spirits.find(x=>x.id===id);if(s)setSpiritLv(N,id,+((s.lv||1)+d).toFixed(2))}},
  build:{t:(k,n)=>`${{civ:'民用工廠',mil:'軍工廠',dock:'造船廠'}[k]} +${n}(蓋在不和敵軍接壤的本國領土${k==='dock'?'沿海':''};沒有這種省份時不會蓋)`,run:(N,k,n)=>FX.build(N,k,n)},
  tech:{t:id=>`完成研究「${TECH[id].n}」(已完成或正在研究時,另外讓下一項同類研究時間減半)`,run:(N,id)=>FX.tech(N,id)},
  rboost:{t:(l,mul)=>`下一項${{ind:'工業',inf:'步兵',arm:'裝甲',air:'空軍',nav:'海軍',doc:'學說'}[l]}研究時間 −${Math.round((1-(mul||.5))*100)}%`,run:(N,l,mul)=>FX.rb(N,l,mul)},
  pp:{t:v=>`政治點數 ${v<0?'−'+(-v):'+'+v}`,run:(N,v)=>FX.pp(N,v)},
  ws:{t:v=>`戰爭支持 ${v>0?'+':''}${Math.round(v*100)}%(一次性,之後數個月內逐漸回到原本水準)`,run:(N,v)=>FX.ws(N,v)},
  stab:{t:v=>`穩定度 ${v>0?'+':''}${Math.round(v*100)}%(一次性,之後數個月內逐漸回到原本水準)`,run:(N,v)=>FX.stab(N,v)},
  mp:{t:v=>`人力 +${v}k`,run:(N,v)=>FX.mp(N,v)},
  stock:{t:(k,v)=>`${EQ[k]?EQ[k].n:k} +${v}`,run:(N,k,v)=>FX.stock(N,k,v)},
  div:{t:(n,type)=>`${type==='arm'?'裝甲師':'步兵師'} +${n}(不從庫存扣人力,但${(()=>{try{const N=S.player&&N_(S.player);return N&&giftMobTxt(N,n,tplStats(N,type==='arm'?'arm':'inf').mp||0)}catch(e){return ''}})()||'仍計入動員率'};在首都成軍;首都失守時改在不和敵軍接壤、價值最高的本國省份)`,run:(N,n,type)=>FX.div(N,n,type)},
  ships:{t:(o,at)=>'艦艇:'+Object.entries(o).map(([k,v])=>`${SHIPS[k].n} ${v}`).join('、')+(at?`(出現在${at[2]}一帶;那裡已不在我方手上時改到最近還在我方手上的沿海,那片海域敵方艦隊較強時改到安全的本國海域)`:''),run:(N,o,at)=>FX.ships(N,o,at)},
  slot:{t:()=>'研究槽 +1',run:N=>FX.slot(N)},
  resx:{t:v=>`研究速度 +${Math.round(v*100)}%`,run:(N,v)=>{N.resB=(N.resB||0)+v;N._m=null}},
  claim:{t:t=>`取得對${nm(t)}的戰爭藉口`,run:(N,t)=>FX.claim(N,t)},
  guar:{t:t=>`保證${nm(t)}的獨立${alive(t)?'':`(${nm(t)}已經不存在,這項沒有效果)`}`,run:(N,t)=>FX.guar(N,t)},
  fort:{t:(tags,lv)=>`和${tags.map(nm).join('、')}目前控制的地區接壤的本土省份(以實際控制線為準,已被佔領的省份不算)各排 ${lv} 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%;要塞本身仍要花建造量)`,run:(N,tags,lv)=>FX.fort(N,tags,lv)},
  join:{t:fk=>`加入${S.fac[fk]?S.fac[fk].n:fk}`,run:(N,fk)=>FX.join(N,fk)},
  // 軍事主力:其他方向(line)的國策天數 ×1.5
  main:{t:l=>{const LN={army:'陸軍',navy:'海軍',air:'空軍',fort:'江防與要塞'};let o=[];if(!EFX._mb&&S&&S.player){EFX._mb=1;try{o=focusList(S.player).filter(f=>{const x=focusOpt(f).line;return x&&x!==l}).map(f=>f[1])}catch(_){}finally{EFX._mb=0}}/* 防止編譯國策時遞迴 */return `軍事主力定為${LN[l]};其他軍事方向的國策天數 ×1.5${o.length?`(共 ${o.length} 項:${o.join('、')})`:''},政治、工業、外交國策不受影響`},run:(N,l)=>{N.mainForce=l}},
  // 觸發事件、解鎖決議
  event:{t:(id,txt)=>txt||`觸發事件`,run:(N,id)=>{if(typeof fireEvent==='function')fireEvent(id,N)}},
  decision:{t:(id,txt)=>txt||`解鎖決議`,run:(N,id)=>{N.decUnl=N.decUnl||[];if(!N.decUnl.includes(id))N.decUnl.push(id)}},
  // 特殊效果:自行提供說明文字與函式
  fn:{t:(txt)=>txt,run:(N,txt,f)=>f(N)},
};
function fxText(fx){return fx.map(([k,...a])=>EFX[k]?EFX[k].t(...a):k).join(';')}
function fxRun(N,fx){for(const[k,...a]of fx){const E=EFX[k];if(!E)continue;try{E.run(N,...a)}catch(e){console.error('國策效果錯誤',k,e)}}}
// 編譯:新格式 → 舊格式 [id, 名稱, 說明, 欄, 列, 前置, 互斥, 效果, 選項]
// 新格式欄位:id n d(敘述) x y branch tier req(全部) reqAny(其一) excl avail(可開始的條件) bypass(條件達成即跳過) fx hist(false=非歷史,AI 不選) ai(AI 優先順序,小的先)
const FOCUS2C={};
// 國策樹依路線換內容時(例如義大利斯特雷沙路線),回傳目前路線的代號;代號不同就重新編譯
const FOCUS2SIG={};
// 前期國策 → 需要它的中後期國策名稱(卡片上提醒,避免到了中後期才發現前期錯過了)
const FOCUS2NEED={};
function condFids(c,o){if(!c)return o;if(c.fid)o.push(c.fid);if(c.cs)for(const x of c.cs)condFids(x,o);return o}
function compileFocus2(tag){const sig=FOCUS2SIG[tag]?FOCUS2SIG[tag]():'';if(FOCUS2C[tag]&&FOCUS2C[tag].sig===sig)return FOCUS2C[tag];const src=FOCUS2[tag];if(!src)return null;
  const NB2=FOCUS2NEED[tag]={};
  const L=src().map(f=>{if(f.late&&f.avail)for(const id of condFids(f.avail,[]))(NB2[id]=NB2[id]||[]).push(f.n);const req=[...(f.req||[])];if(f.reqAny&&f.reqAny.length)req.push(f.reqAny);
    const o={days:(f.late?TIER_DAYS_L:TIER_DAYS)[f.tier||'m'],tier:f.tier||'m',late:f.late?1:0,post:f.post?1:0,route:f.route||null,rcond:f.rcond||null,rwent:f.rwent||null,branch:f.branch,flavor:f.d||'',ai:f.ai,line:f.line,theater:f.theater||null,now:f.now||null,inst:f.inst?1:0/* 當天生效,不占正在做的國策(0.116.0) */,aiAlt:f.aiAlt||null/* 非歷史的國策,這個條件成立時電腦也會選(0.117.0) */};
    if(f.avail){o.cond=()=>condOK(f.avail,N_(tag));Object.defineProperty(o,'cx',{value:f.avail,configurable:true,enumerable:false});Object.defineProperty(o,'ct',{get:()=>condText(f.avail,N_(tag)),configurable:true,enumerable:false})}
    if(f.bypass){o.bypass=()=>condOK(f.bypass,N_(tag));o.bt=f.bypass.t}
    if(FOC_VS[f.id]&&(f.excl||[]).every(x=>FOC_VS[x])/* 互斥的另一項也針對同一個敵國時,一起收起 */)o.vs=FOC_VS[f.id];
    if(f.hist===false)o.alt=1;if(f.evt)o.hh=1;/* 電腦改由事件觸發、史實發生過的國策:不標「非歷史」 */
    o.tg=(f.fx||[]).filter(x=>x[0]==='claim'||x[0]==='guar').map(x=>[x[0],x[1]]);
    return [f.id,f.n,fxText(f.fx||[]),f.x,f.y,req,f.excl||[],N=>fxRun(N,f.fx||[]),o]});
  L.sig=sig;return FOCUS2C[tag]=L}
/* 小國的專屬國策(0.115.0):首都丟了、戰後兩組照樣適用;舊存檔已經在走通用國策的,照舊走完 */
const SMALL_TREE={CZE:'nocze',POL:'nopol'};
function smallOld(tag){const k=SMALL_TREE[tag];if(!k)return false;if(typeof window!=='undefined'&&window.CAPT===k)return true;const F=S.nations&&S.nations[tag]&&S.nations[tag].focus;return !!F&&(/^n_/.test(F.cur||'')||(F.done||[]).some(x=>/^n_/.test(x)))}
function hasFocus2(tag){return !!(S&&S.exp&&FOCUS2[tag])&&!smallOld(tag)}
const bigFocus2=tag=>hasFocus2(tag)&&!SMALL_TREE[tag];
/* 針對特定敵國的國策:這些國家都投降或停戰後自動收起(算完成、沒有效果,後面的國策不會卡住;進行中的:都投降時讓它做完,有停戰的就一起收起,0.52.2)。所有國家相同;有互斥的不收(收起會鎖掉另一條路)。CAPT=oldvs 關閉 */
const FOC_VS={};for(const [t,ids] of [
  [['JAP'],'chi_yangtze chi_survival chi_cq chi_nanjing chi_guerrilla chi_league chi_sov chi_usaid chi_lend cl_guerrilla cl_burma cl_trucks cl_xy u_tigers'],
  [['GER'],'e_ansov el_hg el_coast el_area el_overlord el_bbc fra_saar fl_block fl_lowc fl_north is_bavaria sov_partisan sl_partisan ul_8af u_atl'],
  [['ITA'],'el_belly fl_med fra_medfleet'],[['GER','ITA'],'el_torch'],[['SOV'],'ger_blau gl_ostwall'],[['ENG'],'ger_sealion2 ger_afrika ger_wolf il_convoy il_medair il_suez il_nafort'],[['USA'],'jl_zengen']])for(const id of ids.split(' '))FOC_VS[id]=t;
/* 已經投降;或已經停戰,而且換到我國的陣營、或停戰滿 FOE_PEACE 天(0.52.2,原本只算投降)。現在都沒有和我國交戰 */
const FOE_PEACE=180;
function foeOut(me,t){if(t===me||atWar(me,t))return false;if((S.caps||[]).some(c=>c.t===t))return true;const d=(S.peaceT||{})[[me,t].sort().join('-')];return d!=null&&(allied(me,t)||S.day-d>=FOE_PEACE)}
function focusStale(N,o){return !!(o.vs&&window.CAPT!=='oldvs'&&o.vs.every(t=>foeOut(N.tag,t)))}
// 每 7 天檢查:條件已達成的國策直接完成(不給效果,因為目的已經達到),進行中的也一樣
function focusBypass(N){const L=focusList(N.tag);const F=N.focus;if(!F)return;const gone=[];
  for(const f of L){const o=focusOpt(f);if(F.done.includes(f[0]))continue;/* 進行中的:敵國都投降時讓它做完;有敵國是停戰(沒有投降)的,一起收起 */const stale=focusStale(N,o)&&(F.cur!==f[0]||o.vs.some(t=>!(S.caps||[]).some(c=>c.t===t)));if(!stale&&!o.bypass)continue;
    if(!f[5].every(r=>Array.isArray(r)?r.some(x=>F.done.includes(x)):F.done.includes(r)))continue;if(f[6].some(x=>F.done.includes(x)))continue;
    if(stale){F.done.push(f[0]);(F.doneD=F.doneD||{})[f[0]]=S.day;(F.skip=F.skip||{})[f[0]]=1;gone.push(f);if(F.cur===f[0]){F.cur=null;F.prog=0;if(N.tag===S.player&&typeof autoPauseHit==='function')autoPauseHit('focus',`${o.vs.map(nm).join('、')}已經停戰或投降,進行中的國策「${f[1]}」已收起,請選下一個國策`)}continue}
    if(!o.bypass())continue;F.done.push(f[0]);(F.doneD=F.doneD||{})[f[0]]=S.day;let wasCur=false;if(F.cur===f[0]){F.cur=null;F.prog=0;wasCur=true}
    if(N.tag===S.player){log(`國策「${f[1]}」的目標已經達成,直接略過(${o.bt})。`,'good');if(wasCur&&typeof autoPauseHit==='function')autoPauseHit('focus',`國策「${f[1]}」的目標已達成、直接略過,請選下一個國策`)}}
  if(gone.length&&N.tag===S.player){const ts=[...new Set(gone.flatMap(f=>focusOpt(f).vs))];log(`${ts.map(nm).join('、')}已經投降或停戰,過時的國策自動收起:${gone.map(f=>`「${f[1]}」`).join('、')}(沒有效果,不影響後面的國策)。`)}}
