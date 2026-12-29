import { expect, it } from 'vitest';
import { makeFixture } from '../../../src/sim/contract/index';
import { buildModules } from '../../../src/sim/index';

it('retimes two spent Bulwark charges across ranks, rounding same-tick rewards only once', () => {
  const { state, ctx, modules: { weapons, cards, rider } } = makeFixture({ modules: buildModules() });
  const item = 'iron_bulwark';
  state.build.weapons = [{ item, rank: 2, form: 'base', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  const ready: number[] = [];
  // Block at 2. At 279, 203/480 remains. Rank 3 + Hourglass makes a 340-tick
  // interval: ceil(203 * 340 / 480) = 144, not 145 from rounding twice.
  const first = 279 + 144;
  // Rank 4 still takes 340 ticks. At halfway rank 5 makes it 284.
  const second = first + 170 + 142;
  for (let t = 1; t <= second; t++) {
    state.clock.tick++;
    ctx.events.length = 0;
    weapons.fire(state, ctx);
    if (t === 2 || t === first || t === second) {
      const hit = rider.hurt(state, ctx, { class: 'Hit', raw: 10, attack: 'strike', from: -1, contact: false });
      expect(hit.blocked, 'block at tick ' + t).toBe(true);
    }
    if (t === 279) {
      cards.grant(state, ctx, item);
      cards.grant(state, ctx, 'relic_hourglass');
    }
    if (t === first + 1 || t === first + 170) cards.grant(state, ctx, item);
    for (const e of ctx.events) if (e.type === 'weaponFired' && e.weapon === item && e.beat === 'ready') ready.push(t);
    if (t >= 2) expect(state.build.weapons[0]!.own['charges']).toBe(0);
  }
  expect(ready).toEqual([first, second]);
});
