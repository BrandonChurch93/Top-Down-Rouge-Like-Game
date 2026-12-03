// A mark of the game laid by the painter itself, read as what it adds to any floor (Q6's proof on a floor
// the game has no painted level of yet: the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 7: the
// pair shows the fill on the palest floor too, land 8).
//
//   MARKS_TICKS=out/work/marks-paint/ticks.json MARKS_ATTACK="Breaker Charge" MARKS_T=0.5 MARKS_PX=80 \
//   MARKS_OUT=/tmp/mark npx vitest run -c src/world/marks/dev/on-floor.config.ts
//
// The mark is a lane of the ride's own numbers (the attack's first capsule in ticks.json, which ticks.mjs
// reads from the rules), laid along the picture's width at the share MARKS_T of its tell. No number of the
// game is typed here. The painter's parts are read as true shapes (tests/world/marks/raster.ts), nine places
// a pixel, in the order they were laid, each over what lies under it. For every pixel the tool writes what
// the mark lets through of the floor (one share) and what it adds (three channels): `<out>.bin`, float32,
// four a pixel, with `<out>.json` for the size. `on-floor.py` lays that on a floor picture.
// MARKS_LOOK=plan paints the plan's words instead of the approved look.
import { writeFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import type { AnyShape } from '../../../sim/contract/index';
import { inPart, recorder } from '../../../../tests/world/marks/raster';
import { edgeLook, paintLook, paintNumbers } from '../numbers';
import { paintDanger } from '../paint';

const SAMPLES = 3;

it('lays one mark and writes what it adds to a floor', () => {
  const env = process.env;
  const ticks = JSON.parse(readFileSync(env.MARKS_TICKS ?? 'out/work/marks-paint/ticks.json', 'utf8')) as { attacks: { attack: string; first: { shape: AnyShape }[] }[] };
  const name = env.MARKS_ATTACK ?? 'Breaker Charge';
  // A reader of Hazard.shape takes AnyShape: a capsule's two ends and radius, or a box's half vector (half
  // its long side) and half width, give the lane measured; any other shape is no lane.
  const laid = ticks.attacks.find((a) => a.attack === name)?.first[0]?.shape;
  const shape = laid?.kind === 'capsule' ? { len: Math.hypot(laid.x1 - laid.x0, laid.y1 - laid.y0), r: laid.r }
    : laid?.kind === 'box' ? { len: Math.hypot(laid.hx, laid.hy) * 2, r: laid.w } : null;
  if (!shape) throw new Error(`ticks.json holds no capsule and no box of "${name}"`);
  const t = Number(env.MARKS_T ?? '0.5');
  const px = Number(env.MARKS_PX ?? '80');
  const out = env.MARKS_OUT ?? '/tmp/mark';
  paintLook(env.MARKS_LOOK === 'plan' ? 'plan' : 'approved');
  edgeLook(env.MARKS_EDGE === 'approved' ? 'approved' : 'plan');
  const n = paintNumbers();
  const len = shape.len;
  const grown = shape.r + n.outsetL;
  // One point of the screen is one pixel here, as at the wide window.
  const { sink, parts } = recorder(1 / px);
  paintDanger({ kind: 'lane', x: 0, y: 0, x2: len, y2: 0, r: shape.r, square: n.squareLanes }, t, false, sink);
  const room = grown;
  const w = Math.ceil((len + (grown + room) * 2) * px);
  const h = Math.ceil((grown + room) * 2 * px);
  const data = new Float32Array(w * h * 4);
  const rgb = parts.map((p) => [((p.colour >> 16) & 255) / 255, ((p.colour >> 8) & 255) / 255, (p.colour & 255) / 255] as const);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let through = 0;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const x = (i + (sx + 0.5) / SAMPLES) / px - grown - room;
          const y = (j + (sy + 0.5) / SAMPLES) / px - grown - room;
          let T = 1;
          let R = 0;
          let G = 0;
          let B = 0;
          for (let k = 0; k < parts.length; k++) {
            const p = parts[k]!;
            if (!inPart(p, x, y)) continue;
            const c = rgb[k]!;
            T *= 1 - p.alpha;
            R = R * (1 - p.alpha) + c[0] * p.alpha;
            G = G * (1 - p.alpha) + c[1] * p.alpha;
            B = B * (1 - p.alpha) + c[2] * p.alpha;
          }
          through += T;
          r += R;
          g += G;
          b += B;
        }
      }
      const at = (j * w + i) * 4;
      const each = SAMPLES * SAMPLES;
      data[at] = through / each;
      data[at + 1] = r / each;
      data[at + 2] = g / each;
      data[at + 3] = b / each;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.from(data.buffer));
  writeFileSync(`${out}.json`, JSON.stringify({ w, h, px, attack: name, t, look: paintLook(), edge: edgeLook(), lengthL: len, radiusL: shape.r, parts: parts.length }));
  paintLook('approved');
  edgeLook('plan');
}, 120000);
