import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDER_AT } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { named } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { layoutFile, SEED, windowOf } from './helpers';

it.each<Record<string, string>>([
  { 'Horse Cloth': 'horse_cloth_pine_leaves' },
  { 'Horse Cloth': 'horse_cloth_midnight_chevrons', Armour: 'armour_winged_helm', Dyes: 'dye_frost' },
])('shows the outfit worn on the first resumed frame after changing to %j', async look => {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  const before = { 'Horse Cloth': 'horse_cloth_amber_steps', Armour: 'armour_raven_knight', Dyes: 'dye_fire' };
  await saves.changeAccount(a => {
    a.unlocks.cosmetics.push(...Object.values(before), ...Object.values(look));
    a.look = before;
  });
  const sim = createSim(firstRideStart(), SEED, 'computer', buildModules());
  await saves.beginRun(sim.saved());
  expect((await saves.checkpoint(sim.saved(), 'background')).saved).toBe(true);
  await saves.changeAccount(a => { a.look = look; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const cards = ['menu.title.main_menu', 'resume_card'].map(action => {
    expect(core.act(action)).toBe('screen');
    const { id, moment } = core.screen();
    const file = layoutFile(id, moment!, core.layout().family);
    return bound(id, file, null, core.ui(), true, undefined, core.view()).elements;
  });
  expect(core.act('menu.resume.resume')).toBe('screen');
  expect(core.state()).not.toBeNull();
  const worn = core.ui().look!;
  expect(worn).toEqual(look);
  for (const elements of cards) {
    expect(named(elements, RIDER_AT)?.wears).toBe(worn['Horse Cloth']);
    expect(elements.filter(e => e.name?.startsWith('worn rider ')).map(e => e.name)).toEqual(
      worn.Dyes ? ['worn rider ' + worn.Dyes, 'worn rider ' + worn.Armour + '-helm'] : []);
  }
});

it('keeps the initial starter and earned mutation ranks after fusion and a different Loadout selection', async () => {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  const start = firstRideStart();
  start.poolUnlocks.push('saints_ray');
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
  ctx.modules.cards.grant(state, ctx, 'saints_ray');
  sim.step([{ type: 'background' }]);
  expect((await saves.checkpoint(sim.saved(), 'background')).saved).toBe(true);
  expect(saves.run()).toMatchObject({ kind: 'ready', state: { build: {
    weapons: [{ item: 'comet_flail' }, { item: 'saints_ray' }],
  } } });
  await saves.changeAccount(a => { a.loadout = firstRideStart().loadout; });

  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const action of ['menu.title.main_menu', 'resume_card', 'menu.resume.abandon']) {
    expect(core.act(action)).toBe('screen');
    const { id, moment } = core.screen();
    const file = layoutFile(id, moment!, core.layout().family);
    const laid = bound(id, file, null, core.ui(), true, undefined, core.view());
    expect(named(laid.elements, RIDER_AT), id).toMatchObject({
      part: 'picture.mount_giant_boar', starter: 'spiked_flail',
      stages: { fire: 3, blight: 3, holy: 1 },
    });
  }
});
