import { expect, it } from 'vitest';
import { laneOf } from '../../../src/scenes/level/footprint';
import { laneBox } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { lowDiamondsTell } from '../../../src/world/marks/tell-f4';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 24, true, 1 / 48);

function cut(y: number, angle: number, length: number, t: number, flags = 0, form = 'tell') {
  const lane = laneOf(laneBox({ x: 2, y }, angle, length, .75))!;
  const mark = item('hazard', { lordMark: true, card: 'F4', mark: 'chevrons', look: 'capsule.Hit',
    form, flags, t, angle, x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, size: lane.r, size2: lane.half! });
  const { sink, parts } = recorder();
  const claimed = lowDiamondsTell(mark, cardOf(mark), sink, n, w);
  return { claimed, parts };
}

it('sends one frost front down each actual F4 lock, even with coincident spine ends at the rim', () => {
  for (const side of [-1, 1]) {
    for (const [y, angle, length] of [[.9 * side, 0, 5.5], [-.9 * side, -side * 35 * Math.PI / 180, 3.2],
      [-.9 * side, -side * 35 * Math.PI / 180, .6]] as const) {
      const u = Math.cos(angle), v = Math.sin(angle);
      for (const t of [0, .5, 1]) {
        const { claimed, parts } = cut(y, angle, length, t);
        expect(claimed).toBe(true);
        const faces = parts.filter(p => p.colour === 0x10151e);
        expect(faces).toHaveLength(2);
        const center = faces.reduce((s, p) => s + ((p.x - 2) * u + (p.y - y) * v) / 2, 0);
        if (t === 0) expect(center).toBeLessThanOrEqual(.251);
        if (t === .5) expect(center).toBeCloseTo(length / 2);
        if (t === 1) expect(center).toBeGreaterThan(length - .251);
        const bright = parts.filter(p => p.colour === n.palette.bright);
        if (length > 3 && t === 1) expect(bright.length).toBeGreaterThan(2);
        for (const p of parts.flatMap(p => sidesOf(p).sides)) {
          const along = (p.ax - 2) * u + (p.ay - y) * v;
          expect(along).toBeGreaterThanOrEqual(-1e-6);
          expect(along).toBeLessThanOrEqual(length + 1e-6);
          expect(Math.abs((p.ay - y) * u - (p.ax - 2) * v)).toBeLessThan(.375001);
        }
      }
    }
  }
});

it('steps the whole chase together and leaves collapsed or live cuts to the existing painter', () => {
  expect(cut(1, 0, 5.5, .61, REDUCE_MOTION_BIT)).toEqual(cut(1, 0, 5.5, .62, REDUCE_MOTION_BIT));
  expect(cut(1, 0, .01, .5)).toEqual({ claimed: false, parts: [] });
  expect(cut(1, 0, 5.5, .5, 0, 'live')).toEqual({ claimed: false, parts: [] });
});
