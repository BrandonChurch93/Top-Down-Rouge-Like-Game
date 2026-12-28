import { expect, it } from 'vitest';
import { chargeContact } from '../../../src/scenes/level/charge-contact';
import { bossFixture, enter, hazard, untilPhase } from '../../sim/boss/helpers';

it('takes the Ogre’s first live charge edge, not the locked lane or a spent pass', () => {
  const f = bossFixture();
  enter(f, 1);
  untilPhase(f, 'tell', 'charge');
  const fight = f.state.boss!;
  const h = hazard(f);
  const lane = h.shape;
  expect(chargeContact(fight, h)).toBeUndefined();
  untilPhase(f, 'strike', 'charge');
  if (h.shape.kind !== 'box' || lane.kind !== 'box') throw Error('Expected charge boxes');
  const { x, y, hx, hy, w } = h.shape;
  expect(Math.hypot(hx, hy)).toBeLessThan(Math.hypot(lane.hx, lane.hy));
  expect(chargeContact(fight, h)).toEqual({ x, y, hx, hy, w });
  expect(chargeContact(fight, { ...h, mark: { ...h.mark!, preview: true } })).toBeUndefined();
  expect(chargeContact(fight, { ...h, seen: 'spent' })).toBeUndefined();
  expect(chargeContact(fight, { ...h, ownerId: -1 })).toBeUndefined();
  expect(chargeContact({ ...fight, role: 'lord' }, h)).toBeUndefined();
});
