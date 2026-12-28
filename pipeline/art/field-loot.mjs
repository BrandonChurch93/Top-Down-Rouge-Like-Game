// Refresh the stock common part from LA1's painted sources. Append just that
// part to a shipped common pack without moving weapon groups or mount sheets.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildAll, ROOT } from './pack.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const src = join(ROOT, 'assets-src');
const source = join(src, 'props-la1');
const part = 'field-loot', dir = join(src, part);
const { size, anchor, frames } = read(join(source, 'part.json'));
const { things } = read(join(ROOT, 'src/world/floors/things.json'));
const rewards = things.filter(t => t.kind !== 'prop').flatMap(t => t.open ? [t.frame, t.open] : [t.frame]);
const cuts = frames.filter(f => rewards.includes('props-la1/' + f.name));
if (cuts.length !== rewards.length) throw Error('Missing reward cuts');
for (const file of new Set(cuts.flatMap(f => [f.file, f.from]))) {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  copyFileSync(join(source, file), join(dir, file));
}
const definition = { part, pack: 'common', size, anchor, frames: cuts };
writeFileSync(join(dir, 'part.json'), JSON.stringify(definition, null, 2) + '\n');
const passed = readdirSync(src).filter(n => n !== part).map(part => ({ part }));
const { packs, faults } = buildAll({ src, passed, shared: {} });
if (faults.length) throw Error(faults.join('\n'));
const { files, json } = packs.get('common');
if (json.sheets.length !== 1) throw Error('Expected a single reward sheet');

const out = join(ROOT, 'public/assets/common');
const path = join(out, 'pack.json');
const common = read(path);
const file = part + '.webp';
const old = common.sheets.findIndex(s => s.file === file);
const sheet = old < 0 ? common.sheets.length : old;
for (const key of Object.keys(json.frames)) {
  if (common.frames[key] && common.frames[key].sheet !== sheet) throw Error('Loot already integrated by the full packer');
  common.frames[key] = { ...json.frames[key], sheet };
}
for (const table of ['parts', 'sources', 'originals']) Object.assign(common[table], json[table]);
const [atlas] = json.sheets;
common.sheets[sheet] = { ...atlas, file };
common.memoryBytes = common.sheets.reduce((sum, s) => sum + 4 * s.width * s.height, 0);
writeFileSync(join(out, file), files.get(atlas.file));
writeFileSync(path, JSON.stringify(common, null, 1) + '\n');
console.log(cuts.length, 'reward frames;', atlas.bytes, 'bytes;', json.memoryBytes, 'decoded');
