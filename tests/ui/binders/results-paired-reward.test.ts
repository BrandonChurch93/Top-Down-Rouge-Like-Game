import '../fit/limit-loop';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { receiptOf } from '../../../src/sim/field/index';
import { count, kids } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/results';
import { nameOf } from '../../../src/ui/words';
import { boundBy, fileOf, showing } from './screens3_helpers';

it.each(['victory', 'defeat'])('%s matches each damage total to its own icon and name after the first fusion', screen => {
  const flail = 'spiked_flail', fire = 'fireball', bell = 'thunder_bell', comet = 'comet_flail';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: flail } }, 1, 'computer', buildModules());
  const { state, modules, ctx, data } = sim;
  for (const id of [flail, bell, fire]) {
    for (let i = Number(id === flail); i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, id);
  }
  modules.cards.grant(state, ctx, partnerRelic(bell));
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 2.1, y: 0 }, hpMult: 1, hp: 5000, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(12);
  const ledger = state.stats.damageByWeapon;
  const hitWith = (...ids: string[]) => {
    for (let i = 0; i < ctx.ticks(5) && ids.some(id => !ledger[id]); i++) sim.step([]);
    for (const id of ids) expect(ledger[id], id).toBeGreaterThan(0);
  };
  hitWith(flail, fire, bell);
  const before = { ...ledger };
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  sim.step([]);
  const press = (input: InputBody) => {
    while (state.run.overlay && state.run.gateTick < state.run.overlay.inputFrom) sim.step([]);
    sim.step([input]);
  };
  if (state.run.overlay?.kind === 'chest' && state.run.overlay.stage === 'reveal') press({ type: 'skip' });
  press({ type: 'prompt', prompt: 'chestChoice', choice: comet });
  press({ type: 'prompt', prompt: 'chestCollect' });
  hitWith(comet);
  if (screen === 'victory') {
    modules.field.beginClear(state, ctx);
    state.clock.tick = state.run.settleUntil;
    modules.field.settle(state, ctx);
  } else modules.field.endRun(state, ctx, 'death');
  const totals = receiptOf(state)!.damageByWeapon;
  for (const id of [flail, fire, bell]) expect(totals[id]).toBeGreaterThanOrEqual(before[id]!);
  const file = fileOf(screen, screen === 'victory' ? 'victory_first_clear' : 'defeat_standard', 'computer');
  const rows = [...showing(boundBy(bind, screen, file, state))].filter(r => /^damage row [^,]*$/.test(r.name) && kids(r).length);
  expect(rows).toHaveLength(4);
  for (const id of [flail, fire, comet, bell]) {
    const icon = id === bell ? 'evolved_doom_bell' : id;
    const row = rows.find(r => kids(r).some(k => k.picture === 'art/cache/' + icon + '.webp'));
    expect(row, icon).toBeDefined();
    const texts = kids(row!).map(k => k.text);
    expect(texts).toContain(count(Math.round(totals[id]!)));
    expect(texts).toContain(nameOf(icon));
  }
});
