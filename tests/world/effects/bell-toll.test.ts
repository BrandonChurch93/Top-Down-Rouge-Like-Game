import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { bellToll } from '../../../src/scenes/level/bell-toll';
import { isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { bodiesOf } from '../../sim/enemies/driver';

it('swings Doom Bell above the moving knight only until the bolts land', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA1.8' }, 1, 'computer', buildModules());
  const { state, modules, ctx } = sim;
  const model = new SceneModel();
  const bell = 'thunder_bell';
  const { relic, evolvedId } = factsOf(bell)!;
  for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, bell);
  modules.cards.grant(state, ctx, relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
  const body = bodiesOf(sim).find(e => e.form === 'regular')!.body;
  modules.enemies.spawn(state, ctx, { body, form: 'regular', pos: { x: state.rider.pos.x + 3, y: state.rider.pos.y },
    hpMult: 1, hp: 1000, slot: -1 });
  const angles = new Set<number>(), positions = new Set<number>();
  for (let i = 0; i < ctx.ticks(1); i++) {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    model.tick(state, events);
    const rider = model.list(state, 1).find(isKnight)!;
    const pics: Parameters<WorldSink['picture']>[] = [];
    bellToll(state, rider, { picture: (...args) => pics.push(args) });
    if (events.some(e => e.type === 'weaponFired' && e.weapon === bell && e.beat === 'land')) {
      expect(pics).toHaveLength(0);
      expect(angles.size).toBeGreaterThan(1);
      expect(positions.size).toBeGreaterThan(1);
      return;
    }
    expect(pics).toHaveLength(1);
    const [name, x, y, , height, turn] = pics[0]!;
    expect(name).toBe('rider/' + evolvedId);
    expect(x).toBe(rider.x);
    expect(y + height).toBeLessThanOrEqual(rider.y - settingNumber('rider_picture_reach_up_L'));
    angles.add(turn);
    positions.add(x);
  }
  throw Error('Doom Bell never landed');
});
