import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { bareWingVolley, volleyOwn } from '../../src/sim/boss/skylord-la2';
import { bareWing } from '../../src/world/bare-wing';
import { at, rideTo, roleFixture, until } from '../sim/boss/role-helpers';

it.each([1, -1])('marks only the locked wing (%i) between the quills and interrupt or expiry', side => {
  const f = roleFixture(frame => skylord(frame, [bareWingVolley()]), 'Skylord', side < 0, 2);
  f.answer = () => true;
  const loop = skylordOwn(f.fight), owl = volleyOwn(f.fight);
  const draw = (id = f.body.id) => {
    const calls: Parameters<WorldSink['add']>[] = [];
    bareWing({ kind: 'enemy', id, ...f.body.pos, size: f.body.radius }, f.fight,
      { now: f.state.clock.tick, add: (...args) => calls.push(args) });
    return calls;
  };
  until(f, () => loop.inter?.name === 'Bare-Wing Volley', 'second Swoop perch');
  expect(draw()).toEqual([]);
  const flank = (s: number) => at(f.body.pos, owl.face - s * Math.PI / 4, f.fight.ring!.r / 4);
  rideTo(f, flank(side));
  until(f, () => loop.inter?.part === 'strike', 'quills fly');
  expect(owl.stripped).toBe(side);
  expect(draw()).toEqual([]);
  rideTo(f, flank(-side));
  until(f, () => loop.inter?.part === 'recovery', 'quills finish');
  const first = draw();
  expect(draw(-1)).toEqual([]);
  const aim = owl.face - side * Math.PI / 2;
  expect(first[0]![5]).toBeCloseTo(aim);
  const roots = first.filter(c => c[0] === 'boxCut');
  expect(roots.length).toBeGreaterThan(0);
  for (const [, x, y] of roots) {
    expect((x - f.body.pos.x) * Math.cos(aim) + (y - f.body.pos.y) * Math.sin(aim)).toBeGreaterThan(0);
  }
  until(f, () => !f.fight.open, 'normal perch closes');
  expect(draw()[2]![8]).toBeLessThan(first[2]![8]!);
  f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
  expect(draw().length).toBeGreaterThan(0);
  if (side > 0) {
    rideTo(f, flank(side));
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    expect(f.fight.open).toBe(true);
  } else {
    const end = loop.until;
    until(f, () => f.state.clock.tick >= end, 'counter expires');
  }
  expect(draw()).toEqual([]);
});
