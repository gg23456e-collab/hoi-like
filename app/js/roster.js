// 師的名冊、撤回來的信(0.85.1)。只有文字,不影響任何數值;只對玩家國家作用,所有國家規則相同。內容是遊戲寫的,不是史料原文。
'use strict';
const rosPl=()=>S&&S.exp&&S.player&&N_(S.player)?N_(S.player):null;
const rosE=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* ---------- 師的名冊:玩家自己取名的師,練過幾個、還在幾個、在哪裡沒有回來 ----------
   S.ros={d0:開始記的日子, u:{師:師名}, T:{師名:{n:練過, o:改編成別的, x:解散或移交, l:{省份:被殲滅}}}} */
/* 是不是玩家自己取的名字:自己設計的範本,或把原本的範本改了名;沒改名的預設名稱不算。改過編制自動加上的「(新)」視為同一支 */
function rosName(N,id){const T=N.tpl&&N.tpl[id];if(!T||/^(arm_|late)/.test(id)||typeof LATE_TPL!=='undefined'&&LATE_TPL[id.slice(3)])return null;const n=String(T.n||'').replace(/(\(新\))+$/,'');
  const pre=[...Object.values(defaultTpls()).map(t=>t.n),...(typeof window!=='undefined'&&window.TPL_PRE_N||[])];if(!n||pre.includes(n)||/^(自訂師|新師團)/.test(n))return null;return n}
function rosDay(){const N=rosPl();if(!N)return;const me=N.tag,R=S.ros=S.ros||{d0:S.day,u:{},T:{}},now=new Set(),rec=n=>R.T[n]=R.T[n]||{n:0,o:0,x:0,l:{}};
  for(const u of S.units){if(u.dead||u.tag!==me&&u.vol!==me)continue;const was=R.u[u.id];if(u.tag!==me){if(was)now.add(u.id);continue}/* 派出去的志願軍:還是我們的 */
    const n=rosName(N,u.tp);if(n)now.add(u.id);if(n===was||!n&&!was)continue;if(was)rec(was).o++;if(n){rec(n).n++;R.u[u.id]=n}else delete R.u[u.id]}
  for(const id in R.u)if(!now.has(+id)){const D=S.deadAt&&S.deadAt[id],T=rec(R.u[id]);if(D)T.l[D.p]=(T.l[D.p]||0)+1;else T.x++;delete R.u[id]}}
/* 名冊的每一列;沒有自己取名的師回傳空的 */
function rosList(){const R=S&&S.ros;if(!R)return[];const c={};for(const id in R.u)c[R.u[id]]=(c[R.u[id]]||0)+1;
  return Object.entries(R.T).map(([n,t])=>{const lost=Object.values(t.l).reduce((a,b)=>a+b,0);return{n,made:t.n,here:c[n]||0,lost,o:t.o,x:t.x,at:Object.entries(t.l).sort((a,b)=>b[1]-a[1]).map(([p,k])=>[+p,k])}}).sort((a,b)=>b.made-a.made||b.here-a.here)}
function rosHTML(){const L=rosList(),R=S.ros;if(!L.length)return'';const td='style="padding:7px 10px;border-top:1px solid #4a5a44;text-align:left;vertical-align:top"';
  const w=r=>{const a=[];if(r.at.length)a.push(r.at.slice(0,3).map(([p,k])=>`${pname(p)} ${k} 個`).join('、')+(r.at.length>3?`,還有 ${r.at.length-3} 個地方`:''));else a.push(R.d0>30?'開始記以後都沒有丟':r.o||r.x?'沒有被殲滅過':'全部都在');
    if(r.o)a.push(`<span class="small mut">${r.o} 個改編成別的師</span>`);if(r.x)a.push(`<span class="small mut">${r.x} 個解散或移交</span>`);return a.join('<br>')};
  return `<p class="small mut">你自己取名的師。從${dstr(R.d0)}開始記${R.d0>30?',那天已經在的也算':''}。</p><table style="width:100%;border-collapse:collapse"><tr>${['師名','練過','還在','沒有回來的地方'].map(x=>`<th ${td}>${x}</th>`).join('')}</tr>${L.map(r=>`<tr><td ${td}><b>${rosE(r.n)}</b></td><td ${td}>${r.made}</td><td ${td}>${r.here}</td><td ${td}>${w(r)}</td></tr>`).join('')}</table>`}
