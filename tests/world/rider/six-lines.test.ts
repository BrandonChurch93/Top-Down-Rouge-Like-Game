import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID, type InputBody } from '../../../src/sim/index';
import { fusions } from '../../../src/data/index';
import { riderPainter } from '../../../src/world/rider/index';

it('rides through a fight with all six stage-three lines from three chests', () => {
  const goals = ['unbroken_charge', 'the_wild_hunt', 'comet_flail'];
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: ['storm_falcons'], loadout: { ...start.loadout, starter: 'knight_lance' }}, 1, 'computer', buildModules());
  const { state, ctx, modules, data } = sim;
  const model = new SceneModel();
  const fired = new Set<string>();
  const step = (...inputs: InputBody[]) => {
    const { events } = sim.step(inputs);
    for (const e of events) if (e.type === 'weaponFired') fired.add(e.weapon);
    model.tick(state, events);
  };
  const press = (input: InputBody) => {
    while (state.run.overlay && state.run.gateTick < state.run.overlay.inputFrom) step();
    step(input);
  };
  for (const goal of goals) for (const id of fusions[goal]!.parents) {
    for (let n = Number(id === 'knight_lance'); n < data.number('rank_cap'); n++) modules.cards.grant(state, ctx, id);
  }
  step();
  for (const goal of goals) {
    modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    step();
    if (state.run.overlay?.kind === 'chest' && state.run.overlay.stage === 'reveal') press({ type: 'skip' });
    press({ type: 'prompt', prompt: 'chestChoice', choice: goal });
    press({ type: 'prompt', prompt: 'chestCollect' });
    expect(state.build.weapons.some(w => w.item === goal)).toBe(true);
  }
  expect(Object.values(state.build.mutation)).toEqual([3, 3, 3, 3, 3, 3]);
  for (const x of [1, 2, 3, 4, 5, 6]) {
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular', pos: { x, y: 0 }, hpMult: 1, hp: 50000, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = ctx.ticks(8);
  }
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(k => frames[k]);
  const seen = new Set<string>();
  fired.clear();
  for (let i = 0; i < ctx.ticks(11); i++) {
    step({ type: 'steer', x: i < ctx.ticks(0.5) ? STEER_GRID : 0, y: 0 });
    const rider = asWorldItem(model.list(state, 1).find(isKnight)!);
    const names: string[] = [];
    paint(rider, { now: state.clock.tick, add() {}, picture(key) { names.push(key); } });
    const key = names.find(k => k.startsWith('mount-destrier/horse-'))!.split('/')[1]!;
    if (seen.has(key)) continue;
    seen.add(key);
    const steel = names.indexOf('mount-destrier/steel-3-' + key);
    const hide = names.indexOf('mount-destrier/blight-3-' + key);
    expect(steel).toBeGreaterThan(0);
    expect(hide).toBeGreaterThan(steel);
    expect(names.indexOf('mount-destrier/fire-3-' + key)).toBeGreaterThan(hide);
    expect(names).toContain('mount-destrier/frost-3-' + key);
    expect(names).toContain('mount-destrier/raised-wing');
    expect(names).toContain('mount-destrier/rayed-ring');
    expect(names.some(k => k.startsWith('mount-destrier/storm-3-mane-'))).toBe(true);
  }
  expect([...fired]).toEqual(expect.arrayContaining(['mutation_frost', 'mutation_blight']));
  for (const line of ['steel', 'fire', 'storm', 'holy']) expect(state.stats.damageByWeapon['mutation_' + line]).toBeGreaterThan(0);
  for (const id of goals) expect(state.stats.damageByWeapon[id]).toBeGreaterThan(0);
});
