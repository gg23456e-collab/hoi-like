// 國內來信的郵戳城市(FIN = 芬蘭 1939/12/31 存檔,SAVES = 捷克局資料夾)
const fs=require('fs'),path=require('path');let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
require('./lib')((G,ev,w)=>{const load=f=>{const o=JSON.parse(fs.readFileSync(f,'utf8'));w.__sv=JSON.stringify(o.data||o);return G.load()};
 const chair='地下室的椅子,大家都有固定的位子了。空著的那一張,沒有人去坐。';const last=()=>JSON.parse(ev('JSON.stringify(mailBox()[mailBox().length-1])'));
 const send=(pre,x)=>{ev(`S.mail=[];S.ltr=S.ltr||{last:-999};S.hm=null;const __l=hmList;hmList=()=>[[4,'bomb',${JSON.stringify(x)},null,'x']];S.ltr.last=-999;UI.evOpen=false;UI.evq=[];UI.pauseList=[];${pre};hmSend();hmList=__l;1`.replace('const __l','var __l').replace('hmList=()','window.hmList=()').replace('hmList=__l','window.hmList=__l'));return last()};
 console.log('1 舊信',load(process.env.FIN));const q=ev(`postHTML(mailBox().find(q=>q.x.startsWith('地下室')))`);ok(/赫爾辛基寄出/.test(q)&&/>赫爾辛基<\/text>/.test(q),'芬蘭那封信的郵戳:'+(/title="([^"]+)"/.exec(q)||[])[1]);
 ok(ev(`(()=>{const c=N_('FIN').cap0??N_('FIN').capital,q=mailBox().find(q=>q.x.startsWith('地下室'));S.city=S.city||{s:[],L:{}};const k=S.city.L[c];S.city.L[c]=[[q.d-10,'SOV',0,'FIN','f']];const r=mailCity(q);S.city.L[c]=k;return r})()`)==='','寄信那天首都不在手上:不蓋');
 console.log('2 新寄的');let m=send('1',chair);ok(m.c==='赫爾辛基'&&m.h==='國內來信','首都在手上:'+m.c);
 m=send(`S.prov[N_('FIN').capital].c='SOV'`,chair);console.log('     首都失守:',m.c);ok(m.c&&m.c!=='赫爾辛基','首都丟了,換還在手上的大城');
 load(process.env.FIN);m=send('1','我們把學校搬到山裡了,黑板是門板漆的。今天教地理。地圖上的省,我們一個都沒有擦掉。');ok(!m.c&&ev('mailCity(mailBox()[mailBox().length-1])')==='','在山裡的信不蓋城市');
 m=send('1','我以前縫裙子,現在做機翼。尺寸大很多,線還是要走直的。');ok(!!m.c,'做機翼的蓋工廠最多的城市:'+m.c);
 console.log('3 有寫地點的和外國來信不變',load(path.join(process.env.SAVES,'c.json')));console.log(ev(`mailBox().filter(q=>/^國內/.test(q.h)).map(q=>'     '+q.h+' → '+mailCity(q)).join('\\n')`));ok(ev(`mailBox().filter(q=>/^國內來信\\(/.test(q.h)).every(q=>q.h.includes(mailCity(q)))`),'照標題的城市');
 console.log(`${n-bad}/${n}`)},7);
