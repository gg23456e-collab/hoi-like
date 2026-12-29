const fs=require('fs');const U=require('./open');const E=[];process.on('unhandledRejection',e=>E.push('UR '+(e&&e.stack)));
const G=U.open(process.env.APP||__dirname+'/../../app');const {w,ev}=G;
const $=s=>w.document.querySelector(s),$$=s=>[...w.document.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const type=(el,v)=>{el.value=String(v);el.dispatchEvent(new w.Event('input',{bubbles:true}))};
const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+JSON.stringify(x)));
function main(){
  w.__sv=JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).data);ev('applySaveText(__sv);UI.started=true');
  ev(`{const pot=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='SOV')pot.push(i);S.ctb=S.ctb||{};S.ctb.SOV={ITA:[500,100,300,0,0,0],JAP:[500,100,300,0,0,0]};
    for(const x of ['ITA','JAP'])if(!atWar(x,'SOV')){N_(x).war.push('SOV');N_('SOV').war.push(x)}confStart('SOV',['ITA','JAP'],pot,'JAP')}`);
  ok('和會開始',ev('S.conf&&S.conf.stage')==='decl',ev('S.conf.lots.map(L=>L.kind+":"+L.n+":"+L.base+":JAP"+S.conf.decl.JAP[L.id])'));
  const fid=ev('S.conf.lots.find(L=>L.kind==="fac").id');
  click($(`[data-cf="decl"][data-id="${fid}"][data-v="2"]`));
  ok('表態階段沒有後面幾輪的區塊',!$$('.cf-rhead').length);
  click($('[data-cf="go"]'));ok('進入第 1 輪',ev('S.conf.stage+S.conf.round')==='bid0');
  const talkSel=`[data-cf="talk"][data-id="${fid}"]`,card=()=>$$('.cf-lot').filter(x=>+x.dataset.lot===fid)[0];
  ok('拆走軍工廠有私下談按鈕',$$(talkSel).length===1,$$('.cf-rhead').map(x=>x.textContent));
  if(!$(talkSel))return;
  ok('後面的拍品沒有出價欄',!$(`[data-cfbid="${fid}"]`),card().textContent.replace(/\s+/g,' '));
  click($(talkSel));ok('開出提議表單',!!$('.cf-dform'),$('.cf-dform').textContent.replace(/\s+/g,' ').slice(0,60));
  type($('[data-cfdeal="p"]'),1);click($('[data-cf="dsend"]'));
  ok('給 1 點被拒絕、這輪不能再談',!ev('(S.conf.deals||[]).some(d=>d.a==="ITA")')&&$(talkSel).disabled);
  ev('S.conf.tried={}');click($$('.cf-steps')[0]);$(talkSel).disabled=false;click($(talkSel));
  const p0=ev('S.conf.pts.ITA'),j0=ev('S.conf.pts.JAP');type($('[data-cfdeal="p"]'),60);click($('[data-cf="dsend"]'));
  ok('給 60 點談成,日本不能再標',ev(`confCan('JAP',S.conf.lots[${fid}],S.conf)`)===false,[p0,ev('S.conf.pts.ITA'),j0,ev('S.conf.pts.JAP')]);
  ok('卡片寫談好了',/談好了:日本不標/.test(card().textContent));
  for(let n=0;ev('S.conf&&S.conf.stage')==='bid'&&n<6;n++){
    if(ev('S.conf.round')===1)ok('第 2 輪沒有私下談',!$$('[data-cf="talk"]').length);
    const b=$(`[data-cfbid="${fid}"]`)||$('[data-cfbid]');if(b)type(b,Math.ceil(ev(`S.conf.lots[${b.dataset.cfbid}].base`)*.2));
    click($('[data-cf="go"]'))}
  ok('用底價標到拆走軍工廠',ev(`S.conf.lots[${fid}].win`)==='ITA',ev(`[S.conf.lots[${fid}].price,S.conf.lots[${fid}].rd,S.conf.lots[${fid}].bl]`));
  click($('[data-cf="go"]'));ok('結算',!ev('!!S.conf'));
}
setTimeout(()=>{try{main()}catch(e){console.log('ERR',e.stack)}console.log('errs',JSON.stringify([...G.errs,...E].slice(0,4)));process.exit()},4000);
