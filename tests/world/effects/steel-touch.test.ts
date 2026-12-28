import { expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { weapons } from '../../../src/sim/weapons/index';
import { steelTouches } from '../../../src/world/effects/steel-touch';
import { rideStraight, run, still, weaponFixture } from '../../sim/weapons/helper';

it('shows a riding Steel contact once per Bleed renewal, never for a stopped mount or an already sparked hit', () => {
  const f = weaponFixture('greatsword', 1);
  weapons.rebuild(f.state, f.ctx);
  const foe = still(f, 0, settingNumber('rider_body_radius_L') / 2);
  const other = still(f, 0, -settingNumber('rider_body_radius_L') / 2);
  const recipients = (tick: number, events: Parameters<typeof steelTouches>[2]) =>
    Array.from(steelTouches(f.state.enemies, tick, events), e => e.id);
  const gap = f.ctx.ticks(settingNumbers('mutation_steel_forged_plate')[1]!);
  const step = () => {
    const tick = f.state.clock.tick;
    run(f, 1);
    return { tick, events: f.ctx.takeEvents() };
  };
  rideStraight(f);
  const first = step();
  expect(recipients(first.tick, first.events)).toEqual([foe.id, other.id]);
  expect(recipients(first.tick, [])).toEqual([]);
  const hit = { type: 'enemyHit', tick: first.tick, id: foe.id, weapon: 'mutation_steel', amount: 1, crit: false, pos: foe.pos } as const;
  expect(recipients(first.tick, [...first.events, hit])).toEqual([other.id]);
  expect(recipients(first.tick, [...first.events, { ...hit, kind: 'status' }])).toEqual([foe.id, other.id]);
  f.state.rider.prev = { ...f.state.rider.pos };
  run(f, gap - 1);
  const stopped = step();
  expect(recipients(stopped.tick, stopped.events)).toEqual([]);
  rideStraight(f);
  const renewed = step();
  expect(recipients(renewed.tick, renewed.events)).toEqual([foe.id, other.id]);
});
