// 履行承諾、集結沒有進攻的原因、沒有退路的警告(SAVES = 放 a.json、c.json 的資料夾:捷克 1941/7/31、1944/1/1)
const fs=require('fs'),path=require('path');let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
require('./lib')((G,ev,w)=>{const load=f=>{const o=JSON.parse(fs.readFileSync(path.join(process.env.SAVES,f),'utf8'));w.__sv=JSON.stringify(o.data||o);const r=G.load();ev('window.__ap=[];window.autoPauseHit=(k,m)=>__ap.push(k+":"+m);S.log=[]');return r};
 const logs=()=>ev('S.log.map(l=>l.msg).join("\\n")');
 console.log('1 亡國的盟友',load('c.json'));ev(`for(const x of Object.keys(S.nations))if(alive(x)&&atWar('SOV',x)&&(x==='ENG'||allied('ENG',x)))makePeace('SOV',x);S.nap=[];S.log=[];__ap.length=0;declareWar('SOV','ENG')`);const L=logs().split('\n').filter(x=>/承諾/.test(x));console.log('    ',L.slice(0,2).join('\n      '));
 ok(!L.some(x=>/^捷克/.test(x))&&ev('N_("CZE").war.length')===0,'捷克沒有參戰,也沒有寫履行承諾');ok(!ev('__ap.join()').includes('我國履行'),'沒有跳「我國履行承諾」');ok(L.length>3&&L.every(x=>{const t=ev(`Object.keys(S.nations).find(t=>nm(t)==='${x.split('履行')[0]}')`);return ev(`atWar('${t}','SOV')`)}),'寫了的 '+L.length+' 國都真的參戰');
 console.log('2 包圍警告',load('a.json'));ev('computeSupply();N_("CZE")._pk={};N_("CZE")._pkS={}');ev('pocketCheck("CZE")');console.log('    ',logs().split('\n').filter(x=>/被包圍/.test(x)).join('\n      '));
 for(const p of['布拉格','庫特納霍拉']){const r=ev(`(()=>{const p=[...Array(NL).keys()].find(i=>pname(i)==='${p}'),R=encRisk('CZE',p);return R?JSON.stringify([encStay('CZE',p,R.esc),encStay('CZE',p,[])]):'null'})()`);console.log('    ',p,r);if(p==='布拉格')ok(/撤過去一樣會被圍住.*輪流到庫特納霍拉休整/.test(r),'布拉格:不叫人撤')}
 ok(ev(`encStay('CZE',[...Array(NL).keys()].find(i=>pname(i)==='布拉格'),[[...Array(NL).keys()].find(i=>pname(i)==='德勒斯登')].filter(()=>false).concat())`).startsWith('撤不出去'),'完全沒有退路的寫法');
 ok(ev(`encStay('ENG',ltrP('倫敦'),[])`)==='','有港口、海路還通:照舊建議撤出');
 ev('newGame("SWI",{exp:true});rebuildIndex();refreshAll();computeSupply()');{const w0=ev(`(()=>{const p=N_('POL').capital,e=NB[p].filter(q=>q<NL&&S.prov[q].c==='POL');return pname(p)+'|'+encStay('POL',p,e.slice(0,1))})()`);ok(w0.endsWith('|'),'首都後面還有大片國土:照舊建議撤出('+w0+')')}
 console.log('3 集結',load('a.json'));ev(`rebuildIndex();refreshAll();computeSupply();computeAir()`);
 const pid=x=>`[...Array(NL).keys()].find(i=>pname(i)==='${x}')`;
 for(const p of['布拉格']){for(const f of[1,2,3])for(const q of[.8,.7,.6,.5,.46]){if(ev(`!!(N_('GER')._sp&&N_('GER')._sp.bt)`))break;/* 德軍調弱、要塞調高,直到它不肯打 */ev(`{const e=${pid(p)},N=N_('GER');S.prov[e].fort=${f};for(const u of S.units)if(u.tag==='GER'&&!u.sea&&NB[e].includes(u.p)){u.att=null;u.path=[];u.org=.58;u.str=${q}}else if(u.tag==='CZE'){u.org=1;u.str=1;u.att=null;u.path=[]}if(S.units.filter(u=>u.p===e&&u.tag==='CZE').length<20)for(let k=0;k<10;k++)addUnit('CZE','inf',e,1,1);rebuildIndex();S.battles=[];N._sp={e,d:S.day,n:9,c0:'CZE'};aiTick(N)}`)}
  const b=JSON.parse(ev(`JSON.stringify(N_('GER')._sp)`));console.log('    ',p,JSON.stringify(b));if(!b){ok(false,p+' 已經發動');continue}
  ok(b.bt&&Math.abs(b.bt[0]-b.mx)<1e-9&&b.bt[1]>.5&&b.bt[1]<1.5,p+':記下戰力比和那天的門檻');ev(`{const N=N_('GER');N._sp.d=S.day-46;S.log=[];S.btLog=[];for(const u of S.units)if(u.att===N._sp.e)u.att=null;aiTick(N)}`);const m=logs().split('\n').find(x=>/集結/.test(x))||'';ev('N_("GER")._sp=null');console.log('     ',m);ok(/這裡要超過 \d\.\d\d 才會打/.test(m)&&!/1\.00/.test(m),p+':戰報寫真正的門檻')}
 const why=o=>ev(`spNoWhy(${JSON.stringify(o)})`);
 for(const[o,t]of[[{mx:1.25,bt:[1.2539,1.3164,0]},'(最接近的一次戰力比 1.25,這裡要超過 1.32 才會打)'],[{mx:1.4,bt:[1.409,1.311,1]},'(最高戰力比 1.40,已經超過 1.32 的門檻,但它要先顧別的戰線)'],[{mx:1.25},'(最高戰力比 1.25)'],[{no:1},'(它要先顧別的戰線)'],[{},'']])ok(why(o)===t,t||'什麼都沒有記到就不寫');
 console.log(`${n-bad}/${n}`)},7);
