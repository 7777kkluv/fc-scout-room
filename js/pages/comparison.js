import {loadCatalog,loadCard,positions} from '../data.js';
import {peers,compareRows} from '../compare.js';
import {$,esc,option,detailURL,cardArt,reportError,updateQuery} from '../ui.js';

async function start() {
  const {cards,attributes}=await loadCatalog();
  const params=new URLSearchParams(location.search);
  const first=cards.find(c=>c.id===params.get('left'));
  const suggested=cards.find(c=>c.id==='nov26-kulusevski') || cards.find(c=>peers(cards,c).length) || cards[0];
  if (!suggested) throw Error('缺少可对比的球员');
  const label=c=>c.name+' · '+c.ovr+' '+c.position+' · '+c.series;
  let left=first || suggested;
  let onlyDiff=params.get('diff')==='1';
  const invalidLeft=params.has('left') && !first;
  $('#app').innerHTML=`<a class="back" href="./">‹　球员库</a><div class="page-heading"><h1>球员对比<span>.</span></h1><p>选择第一张卡，再从主位置与总评相同的卡片中挑选对手。</p></div>
  <section class="panel section-panel"><div class="pickers"><label>基准球员<select id="left"></select></label><label>对比球员<select id="right"></select></label></div><p id="notice" class="notice" role="status"></p><div id="match"></div></section>`;
  $('#left').innerHTML=cards.map(c=>option(c.id,label(c))).join('');
  $('#left').value=left.id;
  let sequence=0;
  function setRight(requested) {
    const options=peers(cards,left);
    $('#right').innerHTML=options.length?options.map(c=>option(c.id,label(c))).join(''):option('','暂无同档球员');
    const valid=options.some(c=>c.id===requested);
    if(valid) $('#right').value=requested;
    $('#right').disabled=!options.length;
    return valid;
  }
  const validRight=setRight(params.get('right'));
  if(invalidLeft || (params.has('right') && !validRight)) $('#notice').textContent='链接中的选择无效，已按当前收录的同档球员重新匹配。';
  function summary(c) {
    return `<a class="duel-card" href="${detailURL(c.id)}">${cardArt(c)}<div><span class="duel-ovr">${c.ovr} OVR · ${c.position}</span><h2>${esc(c.name)}</h2><small>${esc(c.series)}</small></div></a>`;
  }
  async function draw() {
    const ticket=++sequence, rightId=$('#right').value;
    updateQuery({left:left.id,right:rightId,diff:onlyDiff?'1':''});
    if(!rightId) {$('#match').innerHTML=`<div class="message"><h2>暂时没有同档球员</h2><p>当前收录中只有这一张 ${positions[left.position]} · ${left.ovr} OVR 卡。可以更换基准球员。</p></div>`;return}
    const [a,b]=await Promise.all([loadCard(left.id),loadCard(rightId)]);
    if(ticket!==sequence)return;
    const rows=compareRows(a,b,attributes[a.position==='GK'?'goalkeeper':'outfield']);
    const known=rows.filter(r=>r.delta!==null);
    const shown=onlyDiff?known.filter(r=>r.delta!==0):rows;
    $('#match').innerHTML=`<div class="duel">${summary(a)}<b class="vs">VS</b>${summary(b)}</div>
    <div class="section-title"><h2>六维对照</h2><label class="checkbox"><input type="checkbox" id="diff" ${onlyDiff?'checked':''}>只看差异</label></div>
    ${known.length<rows.length?'<p class="notice">部分属性待补录，仅在双方都有数值时计算差值。</p>':''}
    <table class="comparison"><thead><tr><th scope="col">属性</th><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th><th scope="col">差值¹</th></tr></thead><tbody>
    ${shown.map(r=>`<tr><th scope="row">${r.label}</th><td class="${r.delta<0?'superior':''}">${r.a??'—'}</td><td class="${r.delta>0?'superior':''}">${r.b??'—'}</td><td>${r.delta===null?'—':r.delta>0?'+'+r.delta:r.delta}</td></tr>`).join('') || '<tr><td colspan="4">没有可显示的差异</td></tr>'}
    </tbody></table><p class="source">¹ 差值为对比球员减去基准球员。点击上方卡片可查看资料来源。</p>`;
    $('#diff').onchange=e=>{onlyDiff=e.target.checked;draw().catch(reportError)};
  }
  $('#left').onchange=e=>{left=cards.find(c=>c.id===e.target.value);setRight();$('#notice').textContent='';draw().catch(reportError)};
  $('#right').onchange=()=>{$('#notice').textContent='';draw().catch(reportError)};
  await draw();
}
start().catch(reportError);
