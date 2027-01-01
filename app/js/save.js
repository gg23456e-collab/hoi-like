// 存檔:10 格手動 + 1 格自動,存在瀏覽器的 IndexedDB(容量比 localStorage 大很多)。
// SAVE_FMT 是「存檔格式版本」,和遊戲版號分開:只有底層資料結構改變、舊檔讀不了時才調高。
'use strict';
const SAVE_FMT=5,SAVE_SLOTS=['m1','m2','m3','m4','m5','m6','m7','m8','m9','m10'],SAVE_AUTO='auto';
const SAVE_NOTE='遊戲還在開發中,更新後舊存檔可能無法載入,或無法正確套用更新後的規則。';
let _sdb=null,_sdbDb=null;
function sdbOpen(){if(_sdb)return _sdb;_sdb=new Promise((ok,bad)=>{if(!window.indexedDB){bad(new Error('這個瀏覽器不支援 IndexedDB'));return}
  const r=indexedDB.open('wf1936',1);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('meta'))db.createObjectStore('meta');if(!db.objectStoreNames.contains('data'))db.createObjectStore('data')};
  r.onsuccess=()=>{const db=r.result;/* 瀏覽器可能在閒置後關掉連線:關掉或版本變更時清掉快取,下次重新開 */db.onclose=()=>{if(_sdbDb===db){_sdb=null;_sdbDb=null}};db.onversionchange=()=>{db.close();if(_sdbDb===db){_sdb=null;_sdbDb=null}};_sdbDb=db;ok(db)};r.onerror=()=>bad(r.error||new Error('無法開啟存檔資料庫'));r.onblocked=()=>bad(new Error('存檔資料庫被其他分頁占用,請關掉其他分頁再試'))});
  _sdb.catch(()=>{_sdb=null});return _sdb}
// 一次交易:mode 'readonly' / 'readwrite';fn(meta,data) 回傳要等的結果
async function sdbTx(mode,fn,retry){let db=await sdbOpen(),tx;
  try{tx=db.transaction(['meta','data'],mode)}catch(e){/* 連線已關閉(閒置後常見):丟掉快取重開一次 */if(retry||e.name!=='InvalidStateError')throw e;_sdb=null;_sdbDb=null;return sdbTx(mode,fn,true)}
  return new Promise((ok,bad)=>{let out;
  try{out=fn(tx.objectStore('meta'),tx.objectStore('data'))}catch(e){bad(e);return}
  tx.oncomplete=()=>ok(out instanceof IDBRequest?out.result:out);tx.onerror=()=>bad(tx.error||new Error('存檔失敗'));tx.onabort=()=>bad(tx.error||new Error('存檔被中止(可能是空間不足)'))})}
const sdbGet=(store,k)=>sdbTx('readonly',(m,d)=>(store==='meta'?m:d).get(k));
// 存檔的摘要:國家、遊戲日期、版號、模式、實際時間
function saveMeta(name){return{name:name||'',tag:S.player,day:S.day,ver:typeof VERSION!=='undefined'?VERSION:'',exp:!!S.exp,fmt:SAVE_FMT,t:Date.now()}}
// 寫入一格,寫完再讀回來比對長度,確定真的存進去
async function saveTo(slot,name){const data=serialize();const meta=saveMeta(name);
  await sdbTx('readwrite',(m,d)=>{d.put(data,slot);m.put(meta,slot)});
  const back=await sdbGet('data',slot);if(typeof back!=='string'||back.length!==data.length)throw new Error('寫入後讀回的資料不一致');
  return meta}
