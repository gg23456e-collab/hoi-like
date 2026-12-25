// 少見的新聞(0.49):只有一則戰報文字,不影響數值、不用亂數
function eggDay(){if(!S||!S.exp)return;const D=S.egg=S.egg||{};
  /* 1939/4/1 是史實佛朗哥宣布勝利的日子:內戰打過,而國民軍已經被消滅 */
  if(!D.mad&&S.day===dayOf(1939,4,1)&&S.scwDone===false&&!alive('NSP')&&alive('SPA')&&S.prov[N_('SPA').capital].c==='SPA'&&pname(N_('SPA').capital)==='馬德里'){D.mad=S.day;log('馬德里電台:今日凌晨收到一段來源不明的廣播,宣布內戰勝利。經查證,發話者並不存在。','big','dip')}
  /* 巴黎:法德交戰滿一年,從來沒有失守(capD = 上次易手的日子);只在滿一年的那個月說 */
  if(!D.par&&alive('FRA')&&atWar('FRA','GER')){const s=(S.warStart||{})['FRA-GER'],d=s!=null?S.day-s:0;if(d>=365&&d<=395){const p=eggP('巴黎');if(p>=0&&S.prov[p].c==='FRA'&&S.prov[p].capD==null){D.par=S.day;log('巴黎:塞納河邊的舊書攤今天照常開門。老闆說,一年前他把書都裝了箱,到現在還沒搬走。','big','dip')}}}}
const _eggP={};function eggP(n){if(_eggP[n]==null)_eggP[n]=P.findIndex((x,i)=>i<NL&&pname(i)===n);return _eggP[n]}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{eggDay()}catch(e){if(!window._eggErr){window._eggErr=1;console.error(e)}}return r}}
