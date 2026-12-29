import { expect, it } from 'vitest';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { BED_SEEDS, data, level, start } from '../integration/bed';

it('continues the same flock round when Collect joins an airborne falcon to the Hunt', () => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds], loadout: { ...start.loadout, starter: bow } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, id);
  }
  modules.enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x + 6, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const period = ctx.ticks(data.number('f_wildhunt_dive_s'));
  const count = data.number('f_wildhunt_falcons');
  const fires: number[] = [], lands: number[] = [];
  let perches: string[] = [];
  for (let i = 0; i < ctx.ticks(5) && state.clock.tick <= period; i++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = [];
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: hunt });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    if (!o && state.build.weapons.length === 2 && state.shapes.some(s => s.weapon === birds && s.flight)) {
      modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    }
    const { events } = sim.step(inputs);
    if (inputs.some(input => input.type === 'prompt' && input.prompt === 'chestCollect')) {
      expect(state.shapes.some(s => s.weapon === birds && s.flight)).toBe(true);
      perches = state.shapes.flatMap(s => s.weapon === hunt && s.phase === 'armed' && s.what ? [s.what] : []);
    }
    for (const e of events) {
      if (e.type !== 'weaponFired') continue;
      if (e.weapon === birds && e.beat === 'land') lands.push(state.clock.tick);
      if (e.weapon === hunt && e.beat === 'fire') {
        fires.push(state.clock.tick);
        if (fires.length === 1) expect(state.build.weapons[0]!.own['flock']).toMatchObject({ dives: [{ falcon: 1 }] });
      }
    }
  }
  expect(lands).toHaveLength(1);
  expect(fires).toEqual([1 + Math.floor(period / count), 1 + Math.floor(2 * period / count), 1 + period]);
  expect(perches).toEqual(['perch 1 of 3', 'perch 2 of 3']);
});
