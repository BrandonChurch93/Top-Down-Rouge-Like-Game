// A Runner's ring and its two gates, laid by the game's own painters and read as what they add to any floor
// (the sheet of a ring's gates: the lead's mail of Dec 4, 2026, 12:17 PM MT; work/manager/BUILD-57.md, 1 (a):
// "on the palest and the darkest floor, a Runner at the gate to scale"). The game has a painted floor of land
// 1 alone, so the floors are cuts of the approved land pictures, and this tool writes what the paint lets
// through of a floor and what it adds, as the marks' tool src/world/marks/dev/on-floor.ts does; the sheet's
// script (assets-src/walls-la1/proof13.py) lays that on the floors.
//
//   RG_OUT=out/work/floors/ring-gate RG_PX=80,96.442 npx vitest run -c tests/world/floors/dev/ring-gate.config.ts
//
// THE RING: the marks' painter's own `arena` (src/world/marks/paint.ts), locked and whole, of the Runner's
// radius (`boss_arena_radius_runner_L`). THE GATES: the rules' own two (runnerGates of the Runner's role),
// laid by src/world/floors/ring-gate.ts over the band. Each state is written once with the gates and once
// without (the ring alone), so that the sheet's script reads the gates back as what differs. The parts are
// read as true shapes, nine places a pixel, in the order they were laid, each over what lies under it. For
// every pixel: what is let through of the floor (one share) and what is added (three channels), float32,
// four a pixel, `<name>.bin`; `rings.json` says each file's size, its px a L and the place of its first pixel
// from the ring's middle in L. No number of the game is typed here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../../src/contracts/world';
import { planTable } from '../../../../src/data/plan-tables';
import { settingNumber } from '../../../../src/data/settings';
import { runnerGates } from '../../../../src/sim/boss/runner';
import { arena } from '../../../../src/world/marks/paint';
import { RING_GATE } from '../../../../src/world/floors/look';
import { ringGateNumbers, ringGates } from '../../../../src/world/floors/ring-gate';

interface Part { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number; p1: number }

const SAMPLES = 3;
/** The flag of a locked ring, as the scene sets it on the arena's item (src/scenes/level/model.ts). */
const FLAG_SET = 128;
/** The tool's own: how far a close cut reaches to each side of a gate's middle, into the ring and out of it, in L. */
const CUT = { sideL: 2.9, inL: 2.3, outL: 1.7 };
/** The tool's own: the room about the whole ring in its overview, in L. */
const ROOM_L = 1.3;

function inPart(p: Part, x: number, y: number): boolean {
  const dx = x - p.x, dy = y - p.y;
  const c = Math.cos(-p.rot), s = Math.sin(-p.rot);
  const u = (dx * c - dy * s) / p.sx, v = (dx * s + dy * c) / p.sy;
  const d = Math.hypot(u, v);
  switch (p.shape) {
    case 'box': return Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5;
    case 'disc': case 'discBig': return d <= 1;
    case 'annulus': return d <= 1 && d >= p.p0;
    case 'sector': return d <= 1 && d >= p.p1 && Math.abs(Math.atan2(v, u)) <= p.p0;
    default: throw new Error(`the tool reads no shape "${p.shape}"`);
  }
}

/** A Boss as the plan draws it (game-plan/BALANCE-feel.md, the table of drawn lengths): for the stand-in Runner of the sheet. */
function bossOfThePlan(): { drawnL: number; bodyL: number; hurtL: number } {
  for (const table of planTable('BALANCE-feel').tables) {
    const drawn = table.header.indexOf('Drawn length (L)');
    const row = table.rows.find((r) => r[0] === 'Boss');
    if (drawn < 0 || !row) continue;
    return { drawnL: Number(row[drawn]), bodyL: settingNumber('enemy_boss_body_radius_L'), hurtL: settingNumber('enemy_boss_hurt_radius_L') };
  }
  throw new Error('the plan\'s table of drawn lengths holds no Boss');
}

function paint(px: number, open: 'top' | 'bottom' | null, withGates: boolean): Part[] {
  const parts: Part[] = [];
  const sink: WorldSink = {
    add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture() { throw new Error('neither the ring nor a gate lays a picture'); },
    now: 0, pointL: 1 / px, pixelL: 1 / px,
  };
  const r = settingNumber('boss_arena_radius_runner_L');
  const item = { kind: 'arena', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: r, size2: 0, angle: 0, arc: 0, look: '', form: '', t: 1, flags: FLAG_SET, value: 0, facing: 1 } as unknown as WorldItem;
  arena(item, sink);
  if (withGates) ringGates(sink, { x: 0, y: 0, r }, runnerGates(open));
  return parts;
}