async function saveList(){const out={};await sdbTx('readonly',m=>{for(const k of [SAVE_AUTO,...SAVE_SLOTS]){const r=m.get(k);r.onsuccess=()=>{if(r.result)out[k]=r.result}}});return out}
async function saveDelete(slot){await sdbTx('readwrite',(m,d)=>{m.delete(slot);d.delete(slot)})}
async function saveRename(slot,name){const meta=await sdbGet('meta',slot);if(!meta)return;meta.name=name;await sdbTx('readwrite',m=>{m.put(meta,slot)})}
// 檢查能不能載入:格式不同就要重新開局
function saveCompat(meta){if(!meta)return{ok:false,why:'這格是空的。'};if(meta.fmt!==SAVE_FMT)return{ok:false,why:'這份存檔的格式和目前版本不相容,需要重新開局。存檔會保留,不會被刪除。'};
  const cur=typeof VERSION!=='undefined'?VERSION:'';if(!meta.ver||meta.ver===cur)return{ok:true,warn:''};
  return{ok:true,warn:`這份存檔是 v${meta.ver} 存的,目前是 v${cur}。國策與規則照新版;如果出現異常,請重新開局。`+saveSinceTxt(meta.ver)}}
/* 舊存檔:列出存檔之後的更新,以及各版寫明的「對舊存檔的影響」(CHANGES 的 save 欄位) */
function verCmp(a,b){const f=x=>String(x).match(/\d+/g)?.map(Number)||[0];const A=f(a),B=f(b);for(let i=0;i<3;i++){const d=(A[i]||0)-(B[i]||0);if(d)return d}return 0}
function saveSinceTxt(ver){if(typeof CHANGES==='undefined')return '';const L=CHANGES.filter(c=>verCmp(c.v,ver)>0).reverse();if(!L.length)return '';const n=L.reduce((s,c)=>s+c.items.length,0);
  const notes=L.filter(c=>c.save).map(c=>`・v${c.v}:${c.save}`);
  return `\n\n存檔之後有 ${L.length} 次更新(${L.map(c=>'v'+c.v).slice(0,6).join('、')}${L.length>6?' 等':''}),共 ${n} 項改動,完整內容在「更新內容」。`+(notes.length?'\n對這份存檔的影響:\n'+notes.join('\n'):'')}
// 載入:成功回傳 {ok:true,warn}
async function loadFrom(slot){const meta=await sdbGet('meta',slot);const c=saveCompat(meta);if(!c.ok)return c;
  const s=await sdbGet('data',slot);if(typeof s!=='string')return{ok:false,why:'讀不到存檔資料。'};
  if(!applySaveText(s))return{ok:false,why:'存檔內容無法讀取,可能已損壞或需要重新開局。'};return c}
/* 地圖改版(0.44.0):第 2 版低地國家加安特衛普、亞爾丁、鹿特丹三省(陸地編號 1331~1333);第 3 版衣索比亞北部加馬卡萊、德塞兩省(1334、1335);第 4 版卡爾斯分出巴統、奧哈分出豐原,新增直布羅陀、馬爾他、中途島、威克島、硫磺島、特魯克、夸賈林、塔拉瓦(1336~1345;舊存檔的新島嶼照同一國附近島嶼的現況建立)。
   每加 K 省,海域編號整體 +K。舊存檔讀入時逐版轉換:海域編號(艦隊位置與航線、海運航線、本國海域、海戰紀錄)往後移,新省份照母省的擁有者、控制者、要塞建立 */
const MAP_V=4,MAP_STEPS=[{v:2,nl:1331,add:[[604,1331],[605,1332],[592,1333]]},{v:3,nl:1334,add:[[1167,1334],[1167,1335]]},
  {v:4,nl:1336,add:[[248,1336],[591,1337],[1076,1338],[1076,1339],[1144,1340],[1173,1341],[1161,1342],[1161,1343],[1201,1344],[1301,1345]]}];
function migrateMap(o){for(const M of MAP_STEPS){if((o.mapV||1)>=M.v)continue;const K=M.add.length;const sh=x=>typeof x==='number'&&x>=M.nl?x+K:x;
  for(const f of o.fleets||[]){f.z=sh(f.z);if(Array.isArray(f.path))f.path=f.path.map(sh)}
  for(const u of o.units||[])if(u.sea&&Array.isArray(u.sea.route))u.sea.route=u.sea.route.map(sh);
  for(const N of Object.values(o.nations||{})){if(N.homeZone!=null)N.homeZone=sh(N.homeZone);delete N._road;delete N._roadD}
  if(o.navB){const nb={};for(const k in o.navB)nb[sh(+k)]=o.navB[k];o.navB=nb}
  if(Array.isArray(o.prov))for(const[par,id]of M.add){const q=o.prov[par];if(q&&!o.prov[id])o.prov[id]={...q,civ:0,mil:0,dock:0,fort:M.v===4&&id>=1338?0:q.fort}}
  o.mapV=M.v}}