/* ---------- 撤回來的信(句子是測試員寫的,使用者 2026-12-31 同意) ----------
   從斷了補給、旁邊有敵軍的地方,用船或飛機接回 EVC.N 個師以上,而且之前有整師被殲滅過:從到達的城市寄一封。一局一封,不佔國內來信的額度。CAPT=noevc 關閉。
   S.evc={o:{師:出發地}, a:[{id,f:出發,t:到達,d}], end} */
const EVC={N:5,SPAN:30,TTL:60},EVC_L='今天點名,有人回答了。';
const evcOn=()=>typeof hmOn==='function'&&hmOn()&&window.CAPT!=='noevc'&&!(S.evc&&S.evc.end);
function evcBad(tag,p){return NB[p].some(q=>q<NL&&(atWar(tag,S.prov[q].c)||hostileAt(tag,q)))}
/* 出發的時候記下來(orderSea、orderPara) */
function evcOut(u){if(u.tag!==S.player||!u.sea||u.sea.inv||!evcOn()||inSupply(u)||!evcBad(u.tag,u.p))return;const E=S.evc=S.evc||{o:{},a:[]};E.o[u.id]=u.p}
/* 被擊退時艦隊救回來的(seaEvac):當場就到了 */
function evcSaved(d,from){if(d.tag!==S.player||!evcOn())return;const E=S.evc=S.evc||{o:{},a:[]};delete E.o[d.id];E.a.push({id:d.id,f:from,t:d.p,d:S.day})}
function evcDay(){const E=S.evc;if(!E||E.end||!evcOn())return;const by=new Map();for(const u of S.units)if(u.tag===S.player&&!u.dead)by.set(u.id,u);
  for(const id in E.o){const u=by.get(+id);if(!u){delete E.o[id];continue}if(u.sea)continue;if(u.p!==E.o[id]&&S.prov[u.p].c===S.player)E.a.push({id:+id,f:E.o[id],t:u.p,d:S.day});delete E.o[id]}
  E.a=E.a.filter(x=>S.day-x.d<=EVC.TTL&&by.has(x.id));if(!E.a.length)return;
  const g={};for(const x of E.a)(g[x.f]=g[x.f]||[]).push(x);
  for(const f in g){const L=g[f],last=Math.max(...L.map(x=>x.d)),G=[...new Map(L.filter(x=>last-x.d<=EVC.SPAN).map(x=>[x.id,x])).values()];
    if(G.length<EVC.N||!(N_(S.player).stat.lostDiv>0)||Object.values(E.o).some(p=>p===+f))continue;/* 還有人在路上:等他們到 */
    const c={};for(const x of G)if(S.prov[x.t].c===S.player)c[x.t]=(c[x.t]||0)+1;const T=Object.keys(c).sort((a,b)=>c[b]-c[a]);if(!T.length)continue;
    if(S.hm&&S.hm.last===S.day||S.ltr&&S.ltr.last===S.day)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
    const city=pname(+T[0]),ti=`國內來信(${city})`,w=`${hmYm(last)},${G.length} 個師從${pname(+f)}撤回${city}${T.length>1?'等地':''}。`;S.evc={end:1};
    mailAdd(S.player,ti,EVC_L,w,city);chron(`${ti}:${EVC_L}`,'mail');log(`${ti}:${EVC_L}`,'');if(window.ltrShow)window.ltrShow(S.player,ti,`${EVC_L}\n\n(${w})`);return}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{rosDay();evcDay()}catch(e){if(!window._rosErr){window._rosErr=1;console.error(e)}}return r}}
