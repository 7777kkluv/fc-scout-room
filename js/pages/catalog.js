import {loadCatalog,groups,positions} from '../data.js';
import {filterCards} from '../search.js';
import {$,esc,option,detailURL,cardArt,positionBadge,reportError,updateQuery} from '../ui.js';

async function start() {
  const {cards,checked} = await loadCatalog();
  const query = new URLSearchParams(location.search);
  const pageSize = 12;
  let page = Math.max(1, Number.parseInt(query.get('page'),10) || 1);
  let group = Object.hasOwn(groups,query.get('group')) ? query.get('group') : '';
  const fullCount = cards.filter(c=>c.total!==null).length;
  $('#metrics').innerHTML = [[cards.length,'张球员卡'],[new Set(cards.map(c=>c.playerId)).size,'名球员'],[fullCount,'张完整六维']].map(([v,k])=>`<span><b>${v}</b>${k}</span>`).join('');
  $('#updated').textContent = '资料核对　' + checked.replaceAll('-','.');
  $('#query').value = query.get('q') || '';
  $('#complete').checked = query.get('full')==='1';
  $('#ovr').innerHTML = option('','全部') + [...new Set(cards.map(c=>c.ovr))].sort((a,b)=>b-a).map(v=>option(v)).join('');
  $('#series').innerHTML = option('','全部') + [...new Set(cards.map(c=>c.series))].sort((a,b)=>a.localeCompare(b,'zh-CN')).map(v=>option(v)).join('');
  function positionOptions() {
    const valid = group ? groups[group] : Object.keys(positions);
    $('#position').innerHTML = option('','全部') + valid.filter(p=>cards.some(c=>c.position===p)).map(p=>option(p,p+' '+positions[p])).join('');
  }
  positionOptions();
  for (const key of ['ovr','series','position','order']) {
    if ([...$('#'+key).options].some(o=>o.value===query.get(key))) $('#'+key).value=query.get(key);
  }
  function draw() {
    $('#groups').innerHTML = ['',...Object.keys(groups)].map(g=>`<button data-group="${g}" aria-pressed="${group===g}">${g || '全部'}</button>`).join('');
    const queryText=$('#query').value, position=$('#position').value, ovr=$('#ovr').value, series=$('#series').value, order=$('#order').value, complete=$('#complete').checked;
    const matches = filterCards(cards,{query:queryText, group, position, ovr, series, order, complete});
    const pages = Math.max(1,Math.ceil(matches.length/pageSize));
    page = Math.min(page,pages);
    updateQuery({q:queryText,group,position,ovr,series,order:order==='recommended'?'':order,full:complete?'1':'',page:page>1?page:''});
    $('#count').innerHTML = `找到 <b>${matches.length}</b> 张球员卡`;
    $('#results').innerHTML = matches.slice((page-1)*pageSize,page*pageSize).map(c=>`<a class="result-row player-row" href="${detailURL(c.id)}">
      <div class="identity">${cardArt(c,'thumb')}<div><strong>${esc(c.name)}</strong><small lang="en">${esc(c.en)}</small></div></div>
      <div class="rating"><b>${c.ovr}</b><small>OVR</small></div>
      <div class="position">${positionBadge(c.position)}<span>${positions[c.position]}</span></div>
      <div class="version">${esc(c.series)}</div>
      <div class="total">${c.total===null?'<span class="muted">待补录</span>':c.total.toLocaleString('en-US')}</div>
      <span class="chev" aria-hidden="true">›</span></a>`).join('') || '<div class="message"><h3>没有找到匹配的球员卡</h3><p>试试其他姓名或减少筛选条件。</p><button class="button" id="clear">清除筛选</button></div>';
    if ($('#clear')) $('#clear').onclick=()=>{location.href='./'};
    $('#pagination').innerHTML = pages<2 ? '' : `<button data-step="-1" ${page===1?'disabled':''}>上一页</button><span>${page} / ${pages}</span><button data-step="1" ${page===pages?'disabled':''}>下一页</button>`;
  }
  $('#query').oninput=()=>{page=1;draw()};
  for (const key of ['ovr','series','position','order','complete']) $('#'+key).onchange=()=>{page=1;draw()};
  $('#groups').onclick=e=>{const b=e.target.closest('[data-group]');if(!b)return;group=b.dataset.group;positionOptions();page=1;draw();$('#groups').querySelector('[aria-pressed="true"]').focus()};
  $('#pagination').onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;page+=Number(b.dataset.step);draw();$('.section-title').scrollIntoView({block:'start'})};
  draw();
}
start().catch(reportError);
