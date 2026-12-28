import { expect, it } from 'vitest';
import type { LaidBox, WorldItem } from '../../../src/contracts/world';
import { head } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { diamondsStrike } from '../../../src/world/marks/strike-diamonds';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 24, true, 1 / 48);
const lane = item('hazard', { lordMark: true, card: 'F4', form: 'live', look: 'capsule.Hit',
  mark: 'chevrons', x2: 4.75, size: .375, size2: 2.75 });
const band = item('hazard', { lordMark: true, card: 'F7', form: 'live', look: 'sector.Crushing',
  x: -1, y: 2, size: 6.25, size2: 4.05, angle: 2.91, arc: Math.PI * 285 / 360, strikeBeat: 1 });

function corners(mark: WorldItem, rider: LaidBox | null = null) {
  const { sink, parts } = recorder();
  diamondsStrike(mark, cardOf(mark), { ...sink, riderBox: () => rider }, n, w);
  return parts.flatMap(p => sidesOf(p).sides.map(s => ({ x: s.ax, y: s.ay })));
}

it('rides only the F4 head, including first emergence and a rim-shortened cut', () => {
  for (const angle of [0, 35 * Math.PI / 180]) {
    const u = Math.cos(angle), v = Math.sin(angle);
    for (const front of [.11, 2.4, 3.1]) {
      const box = head({ x: 0, y: 0 }, angle, 3.1, .75, .5, front);
      const points = corners({ ...lane, liveBox: box });
      expect(points.length).toBeGreaterThan(0);
      for (const p of points) {
        const a = p.x * u + p.y * v;
        expect(a).toBeGreaterThan(Math.max(0, front - .5));
        expect(a).toBeLessThan(front - Math.min(w.pale, front / 4));
        expect(Math.abs(p.y * u - p.x * v)).toBeLessThan(box.w);
      }
    }
  }
  expect(corners(lane)).toEqual([]);
  const liveBox = head({ x: 0, y: 0 }, 0, 3.1, .75, .5, 2);
  expect(corners({ ...lane, liveBox }, { x0: 1, y0: -1, x1: 2, y1: 1 })).toEqual([]);
});

it('keeps the F7 crown in the supplied live band, clear of the refuge and the rotated exit', () => {
  for (const mark of [band, { ...band, size: 4.05, size2: 1.8, strikeBeat: 2 }]) {
    const points = corners(mark);
    expect(points.length).toBeGreaterThan(0);
    for (const p of points) {
      const r = Math.hypot(p.x - mark.x, p.y - mark.y);
      const delta = Math.atan2(p.y - mark.y, p.x - mark.x) - mark.angle;
      expect(r).toBeGreaterThan(mark.size2 + w.surround);
      expect(r).toBeLessThan(mark.size - w.surround);
      expect(Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)))).toBeLessThan(mark.arc);
    }
  }
});

it('never draws during the gap between strikes or on an unmarked disk', () => {
  expect(corners({ ...band, seen: 'spent' })).toEqual([]);
  expect(corners({ ...band, form: 'tell', strikeBeat: 2 })).toEqual([]);
  expect(corners({ ...band, size2: 0 })).toEqual([]);
  expect(corners({ ...band, lordMark: undefined })).toEqual([]);
});
