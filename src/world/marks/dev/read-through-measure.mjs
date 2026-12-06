// THE MEASURE BEHIND THE FLOOR of the judge's second count (read-through.mjs; the report, MARKS 54), a dev
// tool of the marks' painter. It reads pictures and says figures; it writes nothing.
//   node src/world/marks/dev/read-through-measure.mjs --heap <folder of the effects painter's eight cuts>
// The folder holds, for `wide` and `phoneUpright`, <window>-on.png, -off.png, -onBare.png, -offBare.png (his
// assets-src/fx-keg/proof/for-marks/ of agent/world-effects fc046bb7, named short).
//  A. HIS HEAP AS DRAWN (the Dead Fuse's puffs at peak 0.6): the share and the longest unread run.
//  B. HIS HEAP MADE WEAKER AND STRONGER, A MODEL: every pixel of `on` moved from `off` by k times what the
//     heap moved it by, k the peak asked over the peak drawn. One layer of paint over a floor moves a pixel
//     in a straight line with its strength; several layers over each other do not quite, so the figures of
//     B are a model and are said beside his own count at 0.8 where he made one.
//  C. THE JUDGE'S OWN PAIRS (src/world/marks/dev/screens.json), nothing over them, and under a FLAT veil of
//     the heap's colour as drawn (the middle colour of the hundredth of the floor's pixels the heap moved
//     most) at a strength: where a pair stops being read on each land's palette.
//  D. EVERY PALETTE of the plan's table: the ratio of its dark rim against its bright line, with nothing
//     over them: a palette under the plan's ratio could never be read by this count.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lawOf, luminance, paletteOf, ratioOf } from '../../../../tools/lib/mark-floor.mjs';
import { decodePng } from '../../../../tools/lib/png.mjs';
import { howOf, MARK_FLOOR } from '../../../../tools/mark-floor.mjs';
import { readThroughOf } from './read-through.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args[i + 1]; };
const law = lawOf(readFileSync(join(root, MARK_FLOOR.plan), 'utf8'));
const tables = JSON.parse(readFileSync(join(root, MARK_FLOOR.tables), 'utf8'));
const palette = paletteOf(tables, 'default');
const how = { rim: palette.rim, bright: palette.bright, law };
const pc = (v) => (v * 100).toFixed(1);
const pic = (file) => decodePng(readFileSync(file));
/** The peak his heap was drawn at (his for-marks.json: "the build at peak 0.6"). */
const DRAWN = Number(arg('drawn') ?? 0.6);

const scaled = (on, off, k) => {
  const data = Uint8Array.from(off.data);
  for (let i = 0; i < data.length; i++) if (i % 4 !== 3) data[i] = Math.max(0, Math.min(255, Math.round(off.data[i] + (on.data[i] - off.data[i]) * k)));
  return { width: off.width, height: off.height, data };
};
const veiled = (p, colour, strength) => {
  const data = Uint8Array.from(p.data);
  for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 3; k++) data[i + k] = Math.round(p.data[i + k] * (1 - strength) + colour[k] * strength);
  return { width: p.width, height: p.height, data };
};

let heapColour = [128, 128, 128];
const folder = arg('heap');
if (folder) {
  for (const window of ['wide', 'phoneUpright']) {
    const [on, off, onBare, offBare] = ['on', 'off', 'onBare', 'offBare'].map((n) => pic(join(folder, `${window}-${n}.png`)));
    const a = readThroughOf(on, off, offBare, how);
    console.log(`A ${window}: the heap as drawn (peak ${DRAWN}): ${a.read} of ${a.pairs} pairs, share ${pc(a.share)}, longest unread run ${pc(a.run)}`);
    const row = [];
    for (let p = 0.3; p < 1.001; p += 0.05) {
      const r = readThroughOf(scaled(on, off, p / DRAWN), off, offBare, how);
      row.push(`${p.toFixed(2)}: ${pc(r.share)} / ${pc(r.run)}`);
    }
    console.log(`B ${window}: the model, peak: share / longest run:  ${row.join('   ')}`);
    // The heap's colour as drawn: the middle colour of the hundredth of the floor's pixels it moved most.
    const moved = [];
    for (let i = 0; i < onBare.data.length; i += 4) {
      const d = Math.abs(onBare.data[i] - offBare.data[i]) + Math.abs(onBare.data[i + 1] - offBare.data[i + 1]) + Math.abs(onBare.data[i + 2] - offBare.data[i + 2]);
      if (d > 0) moved.push([d, i]);
    }
    moved.sort((x, y) => y[0] - x[0]);
    const top = moved.slice(0, Math.max(1, Math.floor(moved.length / 100)));
    const mid = (k) => top.map(([, i]) => onBare.data[i + k]).sort((x, y) => x - y)[Math.floor(top.length / 2)];
    heapColour = [mid(0), mid(1), mid(2)];
    console.log(`  ${window}: the heap's colour as drawn, the middle of the ${top.length} pixels it moved most: ${heapColour.join(', ')}`);
  }
}

const screens = JSON.parse(readFileSync(join(root, 'src/world/marks/dev/screens.json'), 'utf8')).screens;
for (const s of screens) {
  const h = howOf(root, s);
  const off = pic(join(root, s.marked));
  const bare = pic(join(root, s.bare));
  const none = readThroughOf(off, off, bare, h);
  const row = [];
  for (let v = 0.1; v < 0.951; v += 0.1) row.push(`${v.toFixed(1)}: ${pc(readThroughOf(veiled(off, heapColour, v), off, bare, h).share)}`);
  console.log(`C ${s.land}: nothing over it: ${none.read} of ${none.pairs} pairs, share ${pc(none.share)}; under a flat veil of ${heapColour.join(', ')} at a strength: share:  ${row.join('   ')}`);
}

const found = tables.tables.find((t) => /^Palette \(`danger_mark_palette`\)/.test(t.header?.[0] ?? ''));
const names = found.rows.map((r) => /^`([^`]+)`/.exec(String(r[0]))?.[1]).filter(Boolean);
for (const name of names) {
  const p = paletteOf(tables, name);
  console.log(`D palette ${name}: dark rim against bright line ${ratioOf(luminance(...p.rim), luminance(...p.bright)).toFixed(2)}:1 (the plan's ratio ${law.least}:1)`);
}
