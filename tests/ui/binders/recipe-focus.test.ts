import { expect, it } from 'vitest';
import { Focus } from '../../../src/app/inputs/intents';
import { settingNumber } from '../../../src/data/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bind } from '../../../src/ui/binders/evolve_fuse_choice';
import { cueAddress } from '../../../src/ui/item-art';
import { freshRunUi } from '../../../src/ui/flow';
import { composedOf } from './g2-kit';
import { fileOf, showing } from './screens3_helpers';

it('uses the second recipe for the split phone detail, both new mount cues and the confirmed chest choice', () => {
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
  const screen = { id: 'evolve_fuse_choice', moment: 'choice_two_changes' };
  const focus = new Focus();
  const lay = (recipeFocus: string | null) => {
    const file = fileOf(screen.id, screen.moment, 'sideways_phone', '_t150');
    bind(file.elements, { screen: screen.id, state, file, ui: { ...freshRunUi(), recipeFocus } });
    return { ...composedOf(file), cards: [...showing(file.elements)].filter(el => el.name.startsWith('card ')) };
  };
  const opened = lay(null);
  expect(focus.move(screen, opened.controls, 1)).toBe(true);
  const selected = lay(focus.peek(screen, opened.controls));
  const confirm = focus.peek(screen, selected.controls);
  expect(confirm).toBe('card:1');
  expect(selected.cards.map(card => card.control)).toEqual(['card:0', 'card:1', confirm]);
  const detail = selected.cards[2]!;
  expect(detail.name).toBe('card frostfire_maelstrom');
  expect([...showing([detail])].some(el => el.text_key === 'run.chest.choice_uses_fuse')).toBe(true);
  const cues = selected.items.flatMap(it => it.kind !== 'text' && it.art?.address.endsWith('_cue.webp') ? [it.art.address] : []);
  expect(cues).toEqual([cueAddress(fire), cueAddress(frost)]);
  const chest = state.run.overlay;
  if (chest?.kind !== 'chest') throw Error('The picker lost its chest');
  const choice = chest.choices[Number(confirm!.slice('card:'.length))]!;
  for (let i = 0; i < ctx.ticks(1); i++) sim.step([]);
  sim.step([{ type: 'prompt', prompt: 'chestChoice', choice }]);
  expect(chest.places[0]).toMatchObject({ kind: 'fuse', item: 'frostfire_maelstrom' });
});
