import { expect, it } from 'vitest';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { FEEDING_REACH, feedingReach } from '../../src/sim/boss/skylord-la3';
import { queenCounter } from '../../src/world/queen-counter';
import { at, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it.each([false, true])('only a completely starved pulse sprays into the old cone (briefly scented: %s)', scented => {
  const f = roleFixture(frame => skylord(frame, [feedingReach()]), 'Skylord', false, 3);
  f.answer = () => true;
  const draw = (blood = true, flashing = 'on') => {
    const { sink, parts } = recorder(1 / 80, f.state.clock.tick);
    queenCounter(f.state, { ...sink, blood, flashing });
    return parts;
  };
  const beat = () => skylordOwn(f.fight).inter;
  until(f, () => beat()?.name === FEEDING_REACH && beat()?.part === 'tell', 'Queen primes needle');
  const cone = f.state.hazards.find(h => h.id === beat()!.hazards[0])?.shape;
  if (cone?.kind !== 'sector') throw new Error('Missing Feeding Reach cone');
  expect(draw()).toEqual([]);
  const scent = f.data.number('queen.meal.scent_L');
  const outside = at(f.body.pos, cone.dir, scent * 1.08);
  rideTo(f, outside);
  until(f, () => beat()?.part === 'strike', 'thrust');
  expect(draw()).toEqual([]);
  if (scented) {
    rideTo(f, at(f.body.pos, cone.dir + Math.PI / 2, .8 * scent));
    tick(f);
    rideTo(f, outside);
  }
  until(f, () => beat()?.part !== 'strike', 'settle pulse');
  if (scented) {
    expect(f.fight.open).toBe(false);
    expect(draw()).toEqual([]);
    return;
  }
  expect(f.fight.open).toBe(true);
  const first = draw();
  expect(first.length).toBeGreaterThan(0);
  const dust = draw(false);
  expect(dust.length).toBeGreaterThan(0);
  const red = (colour: number) => (colour >> 16) > 2 * ((colour >> 8) & 255);
  expect(first.some(p => red(p.colour))).toBe(true);
  expect(dust.some(p => red(p.colour))).toBe(false);
  const still = draw(true, 'off').map(p => [p.x, p.y]);
  rideTo(f, at(f.body.pos, cone.dir - Math.PI / 2, scent));
  const middle = Math.floor((f.fight.openUntil + f.state.clock.tick) / 2);
  let last = first;
  while (f.state.clock.tick < middle) {
    tick(f);
    const next = draw();
    if (!next.length) break;
    expect(draw(true, 'off').map(p => [p.x, p.y])).toEqual(still);
    for (const p of next) {
      const dx = p.x - cone.x, dy = p.y - cone.y;
      const d = Math.hypot(dx, dy), r = Math.max(p.sx, p.sy);
      const angle = Math.acos(Math.min(1, (dx * Math.cos(cone.dir) + dy * Math.sin(cone.dir)) / d));
      expect(angle + Math.asin(r / d)).toBeLessThan(cone.halfAngle);
      expect(d + r).toBeLessThan(cone.rOuter);
    }
    last = next;
  }
  expect(last[0]!.alpha).toBeLessThan(first[0]!.alpha);
  expect(draw()).toEqual([]);
  expect(f.fight.open).toBe(true);
});
