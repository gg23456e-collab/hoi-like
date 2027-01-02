// 各國來信(會回嘴的事件):記住誰拒絕過我國、我國幫過誰、誰曾是敵人,之後有了結果時寄來一封信。
// 只有文字,不影響任何數值;只對玩家國家作用,所有國家用同一套觸發條件。台詞見 docs/回嘴事件台詞.md(遊戲寫的,不是史料原文)。
'use strict';
const LTR_GAP=60;     // 兩封信至少隔 60 天
const LTR_TTL=240;    // 排隊超過 240 天的信作廢(急件 45 天)
const LTR_CITY=8;     // 「大城市」:勝利點 8 以上
const _ltrC={};
function ltrP(n){if(_ltrC[n]==null)_ltrC[n]=P.findIndex((x,i)=>i<NL&&pname(i)===n);return _ltrC[n]}
function ltrS(){return S.ltr=S.ltr||{m:{},seen:{},done:{},q:[],last:-999,c:{},alive:{},al:{},foe:{},fw:{},lib:{},lost:{},dead:{},gh:{},grd:{}}}
/* 信箱:收過的來信與來電都留著(只存文字)。舊存檔沒有信箱時,從編年史的來信補上 */
function mailBox(){if(!S.mail){S.mail=[];for(const l of S.chron||[])if(l.k==='mail'){const i=l.msg.indexOf(':');S.mail.push({d:l.d,t:null,h:i>0?l.msg.slice(0,i):'來信',x:i>0?l.msg.slice(i+1):l.msg})}}return S.mail}
function mailAdd(t,h,x,w){mailBox().push({d:S.day,t,h,x,w:w||null})}
function ltrOn(){return !!(S&&S.player&&N_(S.player)&&N_(S.player).alive&&!(typeof window!=='undefined'&&window.CAPT==='noltr'))}
function ltrYm(d){const x=dateOf(d);return `${x.y}年${x.m}月`}
/* 記下一件事:fac 拒絕加入陣營、aidref 拒絕援助我國、aidno 我國拒絕援助它、annex 婉拒併入、peace 和談被拒、left 我國退出陣營、guar 我國保證它獨立 */
function ltrMark(k,t,x){if(!ltrOn())return;const L=ltrS();const o=L.m[k+':'+t];if(o)return;L.m[k+':'+t]=Object.assign({d:S.day},x||{})}
/* 我國拒絕過它的請求,現在換我國開口 */function ltrNeed(t){if(ltrOn()&&ltrS().m['aidno:'+t])ltrQ('no_need',t,'aidno:'+t,`${nm(t)}的外交部請我們稍等。他們正在找上一次的那封信。`,`${ltrYm(ltrS().m['aidno:'+t].d)},我國拒絕了${nm(t)}的援助請求。`,{pri:3,ttl:45})}
function ltrUnmark(k,t){if(S&&S.ltr)delete S.ltr.m[k+':'+t]}
/* 排進待寄:id 每局一次;grp 同一個起點只走到一個結局;o:{pri 優先, ttl, from 寄件地(沒有政府時用城市名)} */
function ltrQ(id,who,grp,txt,why,o){const L=ltrS();if(L.seen[id]||L.done[grp])return false;L.seen[id]=S.day;L.done[grp]=id;o=o||{};L.q.push({id,t:who,x:txt,w:why,d:S.day,p:o.pri||1,e:S.day+(o.ttl||LTR_TTL),f:o.from||null});return true}
/* 盟友投降:一局一封。大國,或和我國一起對同一個敵人打了 180 天以上的盟友才寄(開戰幾天就投降的小國不寄) */
function ltrFall(t,wars){if(!ltrOn()||t===S.player)return;const me=S.player,N=N_(t),w=[...wars].filter(e=>atWar(me,e)).map(e=>Math.max(...[[t,e],[me,e]].map(k=>(S.warStart||{})[k.sort().join('-')]??S.day))),d=w.length?S.day-Math.min(...w):0;if(!w.length||!N.major&&d<180)return;
  const y=`${ltrYm(S.day)},盟友${nm(t)}投降了。`;
  /* 這個盟友寄過「木箱」那封信:改寄退信那一封,也是一局一封(所有國家相同)。土地這時已經交出去,郵戳用昨天還控制的城市(L.c)。寄出時它可能已經是敵國的附屬國,照樣寄 */
  if(typeof BOX_L!=='undefined'&&mailBox().some(q=>q.t===t&&q.x===BOX_L)){const L=ltrS(),k=Object.keys(L.c).map(Number).filter(i=>L.c[i]===t&&P[i].tag===t),i=k.includes(N.capital)?N.capital:k.sort((a,b)=>PV[b]-PV[a])[0];if(ltrQ('box_back',t,'box_back',BOX_BACK,y,{pri:3,ttl:90,from:nm(t)})){const q=L.q[L.q.length-1];q.n=nm(t);q.c=i!=null?pname(i):'';return}}
  const x=dateOf(S.day),c=ltrCap(t);ltrQ('ally_fall',t,'ally_fall',`${nm(t)}的電台從${x.m}月${x.d}日起沒有再開機。最後一則是:「我們還在。」`,y,{pri:3,ttl:90,from:c!=null&&c>=0?pname(c):nm(t)})}
