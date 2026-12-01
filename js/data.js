export const positions = {ST:'前锋',CF:'影锋',LW:'左边锋',RW:'右边锋',CAM:'前腰',CM:'中前卫',CDM:'后腰',LM:'左前卫',RM:'右前卫',LB:'左后卫',RB:'右后卫',CB:'中后卫',LWB:'左翼卫',RWB:'右翼卫',GK:'门将'};
export const groups = {前场:['ST','CF','LW','RW'],中场:['CM','CAM','CDM','LM','RM'],后场:['CB','LB','RB','LWB','RWB'],门将:['GK']};
async function readJSON(path) {
  const response = await fetch(new URL('../data/' + path, import.meta.url));
  if (!response.ok) throw Error('资料读取失败');
  return response.json();
}
export const loadCatalog = () => readJSON('catalog.json');
export const loadCard = id => readJSON('cards/' + encodeURIComponent(id) + '.json');
