import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { avalancheStrike } from '../../../src/world/marks/strike-avalanche';

const n = paintNumbers();
const w = widths(n, 0.01);
const rad = Math.PI / 180;
const print = { kind: 'wedge', x: 3, y: -2, hole: 3.2, r: 6, dir: 0, half: 60 * rad } as const;
const band = { inner: 4.1, outer: 4.8, angle: 39 * rad, arc: 21 * rad };
const hazard = { kind: 'hazard', lordMark: true, card: 'F6', form: 'live', mark: 'cone.front', part: band } as WorldItem;

function snow(change: Partial<WorldItem>, rider: LaidBox | null = null, wall?: number) {
  const pieces: Parameters<WorldSink['add']>[] = [];
  const sink: WorldSink = {
    add: (...args) => pieces.push(args),
    riderBox: () => rider,
    picture: (key, x, y, sx, sy, rot, tint, alpha, ax, ay) => {
      expect([key, ax, ay]).toEqual(['floor-la5/drift', .5, .5]);
      pieces.push(['box', x, y, sx, sy, rot, tint, alpha]);
    },
  };
  const part = change.part ?? band;
  avalancheStrike({ ...hazard, ...change }, { ...print, dir: part.angle!, half: part.arc! },
    wall === undefined ? sink : cutSink(sink, lessOf([[1, 0, wall]]), .001), n, w);
  return pieces;
}

it('keeps the rolling snow inside each live bank, including the offset 36-degree exit', () => {
  // Gate [0, 36] leaves unequal banks [-60, 0] and [36, 60].
  for (const [dir, half] of [[-30, 30], [48, 12]] as const) {
    for (const inner of [5.78, 4.5, 3.2]) {
      const part = { inner, outer: Math.min(6, inner + 0.7), angle: dir * rad, arc: half * rad };
      const pieces = snow({ part });
      expect(pieces.length).toBeGreaterThan(0);
      for (const [shape, x, y, sx, sy] of pieces) {
        const dx = x - print.x, dy = y - print.y;
        const r = Math.hypot(dx, dy);
        const radius = Math.max(sx, sy) * (shape === 'diamond' ? 0.5 : 1);
        expect(r - radius).toBeGreaterThan(inner);
        expect(r + radius).toBeLessThan(part.outer);
        expect(Math.abs(Math.atan2(dy, dx) - part.angle) + Math.asin(radius / r)).toBeLessThan(part.arc);
      }
    }
  }
});

it('paints only the rolling snow inside each dark curl, deferring to the rider and wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const key = 'floor-la5/drift';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const bare = snow({});
  expect(bare.some(p => p[6] === 0xc4d6e5)).toBe(true);
  const sliver = { part: { ...band, inner: 5.97, outer: 6 } };
  const first = snow(sliver);
  hold(sheet);
  try {
    expect(snow(sliver)).toEqual(first);
    expect(snow({ seen: 'spent' })).toEqual([]);
    expect(snow({ form: 'tell' })).toEqual([]);
    for (const inner of [5.3, 4.1, 3.2]) {
      const pieces = snow({ part: { ...band, inner, outer: inner + .7 } });
      const curls = pieces.filter(p => p[6] === 0x192839);
      expect(curls.length).toBeGreaterThan(0);
      expect(pieces.filter(p => p[0] === 'box')).toHaveLength(2 * curls.length);
      for (const curl of curls) {
        const [, x, y, h, reach, a] = curl;
        const r = Math.hypot(x - print.x, y - print.y);
        expect(r - reach).toBeGreaterThan(inner);
        expect(r + reach).toBeLessThan(inner + .7);
        const start = pieces.indexOf(curl) + 1;
        const layers = pieces.slice(start, start + 2);
        expect(layers.map(p => p[6])).toEqual([0x8ea5c0, 0xffffff]);
        for (const [, cx, cy, sx, sy, turn] of layers) {
          expect(turn).toBeCloseTo(a + Math.PI / 2);
          const offset = (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a);
          expect(Math.hypot(sx / (2 * reach), (offset + sy / 2) / h)).toBeLessThan(1);
        }
      }
    }
    const [, x, y] = bare[0]!;
    const clear = snow({}, { x0: x - .2, y0: y - .2, x1: x + .2, y1: y + .2 });
    expect(clear.some(p => p[6] === 0xffffff)).toBe(true);
    expect(clear.some(p => p[1] === x && p[2] === y)).toBe(false);
    const clipped = snow({}, null, 6.3);
    expect(clipped.some(p => p[6] === 0x6985a0)).toBe(true);
    expect(clipped.some(p => p[6] === 0xffffff)).toBe(true);
  } finally { drop(sheet); }
});

it('leaves the rider uncovered and never invents a live snow front', () => {
  const pieces = snow({});
  const [, x, y] = pieces[0]!;
  const clear = snow({}, { x0: x - 0.2, y0: y - 0.2, x1: x + 0.2, y1: y + 0.2 });
  expect(clear.length).toBeGreaterThan(0);
  expect(clear.length).toBeLessThan(pieces.length);
  for (const [shape, u, v, sx, sy] of clear) {
    const radius = Math.max(sx, sy) * (shape === 'diamond' ? 0.5 : 1);
    expect(Math.max(Math.abs(u - x), Math.abs(v - y))).toBeGreaterThan(0.2 + radius);
  }
  for (const change of [{ seen: 'spent' }, { form: 'tell' }, { lordMark: undefined }, { card: 'F5' }, { part: undefined }] as const) {
    expect(snow(change)).toEqual([]);
  }
});