function ltrCap(t){const N=N_(t);return N?(N.cap0!=null?N.cap0:N.capital):null}
function ltrMine(i){const c=S.prov[i].c;return c===S.player||allied(S.player,c)}
/* 部隊在這個省份裡或旁邊的師數(各國) */
function ltrNear(i){const z=new Set([i,...NB[i]]),n={};for(const u of S.units)if(!u.sea&&z.has(u.p))n[u.tag]=(n[u.tag]||0)+1;return n}

function ltrScan(){const L=ltrS(),me=S.player,M=N_(me),A=Object.values(S.nations),first=L.d0==null,c0=Object.assign({},L.c)/* 昨天各城市在誰手上 */;if(first)L.d0=S.day;
  const foe=t=>!!L.foe[t]||atWar(me,t);          // 昨天或今天的敵國(同一天投降的也算)
  const ok=t=>alive(t)&&!atWar(me,t);
  const since=(k,t,s)=>`${ltrYm(L.m[k+':'+t].d)},${s}`;
  // ---- 省份易手:首都與重要城市 ----
  const caps={};for(const N of A){const c=ltrCap(N.tag);if(c!=null&&c>=0&&P[c].tag===N.tag)caps[c]=N.tag}
  const F=[];for(let i=0;i<NL;i++){if(PV[i]<5&&!caps[i])continue;const c=S.prov[i].c,w=L.c[i];if(w!=null&&w!==c)F.push({i,a:w,b:c});L.c[i]=c}
  // ---- 戰爭與存亡 ----
  for(const N of A){const t=N.tag;if(t===me)continue;const was=L.alive[t];
    if(was===1&&!N.alive){L.dead[t]={d:S.day,al:L.al[t]?1:0};}
    if(was===0&&N.alive&&L.dead[t])ltrRevive(t);
    L.alive[t]=N.alive?1:0;if(N.alive&&atWar(me,t)&&L.fw[t]==null)L.fw[t]=S.day}
  for(const t of M.guar)ltrMark('guar',t);
  for(const k in L.m)if(k.startsWith('guar:')){const t=k.slice(5),T=N_(t);if(T&&T.alive&&T.war.some(e=>atWar(me,e)))L.gh[t]=S.day}

  if(!first)for(const f of F)ltrFlip(f,caps[f.i]);

  // ---- 別國做了決定,我國只看到結果(昨天和今天比較;讀舊存檔的第一天只記現況) ----
  {const pk=S.fired&&S.fired.pactOK?1:0,nj=typeof hasNap==='function'&&hasNap('JAP','SOV')?1:0,by=(a,b)=>(S.warBy||{})[[a,b].sort().join('-')],o={pri:4,ttl:60},y=ltrYm(S.day);
    if(L.pk!=null){
      if((me==='ENG'||me==='FRA')&&!L.pk&&pk&&ok('SOV')&&!L.m['fac:SOV'])ltrQ('pact_wait',me,'pact_wait','我們還在等莫斯科的回電。報紙說,他們已經和別人簽了。',`${y},德國和蘇聯簽訂互不侵犯條約。`,{...o,from:'外交部'});
      if(me==='GER'&&L.al.ITA&&M.fac&&M.fac===L.myf&&alive('ITA')&&!allied(me,'ITA'))ltrQ('ita_line',me,'ita_line','往羅馬的專線沒有人接。接線生說,號碼沒有錯。',`${y},義大利退出了我國的陣營。`,{...o,from:'外交部'});
      if(me==='JAP'&&L.nj&&atWar(me,'SOV')&&!L.foe.SOV&&by('JAP','SOV')==='SOV')ltrQ('sov_same',me,'sov_same','蘇聯大使又來了一次。上一次,他帶來的是同一份條約。',`${y},蘇聯廢除中立條約,對我國宣戰。`,{...o,from:'外務省'});
      if(me==='SOV'&&pk&&atWar(me,'GER')&&!L.foe.GER&&by('GER','SOV')==='GER')ltrQ('grain',me,'grain','開戰前一晚,我們的運糧列車還準時過了邊境。第二天早上從對面過來的,不是空車。',`${y},德國撕毀互不侵犯條約,進攻我國。`,{...o,from:'邊境車站'})}
    L.pk=pk;L.nj=nj;L.myf=M.fac||null}

  // ---- 拒絕過大同盟的蘇聯 ----
  if(L.m['fac:SOV']&&me==='ENG'){const w=since('fac','SOV','蘇聯拒絕加入我國的陣營。'),g='fac:SOV',ld=ltrP('倫敦');
    if(allied(me,'SOV'))ltrQ('sov_join','SOV',g,'簽字用的是上次準備的那支筆。大使說,墨水還沒乾。',w,{pri:3});
    else if(ld>=0&&foe(S.prov[ld].c))ltrQ('sov_london','SOV',g,'莫斯科沒有來電。這一次,沉默也算一種回覆。',w,{pri:3});
    else if(atWar('SOV','GER')&&(S.warStart[['GER','SOV'].sort().join('-')]??-1)>=L.m['fac:SOV'].d)ltrQ('sov_inv','SOV','fac2:SOV','蘇聯大使凌晨求見。他沒有提起上一次的回覆,我們也沒有。',w,{pri:2,ttl:45})}
  // ---- 保證過的國家 ----
  for(const k in L.m){if(!k.startsWith('guar:'))continue;const t=k.slice(5),T=N_(t);if(!T||L.done[k])continue;const w=since('guar',t,`我國保證${nm(t)}獨立。`);
    if(L.gh[t]!=null){if(t==='CZE')ltrQ('cze_help','CZE',k,'布拉格的電台還在播音。播音員唸了我國的名字,唸了兩次。',w,{pri:2});continue}
    if(t==='CZE'&&(!T.alive||!M.guar.includes(t))){ltrQ('cze_no','CZE',k,'捷克大使歸還了那份保證書。他說,留著對我們比較有用。',w,{pri:2});continue}
    if(!T.alive&&L.dead[t]){const c=(S.caps||[]).filter(x=>x.t===t).pop();if(!(c&&(foe(c.main)||c.main===me)))ltrQ('guar_dead',t,k,`${nm(t)}的大使館今天關門。門上的銅牌,是大使自己拆下來的。`,w,{pri:2})}}
  /* 保證之後真的為波蘭開戰(0.54.4):對那個敵人開戰的日子要在保證之後 */
  if(L.m['guar:POL']&&alive('POL')&&N_('POL').war.some(e=>atWar(me,e)&&((S.warStart||{})[[me,e].sort().join('-')]??-1)>=L.m['guar:POL'].d))ltrQ('pol_file','POL','guarw:POL','「我們把那份聲明從檔案櫃裡拿出來了。現在放在桌上。」',since('guar','POL','我國保證波蘭獨立。'),{pri:3,ttl:90});
  /* 保證中國滿一年,中國沒有打仗、還在南京 */
  {const g=L.m['guar:CHI'],C=N_('CHI'),nj=ltrP('南京');if(g&&C&&C.alive&&!C.war.length&&!C.over&&M.guar.includes('CHI')&&S.day-Math.max(g.d,(M.guarB||{}).CHI??0)>=365/* 補寄或中間打過仗時可能不只一年:照實際年數寫 */&&nj>=0&&S.prov[nj].c==='CHI'&&C.capital===nj)ltrQ('chi_year','CHI','guary:CHI',`「貴國的聲明滿${epiNum(Math.floor((S.day-Math.max(g.d,(M.guarB||{}).CHI??0))/365))}年了。各部隊仍照常值勤。只是今年,有人在副本上多寫了一句:收到,謝謝。」`,since('guar','CHI','我國保證中國獨立。'),{ttl:90,from:'南京'})}
  // ---- 和談、重慶 ----
  const cq=ltrP('重慶');
  if(me==='CHI'&&L.m['peace:JAP']&&cq>=0&&foe(S.prov[cq].c))ltrQ('chq_lost','JAP','peace:JAP','東京再次送來同一份條件,只改了日期。重慶的人已經不在那裡收信了。',since('peace','JAP','我國拒絕了日本的和談條件。'),{pri:3});
  if(me!=='CHI'&&S.aidBy&&S.aidBy.CHI!=null&&ok('CHI')&&atWar('CHI','JAP')&&cq>=0&&S.prov[cq].c==='CHI'&&L.lost[cq]==null){const s=S.warStart[['CHI','JAP'].sort().join('-')],m=dateOf(S.day).m;if(s!=null&&S.day-s>=1826&&(m>=11||m<=2))ltrQ('chq_five','CHI','help:CHI','重慶來電:「霧季又到了,城還在。貴國送來的東西,也還在用。」',`${ltrYm(S.aidBy.CHI)}起,我國援助中華民國。`)}
  // ---- 我國的首都 ----
  const hc=ltrCap(me);if(hc!=null){const lost=S.prov[hc].c!==me&&!allied(me,S.prov[hc].c),thr=!lost&&hostileAdj(me,hc);
    const best=f=>A.filter(N=>N.tag!==me&&ok(N.tag)&&f(N)).sort((a,b)=>b.vp-a.vp)[0];
    const helped=t=>S.aidBy&&S.aidBy[t]!=null||L.lib[t]!=null;
    if(lost){if(L.myl==null)L.myl=S.day;L.grd={};if(S.day-L.myl>=30){const X=best(N=>!N.fac&&!N.war.length&&!N.over);if(X)ltrQ('addr',X.tag,'addr',`${nm(X.tag)}仍然把信寄到舊地址。郵差說,他會等。`,`${ltrYm(L.myl)},${pname(hc)}失守。`,{pri:2,ttl:90})}}
    else{if(L.myl!=null){for(const k in L.m)if(k.startsWith('aidref:')&&ok(k.slice(7))){const t=k.slice(7);if(ltrQ('ref_back',t,k,`${nm(t)}政府表示一直相信我國能撐過來。外交部已將這句話存檔。`,since('aidref',t,`${nm(t)}拒絕了我國的援助請求。`),{pri:3}))break}L.myl=null}
      if(thr){const X=best(N=>helped(N.tag));if(X)ltrQ('helped_thr',X.tag,'help:'+X.tag,`${nm(X.tag)}來電:「上次是你們站在我們這邊。這次換我們。」`,S.aidBy&&S.aidBy[X.tag]!=null?`${ltrYm(S.aidBy[X.tag])}起,我國援助${nm(X.tag)}。`:`${ltrYm(L.lib[X.tag])},我國收復了${nm(X.tag)}的首都。`,{pri:3,ttl:45});
        for(const u of S.at[hc]||[])if(!u.sea&&u.tag!==me&&allied(me,u.tag))L.grd[u.tag]=(L.grd[u.tag]||0)+1;L.thr=S.day}
      else if(L.thr!=null&&S.day-L.thr>=20){const t=Object.keys(L.grd).filter(x=>L.grd[x]>=30&&ok(x)).sort((a,b)=>L.grd[b]-L.grd[a])[0];if(t)ltrQ('ally_guard',t,'ally_guard',`換防時,${nm(t)}的士兵把崗哨掃乾淨才離開。`,`${ltrYm(L.thr)},${nm(t)}的部隊和我們一起守住${pname(hc)}。`,{pri:2,ttl:90});L.grd={};L.thr=null}}
    // ---- 我國的戰爭結束 ----
    if(M.war.length){if(L.ws==null)L.ws=S.day;const sw=N_('SWE');if(L.sw==null&&sw&&sw.alive&&(M.trade||[]).some(t=>t.from==='SWE'))L.sw=S.day}
    else if(L.ws!=null){const len=S.day-L.ws,w=`${ltrYm(L.ws)}開始的戰爭,在${ltrYm(S.day)}結束。`;L.ws=null;
      if(len>=365){const X=best(N=>helped(N.tag));if(X)ltrQ('helped_end',X.tag,'street',`${nm(X.tag)}把一條街改成我國的名字。地圖還沒印好,居民已經這樣叫了。`,w,{pri:2});
        if(L.sw!=null&&ok('SWE')&&(M.trade||[]).some(t=>t.from==='SWE'))ltrQ('swe_bill','SWE','swe_bill','斯德哥爾摩寄來結清的帳單,並附上一句:「和平時期也歡迎。」',w);
        const Y=best(N=>N.major&&allied(me,N.tag)&&borders(me,N.tag));if(Y&&len>=730)ltrQ('ally_map',Y.tag,'ally_map','慶功宴上大家都很客氣。地圖被人收走了,沒有人問是誰收的。',w)}
      L.sw=null}}
  // ---- 我國拒絕過的援助請求 ----
  for(const k in L.m){if(!k.startsWith('aidno:')||L.done[k])continue;const t=k.slice(6),T=N_(t),m=L.m[k];if(!T)continue;const w=since('aidno',t,`我國拒絕了${nm(t)}的援助請求。`),c=ltrCap(t),cl=c!=null&&S.prov[c].c!==t&&!allied(t,S.prov[c].c);
    if(L.fw[t]!=null)continue;/* 後來和我國交戰的不算 */
    /* 「最後一封」等它真的投降或滅亡才寄(0.78.21;原本首都一失守就寄,德國還會再打 25 天)。首都失守不另外寄。投降後可能當天就變成別國的附屬國:國名用投降時的,郵戳用前一天還在手上的城市。讀舊存檔時,30 天以前的不補寄 */
    const cp=(S.caps||[]).filter(x=>x.t===t&&x.d>=m.d).pop(),end=cp?cp.d:T.alive?null:L.dead[t]?L.dead[t].d:-999;
    if(end!=null){const n=cp&&cp.n||nm(t);const hp=window.CAPT!=='oldnocap'&&S.aidBy&&S.aidBy[t]!=null;/* 也幫過忙的國家:換一封(0.100.1) */if(S.day-end<=30&&ltrQ('no_cap',t,k,hp?`${n}最後一封電報列了一張清單。我們送過的在上面,沒有送的那批也在上面,後面寫著:沒關係。`:`${n}最後一封電報沒有提到我們拒絕的那批物資。它只是報告了時間。`,hp?w+`我國也援助過${n}。`:w,{pri:2,from:n})){const q=L.q[L.q.length-1],i=Object.keys(c0).map(Number).filter(i=>c0[i]===t&&P[i].tag===t).sort((a,b)=>(b===c)-(a===c)||PV[b]-PV[a])[0];q.n=n;q.c=i!=null?pname(i):''}continue}
    if(!T.alive||atWar(me,t))continue;if(T.war.length)m.w=1;
    if(!m.al&&allied(me,t))ltrQ('no_ally',t,k,'兩國代表握手時都笑了。沒有人提起那件事,所以大家都知道對方記得。',w);
    else if(m.w&&!T.war.length&&!cl&&S.day-m.d>=180)ltrQ('no_live',t,k,`${nm(t)}來電:「我們撐過來了。只是告訴你們一聲。」`,w,{pri:2})}
  // ---- 退出陣營 ----
  for(const k in L.m){if(!k.startsWith('left:'))continue;const t=k.slice(5);if(S.day-L.m[k].d>=45&&ok(t)&&!allied(me,t)&&N_(t).war.length&&L.m[k].top)ltrQ('left',t,'left',`${nm(t)}把我國的椅子留在會議桌旁,沒有人去坐。`,since('left',t,'我國退出了陣營。'),{pri:2})}
  // ---- 傀儡國 ----
  {const J=N_('JAP'),mo=dateOf(S.day).m;if(J&&J.alive&&J.over===me&&J.overD!=null&&S.day-J.overD>=365&&(mo===3||mo===4)){const tk=ltrP('東京');if(tk>=0&&S.prov[tk].c==='JAP')ltrQ('jap_year','JAP','sub:JAP','東京的來信很短:「櫻花開了。謝謝你們沒有把這裡從地圖上拿掉。」',`${ltrYm(J.overD)}起,日本是我國的附屬國。`)}
    const G=N_('GER');if(G&&G.alive&&G.over===me&&!L.done['sub:GER']&&S.day%5===0&&G.war.some(e=>atWar(me,e))){const g=new Set(S.units.filter(u=>u.tag==='GER'&&!u.sea).map(u=>u.p));if(S.units.some(u=>u.tag===me&&!u.sea&&g.has(u.p)&&NB[u.p].some(q=>q<NL&&atWar(me,S.prov[q].c))))ltrQ('ger_side','GER','sub:GER','兩邊的參謀坐在同一張地圖前,發現彼此畫的箭頭都還沒擦掉。',`${G.overD!=null?ltrYm(G.overD)+'起,':''}德國是我國的附屬國。`)}}
  // ---- 旁觀的中立國 ----
  if(S.day%5===0&&M.war.length){const W=N_('SWI');if(me!=='SWI'&&W&&W.alive&&!W.fac&&!W.war.length&&!W.over&&!L.done.swi){const nb=new Set();for(let i=0;i<NL;i++)if(S.prov[i].c==='SWI')for(const q of NB[i])if(q<NL&&S.prov[q].c!=='SWI')nb.add(S.prov[q].c);
      for(const e of nb)if(atWar(me,e)&&[...nb].some(x=>x===me||allied(me,x)&&atWar(x,e))){const s=S.warStart[[me,e].sort().join('-')];if(s!=null&&S.day-s>=730){ltrQ('swi','SWI','swi','伯恩今天收到兩封抗議信,來自交戰雙方,內容幾乎一樣。',`我國與${nm(e)}的戰爭已經超過兩年。`);break}}}
    const T=N_('TUR');if(me!=='TUR'&&T&&T.alive&&!T.fac&&!T.war.length&&!T.over&&!L.done.tur&&S.exp&&S.day-(L.ws??S.day)>=730&&typeof surrenderInfo==='function'){const e=ltrTurFoe();if(e)ltrQ('tur','TUR','tur','安卡拉詢問,戰後的會議大概需要幾張椅子。',`${nm(e)}的投降進度已經超過七成。`)}}
  for(const N of A)if(N.tag!==me&&N.alive){L.al[N.tag]=allied(me,N.tag)?1:0;L.foe[N.tag]=atWar(me,N.tag)?1:0}else delete L.foe[N.tag]}

