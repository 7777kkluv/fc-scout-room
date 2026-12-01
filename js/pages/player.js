import {loadCatalog,loadCard,positions} from '../data.js';
import {peers} from '../compare.js';
import {$,esc,detailURL,compareURL,positionBadge,cardArt,reportError} from '../ui.js';

async function start() {
  const {cards,attributes}=await loadCatalog();
  const id=new URLSearchParams(location.search).get('id');
  if (!cards.some(c=>c.id===id)) {
    $('#app').innerHTML='<div class="panel message"><h1>找不到这张球员卡</h1><a class="button" href="./">返回球员库</a></div>';
    return;
  }
  const c=await loadCard(id);
  document.title=c.name+' · '+c.ovr+' OVR · FC球探室';
  const others=peers(cards,c);
  const versions=cards.filter(v=>v.playerId===c.playerId && v.id!==c.id);
  const fields=attributes[c.position==='GK'?'goalkeeper':'outfield'];
  $('#app').innerHTML=`<a class="back" href="./">‹　球员库</a>
   <section class="profile"><div class="profile-art">${cardArt(c)}</div><div><p class="region"><i></i>${esc(c.series)}</p><h1>${esc(c.name)}</h1><p lang="en">${esc(c.en)}</p><div class="profile-tags"><strong>${c.ovr} OVR</strong> ${positionBadge(c.position)} ${positions[c.position]}</div>
   ${others.length?`<a class="button accent" href="${compareURL(c.id)}">对比同档球员（${others.length}）</a>`:'<small>当前库中暂无同位置、同总评的其他卡片</small>'}</div></section>
   <section class="panel section-panel"><div class="section-title"><h2>能力属性</h2><span class="muted">${c.total!==null?'六维总和 '+c.total:'六维待补录'}</span></div>
   <div class="stat-grid">${Object.entries(fields).map(([key,label])=>`<div><span>${label}</span><b>${c.attributes[key]??'—'}</b></div>`).join('')}</div>
   <p class="source">核对日期　${esc(c.checked)}　·　<a href="${esc(c.source)}" target="_blank" rel="noopener">查看国服原文与卡面</a></p></section>
   ${versions.length?`<section class="panel section-panel"><h2>其他版本</h2><div class="other-cards">${versions.map(v=>`<a href="${detailURL(v.id)}">${esc(v.series)} · ${v.ovr} OVR · ${v.position}</a>`).join('')}</div></section>`:''}`;
}
start().catch(reportError);
