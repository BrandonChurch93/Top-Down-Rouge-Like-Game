import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { type Modules } from '../../src/sim/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { KEY_COLLECT } from '../../src/ui/binders/chest';
import { CONTINUE } from '../../src/ui/binders/fusion';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { composed, handLimit, makeCore, quietField, SEED } from './helpers';

it('previews Pyre Nova readiness on the last rank and evolves it only at the next chest', () => {
  const weapon = 'pyre_nova', cap = settingNumber('rank_cap');
  const { relic, evolvedId } = factsOf(weapon)!;
  function modules(): Modules {
    const base = quietField();
    return { ...base, enemies: { ...base.enemies, move(state, ctx) {
      // Leave just one rank to roll. The real chest still decides all its places.
      if (state.clock.tick === 1) {
        for (const id of [state.meta.start.loadout.starter, relic, weapon]) {
          const start = id === state.meta.start.loadout.starter ? 1 : 0;
          const end = id === weapon ? cap - 1 : cap;
          for (let i = start; i < end; i++) ctx.modules.cards.grant(state, ctx, id);
        }
      }
      if (state.clock.tick === 1 || state.clock.tick === 10) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    } } };
  }
  const core = makeCore('wide', SEED, modules, { ...emptyKept(), clears: { LA1: [1, 2, 3, 4] } });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) core.act(id);
  const state = core.state()!;
  expect(state.meta.start.loan).toBe(weapon);
  const slot = () => state.build.weapons.find(w => w.item === weapon)!;
  const until = (stage: string) => {
    for (let i = 0; i < handLimit(); i++) {
      const chest = state.run.overlay;
      if (chest?.kind === 'chest' && chest.stage === stage && state.run.gateTick >= chest.inputFrom && !core.ui().chestShow) return chest;
      core.step();
    }
    throw new Error('Missing chest stage: ' + stage);
  };
  const lines = () => composed(core).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  const collect = () => {
    expect(core.act(KEY_COLLECT)).toBe('input');
    core.step();
    expect(state.run.overlay).toBeNull();
  };
  const hint = 'Evolve at next chest';
  expect(until('summary').choices).toEqual([]);
  expect(lines()).toContain(hint);
  expect(slot().rank).toBe(cap - 1);
  collect();
  expect(slot()).toMatchObject({ rank: cap, form: 'base' });
  expect(until('choice').choices).toEqual([evolvedId]);
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(until('summary').places).toContainEqual(expect.objectContaining({ kind: 'evolve', item: evolvedId }));
  for (let i = 0; i < handLimit() && core.ui().reveal?.step !== 3; i++) core.step();
  expect(core.act(CONTINUE)).toBe('screen');
  expect(lines()).not.toContain(hint);
  collect();
  expect(slot().form).toBe('evolved');
  expect(state.build.relics.some(s => s.item === relic)).toBe(true);
});
