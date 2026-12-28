import { expect, it } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { avalancheStrike } from '../../../src/world/marks/strike-avalanche';

const n = paintNumbers();
const w = widths(n, 0.01);
const rad = Math.PI / 180;
const print = { kind: 'wedge', x: 3, y: -2, hole: 3.2, r: 6, dir: 0, half: 60 * rad } as const;
const band = { inner: 4.1, outer: 4.8, angle: 39 * rad, arc: 21 * rad };
const hazard = { kind: 'hazard', lordMark: true, card: 'F6', form: 'live', mark: 'cone.front', part: band } as WorldItem;

function snow(change: Partial<WorldItem>, rider: LaidBox | null = null) {
  const pieces: Parameters<WorldSink['add']>[] = [];
  const sink: WorldSink = {
    add: (...args) => pieces.push(args),
    riderBox: () => rider,
    picture: () => { throw new Error('Avalanche paint must not depend on a picture pack'); },
  };
  const part = change.part ?? band;
  avalancheStrike({ ...hazard, ...change }, { ...print, dir: part.angle!, half: part.arc! }, sink, n, w);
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
