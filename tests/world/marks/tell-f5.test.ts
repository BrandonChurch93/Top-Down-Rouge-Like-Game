import { expect, it } from 'vitest';
import { laneOf } from '../../../src/scenes/level/footprint';
import { laneBox } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { faultsTell } from '../../../src/world/marks/tell-f5';
import { item, outline, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 24, true, 1 / 48);
const x = 2, y = -3, r = .45;

function arm(angle: number, t: number, faultSide?: 1 | -1, form = 'tell', flags = 0, reach = 4) {
  const from = { x: x - Math.cos(angle) * r, y: y - Math.sin(angle) * r };
  const lane = laneOf(laneBox(from, angle, reach + r, 2 * r))!;
  const mark = { ...item('hazard', { card: 'F5', mark: 'boltLine', look: 'capsule.Crushing', flags, t, form,
    x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, size: r, size2: lane.half ?? 0, angle }), faultSide };
  const { sink, parts } = recorder();
  const claimed = faultsTell(mark, cardOf(mark), sink, n, w);
  return { claimed, parts };
}

it('joins the two F5 boxes at lock and assembles from each clipped tip toward that same elbow', () => {
  for (const angle of [.37, .37 + Math.PI / 2]) {
    const u = Math.cos(angle), v = Math.sin(angle);
    for (const t of [0, .25, .75, 1]) {
      const { claimed, parts } = arm(angle, t, 1, 'tell', 0, 2.8);
      expect(claimed).toBe(true);
      expect(parts.some(p => p.colour === n.palette.bright && Math.hypot(p.x - x, p.y - y) < 1e-6)).toBe(true);
      for (const point of parts.flatMap(p => outline(p))) {
        const a = (point.x - x) * u + (point.y - y) * v;
        const b = (point.y - y) * u - (point.x - x) * v;
        expect(a).toBeGreaterThanOrEqual(-r);
        expect(a).toBeLessThanOrEqual(2.8);
        expect(Math.abs(b)).toBeLessThanOrEqual(r + 1e-8);
      }
      if (t > 0) {
        const core = parts.find(p => p.colour === n.palette.core)!;
        const mid = (core.x - x) * u + (core.y - y) * v;
        expect(mid + core.sx / 2).toBeCloseTo(2.8 - r);
        expect(mid - core.sx / 2).toBeCloseTo((2.8 - r) * (1 - t));
      }
    }
  }
});

it('keeps only the inward dots over the ordinary live front through F2, on either turn', () => {
  for (const side of [1, -1] as const) {
    for (const [angle, sign] of [[0, side], [side * Math.PI / 2, -side]] as const) {
      const inward = sign > 0 ? 1 : -1;
      const dots = arm(angle, .3, inward).parts.filter(p => p.shape === 'disc');
      expect(dots.length).toBeGreaterThan(2);
      expect(dots.every(p => ((p.y - y) * Math.cos(angle) - (p.x - x) * Math.sin(angle)) * sign > 0)).toBe(true);
      expect(arm(angle, .9, inward, 'live').parts).toEqual(dots);
    }
  }
  expect(arm(0, .3).parts.some(p => p.shape === 'disc')).toBe(false);
  expect(arm(0, .3, undefined, 'live')).toEqual({ claimed: false, parts: [] });
});

it('steps instead of sliding in reduced motion and leaves collapsed lanes to the normal painter', () => {
  expect(arm(0, .05, 1, 'tell', REDUCE_MOTION_BIT)).toEqual(arm(0, .06, 1, 'tell', REDUCE_MOTION_BIT));
  expect(arm(0, .5, 1, 'tell', 0, .2)).toEqual({ claimed: false, parts: [] });
});
