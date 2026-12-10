// SCRATCH, FOR A SHEET (committed packs are the sheets builder's alone: this writes into the WORKING TREE of a
// scratch that is never pushed and never committed): the Storm Falcons' one frame, cut and sized BY THE
// PACKER'S OWN HANDS (pipeline/art/pack.mjs, readPart, buildPart, at the pack's own px a L), laid as ONE SHEET
// MORE of the common pack, so that the game's own built page draws the look before the sheets builder has
// packed the part. Every frame the pack holds already stays where it is, byte for byte.
//
//   node assets-src/fx-falcon/sheet_pack.mjs          lays public/assets/common/common-scratch-<part>-<frame>.webp, a sheet a frame, and names them in pack.json
//   node assets-src/fx-falcon/sheet_pack.mjs --undo   the pack as git holds it, the sheet removed
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildPart, readPart } from '../../pipeline/art/pack.mjs';
import { blank, place } from '../../pipeline/art/lib/image.mjs';
import { encodeWebp } from '../../pipeline/art/lib/webp.mjs';

// REV 2: the look's three parts, one sheet a frame (common-scratch-<part>-<frame>.webp).
// --parts <a,b> lays other parts by the same hands (the Iron Snares' sheet: --parts fx-snare,fx-maw).
const partsAt = process.argv.indexOf('--parts');
const PARTS = partsAt < 0 ? ['fx-falcon', 'fx-eagle', 'fx-eaglebolt'] : process.argv[partsAt + 1].split(',');
// --add <part>:<frame,frame> lays NEW frames of a part the pack holds already (the Frostfire Maelstrom's ice, two
// more frames of the Frost Horn's part: --parts fx-horn --add fx-horn:front-a,front-b); the part's own row and the
// frames the pack holds of it stay as they are.
const addAt = process.argv.indexOf('--add');
const ADD = new Map(addAt < 0 ? [] : process.argv[addAt + 1].split(';').map((w) => { const [part, names] = w.split(':'); return [part, names.split(',')]; }));
const DIR = join(ROOT, 'public/assets/common');
const sheetOf = (key) => `common-scratch-${key.replace('/', '-')}.webp`;
const PAD = 2; // clear px about the frame on its sheet
const round = (n) => Math.round(n * 1e6) / 1e6;

if (process.argv.includes('--undo')) {
  execFileSync('git', ['checkout', '--', 'public/assets/common/pack.json'], { cwd: ROOT });
  for (const f of readdirSync(DIR)) if (f.startsWith('common-scratch-')) rmSync(join(DIR, f), { force: true });
  console.log('falcon pack: undone');
  process.exit(0);
}
// THE EDGE. The two edges of assets-src/fx-eagle are the SOFT LIGHT since the lead's pick of Dec 9, 2026, 8:56 AM MT
// (from the leaf of rev 3): no word, or --edge soft, lays them as committed. --edge band lays in their place the
// band of rev 2 that he set aside (out/work/falcon/edge-band/, made by `python3 assets-src/fx-eagle/cut.py --band`),
// --edge none lays neither: so that the leaf of rev 3 can be made again.
const EDGES = ['rim', 'falcon-rim'];
const edgeAt = process.argv.indexOf('--edge');
const edge = edgeAt < 0 ? 'soft' : process.argv[edgeAt + 1];
if (!['band', 'soft', 'none'].includes(edge)) { console.error('falcon pack: --edge band|soft|none'); process.exit(1); }
const json = JSON.parse(readFileSync(join(DIR, 'pack.json'), 'utf8'));
for (const PART of PARTS) {
  const more = ADD.get(PART) ?? null;
  if (json.parts[PART] && !more) { console.error(`falcon pack: the pack holds ${PART} already`); process.exit(1); }
  const read = readPart(join(ROOT, 'assets-src', PART));
  if (read.faults.length) { console.error(read.faults.join('\n')); process.exit(1); }
  const part = read.part;
  if (edge === 'none') part.frames = part.frames.filter((f) => !EDGES.includes(f.name));
  if (edge === 'band') for (const f of part.frames) if (EDGES.includes(f.name)) { f.src = `../../out/work/falcon/edge-band/${f.name}.png`; if (!existsSync(join(part.dir, f.src))) { console.error(`falcon pack: no ${f.src}`); process.exit(1); } }
  const built = buildPart(part, json.pxPerL);
  for (const f of built.frames) {
    if (more) {
      if (!more.includes(f.key.slice(PART.length + 1))) continue;
      if (json.frames[f.key]) { console.error(`falcon pack: the pack holds ${f.key} already`); process.exit(1); }
    }
    const index = json.sheets.length;
    const sheet = blank(f.img.width + 2 * PAD, f.img.height + 2 * PAD);
    place(sheet, f.img, PAD, PAD, PAD);
    const bytes = encodeWebp(sheet);
    const file = sheetOf(f.key);
    if (existsSync(join(DIR, file))) { console.error(`falcon pack: ${file} is there already`); process.exit(1); }
    writeFileSync(join(DIR, file), bytes);
    json.sheets.push({ file, width: sheet.width, height: sheet.height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
    json.frames[f.key] = { sheet: index, x: PAD, y: PAD, w: f.img.width, h: f.img.height, wL: round(f.wL), hL: round(f.hL), ax: round(f.ax), ay: round(f.ay), from: f.from };
    console.log(`falcon pack: ${f.key} ${f.img.width} by ${f.img.height} px, ${round(f.wL)} by ${round(f.hL)} L, anchor ${round(f.ax)}, ${round(f.ay)}; ${built.pxPerL} px a L`);
  }
  if (!more) json.parts[PART] = { sizeL: round(part.sizeL), ...(part.unitL ? { unitL: round(part.unitL), setting: part.setting } : {}), pxPerL: round(built.pxPerL), ...(part.closerBy ? { closer: part.closerBy } : {}) };
}
writeFileSync(join(DIR, 'pack.json'), JSON.stringify(json, null, 1) + '\n');