function applySaveText(s){try{const o=JSON.parse(s);if(o.v!==SAVE_FMT)return false;migrateMap(o);S=o;goneClean();mapOwn(o.ownV?1:0);/* 舊局維持開局時的省份歸屬 *//* 舊存檔:同一國兩個範本同名時加編號(新版存檔時已會自動加) */try{for(const N of Object.values(S.nations||{})){const seen={};for(const id of Object.keys(N.tpl||{})){const t=N.tpl[id];if(!t||!t.n)continue;if(seen[t.n]){let j=2;while(Object.values(N.tpl).some(x=>x&&x.n===t.n+' '+j))j++;t.n=t.n+' '+j;if(t._s)t._s.n=t.n}else seen[t.n]=1}}}catch(e){}/* 集團軍派出的調動路線標記不會寫進存檔:讀檔後補回,路上遇到敵軍照樣先估計勝算(否則會被當成手動命令直接進攻) */try{for(const u of S.units||[])if(u.rd!=null&&!u.man&&u.path&&u.path.length)Object.defineProperty(u,'_rdP',{value:u.path,writable:true,configurable:true,enumerable:false})}catch(e){}if(typeof UI!=='undefined'){UI.pauseWhy=null;UI.pauseList=null;UI._pb=null}/* 不留上一局的自動暫停訊息 */if(typeof btRestore==='function')btRestore();if(S.seed==null)S.seed=(Math.random()*4294967296)>>>0;const res0=S.player&&S.nations&&S.nations[S.player]&&S.nations[S.player].res?S.nations[S.player].res.map(r=>r.id):[];applyTechReq();{const P0=S.player&&S.nations&&S.nations[S.player];const lost=P0&&P0.res?res0.filter(id=>!P0.res.some(r=>r.id===id)):res0;if(lost.length&&typeof log==='function')setTimeout(()=>{log(`讀取舊版存檔:研究中的 ${lost.length} 項科技在目前的科技樹裡已經沒有了(科技樹改版),研究槽已清空,請到研究分頁重新選擇。`,'warn');if(typeof toast==='function')toast(`科技樹已改版:原本研究中的 ${lost.length} 項科技已移除,請重新選擇研究。`,'warn')},0)}/* 舊存檔沒有中型、重型坦克庫存欄位:補成 0(否則顯示 NaN,且沒有坦克也能訓練、補充坦克師) */for(const N of Object.values(S.nations||{})){if(!N.stock)continue;for(const k in EQ)if(typeof N.stock[k]!=='number'||!isFinite(N.stock[k]))N.stock[k]=0}S.speed=0;if(S.scwDone)NATION_DEF.NSP[0]='西班牙';refreshAll();rebuildIndex();/* 舊存檔:和會後困在別國領土上的部隊撤回(見 confApply) */if(S.exp&&!S.conf&&typeof nearSweep==='function')nearSweep();computeAir();/* 存檔不含制空權:要先重算,補給才看得到(靠制空權維持的海上補給線,原本讀檔後會斷 1~2 天) */computeSupply();return true}catch(e){console.error(e);return false}}
// 匯出成檔案
async function saveExport(slot){const meta=await sdbGet('meta',slot);const data=await sdbGet('data',slot);if(!meta||typeof data!=='string')throw new Error('這格是空的');
  /* data 直接放成物件,不再把 JSON 字串包進 JSON(省下大量跳脫字元) */let dobj;try{dobj=JSON.parse(data);delete dobj.supPen}catch(e){dobj=null}
  /* 分行輸出:每個欄位、每個部隊/國家/省份各一行(手機預覽器處理不了幾十萬字元的單行) */const lines=v=>{if(Array.isArray(v))return '[\n'+v.map(x=>JSON.stringify(x)).join(',\n')+'\n]';if(v&&typeof v==='object'&&Object.keys(v).length>20)return '{\n'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+':'+JSON.stringify(x)).join(',\n')+'\n}';return JSON.stringify(v)};
  const body=dobj?'{"kind":"wf1936-save",\n"meta":'+JSON.stringify(meta)+',\n"data":{\n'+Object.entries(dobj).map(([k,v])=>JSON.stringify(k)+':'+lines(v)).join(',\n')+'\n}}':JSON.stringify({kind:'wf1936-save',meta,data});
  const blob=new Blob([body],{type:'application/json'});const a=document.createElement('a');
  const dt=dateOf(meta.day);a.href=URL.createObjectURL(blob);a.download=`烽火大地1936_${(meta.name||nm(meta.tag)).replace(/[\\/:*?"<>|]/g,'_')}_${dt.y}-${dt.m}-${dt.d}_v${meta.ver}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
// 匯入檔案到某一格(先檢查內容,再寫入並讀回確認)
async function saveImport(slot,text){let o;try{o=JSON.parse(text)}catch(e){throw new Error('不是這個遊戲的存檔檔案')}
  if(o&&o.kind==='wf1936-save'&&o.data&&typeof o.data==='object'){delete o.data.supPen;o.data=JSON.stringify(o.data)}/* 新格式:data 是物件;舊格式:data 是字串,兩種都接受 */
  if(!o||o.kind!=='wf1936-save'||!o.meta||typeof o.data!=='string')throw new Error('不是這個遊戲的存檔檔案');
  const meta={...o.meta};await sdbTx('readwrite',(m,d)=>{d.put(o.data,slot);m.put(meta,slot)});
  const back=await sdbGet('data',slot);if(typeof back!=='string'||back.length!==o.data.length)throw new Error('寫入後讀回的資料不一致');return meta}
// 每 30 天的自動存檔(只寫自動存檔格)
let _autoBusy=false;
function autosave(){if(_autoBusy||!S||!S.player)return;_autoBusy=true;saveTo(SAVE_AUTO,'自動存檔').catch(e=>{console.error(e);if(typeof log==='function')log('自動存檔失敗:'+(e&&e.message||e),'warn')}).finally(()=>{_autoBusy=false})}
// 舊版只有一格(localStorage),第一次開啟時搬到自動存檔格;確認寫入後才刪掉舊的
async function saveMigrate(){let s=null;try{s=localStorage.getItem('wf1936-save5')}catch(e){}if(!s)return;
  // 自動存檔格已經有東西時,放到第一個空的手動格;都滿了就先不搬(舊檔留在原處)
  try{const L=await saveList();
    // 已經搬過(同國家、同日期的「舊版存檔」)就不再搬,直接刪掉舊資料,避免同時開好幾次頁面時重複搬
    {let o0=null;try{o0=JSON.parse(s)}catch(e){}if(o0&&Object.values(L).some(m=>m&&m.name==='舊版存檔'&&m.tag===o0.player&&m.day===o0.day)){localStorage.removeItem('wf1936-save5');return}}
    const slot=!L[SAVE_AUTO]?SAVE_AUTO:SAVE_SLOTS.find(k=>!L[k]);if(!slot)return;const o=JSON.parse(s);
    const meta={name:'舊版存檔',tag:o.player,day:o.day,ver:'0.23.0 以前',exp:!!o.exp,fmt:o.v===SAVE_FMT?SAVE_FMT:-1,t:Date.now()};
    await sdbTx('readwrite',(m,d)=>{d.put(s,slot);m.put(meta,slot)});const back=await sdbGet('data',slot);const bm=await sdbGet('meta',slot);
    if(back===s&&bm&&bm.name===meta.name)localStorage.removeItem('wf1936-save5')}catch(e){console.error(e)}}
async function hasAnySave(){try{return Object.keys(await saveList()).length>0}catch(e){return false}}
// 請瀏覽器不要在空間不足時自動清掉存檔
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
