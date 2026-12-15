#!/usr/bin/env node
// THE CLOUD'S OWN PUFFS AS THE PACK WILL HOLD THEM, FOR THE DEV PAGE'S SCRATCH (the keeper's row O3531; the take of Dec 13, 2026, original/t1_puff.png, by the
// lead's pr269 of 2:42 AM MT). `public/assets/` is the sheets builder's alone and holds no puff until he packs; a sheet of the look is owed before that. So:
// this runs the pack's OWN script on this one part (pipeline/art/pack.mjs: readPart, then buildPart at the sharpest view, as
// tests/world/effects/dust-cloud.test.ts reads its frames) and writes ONLY under --out, which must lie in the clone's ignored `out/` folder:
//   one PNG a frame whose name begins with --frames (default `puff-`), pixel for pixel what the pack would lay on a sheet of `common`, and
//   index.json for `node src/world/effects/dev/still.mjs --packed public/assets --scratchpieces <out>:common:fx-steel`
//   (pieces: name, file, size, root_share, wL, hL: the page lists each as the frame `fx-steel/<name>` of the COPY of the pack it makes, in no pack of the game).
// It prints, a frame: its size in the pack's pixels and its bytes once loaded (width x height x 4), and their sum: what the sheets builder asks with the head.
// Nothing of the tree is written; public/assets is neither read nor touched; nothing is fetched and no browser is started.
//   node assets-src/fx-steel/puff_scratch.mjs --out out/work/puff-take/scratch
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, buildPart, readPart, sharpest } from '../../pipeline/art/pack.mjs';
import { encodePng } from '../../pipeline/art/lib/png.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const word = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const outWord = word('--out', null);
const begins = word('--frames', 'puff-');
if (!outWord) { console.error('puff_scratch: --out <a folder under out/> is wanted'); process.exit(2); }
const out = resolve(ROOT, outWord);
if (!(out + sep).startsWith(join(ROOT, 'out') + sep)) { console.error(`puff_scratch: ${outWord} does not lie under the clone's out/ folder: nothing written`); process.exit(2); }

const read = readPart(HERE);
if (read.faults.length) { console.error(`puff_scratch: the part reads with faults: ${read.faults.join('; ')}`); process.exit(1); }
const built = buildPart(read.part, sharpest().pxPerL);
for (const w of built.warnings) console.log(`puff_scratch: NOTE ${w}`);
const mine = built.frames.filter((f) => f.key.split('/')[1].startsWith(begins));
if (mine.length === 0) { console.error(`puff_scratch: the part names no frame that begins with ${begins}: nothing written`); process.exit(1); }
mkdirSync(out, { recursive: true });
const pieces = [];
let sum = 0;
for (const f of mine) {
  const name = f.key.split('/')[1];
  const file = `${name}.png`;
  writeFileSync(join(out, file), encodePng(f.img));
  const bytes = f.img.width * f.img.height * 4;
  sum += bytes;
  pieces.push({ name, file, size: [f.img.width, f.img.height], root_share: [f.ax, f.ay], wL: f.wL, hL: f.hL });
  console.log(`puff_scratch: ${f.key}: ${f.img.width} x ${f.img.height} px in the pack (${bytes} B once loaded), ${f.wL.toFixed(4)} x ${f.hL.toFixed(4)} L, anchor ${f.ax.toFixed(4)}, ${f.ay.toFixed(4)}`);
}
writeFileSync(join(out, 'index.json'), `${JSON.stringify({ made_by: 'assets-src/fx-steel/puff_scratch.mjs', pack_px_per_L: built.pxPerL, pieces }, null, 2)}\n`);
console.log(`puff_scratch: ${mine.length} frames, ${sum} B once loaded in all, at ${built.pxPerL} px a L of the pack's cut; written under ${relative(ROOT, out)}`);
