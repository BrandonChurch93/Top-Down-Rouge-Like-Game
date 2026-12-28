import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { head, laneBox } from '../../../src/sim/boss/lords/geometry';
import { keptLane, laneOf } from '../../../src/scenes/level/footprint';
import { liveBoxFront } from '../../../src/world/marks/live-box';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);
const hurt = settingNumber('rider_hurt_radius_L');

it.each([0.12, 5, 10])('D2 shows only the current bank and rider contact at %s L', front => {
  const from = { x: 3, y: 8 };
  const angle = -Math.PI / 2;
  const box = head(from, angle, 10, 2.4, 0.75, front);
  const printed = laneOf(laneBox(from, angle, 10, 2.4))!;
  // A stationary Pharaoh can hold the wash back even as the crest advances.
  const lane = keptLane(printed, box, { ...from, r: 0.8 });
  const { sink, parts } = recorder();
  const used = liveBoxFront({ ...item('hazard', { form: 'live' }), liveBox: box },
    { kind: 'lane', x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, r: lane.r,
      square: true, way: angle, reach: lane.r }, sink, n, w);
  expect(used).toBe(true);
  const core = parts.find(p => p.colour === n.palette.core && p.alpha === n.stripeStrength)!;
  expect(core.sx).toBeCloseTo(Math.min(front, 0.75));
  expect(core.sy).toBeCloseTo(2.4);
  expect(core.y - core.sx / 2).toBeCloseTo(from.y - front);
  const lit = (along: number, across = 0) => parts.some(p => inPart(p, from.x + across, from.y - along));
  expect(lit(front + hurt - 0.01)).toBe(true);
  expect(lit(front + hurt + 0.01)).toBe(false);
  expect(lit(front - core.sx - hurt - 0.01)).toBe(false);
  expect(lit(front, 1.2 + hurt + 0.01)).toBe(false);
  expect(lit(front + 0.8 * hurt, 1.2 + 0.8 * hurt)).toBe(false);
});

it('leaves the regular front alone without a live damage box', () => {
  const { sink, parts } = recorder();
  const lane = { kind: 'lane', x: 0, y: 0, x2: 10, y2: 0, r: 1.2 } as const;
  expect(liveBoxFront(item('hazard', { form: 'live' }), lane, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
