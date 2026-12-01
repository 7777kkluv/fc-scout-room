import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = async name => JSON.parse(await readFile(path.join(root, name), 'utf8'));
const attributes = await read('data/attributes.json');
const players = await read('data/players.json');
const playerMap = new Map(players.map(p => [p.id, p]));
if (playerMap.size !== players.length) throw Error('球员身份 ID 重复');
const positions = 'ST CF RW LW CAM CM LM RM CDM CB LB RB LWB RWB GK'.split(' ');
const ids = new Set();
const cards = [];
for (const file of (await readdir(path.join(root, 'data/cards'))).filter(f => f.endsWith('.json')).sort()) {
  const batch = await read('data/cards/' + file);
  if (!/^https:\/\//.test(batch.source) || !/^\d{4}-\d{2}-\d{2}$/.test(batch.checked)) throw Error('缺少来源或核对日期 ' + file);
  for (const card of batch.cards) {
    const player = playerMap.get(card.playerId);
    if (!player || !player.name || !player.en || !Array.isArray(player.aliases) || !/^[a-z0-9-]+$/.test(card.id) || ids.has(card.id)) throw Error('无效或重复的卡片 ' + card.id);
    if (!positions.includes(card.position) || !Number.isInteger(card.ovr) || card.ovr < 1 || !card.series) throw Error('缺少位置、版本或总评 ' + card.id);
    const fields = attributes[card.position === 'GK' ? 'goalkeeper' : 'outfield'];
    for (const [key, value] of Object.entries(card.attributes)) {
      if (!(key in fields) || (value !== null && (!Number.isInteger(value) || value < 0))) throw Error('无效属性 ' + card.id + '/' + key);
    }
    if (!/^assets\/cards\/[a-z0-9-]+\.jpg$/.test(card.image)) throw Error('无效卡面路径 ' + card.id);
    await access(path.join(root, 'site', card.image));
    ids.add(card.id);
    const values = Object.keys(fields).map(key => card.attributes[key]);
    const total = values.every(Number.isInteger) ? values.reduce((a, b) => a + b, 0) : null;
    cards.push({...card, name:player.name, en:player.en, aliases:player.aliases, total, source:batch.source, checked:batch.checked});
  }
}
const out = path.join(root, 'site/data');
await mkdir(path.join(out,'cards'), {recursive:true});
const save = (name, value) => writeFile(path.join(out,name), JSON.stringify(value) + '\n');
await Promise.all(cards.map(card => save('cards/' + card.id + '.json',card)));
const index = cards.map(({source, checked, attributes: stats, ...entry}) => entry);
await save('catalog.json', {attributes, checked:cards.map(c=>c.checked).sort().at(-1), cards:index});
console.log('已校验 ' + players.length + ' 名球员，生成 ' + cards.length + ' 张卡片，其中 ' + cards.filter(c => c.total !== null).length + ' 张拥有完整六维。');
