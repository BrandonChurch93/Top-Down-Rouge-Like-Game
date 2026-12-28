import { expect, it } from 'vitest';
import { laneOf } from '../../src/scenes/level/footprint';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { buckTheDowndraft } from '../../src/sim/boss/skylord-la4';
import { paintRocRoll, rocRoll, ROC_ROLL } from '../../src/world/wastes-counter';
import { hazardById, rideTo, tick, until } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { item, recorder } from './marks/raster';

it('uses only the moving S2 contact between the falling drum and the standing block', () => {
  const f = landFixture(frame => skylord(frame, [buckTheDowndraft()]), 4, 'Skylord');
  f.answer = () => true;
  const ring = f.fight.ring!;
  rideTo(f, { x: ring.x, y: ring.y + .7 });
  tick(f);
  const own = skylordOwn(f.fight);
  const roll = own.roll!;
  const lane = hazardById(f, roll.hazard);
  expect(rocRoll(f.fight, lane)).toBe(false);
  until(f, () => own.phase === 'strike', 'impact');
  expect(rocRoll(f.fight, hazardById(f, own.hazard))).toBe(false);
  until(f, () => lane.phase === 'live', 'rolling');
  let frames = 0;
  while (lane.phase === 'live' && frames <= roll.until - roll.from) {
    expect(rocRoll(f.fight, lane)).toBe(true);
    const box = lane.shape;
    if (box.kind !== 'box') throw new Error('missing S2 box');
    const l = laneOf(box)!;
    const { sink, parts } = recorder();
    paintRocRoll(item('hazard', { card: ROC_ROLL, form: 'live', x: l.x0, y: l.y0, x2: l.x1, y2: l.y1,
      size: l.r, size2: l.half!, angle: l.way! }), sink);
    const half = Math.hypot(box.hx, box.hy);
    expect(parts[0]).toMatchObject({ x: expect.closeTo(box.x), y: expect.closeTo(box.y) });
    for (const p of parts) {
      const dx = p.x - box.x, dy = p.y - box.y;
      const k = p.shape === 'disc' ? 1 : .5;
      expect(p.rot).toBeCloseTo(Math.atan2(box.hy, box.hx));
      expect(Math.abs(dx * box.hx + dy * box.hy) / half + k * p.sx).toBeLessThan(half);
      expect(Math.abs(dx * box.hy - dy * box.hx) / half + k * p.sy).toBeLessThan(box.w);
    }
    frames++;
    tick(f);
  }
  expect(frames).toBe(roll.until - roll.from);
  expect(rocRoll(f.fight, lane)).toBe(false);
  expect(own.blocks).toMatchObject([{ x: roll.x1, y: roll.y1 }]);
});
