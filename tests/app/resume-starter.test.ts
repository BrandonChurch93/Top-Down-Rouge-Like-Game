import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDER_AT } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { named } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { layoutFile, SEED, windowOf } from './helpers';

it('keeps the initial starter on the saved rider after fusion and a different Loadout selection', async () => {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  const start = firstRideStart();
  start.loadout = { starter: 'spiked_flail', mount: 'mount_giant_boar' };
  await saves.changeAccount(a => {
    a.unlocks.mounts.push(start.loadout.mount);
    a.unlocks.weapons.push(start.loadout.starter);
    a.loadout = start.loadout;
  });
  const sim = createSim(start, SEED, 'computer', buildModules());
  await saves.beginRun(sim.saved());
  const { state, ctx } = sim;
  for (const id of ['spiked_flail', 'fireball']) {
    const rank = state.build.weapons.find(w => w.item === id)?.rank ?? 0;
    for (let i = rank; i < settingNumber('rank_cap'); i++) ctx.modules.cards.grant(state, ctx, id);
  }
  const recipe = ctx.modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'comet_flail')!;
  ctx.modules.weapons.applyRecipe(state, ctx, recipe);
  expect(state.build.weapons.map(w => w.item)).toEqual(['comet_flail']);
  expect((await saves.checkpoint(sim.saved(), 'background')).saved).toBe(true);
  await saves.changeAccount(a => { a.loadout = firstRideStart().loadout; });

  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const action of ['menu.title.main_menu', 'resume_card', 'menu.resume.abandon']) {
    expect(core.act(action)).toBe('screen');
    const { id, moment } = core.screen();
    const file = layoutFile(id, moment!, core.layout().family);
    const laid = bound(id, file, null, core.ui(), true, undefined, core.view());
    expect(named(laid.elements, RIDER_AT), id).toMatchObject({
      part: 'picture.mount_giant_boar', starter: 'spiked_flail',
    });
  }
});
