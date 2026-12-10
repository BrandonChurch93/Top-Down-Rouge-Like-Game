// THE CLOSER CUT OF THE BRIGAND CROSSBOWMAN AND THE WARHORN HERALD, BUILT IN A SCRATCH (the lead's order of Dec 6,
// 2026, 6:54 PM MT: "the two regulars at the closer cut, red first where it can be"). Both parts say the word
// `size.closer` (tests/world/rider/closer-regulars.test.ts) and both wait by a row of the sheets builder's
// pipeline/art/held.json (`closer_waits`), which is his file and is not written here. This tool packs the tree as
// it stands WITH THOSE TWO ROWS LEFT OUT, by the packer's own code (pipeline/art/pack.mjs, buildAll), into a scratch:
//   node assets-src/body-la1-brigand-crossbowman/closer-pack.mjs --out out/work/bodies-q4/closer
//     <out>/root/          a root of links to assets-src/, config/ and src/, with its own pipeline/art/held.json
//                          (the game's, less the two rows): what the packer reads in the place of the repo's root
//     <out>/assets/<pack>/ the pack that holds the two parts, as the packer writes it
//     <out>/dist/          the built page (dist/) by links, with that one pack in the place of the game's: what
//                          closer-stills.mjs serves, so the game's own page draws the closer cut
//     <out>/closer-pack.json  what was measured
// IT STOPS unless: a row waits for at least one of the two; the packer says no fault; every other pack it builds is
// the game's own byte for byte (its pack.json's sha256); in the pack of the two every sheet that is not of the two
// parts' groups is the game's own byte for byte; the built page's pack is the game's (public/assets/).
// Nothing of public/assets/, of dist/ or of pipeline/ is written. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { args, at } from '../../tools/lib.mjs';
import { buildAll } from '../../pipeline/art/pack.mjs';

const a = args();
const TWO = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald'];
if (typeof a.out !== 'string') { console.error('closer-pack: --out <dir> is needed'); process.exit(1); }
const stop = (why) => { console.error(`closer-pack: STOPPED: ${why}`); process.exit(1); };
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const out = at(a.out);

// the scratch root
const held = JSON.parse(fs.readFileSync(at('pipeline/art/held.json'), 'utf8'));
const waiting = (held.closer_waits ?? []).filter((r) => TWO.includes(r.part)).map((r) => r.part);
if (!waiting.length) stop('no row of closer_waits names one of the two: the game\'s own pack cuts them closer already');
const root = path.join(out, 'root');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(path.join(root, 'pipeline/art'), { recursive: true });
for (const dir of ['assets-src', 'config', 'src']) fs.symlinkSync(at(dir), path.join(root, dir));
fs.writeFileSync(path.join(root, 'pipeline/art/held.json'), JSON.stringify({ ...held, closer_waits: held.closer_waits.filter((r) => !TWO.includes(r.part)) }, null, 2) + '\n');

// the packer's own packing
const r = buildAll({ src: path.join(root, 'assets-src'), root });
if (r.faults.length) stop(`the packer says: ${r.faults.join('; ')}`);
const game = (pack) => JSON.parse(fs.readFileSync(at(`public/assets/${pack}/pack.json`), 'utf8'));
let name = null;
for (const [pack, { json }] of r.packs) if (TWO.some((p) => p in json.parts)) name = pack;
if (name === null) stop('no pack holds the two parts');
for (const [pack, { files }] of r.packs) {
  if (pack === name) continue;
  if (sha(files.get('pack.json')) !== sha(fs.readFileSync(at(`public/assets/${pack}/pack.json`)))) stop(`the pack ${pack}, which holds neither part, is not the game's own: the tree's sources are not what public/assets/ was packed from`);
}
const built = r.packs.get(name), now = built.json, was = game(name);
const mine = (json) => new Set(TWO.flatMap((p) => json.groups?.[p]?.sheets ?? []));
const a0 = was.sheets.filter((_, i) => !mine(was).has(i)).map((s) => s.sha256), a1 = now.sheets.filter((_, i) => !mine(now).has(i)).map((s) => s.sha256);
if (a0.length !== a1.length || a0.some((s, i) => s !== a1[i])) stop(`in ${name} a sheet that is not of the two parts differs from the game's`);
const distPack = at(`dist/assets/${name}/pack.json`);
if (!fs.existsSync(distPack)) stop('dist/ is not built. Run: npm run build');
if (sha(fs.readFileSync(distPack)) !== sha(fs.readFileSync(at(`public/assets/${name}/pack.json`)))) stop('the built page\'s pack is not the game\'s (public/assets/): build again');

// the pack, written
const dir = path.join(out, 'assets', name);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
for (const [file, bytes] of built.files) fs.writeFileSync(path.join(dir, file), bytes);

// the built page by links, the one pack in the place of the game's
const dist = path.join(out, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
for (const n of fs.readdirSync(at('dist'))) if (n !== 'assets') fs.symlinkSync(at(`dist/${n}`), path.join(dist, n));
for (const n of fs.readdirSync(at('dist/assets'))) fs.symlinkSync(n === name ? dir : at(`dist/assets/${n}`), path.join(dist, 'assets', n));

// what was measured
const part = (json, p) => {
  const g = json.groups[p];
  const frames = Object.entries(json.frames).filter(([, f]) => g.sheets.includes(f.sheet));
  return { pxPerL: json.parts[p].pxPerL, closer: json.parts[p].closer ?? null, frames: frames.length, memoryBytes: g.memoryBytes, sheets: g.sheets.map((i) => ({ width: json.sheets[i].width, height: json.sheets[i].height, bytes: json.sheets[i].bytes })) };
};
const record = {
  pack: name, waited: waiting, packPxPerL: now.pxPerL,
  parts: Object.fromEntries(TWO.map((p) => [p, { game: part(was, p), closer: part(now, p) }])),
  memoryBytes: { game: was.memoryBytes, closer: now.memoryBytes, more: now.memoryBytes - was.memoryBytes },
  fileBytes: { game: was.sheets.reduce((n, s) => n + s.bytes, 0), closer: now.sheets.reduce((n, s) => n + s.bytes, 0) },
  otherSheetsTheSame: a0.length, otherPacksTheSame: [...r.packs.keys()].filter((p) => p !== name),
  packJsonSha256: { game: sha(fs.readFileSync(at(`public/assets/${name}/pack.json`))), closer: sha(built.files.get('pack.json')) },
};
fs.writeFileSync(path.join(out, 'closer-pack.json'), JSON.stringify(record, null, 1) + '\n');
for (const p of TWO) {
  const { game: g, closer: c } = record.parts[p];
  console.log(`closer-pack: ${p}: ${g.pxPerL} px a L (${g.sheets.map((s) => `${s.width}x${s.height}`).join(', ')}; ${g.memoryBytes} B loaded) -> ${c.pxPerL} px a L, closer ${c.closer} (${c.sheets.map((s) => `${s.width}x${s.height}`).join(', ')}; ${c.memoryBytes} B loaded); ${c.frames} frames`);
}
console.log(`closer-pack: ${name}: ${record.memoryBytes.more} B more loaded (${was.memoryBytes} -> ${now.memoryBytes}); ${a0.length} other sheets and the packs ${record.otherPacksTheSame.join(', ')} are the game's own; written to ${path.relative(at('.'), out)}/`);
