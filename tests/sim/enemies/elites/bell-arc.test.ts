import { expect, it } from 'vitest';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { bellArc } from '../../../../src/world/marks/bell-arc';
import { makeEliteBed, runOut, start } from './bed';

it('keeps each live chime inside its own sector, including the veteran reply', () => {
  const bed = makeEliteBed('Chime Caller', false, true);
  const heading = 'Resonant Chime-Staff, Chime Caller';
  bed.rider((eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2, 0);
  const card = start(bed, heading);
  const bearings = new Map<number, number>();
  runOut(bed, card, () => {
    for (const h of bed.hazards()) {
      if (h.phase !== 'live' || h.seen === 'spent') continue;
      const s = h.shape;
      if (s.kind !== 'sector') throw new Error('Expected a live staff sector');
      const t = (bed.state.clock.tick - h.liveAt) / (h.endAt - h.liveAt);
      const radii: number[] = [];
      bellArc({
        picture() { throw new Error('Unexpected staff copy'); },
        add(shape, x, y, rx, ry, a, _colour, alpha, arc, inner) {
          expect([shape, x, y, ry]).toEqual(['sector', s.x, s.y, rx]);
          expect(rx > 0 && rx <= s.rOuter && alpha > 0).toBe(true);
          expect(inner! >= 0 && inner! < 1).toBe(true);
          expect(Math.abs(a - s.dir) + arc!).toBeLessThanOrEqual(s.halfAngle + 1e-9);
          radii.push(rx);
        },
      }, s.x, s.y, s.dir, s.rOuter, s.halfAngle, t);
      expect(radii.length).toBeGreaterThan(0);
      bearings.set(h.id, s.dir);
    }
  });
  expect(bearings.size).toBe(2);
  const [first, reply] = [...bearings.values()];
  expect(Math.cos(first! - reply!)).toBeCloseTo(-1);
}, 30_000);
