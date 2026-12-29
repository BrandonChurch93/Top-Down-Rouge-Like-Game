import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { buildModules, createSim, firstRideStart, type InputBody } from '../../src/sim/index';
import { partnerRelic } from '../../src/sim/cards/pool';
import { xpNeed } from '../../src/sim/cards/xp';
import { bind } from '../../src/ui/binders/pause';
import { cellsOf } from '../../src/ui/binders/resume_panel';
import { bound } from '../../src/ui/bound';
import { named, SLOT_FINAL_PART } from '../../src/ui/bind';
import { fileOf, showing } from '../ui/binders/screens3_helpers';
import { composed, windowOf } from './helpers';

it('keeps Comet, Doom Bell and the new sixth weapon distinct in Resume and Pause across Save and Leave', async () => {
  const start = firstRideStart(), flail = 'spiked_flail', comet = 'comet_flail', bell = 'thunder_bell';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: flail } }, 1, 'computer', buildModules());
  const { state, ctx, modules, data } = sim;
  for (const id of [flail, bell, 'iron_bulwark', 'fireball', 'frost_horn', 'censer']) {
    const rank = [flail, bell, 'fireball'].includes(id) ? data.number('rank_cap') : 1;
    for (let i = Number(id === flail); i < rank; i++) modules.cards.grant(state, ctx, id);
  }
  modules.cards.grant(state, ctx, partnerRelic(bell));
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const press = (input: InputBody) => {
    while (state.run.overlay && state.run.gateTick < state.run.overlay.inputFrom) sim.step([]);
    sim.step([input]);
  };
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  sim.step([]);
  if (state.run.overlay?.kind === 'chest' && state.run.overlay.stage === 'reveal') press({ type: 'skip' });
  press({ type: 'prompt', prompt: 'chestChoice', choice: comet });
  press({ type: 'prompt', prompt: 'chestCollect' });
  modules.cards.gainXp(state, ctx, xpNeed(state.xp.level), 'gem');
  sim.step([]);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('expected hand');
  const position = hand.cards.findIndex(c => c.kind === 'weapon' && c.isNew);
  const sixth = hand.cards[position]!.item!;
  press({ type: 'pick', position });
  const door = memoryDoor(new Map());
  const saves = createSaves({ door });
  await saves.open();
  await saves.beginRun(sim.saved());
  const reopen = async () => {
    const fresh = createSaves({ door });
    await fresh.open();
    const core = createCore({ window: windowOf('wide'), seed: 1, saves: fresh });
    for (const action of ['menu.title.main_menu', 'resume_card']) expect(core.act(action), action).toBe('screen');
    const panel = fileOf('resume_panel', core.screen().moment!, 'computer');
    const cells = cellsOf(bound('resume_panel', panel, null, core.ui(), true, undefined, core.view()).elements, 'weapons');
    for (const [n, id] of [[1, comet], [2, 'evolved_doom_bell'], [6, sixth]] as const) {
      const cell = cells.get(n)!;
      expect(cell.name?.name_id).toBe(id);
      const parts = [...showing([cell.tile!])];
      expect(parts.some(k => k.picture === 'art/cache/' + id + '.webp')).toBe(true);
      expect(cell.tile?.part === SLOT_FINAL_PART).toBe(n !== 6);
      expect(parts.filter(k => k.part === 'pips'), id).toHaveLength(n === 6 ? data.number('rank_cap') : 0);
    }
    expect(core.act('menu.resume.resume')).toBe('screen');
    core.step();
    if (!core.state()!.run.pause) {
      expect(core.act('pause')).toBe('input');
      core.step();
    }
    expect(core.screen().moment).toBe('pause_build');
    const file = fileOf('pause', 'pause_build', 'computer');
    bind(file.elements, { screen: 'pause', file, ui: core.ui(), state: core.state() });
    const rows = named(file.elements, 'build list')!.children!.filter(row => row.name.startsWith('row '));
    expect(rows.slice(0, 6).map(r => r.name)).toEqual([comet, bell, 'iron_bulwark', 'frost_horn', 'censer', sixth].map(id => 'row ' + id));
    const visible = (i: number) => [...showing([rows[i]!])];
    for (const [i, icon, form] of [[0, comet, 'fused'], [1, 'evolved_doom_bell', 'evolved'], [5, sixth, 'rank']] as const) {
      expect(visible(i).some(k => k.picture === 'art/cache/' + icon + '.webp')).toBe(true);
      expect(visible(i).some(k => k.text_key === 'run.pause.item_' + form)).toBe(true);
    }
    return { core, fresh, marks: [0, 1, 5].map(i => visible(i).filter(k => k.part === 'pips').length) };
  };
  const before = await reopen();
  for (const action of ['run.pause.leave', 'run.pause.leave_save_btn']) {
    expect(composed(before.core).controls.some(c => c.id === action && c.enabled)).toBe(true);
    expect(before.core.act(action)).not.toBe('none');
    await before.fresh.retry();
    before.core.step();
  }
  expect(before.core.screen().id).toBe('main_menu');
  const after = await reopen();
  expect(after.core.act('run.pause.resume')).toBe('input');
  after.core.step();
  expect(after.core.state()!.run.pause).toBeNull();
  expect(after.marks).toEqual([0, 0, data.number('rank_cap')]);
  expect(before.marks).toEqual(after.marks);
});