/* 復國(昨天不在、今天又有政府) */
const ltrCapN=t=>(S.caps||[]).filter(c=>c.t===t).length;/* 投降過幾次 */
function ltrRevive(t){const L=ltrS(),me=S.player,N=N_(t),D=L.dead[t];if(N.over||atWar(me,t)){delete L.dead[t];return}
  if(t==='CZE'&&L.m['guar:CZE']&&L.fw.GER!=null)ltrQ('cze_back','CZE','rev:CZE','布拉格來電:「你們遲到了。但你們來了。」',`${ltrYm(L.m['guar:CZE'].d)},我國保證捷克斯洛伐克獨立。`,{pri:3});
  else if(D.al)ltrQ('ally_back',t,'rev:'+t,`${nm(t)}的新政府第一天上班,第一通電話打給我們。線路很差,雙方都說聽得很清楚。`,`${ltrYm(D.d)},盟國${nm(t)}投降。`,{pri:3})&&(L.q[L.q.length-1].cn=ltrCapN(t));
  delete L.dead[t]}

/* 重要城市易手:f={i 省份,a 原本控制,b 現在控制};cap = 這裡是誰的首都 */
function ltrFlip(f,cap){const L=ltrS(),me=S.player,i=f.i,own=P[i].tag,city=pname(i),foe=t=>!!L.foe[t]||atWar(me,t),ok=t=>alive(t)&&!atWar(me,t);
  const taken=foe(f.a)&&!foe(f.b);               // 從敵人手中拿下
  if(foe(f.b)&&!foe(f.a)&&L.lost[i]==null)L.lost[i]=S.day;
  if(!taken)return;const won=f.b===me||allied(me,f.b);
  if(cap&&cap!==me&&f.b===me&&L.lost[i]!=null&&!foe(cap))L.lib[cap]=S.day;
  const nr=cap||own==='GER'?ltrNear(i):{};
  // 敵國首都
  if(cap&&foe(cap)){const part=f.b===me||won&&nr[me]>0;
    if(cap==='GER'&&me==='ENG'&&L.m['fac:SOV']){const w=`${ltrYm(L.m['fac:SOV'].d)},蘇聯拒絕加入我國的陣營。`;
      if(part)ltrQ('sov_berlin','SOV','fac:SOV','莫斯科收到了柏林的照片。外交人民委員部的回覆只有一行:「……好吧。」',w,{pri:5});
      else if(f.b==='SOV')ltrQ('sov_first','SOV','fac:SOV','莫斯科寄來一張柏林的明信片。背面沒有寫字。',w,{pri:5})}
    if(f.b===me)for(const k in L.m)if(k.startsWith('fac:')&&ok(k.slice(4))&&!allied(me,k.slice(4))&&k.slice(4)!==cap){const t=k.slice(4);if(ltrQ('fac_ask',t,k,`${nm(t)}的大使送來賀電,並詢問當初的邀請是否仍然有效。`,`${ltrYm(L.m[k].d)},${nm(t)}拒絕加入我國的陣營。`,{pri:4}))break}
    /* 要真的一起打下來(同一場進攻裡有我國也有它),不是只在附近;南京不寄玩笑的信 */const bt=typeof BT!=='undefined'&&BT.get(i)||(S.btLog||[]).slice().reverse().find(r=>r.E===i&&S.day-r.d1<=3),co=new Set(bt?[bt.at,...(bt.ta||[])]:[]);
    if(part&&city!=='南京'&&co.has(me)){const y=Object.keys(nr).filter(t=>t!==me&&allied(me,t)&&nr[t]>=2&&co.has(t)).sort((a,b)=>nr[b]-nr[a])[0];if(y)ltrQ('both_cap',y,'both_cap','兩國的士兵都說是自己先到的。史官決定兩個都寫。',`${city}攻下了。`,{pri:3})}}
  // 收復的首都
  if(won&&city==='巴黎'&&(me==='ENG'||me==='USA')&&L.lost[i]!=null)ltrQ('paris','FRA','paris',`巴黎的咖啡館今天不收盟軍士兵的錢。老闆說,帳記在 ${dateOf(L.lost[i]).y} 年。`,'巴黎收復了。',{pri:4,from:'巴黎'});
  if(won&&city==='雅典'&&me==='ENG'&&L.lost[i]!=null)ltrQ('athens','GRE','athens','雅典重新升起國旗。升旗的人堅持要等英國代表到場。','雅典收復了。',{pri:4,from:'雅典'});
  // 中國
  if(me==='CHI'){if(city==='南京'&&won&&L.m['peace:JAP'])ltrQ('nanjing','JAP','peace:JAP','東京的報紙沒有提到南京。但當初那份和談條件,再也沒有人提起了。',`${ltrYm(L.m['peace:JAP'].d)},我國拒絕了日本的和談條件。`,{pri:4});
    if(own==='CHI'&&PV[i]>=LTR_CITY&&f.b===me)for(const k in L.m)if(k.startsWith('annex:')&&ok(k.slice(6))){const t=k.slice(6),c=ltrCap(t);if(c!=null&&km(c,i)<900&&ltrQ('annex',t,k,'使者帶來一封信:「當日所慮,今日看來是多慮了。」',`${ltrYm(L.m[k].d)},${nm(t)}婉拒併入國民政府。這次我們收復了${city}。`,{pri:3}))break}
    if(city==='奉天'&&f.b===me)L.mk=1}
  // 換邊的國家
  if(f.b!==me&&!atWar(me,f.b)&&(N_(f.b).over===me||allied(me,f.b))){
    if(f.b==='ITA'&&own==='GER'&&N_('ITA').over===me)ltrQ('ita_city','ITA','sub:ITA',`義大利軍攻下${city},並特別來電確認:「這次算我們的吧?」`,`義大利現在是我國的附屬國。`,{pri:3});
    else if(L.fw[f.b]!=null&&PV[i]>=LTR_CITY)ltrQ('switch',f.b,'sub:'+f.b,`${nm(f.b)}軍攻下${city}。戰報寄了兩份,一份給我們,一份給以前不相信他們的人。`,`${nm(f.b)}曾經和我國交戰。`,{pri:2})}}

