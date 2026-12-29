// 大事記合併反覆易手(SAVES = 放 b.json、c.json 的資料夾)
const fs=require('fs'),path=require('path');let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
require('./lib')((G,ev,w)=>{const load=f=>{const o=JSON.parse(fs.readFileSync(path.join(process.env.SAVES,f),'utf8'));w.__sv=JSON.stringify(o.data||o);return G.load()};const J=x=>JSON.parse(ev(`JSON.stringify(${x})`));
 const T='1939 年 10 月到 1940 年 10 月,盧森堡在兩邊之間易手 12 次。';
 for(const f of['b.json','c.json']){console.log(f,load(f));const C=J('S.chron'),F=J('chronFold(S.chron)');console.log('     編年史',C.length,'→',F.length);
  ok(F.filter(l=>/盧森堡/.test(l.msg)).length===1&&F.some(l=>l.msg===T),'編年史只剩一行:'+(F.find(l=>/盧森堡/.test(l.msg))||{}).msg);ok(C.length-F.length===11&&F.every((l,i)=>!i||l.d>=F[i-1].d),'其他都在,日期照順序');ok(JSON.stringify(J('S.chron'))===JSON.stringify(C),'原本的紀錄沒有動');
  const q=`S.log.filter(l=>(l.kind==='big'||l.kind==='lead')&&!/投降了!/.test(l.msg))`,B=J(q),D=J(`chronFoldBig(${q})`);console.log('     世界大事記',B.length,'→',D.length);if(f==='b.json'){ok(D.filter(l=>/盧森堡/.test(l.msg)).length===1,'世界大事記只剩一行');ok(B.filter(l=>!/盧森堡/.test(l.msg)).every(l=>D.some(x=>x.d===l.d&&x.msg===l.msg)),'別國的都在');console.log(D.map(l=>'       '+ev(`dstr(${l.d})`)+' '+l.msg.slice(0,60)).join('\n'))}else ok(JSON.stringify(B)===JSON.stringify(D),'沒有盧森堡的就不加行')}
 console.log('規則');const caps=(t,ds)=>ds.map(d=>({t,d,n:null}));const R=c=>J(`(S.caps=${JSON.stringify(c)},chronReps().map(r=>[r.t,r.n,r.a,r.b]))`);
 ok(R(caps('LUX',[100,200])).length===0,'只投降兩次:不合併');ok(JSON.stringify(R(caps('LUX',[100,200,300])))==='[["LUX",2,200,300]]','三次:第一次單獨,後兩次合併');ok(R(caps('LUX',[100,600,1100])).length===0,'隔一年以上:不合併');ok(R(caps('CZE',[100,200,300])).length===0,'玩家自己的國家:不合併');ok(JSON.stringify(R(caps('POL',[100,200,300])))==='[["POL",2,200,300]]','別的國家同一條規則');
 console.log(`${n-bad}/${n}`)},7);