function raster(parts: Part[], px: number, x0: number, y0: number, w: number, h: number): Float32Array {
  const data = new Float32Array(w * h * 4);
  const rgb = parts.map((p) => [((p.colour >> 16) & 255) / 255, ((p.colour >> 8) & 255) / 255, (p.colour & 255) / 255] as const);
  // A part far from a row is skipped by its own reach.
  const far = parts.map((p) => Math.max(p.sx, p.sy));
  for (let j = 0; j < h; j++) {
    const yr = y0 + (j + 0.5) / px;
    const row = parts.map((p, k) => (p.shape === 'box' ? Math.abs(yr - p.y) <= far[k]! + 1 / px : true));
    for (let i = 0; i < w; i++) {
      let through = 0, r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const x = x0 + (i + (sx + 0.5) / SAMPLES) / px;
          const y = y0 + (j + (sy + 0.5) / SAMPLES) / px;
          let T = 1, R = 0, G = 0, B = 0;
          for (let k = 0; k < parts.length; k++) {
            if (!row[k]) continue;
            const p = parts[k]!;
            if (!inPart(p, x, y)) continue;
            const c = rgb[k]!;
            T *= 1 - p.alpha;
            R = R * (1 - p.alpha) + c[0] * p.alpha;
            G = G * (1 - p.alpha) + c[1] * p.alpha;
            B = B * (1 - p.alpha) + c[2] * p.alpha;
          }
          through += T; r += R; g += G; b += B;
        }
      }
      const at = (j * w + i) * 4;
      const each = SAMPLES * SAMPLES;
      data[at] = through / each; data[at + 1] = r / each; data[at + 2] = g / each; data[at + 3] = b / each;
    }
  }
  return data;
}

it('lays a Runner\'s ring with its gates and writes what they add to a floor', () => {
  const out = process.env.RG_OUT ?? 'out/work/floors/ring-gate';
  const pxs = (process.env.RG_PX ?? '80').split(',').map(Number);
  const wholePx = Number(process.env.RG_WHOLE_PX ?? '28');
  mkdirSync(out, { recursive: true });
  const r = settingNumber('boss_arena_radius_runner_L');
  const n = ringGateNumbers();
  const files: Record<string, unknown>[] = [];
  const write = (name: string, parts: Part[], px: number, x0: number, y0: number, wL: number, hL: number, more: Record<string, unknown>): void => {
    const w = Math.round(wL * px), h = Math.round(hL * px);
    writeFileSync(`${out}/${name}.bin`, Buffer.from(raster(parts, px, x0, y0, w, h).buffer));
    files.push({ name, w, h, px, x0, y0, parts: parts.length, ...more });
  };
  for (const px of pxs) {
    for (const open of ['top', 'bottom'] as const) {
      for (const at of ['top', 'bottom'] as const) {
        // The gate at the top lies at -r, the one at the bottom at +r (y grows down the screen).
        const sign = at === 'top' ? -1 : 1;
        const y0 = at === 'top' ? -r - n.bandL - CUT.outL : r - CUT.inL;
        const hL = CUT.inL + n.bandL + CUT.outL;
        const state = open === at ? 'unbarred' : 'barred';
        // Each gate in each state once: the top gate barred is of the run in which the bottom one unbarred.
        for (const gates of [true, false]) {
          write(`gate-${at}-${state}-${px}${gates ? '' : '-ring-alone'}`, paint(px, open, gates), px, -CUT.sideL, y0, CUT.sideL * 2, hL,
            { gate: at, state, gates, gateAt: { x: 0, y: sign * r }, window: px });
        }
      }
    }
  }
  const side = (r + n.bandL + ROOM_L) * 2;
  for (const open of [null, 'top', 'bottom'] as const) {
    write(`whole-${open ?? 'barred'}`, paint(wholePx, open, true), wholePx, -side / 2, -side / 2, side, side, { whole: true, open, gates: true });
  }
  write('whole-ring-alone', paint(wholePx, null, false), wholePx, -side / 2, -side / 2, side, side, { whole: true, open: null, gates: false });
  writeFileSync(`${out}/rings.json`, JSON.stringify({
    made: 'npx vitest run -c tests/world/floors/dev/ring-gate.config.ts',
    ringL: r, bandL: n.bandL, boss: bossOfThePlan(), dark: n.dark, pale: n.pale, look: RING_GATE, gates: runnerGates(null).map((g) => g.dir), samples: SAMPLES, cut: CUT, files,
  }, null, 1));
}, 600000);
