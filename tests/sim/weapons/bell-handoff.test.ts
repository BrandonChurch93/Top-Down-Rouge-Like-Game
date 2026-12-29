import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { BELL_PART } from '../../../src/world/effects/open';
import { ANY, register, unregister } from '../../../src/world/index';
import { bound, run, still, weaponFixture } from './helper';

it('finishes a Doom Bell strike and its visible jump once after Stormward takes the slot', () => {
  const bell = 'thunder_bell', rank = settingNumber('rank_cap');
  const fx = weaponFixture(bell, rank, 'evolved');
  const { state, ctx, modules } = fx;
  state.build.weapons.unshift({ item: 'iron_snares', form: 'base', rank, since: 0, own: {} });
  const first = still(fx, 2, 0);
  const strikes = () => state.shapes?.filter(s => s.weapon === bell).map(s => s.id) ?? [];
  const more = bound(fx);
  while (!strikes().length && more()) run(fx, 1);
  const ids = strikes(), count = settingNumber('w_bell_count_evolved');
  expect(ids).toHaveLength(count);
  const landed = state.clock.tick - 1;
  ctx.takeEvents();
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'stormward_snares')!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  // One new foe steps into the old circle. The other is only in jump range.
  const late = still(fx, 2, settingNumber('w_bell_strike_radius_L') / 2);
  const next = still(fx, 2, settingNumber('w_bell_chain_range_L_evolved') / 2);
  run(fx, 1);
  expect(strikes()).toEqual(ids);
  const jumpAt = landed + ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
  run(fx, jumpAt - state.clock.tick + 1);
  const events = ctx.takeEvents();
  const jumps = events.filter(e => e.type === 'weaponFired' && e.weapon === bell);
  expect(jumps).toHaveLength(count);
  for (const e of jumps) expect(e).toMatchObject({
    tick: jumpAt, beat: 'jump', form: 'evolved', slot: 0, from: first.pos, pos: next.pos,
  });
  const scene = new SceneModel();
  const body = taughtBodies(fx.data, fx.data.level(state.meta.start.level))[0]!.id;
  for (const foe of [first, late, next]) foe.body = body;
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const { painter } = weaponLines(key => frames[key]).find(line => line.look === bell)!;
  register('shape', bell, ANY, painter);
  try {
    scene.tick(state, events);
    const arcs = scene.list(state, 1).filter(i => i.look === bell && i.state === 'jump');
    expect(arcs).toHaveLength(count);
    expect(arcs[0]).toMatchObject({ from: first.pos, ...next.pos });
    const painted: string[] = [];
    painter(arcs[0]!, { now: state.clock.tick, add() {}, picture(key) { painted.push(key); } });
    expect(painted).toContain(BELL_PART + '/bolt');
  } finally {
    unregister('shape', bell, ANY);
  }
  run(fx, ctx.ticks(settingNumber('w_bell_cooldown_s_evolved')));
  for (const foe of [first, late, next]) {
    expect(fx.hits.filter(h => h.weapon === bell && h.enemyId === foe.id)).toHaveLength(count);
  }
  expect(ctx.takeEvents().some(e => e.type === 'weaponFired' && e.weapon === bell)).toBe(false);
  expect(strikes()).toEqual([]);
});
