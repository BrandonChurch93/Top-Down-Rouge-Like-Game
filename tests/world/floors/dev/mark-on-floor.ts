// A danger mark of the game, a LANE and a RING, laid by the marks' own painter and read as what it adds to
// any floor: for land 2's ground, which the game has no painted level of yet (the lead's mail of Dec 6, 2026,
// 1:25 AM MT: "a danger mark's red (a ring and a lane, the built pieces) laid on this ground at the far view").
// It is the marks painter's own tool (src/world/marks/dev/on-floor.ts) with a ring beside its lane; nothing of
// the marks is changed and nothing is drawn here by hand.
//
//   node src/world/marks/dev/ticks.mjs            (writes out/work/marks-paint/ticks.json from the rules)
//   MOF_PX=96.44 MOF_OUT=out/work/floors/la2/mark-phoneUpright npx vitest run -c tests/world/floors/dev/mark-on-floor.config.ts
//
// THE LANE is the first laying of MOF_LANE (default "Stampede lane", the Boar Raider's) in ticks.json and THE
// RING the first laying of MOF_RING (default "Ring"): their lengths and radii are the rules' own, read from the
// ride; no number of the game is typed here. Each is laid at the share MOF_T of its tell (default a half, the
// marks' own tool's), not live, with the card alone: `paintDanger(card, t, false, sink)`; no chevron of a lane,
// no fuse, no shade. One point of the screen is one pixel (the game's pages run at a device scale of 1 in every
// window: tools/lib/game-page.mjs). The painter's parts are read as true shapes (tests/world/marks/raster.ts),
// nine places a pixel, in the order they were laid, each over what lies under it. For every pixel the tool
// writes what the mark lets through of the floor (one share) and what it adds (three channels):
// `<out>-lane.bin` and `<out>-ring.bin`, float32, four a pixel, each with a `.json` of its size and its lengths.
// assets-src/floor-la2/proof_second.py lays them on the floor. Run by vitest (the runner of TypeScript this tree
// has) and by nothing of `npm test`.
import { readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import type { AnyShape } from '../../../../src/sim/contract/index';
import { inPart, recorder, type Part } from '../../marks/raster';
import { paintNumbers } from '../../../../src/world/marks/numbers';
import { paintDanger, squareEnded } from '../../../../src/world/marks/paint';
import type { Card } from '../../../../src/world/marks/shapes';

const SAMPLES = 3;
/** The clear room about a mark's grown outline in the picture written, in L: a margin of this tool. */
const ROOM_L = 0.5;

interface Laid { shape: AnyShape; mark?: { kind?: string } | null }

function write(out: string, facts: Record<string, unknown>, parts: readonly Part[], px: number, x0: number, y0: number, wide: number, tall: number): void {
  const w = Math.ceil(wide * px);
  const h = Math.ceil(tall * px);
  const data = new Float32Array(w * h * 4);
  const rgb = parts.map((p) => [((p.colour >> 16) & 255) / 255, ((p.colour >> 8) & 255) / 255, (p.colour & 255) / 255] as const);
  // The box of each part, so that a pixel asks only the parts that can lie on it.
  const reach = parts.map((p) => Math.hypot(p.sx, p.sy));
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const cx = (i + 0.5) / px + x0;
      const cy = (j + 0.5) / px + y0;
      const near: number[] = [];
      for (let k = 0; k < parts.length; k++) {
        const p = parts[k]!;
        if (Math.abs(cx - p.x) <= reach[k]! + 1 / px && Math.abs(cy - p.y) <= reach[k]! + 1 / px) near.push(k);
      }
      let through = 0;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const x = (i + (sx + 0.5) / SAMPLES) / px + x0;
          const y = (j + (sy + 0.5) / SAMPLES) / px + y0;
          let T = 1;
          let R = 0;
          let G = 0;
          let B = 0;
          for (const k of near) {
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
  writeFileSync(`${out}.json`, JSON.stringify({ ...facts, w, h, px, parts: parts.length, roomL: ROOM_L, x0L: x0, y0L: y0 }));
}

it('lays a lane and a ring of the game and writes what each adds to a floor', () => {
  const env = process.env;
  const ticks = JSON.parse(readFileSync(env.MOF_TICKS ?? 'out/work/marks-paint/ticks.json', 'utf8')) as { attacks: { attack: string; first: Laid[] }[] };
  const first = (name: string): Laid => {
    const laid = ticks.attacks.find((a) => a.attack === name)?.first[0];
    if (!laid) throw new Error(`ticks.json holds no laying of "${name}"`);
    return laid;
  };
  const t = Number(env.MOF_T ?? '0.5');
  const px = Number(env.MOF_PX ?? '80');
  const out = env.MOF_OUT ?? 'out/work/floors/la2/mark';
  const n = paintNumbers();

  const laneName = env.MOF_LANE ?? 'Stampede lane';
  const lane = first(laneName);
  if (lane.shape.kind !== 'capsule') throw new Error(`"${laneName}" is laid as ${lane.shape.kind}, not as a capsule`);
  const len = Math.hypot(lane.shape.x1 - lane.shape.x0, lane.shape.y1 - lane.shape.y0);
  const square = n.squareLanes && squareEnded(lane.mark?.kind);
  {
    const { sink, parts } = recorder(1 / px);
    const card: Card = { kind: 'lane', x: 0, y: 0, x2: len, y2: 0, r: lane.shape.r, square };
    paintDanger(card, t, false, sink);
    const grown = lane.shape.r + n.outsetL + ROOM_L;
    write(`${out}-lane`, { attack: laneName, printed: lane.mark?.kind ?? '', t, lengthL: len, radiusL: lane.shape.r, outsetL: n.outsetL, square }, parts, px, -grown, -grown, len + grown * 2, grown * 2);
  }

  const ringName = env.MOF_RING ?? 'Ring';
  const ring = first(ringName);
  if (ring.shape.kind !== 'ring') throw new Error(`"${ringName}" is laid as ${ring.shape.kind}, not as a ring`);
  {
    const { sink, parts } = recorder(1 / px);
    const card: Card = { kind: 'round', x: 0, y: 0, r: ring.shape.rOuter, hole: ring.shape.rInner };
    paintDanger(card, t, false, sink);
    const grown = ring.shape.rOuter + n.outsetL + ROOM_L;
    write(`${out}-ring`, { attack: ringName, t, outerL: ring.shape.rOuter, innerL: ring.shape.rInner, outsetL: n.outsetL }, parts, px, -grown, -grown, grown * 2, grown * 2);
  }
}, 600000);
