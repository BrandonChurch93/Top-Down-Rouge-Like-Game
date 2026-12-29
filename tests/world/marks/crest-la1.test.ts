import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { contact } from '../../../src/world/marks/contact';
import { holedSink } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps Keep rubble inside the live wave and out of its opening, including under Reduce Motion', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const ground = { kind: 'round' as const, x: 0, y: 0, r: 6, hole: 0 };
  const part = { inner: 2, outer: 2.5, angle: 0, arc: .32 };
  const item = { kind: 'hazard', form: 'live', card: 'B3', crestLand: 'LA1', flags: 0,
    liveAt: 10, endAt: 20, part } as WorldItem;
  const sink = { now: 10, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
  hold(pack);
  try {
    for (const now of [9, 20]) contact(item, ground, { ...sink, now });
    expect(sink.part).not.toHaveBeenCalled();
    for (const card of ['B3', 'G1', 'G4']) {
      for (const [now, inner, outer] of [[10, 0, .08], [15, 2, 2.5], [19, 4, 4.5]]) {
        sink.part.mockClear();
        contact({ ...item, card, part: { ...part, inner, outer } }, ground, { ...sink, now });
        expect(sink.part).toHaveBeenCalledTimes(3);
        for (const [i, call] of sink.part.mock.calls.entries()) {
          const [key, x, y, sx, sy, a, , , ax, ay, , l, top, r, bottom] = call;
          expect(key).toBe(i === 1 ? 'walls-la1/block_heap_stones' : 'walls-la1/block_heap_grit');
          const w = i === 1 ? 101 : 94, h = i === 1 ? 35 : 27;
          expect(sx/w).toBeCloseTo(sy/h, 8);
          expect([ax*w, ay*h]).toEqual([[33.5,6.5], [73,8.5], [52,2.5]][i]);
          for (const u of [l-x, r-x]) for (const v of [top-y, bottom-y]) {
            const px = x + u*Math.cos(a) - v*Math.sin(a);
            const py = y + u*Math.sin(a) + v*Math.cos(a);
            expect(Math.hypot(px, py)).toBeGreaterThan(inner);
            expect(Math.hypot(px, py)).toBeLessThan(outer);
            expect(Math.abs(Math.atan2(py, px))).toBeLessThan(part.arc);
          }
        }
        expect(sink.part.mock.calls[2][5]).toBeCloseTo(.35 + (now-10)/10);
      }
    }
    expect(sink.add).not.toHaveBeenCalled();
    for (const step of [0, 1]) {
      sink.part.mockClear();
      contact({ ...item, flags: REDUCE_MOTION_BIT, part: { ...part, inner: 2+step, outer: 2.5+step } },
        ground, { ...sink, now: 10 + 9*step });
      expect(sink.part.mock.calls[0][1]).toBeCloseTo(2.25 + step + .095*.43);
      expect(sink.part.mock.calls[2][5]).toBeCloseTo(.85);
    }
    sink.part.mockClear();
    contact(item, ground, holedSink(sink, { x: 2.25, y: 0, ux: 1, uy: 0, half: .03, wide: .03 }, .001));
    expect(sink.part).not.toHaveBeenCalled();
    expect(sink.add).toHaveBeenCalled();
  } finally {
    drop(pack);
  }
  sink.add.mockClear();
  contact(item, ground, sink);
  expect(sink.part).not.toHaveBeenCalled();
  expect(sink.add).toHaveBeenCalledTimes(7);
});
