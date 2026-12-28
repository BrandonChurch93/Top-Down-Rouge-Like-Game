import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { sandPlungeCollapse, SAND_PLUNGE_BREACH, SAND_PLUNGE_COLLAPSE } from '../../src/sim/boss/runner-la4';
import { burrowWakeOf, paintBurrowWake } from '../../src/world/burrow-wake';
import { at, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('moves from the dig to the locked breach while the buried body stays put, then clears on contact', () => {
  const f = roleFixture(frame => runner(frame, [sandPlungeCollapse()]), 'Runner', false, 4);
  f.answer = () => true;
  const bag = runnerOwn(f.fight);
  function chaseTo(attack: string) {
    until(f, () => {
      rideTo(f, at(f.body.pos, bag.head + Math.PI, f.kit.gore.withinL / 2));
      return bag.attack === attack;
    }, attack);
  }
  chaseTo(SAND_PLUNGE_COLLAPSE);
  expect(burrowWakeOf(f.state)).toBeUndefined();
  chaseTo(SAND_PLUNGE_BREACH);
  const start = { ...f.body.pos };
  expect(burrowWakeOf(f.state)).toMatchObject(start);
  const end = bag.until;
  const middle = (f.state.clock.tick + end) / 2;
  until(f, () => f.state.clock.tick === Math.floor(middle), 'halfway underground');
  const half = burrowWakeOf(f.state, middle - f.state.clock.tick)!;
  until(f, () => f.state.clock.tick === end - 1, 'last buried tick');
  const ring = f.state.hazards.find(h => h.attack === SAND_PLUNGE_BREACH)!;
  if (ring.shape.kind !== 'circle') throw Error('Expected the locked Landing');
  expect(half.x).toBeCloseTo((start.x + ring.shape.x) / 2);
  expect(half.y).toBeCloseTo((start.y + ring.shape.y) / 2);
  expect(f.body.pos).toEqual(start);
  const wake = burrowWakeOf(f.state, 1)!;
  const { sink, parts } = recorder();
  paintBurrowWake(wake, sink);
  const head = parts.reduce((a, b) => a.sy > b.sy ? a : b);
  expect(head.x).toBeCloseTo(ring.shape.x);
  expect(head.y).toBeCloseTo(ring.shape.y);
  expect(parts.some(p => Math.hypot(p.x - head.x, p.y - head.y) > .4)).toBe(true);
  tick(f);
  expect(ring.phase).toBe('live');
  expect(burrowWakeOf(f.state)).toBeUndefined();
});
