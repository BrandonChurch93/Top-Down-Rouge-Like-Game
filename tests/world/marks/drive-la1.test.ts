import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { holedSink } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('fits the two Keep iron shoulders to the moving B1/B4 front, falling back on short or cut steps and without art', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const box = { x: 3, y: 4, hx: .3, hy: .4, w: .8 };
  const item = { kind: 'hazard', form: 'live', rushLand: 'LA1', flags: 0, card: 'B1',
    liveAt: 10, endAt: 20, liveBox: box } as WorldItem;
  const sink = { now: 19, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
  hold(pack);
  try {
    for (const card of ['B1', 'B4']) {
      sink.part.mockClear();
      rush({ ...item, card }, sink);
      expect(sink.part).toHaveBeenCalledTimes(2);
      expect(sink.add).not.toHaveBeenCalled();
      for (const [i, call] of sink.part.mock.calls.entries()) {
        const [key, x, y, w, h, angle, , , ax, ay, , l, top, r, bottom] = call;
        expect(key).toBe('body-la1-siege-breaker-ogre/charge-tell-3');
        expect(angle).toBeCloseTo(Math.atan2(box.hy, box.hx));
        expect(ax * 157).toBeCloseTo(135.5);
        expect(ay * 112).toBeCloseTo(46.5 + i * 17);
        expect(w / 157).toBeCloseTo(h / 112);
        const along = .6 * (x - box.x) + .8 * (y - box.y);
        const across = .6 * (y - box.y) - .8 * (x - box.x);
        expect(Math.abs(along) + (r - l) / 2).toBeLessThan(.5);
        expect(Math.abs(across) + (bottom - top) / 2).toBeLessThan(box.w);
        expect((2 * i - 1) * across - (bottom - top) / 2).toBeGreaterThan(0);
      }
    }
    sink.part.mockClear();
    rush({ ...item, liveBox: { ...box, hx: .01, hy: 0 } }, sink);
    expect(sink.add).toHaveBeenCalledTimes(10);
    sink.add.mockClear();
    rush(item, holedSink(sink, { x: 3, y: 4, ux: 1, uy: 0, half: .1, wide: .1 }, .01));
    expect(sink.add).toHaveBeenCalled();
    expect(sink.part).not.toHaveBeenCalled();
  } finally {
    drop(pack);
  }
  sink.add.mockClear();
  rush(item, sink);
  expect(sink.part).not.toHaveBeenCalled();
  expect(sink.add).toHaveBeenCalledTimes(10);
});
