import { expect, it } from 'vitest';
import { ridePictures } from '../../../src/app/ride-list';
import { settingNumber } from '../../../src/data/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bind } from '../../../src/ui/binders/evolve_fuse_choice';
import { cueAddress } from '../../../src/ui/item-art';
import { nameOf, words } from '../../../src/ui/words';
import { composedOf } from './g2-kit';
import { boundBy, fileOf, showing } from './screens3_helpers';

it('previews only new mount stages on the live Pyre and Frostfire choices, without granting them', () => {
  const sim = createSim({ ...firstRideStart(), poolUnlocks: ['pyre_nova'], firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const pyre = 'pyre_nova', horn = 'frost_horn';
  const fire = 'mutation_fire_scorched_earth', frost = 'mutation_frost_winter_crown';
  for (const parent of [pyre, horn]) {
    for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, parent);
  }
  modules.cards.grant(state, ctx, partnerRelic(pyre));
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  for (let i = 0; i < ctx.ticks(5); i++) {
    if (state.run.overlay?.kind === 'chest' && state.run.overlay.stage === 'choice') break;
    sim.step([{ type: 'skip' }]);
  }
  expect(state.run.overlay).toMatchObject({ stage: 'choice', choices: ['evolved_pyre_of_kings', 'frostfire_maelstrom'] });
  const screen = 'evolve_fuse_choice';
  const preview = (ids: string[], lines: string[]) => {
    const before = structuredClone(state.build);
    const file = fileOf(screen, 'choice_two_changes');
    const elements = boundBy(bind, screen, file, state);
    const labels = [...showing(elements)].filter(el => el.name === 'mount cue');
    expect(labels.map(el => words(el.text_key!, el.vars))).toEqual(lines);
    const cues = composedOf(file, elements).items.flatMap(it => it.kind !== 'text' && it.art?.address.endsWith('_cue.webp') ? [it.art.address] : []);
    expect(cues).toEqual(ids.map(cueAddress));
    for (const address of cues) expect(ridePictures(state)).toContain(address);
    expect(state.build).toEqual(before);
  };
  const one = (id: string) => words('run.chest.choice_mount_one', { stage: nameOf(id) });
  preview([fire, fire, frost], [one(fire), words('run.chest.choice_mount_two', { stage: nameOf(fire), stage_b: nameOf(frost) })]);
  // Other weapons may have already earned either or both lines.
  for (const item of ['fireball', 'longbow']) {
    for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, item);
    modules.cards.grant(state, ctx, partnerRelic(item));
    const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve' && r.from[0] === item)!;
    modules.weapons.applyRecipe(state, ctx, recipe);
    if (item === 'fireball') preview([frost], [one(frost)]);
    else preview([], []);
  }
});
