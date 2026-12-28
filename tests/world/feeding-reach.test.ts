import { expect, it } from 'vitest';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { FEEDING_REACH, feedingReach as signature } from '../../src/sim/boss/skylord-la3';
import { feedingReach } from '../../src/world/feeding-reach';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { at, rideTo, roleFixture, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it.each([true, false])('keeps the tasting rim only through the real tell and thrust (outside: %s)', outside => {
  const f = roleFixture(frame => skylord(frame, [signature()]), 'Skylord', false, 3);
  f.answer = () => true;
  const draw = () => {
    const { sink, parts } = recorder(1 / 96);
    feedingReach(f.state, sink);
    return parts;
  };
  const beat = () => skylordOwn(f.fight).inter;
  expect(draw()).toHaveLength(0);
  until(f, () => beat()?.name === FEEDING_REACH && beat()?.part === 'tell', 'Feeding Reach');
  const tell = draw();
  const radius = f.data.number('queen.meal.scent_L');
  const centre = f.body.pos;
  expect(tell.length).toBeGreaterThan(2);
  for (const p of tell) {
    expect(p.shape).toBe('sector');
    expect([NEUTRAL.inner, NEUTRAL.outer]).toContain(p.colour);
    expect([p.x, p.y]).toEqual([centre.x, centre.y]);
    expect(p.p1).toBeGreaterThan(0);
    expect(p.sx * (1 + p.p1) / 2).toBeCloseTo(radius);
  }
  const arcs = tell.filter(p => p.colour === NEUTRAL.outer);
  expect(arcs.reduce((sum, p) => sum + 2 * p.p0, 0)).toBeLessThan(2 * Math.PI);
  const ring = f.fight.ring!;
  const toward = Math.atan2(ring.y - centre.y, ring.x - centre.x);
  rideTo(f, at(centre, toward, radius * (outside ? 1.05 : 0.5)));
  until(f, () => beat()?.part === 'strike', 'needle thrust');
  expect(draw()).toEqual(tell);
  until(f, () => beat()?.part !== 'strike', 'end of pulse');
  expect(draw()).toHaveLength(0);
  expect(f.fight.open).toBe(outside);
});
