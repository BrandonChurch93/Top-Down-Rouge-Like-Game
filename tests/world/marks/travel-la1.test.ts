import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { holedSink } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps painted Keep tusks and claws inside only the moving live contact', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  for (const card of ['R3', 'S1', 'S4']) {
    const gore = card === 'R3';
    const box = { x: 3, y: 4, hx: .3, hy: .4, w: gore ? .7 : .9 };
    const item = { kind: 'hazard', form: 'live', rushLand: 'LA1', flags: 0, card,
      liveAt: 10, endAt: 20, liveBox: box } as WorldItem;
    const sink = { now: 10, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
    hold(pack);
    try {
      for (const now of [9, 20]) rush(item, { ...sink, now });
      expect(sink.part).not.toHaveBeenCalled();
      for (const now of [10, 19]) {
        box.x += 1.2;
        box.y += 1.6;
        rush(item, { ...sink, now });
        expect(sink.add).not.toHaveBeenCalled();
        expect(sink.part).toHaveBeenCalledTimes(gore ? 6 : 2);
        for (const [i, call] of sink.part.mock.calls.entries()) {
          const [key, x, y, sx, sy, angle, , , ax, ay, , l, top, r, bottom] = call;
          expect(key).toBe(gore ? 'body-la1-fox-plunder-rider/gore-strike-1' :
            'body-la1-battlement-gargoyle/swoop-strike-1');
          const w = gore ? 188 : 216, h = gore ? 142 : 96;
          const px = Math.abs(sx/w);
          expect(px).toBeCloseTo(Math.abs(sy/h), 8);
          const crop = [ax*w-(r-l)/2/px, ay*h-(bottom-top)/2/px,
            ax*w+(r-l)/2/px, ay*h+(bottom-top)/2/px].map(Math.round);
          expect(crop).toEqual(gore ? [[148,101,152,104], [145,104,152,107],
            [144,107,153,113]][i%3] : [166,62,215,96]);
          const turn = angle - Math.atan2(box.hy, box.hx);
          expect(turn).toBeCloseTo(gore ? Math.PI/2 : 0);
          for (const u of [l-x, r-x]) for (const v of [top-y, bottom-y]) {
            const along = .6*(x-box.x) + .8*(y-box.y) + u*Math.cos(turn) - v*Math.sin(turn);
            const across = .6*(y-box.y) - .8*(x-box.x) + u*Math.sin(turn) + v*Math.cos(turn);
            expect(Math.abs(along)).toBeLessThan(.5);
            expect(Math.abs(across)).toBeLessThan(box.w);
            expect(across * (i < (gore ? 3 : 1) ? -1 : 1)).toBeGreaterThan(0);
          }
        }
        sink.part.mockClear();
      }
      rush({ ...item, liveBox: { ...box, hx: .01, hy: 0 } }, sink);
      expect(sink.add).toHaveBeenCalledTimes(8);
      sink.add.mockClear();
      rush(item, holedSink(sink, { x: box.x, y: box.y, ux: 1, uy: 0, half: .1, wide: .1 }, .01));
      expect(sink.add).toHaveBeenCalled();
      expect(sink.part).not.toHaveBeenCalled();
    } finally {
      drop(pack);
    }
    sink.add.mockClear();
    rush(item, sink);
    expect(sink.part).not.toHaveBeenCalled();
    expect(sink.add).toHaveBeenCalledTimes(8);
  }
});
