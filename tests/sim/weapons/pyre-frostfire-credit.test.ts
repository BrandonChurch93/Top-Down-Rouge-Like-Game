import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, type InputBody, type SimEvent } from '../../../src/sim/index';
import { xpNeed } from '../../../src/sim/cards/xp';

it('finishes the original Pyre beside a freshly scaled Frostfire pair after a queued Area pick', () => {
  const pyre = 'pyre_nova', horn = 'frost_horn', fusion = 'frostfire_maelstrom';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [pyre, horn],
    loadout: { ...start.loadout, starter: horn } }, 1, 'computer', buildModules());
  const { state, ctx, data, modules } = sim;
  for (const id of [horn, pyre]) {
    for (let i = Number(id === horn); i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, id);
  }
  const step = (inputs: InputBody[] = []) => sim.step(inputs).events;
  step();
  const tell = state.shapes.find(s => s.weapon === pyre)!.shape;
  if (tell.kind !== 'circle') throw Error('Missing Pyre tell');
  const old = () => state.shapes.find(s => s.weapon === pyre && s.phase === 'live');
  for (let i = 0; i < data.stepHz && !old(); i++) step();
  const { id, until } = old()!;
  state.xp.held = 'relic_grimoire';
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(state.xp.level) });
  step();
  for (let n = 0; n < ctx.ticks(5); n++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: fusion }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('Missing queued pick');
  const position = hand.cards.findIndex(c => c.item === 'relic_grimoire');
  expect(position).toBeGreaterThanOrEqual(0);
  for (let i = 0; i < data.stepHz && state.run.gateTick < hand.inputFrom; i++) step();
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -2, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = state.clock.tick + ctx.ticks(4);
  const first = state.clock.tick + 1, period = ctx.ticks(data.number('f_frostfire_cooldown_s'));
  const pulses: number[] = [], hits: SimEvent[] = [], bands: [string, number][] = [];
  for (let n = 0; n <= period; n++) {
    const events = step(n === 0 ? [{ type: 'pick', position }] : []);
    for (const e of events) {
      if (e.type === 'enemyHit' && e.id === foe.id && e.weapon === pyre) hits.push(e);
      if (e.type === 'weaponFired' && e.weapon === fusion && e.beat === 'fire') pulses.push(e.tick);
    }
    if (state.clock.tick === until) {
      expect(old()).toMatchObject({ id, form: 'base', shape: { rOuter: tell.r } });
    }
    for (const s of state.shapes) {
      if (s.weapon !== fusion || s.shape.kind !== 'ring') continue;
      if (s.until === state.clock.tick) {
        bands.push([s.what!, s.from]);
        expect(s.shape.rOuter).toBeCloseTo(data.number('f_frostfire_radius_L') * state.build.derived.areaMult);
      }
    }
  }
  expect(state.build.derived.areaMult).toBeGreaterThan(1);
  expect(pulses).toEqual([first, first + period]);
  expect(bands).toEqual([['ice', first], ['fire', first + ctx.ticks(data.number('f_frostfire_fire_delay_s'))]]);
  expect(hits).toMatchObject([{ castForm: 'base', amount: 31 }]);
});
