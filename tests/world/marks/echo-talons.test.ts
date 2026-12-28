import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { flier, ringOf } from '../../../src/sim/enemies/flier';
import { echoTalons } from '../../../src/world/marks/echo-talons';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { makeHandBed } from '../../sim/enemies/handbed';

it('rakes only the live landing disk and holds the downbeat under reduced motion', () => {
  const bed = makeHandBed([flier]);
  bed.rider({ x: 2, y: 0 });
  const bird = bed.put('LA2', 'Night Owlkin', 'regular', { x: 0, y: 0 });
  bed.step();
  const h = ringOf(bed.state, bird)!;
  const s = h.shape;
  if (s.kind !== 'circle') throw Error('Expected landing disk');
  const disk = { ...s, kind: 'round', hole: 0 } as const;
  const paint = (now: number, flags = 0, seen?: 'spent') => {
    const cuts: number[][] = [];
    echoTalons({ kind: 'hazard', form: 'live', card: flier.card!(bed.ctx, bird), mark: h.mark?.kind,
      liveAt: h.liveAt, endAt: h.endAt, flags, seen } as WorldItem, disk, {
      now, picture() { throw Error('Unexpected body copy'); },
      add(shape, x, y, w, height, a) {
        expect(shape).toBe('tri');
        for (const [u, v] of [[w/2, 0], [-w/2, height/2], [-w/2, -height/2]] as const) {
          expect(Math.hypot(x - s.x + u*Math.cos(a) - v*Math.sin(a),
            y - s.y + u*Math.sin(a) + v*Math.cos(a))).toBeLessThan(s.r);
        }
        cuts.push([x, y, w, height, a]);
      },
    });
    return cuts;
  };
  expect(paint(h.liveAt - 1)).toEqual([]);
  expect(paint(h.liveAt).length).toBeGreaterThan(0);
  expect(paint(h.liveAt)).not.toEqual(paint(h.endAt - 1));
  expect(paint(h.liveAt, REDUCE_MOTION_BIT)).toEqual(paint(h.endAt - 1, REDUCE_MOTION_BIT));
  expect(paint(h.liveAt, 0, 'spent')).toEqual([]);
  expect(paint(h.endAt)).toEqual([]);
});
