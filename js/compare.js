export function peers(cards, card) {
  return cards.filter(c => c.id !== card.id && c.position === card.position && c.ovr === card.ovr)
    .sort((a,b) => (b.total ?? -1) - (a.total ?? -1));
}
export function compareRows(left,right,fields) {
  return Object.entries(fields).map(([key,label])=>{
    const a = left.attributes[key] ?? null;
    const b = right.attributes[key] ?? null;
    return {label,a,b,delta:a===null || b===null ? null : b-a};
  });
}
