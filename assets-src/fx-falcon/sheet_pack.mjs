// SCRATCH, FOR A SHEET (committed packs are the sheets builder's alone: this writes into the WORKING TREE of a
// scratch that is never pushed and never committed): the Storm Falcons' one frame, cut and sized BY THE
// PACKER'S OWN HANDS (pipeline/art/pack.mjs, readPart, buildPart, at the pack's own px a L), laid as ONE SHEET
// MORE of the common pack, so that the game's own built page draws the look before the sheets builder has
// packed the part. Every frame the pack holds already stays where it is, byte for byte.
//
//   node assets-src/fx-falcon/sheet_pack.mjs          lays public/assets/common/common-falcon.webp and names it in pack.json
//   node assets-src/fx-falcon/sheet_pack.mjs --undo   the pack as git holds it, the sheet removed
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildPart, readPart } from '../../pipeline/art/pack.mjs';
import { blank, place } from '../../pipeline/art/lib/image.mjs';
import { encodeWebp } from '../../pipeline/art/lib/webp.mjs';

const PART = 'fx-falcon';
const DIR = join(ROOT, 'public/assets/common');
const SHEET = 'common-falcon.webp';
const PAD = 2; // clear px about the frame on its sheet
const round = (n) => Math.round(n * 1e6) / 1e6;

if (process.argv.includes('--undo')) {
  execFileSync('git', ['checkout', '--', 'public/assets/common/pack.json'], { cwd: ROOT });
  rmSync(join(DIR, SHEET), { force: true });
  console.log('falcon pack: undone');
  process.exit(0);
}
const json = JSON.parse(readFileSync(join(DIR, 'pack.json'), 'utf8'));
if (json.parts[PART] || existsSync(join(DIR, SHEET))) { console.error(`falcon pack: the pack holds ${PART} already`); process.exit(1); }
const read = readPart(join(ROOT, 'assets-src', PART));
if (read.faults.length) { console.error(read.faults.join('\n')); process.exit(1); }
const part = read.part;
const built = buildPart(part, json.pxPerL);
const index = json.sheets.length;
for (const f of built.frames) {
  const sheet = blank(f.img.width + 2 * PAD, f.img.height + 2 * PAD);
  place(sheet, f.img, PAD, PAD, PAD);
  const bytes = encodeWebp(sheet);
  writeFileSync(join(DIR, SHEET), bytes);
  json.sheets.push({ file: SHEET, width: sheet.width, height: sheet.height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  json.frames[f.key] = { sheet: index, x: PAD, y: PAD, w: f.img.width, h: f.img.height, wL: round(f.wL), hL: round(f.hL), ax: round(f.ax), ay: round(f.ay), from: f.from };
  console.log(`falcon pack: ${f.key} ${f.img.width} by ${f.img.height} px, ${round(f.wL)} by ${round(f.hL)} L, anchor ${round(f.ax)}, ${round(f.ay)}; ${built.pxPerL} px a L`);
}
json.parts[PART] = { sizeL: round(part.sizeL), ...(part.unitL ? { unitL: round(part.unitL), setting: part.setting } : {}), pxPerL: round(built.pxPerL), ...(part.closerBy ? { closer: part.closerBy } : {}) };
writeFileSync(join(DIR, 'pack.json'), JSON.stringify(json, null, 1) + '\n');
