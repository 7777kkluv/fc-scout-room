import {groups} from './data.js';
export function normalize(value) {
  return value.normalize('NFKD').toLowerCase().replace(/ø/g,'o').replace(/[\p{M}\p{P}\s]/gu,'');
}
export function filterCards(cards, {query='',group='',position='',ovr='',series='',complete=false,order='recommended'}) {
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const result = cards.filter(c => {
    const names = normalize([c.name,c.en,...c.aliases,c.series].join(' '));
    return terms.every(term=>names.includes(term)) && (!group || groups[group]?.includes(c.position)) && (!position || c.position===position) && (!ovr || c.ovr===Number(ovr)) && (!series || c.series===series) && (!complete || c.total!==null);
  });
  return result.sort((a,b)=>{
    if (order==='name') return a.name.localeCompare(b.name,'zh-CN');
    if (order==='total') return (b.total ?? -1) - (a.total ?? -1) || b.ovr-a.ovr;
    if (order==='recommended' && (a.total===null)!==(b.total===null)) return a.total===null?1:-1;
    return b.ovr-a.ovr || (b.total ?? -1)-(a.total ?? -1) || a.name.localeCompare(b.name,'zh-CN');
  });
}
