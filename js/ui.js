export const $ = selector => document.querySelector(selector);
document.querySelector('.about-link')?.addEventListener('click', () => {
  document.querySelector('#sources').open = true;
});
export function esc(value) {
  const chars = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  return String(value).replace(/[&<>"']/g, char=>chars[char]);
}
export function option(value,label=value) {
  return '<option value="'+esc(value)+'">'+esc(label)+'</option>';
}
export const detailURL = id => './player.html?id=' + encodeURIComponent(id);
export const compareURL = (left,right) => './compare.html?' + new URLSearchParams(right ? {left,right} : {left});
export function reportError(error) {
  console.error(error);
  $('#app').innerHTML = '<section class="panel message"><h1>暂时无法载入资料</h1><p>请刷新页面重试，或返回球员库。</p><a class="button" href="./">返回球员库</a></section>';
}
export function cardArt(card, cls='') {
  return '<img class="card-art '+cls+'" src="'+esc(card.image)+'" alt="'+esc(card.name+'球员卡')+'" decoding="async">';
}
export function positionBadge(pos) {
  return '<span class="pos '+(pos==='GK'?'keeper':['ST','CF','LW','RW'].includes(pos)?'attack':['CB','LB','RB','RWB','LWB'].includes(pos)?'defense':'mid')+'">'+esc(pos)+'</span>';
}
export function updateQuery(values) {
  const url = new URL(location.href);
  url.search = '';
  for (const [key,value] of Object.entries(values)) if(value) url.searchParams.set(key,value);
  history.replaceState(null,'',url);
}
