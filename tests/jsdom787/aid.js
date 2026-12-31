const fs=require('fs');const U=require('./open');const E=[];process.on('unhandledRejection',e=>E.push('UR '+(e&&e.stack)));
const G=U.open(process.env.APP||__dirname+'/../../app');const {w,ev}=G;
const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+JSON.stringify(x)));
function main(){
  w.__sv=JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).data);ev('applySaveText(__sv);UI.started=true;UI.evq=[];UI.evOpen=true;window.A=[]');
  // 讓玩家庫存很多、盟友缺裝備,逐國開口
  ev(`for(const k of AID_LAND_EQ)N_('ITA').stock[k]=9e5;for(const u of S.units)if(u.tag==='ITA')u.str=1`);
  ev(`window.ask1=t=>{const D=N_(t);UI.evq=[];S.aidCd={};S.aidAskPl=null;for(const k of AID_LAND_EQ)D.stock[k]=0;for(const u of S.units)if(u.tag===t)u.str=.3;for(const X of Object.values(S.nations))if(X.tag!==t&&X.ai)S.aidCd[X.tag+'>ITA']=S.day;aiAid(D);const q=UI.evq.pop();return q?JSON.stringify(q).slice(0,150):null}`);
  ok('我國本土不安全',!ev(`aidHomeSafe(N_('ITA'))`),ev(`N_('ITA').war`));
  const al=ev(`Object.values(S.nations).filter(X=>X.alive&&X.ai&&X.tag!=='ITA'&&X.war.length&&aidOK(X.tag,'ITA')&&aidRoute('ITA',X.tag).days&&S.units.some(u=>u.tag===X.tag)).map(X=>X.tag)`);
  const R=[...al,...al].map(t=>[t,w.ask1(t)]);const got=R.filter(x=>x[1]);const n=got.filter(x=>/我們知道貴國也在打仗/.test(x[1])).length;
  ok('求援視窗有跳出來',got.length>=2,got.map(x=>x[0]));ok('開頭那句只出現一次',n===1,n);console.log(got.slice(0,2).map(x=>x[1]));
}
setTimeout(()=>{try{main()}catch(e){console.log('ERR',e.stack)}console.log('errs',JSON.stringify([...G.errs,...E].slice(0,4)));process.exit()},4000);
