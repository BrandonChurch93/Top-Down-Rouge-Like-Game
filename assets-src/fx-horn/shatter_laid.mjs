// THE SHATTER'S BURST AS THE PAINTER LAYS IT, written out for shatter_look.py (O2489; no still of the game: the
// scene's item is on no tree of mine until the scene's head is main). The look's own painter
// (src/world/effects/maelstrom.ts, iceShatter) is handed the item as the scene builder's mail of Dec 9, 2026,
// 9:13 PM MT says it (a circle of no size, state 'shatter', `t` the share of its life) at the shares asked,
// with the frames as the pack's own script makes them of assets-src/fx-horn, and every picture it lays is
// written down as laid. Nothing is typed here that the painter decides.
//   node assets-src/fx-horn/shatter_laid.mjs --out <file.json> [--shares 0,0.1,...] [--id -1024]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildPart, readPart, sharpest } from '../../pipeline/art/pack.mjs';
import { openTs } from '../../tools/load-ts.mjs';

const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const out = arg('out');
if (!out) throw new Error('--out <file.json>');
const shares = String(arg('shares', '0,0.1,0.2,0.35,0.5,0.7,0.9')).split(',').map(Number);
const id = Number(arg('id', '-1024'));
const read = readPart(join(ROOT, 'assets-src', 'fx-horn'));
if (read.faults.length) throw new Error(read.faults.join('; '));
const frames = new Map(buildPart(read.part, sharpest().pxPerL).frames.map((f) => [f.key, f]));
const ts = await openTs();
try {
  const { iceShatter, MAELSTROM_LOOK, MAELSTROM_SHATTER } = await ts.load('src/world/effects/maelstrom.ts');
  const { proseNumber } = await ts.load('src/data/index.ts');
  const iconL = proseNumber('status_icon_L');
  const painter = iceShatter((name) => frames.get(name) ?? null, () => ({ blood: true, brightness: 1 }), iconL);
  const steps = shares.map((t) => {
    const laid = [];
    painter({ kind: 'shape', id, x: 0, y: 0, x2: -1.5, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: MAELSTROM_LOOK, form: 'fusion', t, value: 0, shape: 'circle', state: MAELSTROM_SHATTER, stateSince: 0 }, {
      now: 0,
      add: () => { throw new Error('an effect lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }),
    });
    return { t, laid };
  });
  writeFileSync(out, JSON.stringify({ iconL, id, frames: Object.fromEntries([...frames].map(([k, f]) => [k, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay }])), steps }, null, 1));
  console.log(`${out}: ${steps.map((s) => `${s.t}:${s.laid.length}`).join(' ')}`);
} finally { await ts.close(); }