/* 每天寄出最多一封:隔 LTR_GAP 天;正在處理事件或當天有重要暫停(海戰、包圍、失地)就順延 */
/* 寄出前再確認一次的信:事情已經過去就不寄,之後條件再成立可以重新排 */
function ltrTurFoe(){return N_(S.player).war.find(x=>{const E=N_(x);if(!E||!E.alive||!E.major)return false;const si=surrenderInfo(E);return si.total>=si.thr*.7})}
function ltrSend(){const L=ltrS(),me=S.player;if(!L.q.length)return;L.q=L.q.filter(q=>S.day<=q.e);if(L.q.some(q=>q.id==='tur')&&!ltrTurFoe()){L.q=L.q.filter(q=>q.id!=='tur');delete L.done.tur;delete L.seen.tur}if(S.day-L.last<LTR_GAP)return;
  if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  /* 寄件國現在是敵國就不寄(日本對中國的兩封本來就是敵國寄的);有政府才寄的信,政府不在了也不寄 */
  /* 復國以後、寄出以前又投降:不寄 */L.q=L.q.filter(q=>q.cn==null||q.cn===ltrCapN(q.t));if(!L.q.length)return;
  const can=q=>q.id==='nanjing'||q.id==='chq_lost'||q.id==='box_back'||!atWar(me,q.t)&&(q.f||q.id==='guar_dead'||q.id==='cze_no'||q.id==='no_cap'||q.id==='man_sign'||alive(q.t));
  const q=L.q.filter(can).sort((a,b)=>b.p-a.p||a.d-b.d)[0];if(!q)return;L.q.splice(L.q.indexOf(q),1);L.last=S.day;
  const ti=`${q.f||nm(q.t)}來信`;mailAdd(q.t,ti,q.x,q.w,q.c);if(q.n)mailBox()[mailBox().length-1].n=q.n;chron(`${ti}:${q.x}`,'mail');log(`${ti}:${q.x}`,'');
  const tx=`${q.x}\n\n(${q.w})`;if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow(q.t,ti,tx)}
function ltrDaily(){if(!ltrOn())return;ltrScan();const L=ltrS();
  /* 滿洲國投降、東北收復:兩件事都成立才寄 */if(S.player==='CHI'&&!alive('MAN')){const i=ltrP('奉天');if(i>=0&&S.prov[i].c==='CHI'&&L.mk&&ltrQ('man_sign','CHI','man_sign','瀋陽車站換回了舊站牌。站長說,他一直收在倉庫裡。','東北收復了。',{pri:4,from:'瀋陽'}))L.q[L.q.length-1].c='瀋陽'}
  ltrSend()}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{if(typeof warlordTell==='function')warlordTell();ltrDaily()}catch(e){if(!window._ltrErr){window._ltrErr=1;console.error(e)}}return r}}
