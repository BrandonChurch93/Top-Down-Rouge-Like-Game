// A private pack under out/ that also holds parts the game's packer passes by today (pipeline/art/held.json,
// "passed": a part waits there for the lead's word, its frames in no pack of the game), so that still.mjs can show
// such a body at play before it is packed:
//   node src/world/bodies/big/dev/pack-passed.mjs out/work/giants/x/pack body-la1-fox-plunder-rider,body-la1-powder-badger
//   node src/world/bodies/big/dev/still.mjs ... --pack kept --out out/work/giants/x
// It is the game's own packer (pipeline/art/pack.mjs: buildAll, writeAll) over assets-src/, PNG sheets, handed the
// file's list of parts passed by less the parts named. It writes under out/ alone (git ignores it): nothing of the
// tree, no pack of the game, no list. A sheet made of such a pack says so.
import { join, relative, resolve } from 'node:path';
import { ROOT, buildAll, passedOf, writeAll } from '../../../../../pipeline/art/pack.mjs';

const [outArg, partsArg] = process.argv.slice(2);
const out = resolve(ROOT, outArg ?? '');
const rel = relative(ROOT, out).split('\\').join('/');
if (!outArg || !partsArg || !rel.startsWith('out/')) { console.error('pack-passed: <a folder under out/> <part,part>'); process.exit(2); }
const named = partsArg.split(',').filter(Boolean);
const all = passedOf(ROOT);
for (const p of named) if (!all.some((r) => r.part === p)) { console.error(`pack-passed: ${p} is not passed by in pipeline/art/held.json`); process.exit(2); }
const r = buildAll({ src: join(ROOT, 'assets-src'), format: 'png', passed: all.filter((x) => !named.includes(x.part)) });
if (r.faults.length) { for (const f of r.faults) console.error(`pack-passed: ${f}`); process.exit(1); }
writeAll(out, r.packs);
console.log(`pack-passed: ${rel}: the file passes by ${all.length} parts, this pack ${all.length - named.length}; packed beside the game's: ${named.join(', ')}`);
for (const [name, { json }] of r.packs) console.log(`pack-passed: ${name}: ${Object.keys(json.frames).length} frames, ${json.sheets.length} sheets, ${json.memoryBytes} bytes of picture memory once loaded`);
