import { expect, it } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { bladesStrike } from '../../../src/world/marks/strike-blades';

const n = paintNumbers();
const lane = { kind: 'lane', x: -6, y: 2, x2: 6, y2: 2, r: 0.625, square: true } as const;
const box = { x: 0, y: 2, hx: 0.4, hy: 0, w: lane.r };
const attack = { kind: 'hazard', lordMark: true, card: 'R3', form: 'live', liveBox: box, endAt: 60 } as WorldItem;
function draw(change: Partial<WorldItem>, rider: LaidBox | null = null) {
  const pieces: Parameters<WorldSink['add']>[] = [];
  const sink: WorldSink = {
    now: 30, riderBox: () => rider, add: (...args) => pieces.push(args),
    picture: () => { throw new Error('unexpected picture'); },
  };
  bladesStrike({ ...attack, ...change }, lane, sink, n, widths(n, 0.01));
  return pieces;
}

it('faces both rows down their own diagonal and keeps every corner inside the moving fronts', () => {
  for (const sign of [1, -1]) {
    const u = sign * Math.SQRT1_2, v = u;
    for (const half of [0.1, 0.4]) {
      const b = { x: -2 * v + u, y: 2 * u + v, hx: half * u, hy: half * v, w: lane.r };
      const row = draw({ liveBox: b });
      expect(row.filter(([shape, , , , , , ink]) => shape === 'tri' && ink === 0x17151a)).toHaveLength(3);
      for (const [, x, y, l, w, turn] of row) {
        expect(Math.cos(turn)).toBeCloseTo(u);
        expect(Math.sin(turn)).toBeCloseTo(v);
        expect(Math.abs(u * x + v * y - 1) + l / 2).toBeLessThan(half);
        expect(Math.abs(u * y - v * x - 2) + w / 2).toBeLessThan(b.w);
      }
    }
  }
});

it('sinks at the exit, leaves space for the rider and never paints a printed lane alone', () => {
  const full = draw({});
  const span = (row: typeof full) => Math.max(...row.map(([, x, , length]) => x + length / 2));
  expect(span(draw({ endAt: 31 }))).toBeLessThan(span(full));
  const clear = draw({}, { x0: -0.1, x1: 0.1, y0: 1.9, y1: 2.1 });
  expect(clear.length).toBeGreaterThan(0);
  for (const [, , y, , width] of clear) expect(Math.abs(y - 2) - width / 2).toBeGreaterThan(0.1);
  for (const change of [{ liveBox: undefined }, { form: 'tell' }, { seen: 'spent' }, { card: 'R4' }, { lordMark: undefined }] as const) {
    expect(draw(change)).toEqual([]);
  }
});
