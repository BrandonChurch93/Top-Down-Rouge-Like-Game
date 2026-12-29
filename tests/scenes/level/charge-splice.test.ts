import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { resumeRide } from '../../../src/sim/loop/sim';
import { xpNeed } from '../../../src/sim/cards/xp';
import { weaponLines } from '../../../src/world/effects';

it('keeps the active gust off the ready Longbow when Charge Collect opens a queued hand', () => {
  const start = firstRideStart(), lance = 'knight_lance', horn = 'frost_horn', charge = 'unbroken_charge';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [horn], loadout: { ...start.loadout, starter: lance } },
    20261202, 'computer', buildModules());
  const { state, ctx, modules, data } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, lance);
  for (let i = 0; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, 'iron_bulwark');
  modules.cards.grant(state, ctx, horn);
  modules.cards.grant(state, ctx, 'longbow');
  const scene = new SceneModel();
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const gust = () => state.shapes.find(s => s.weapon === horn && s.phase === 'live');
  for (let i = 0; i < data.stepHz && !gust(); i++) step();
  const id = gust()!.id;
  expect(gust()!.slot).toBe(2);
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(state.xp.level) });
  step();
  expect(state.shapes.some(s => s.weapon === lance && s.phase === 'live')).toBe(true);
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: charge }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.run.overlay?.kind).toBe('hand');
  expect(state.build.weapons.map(w => w.item)).toEqual([charge, horn, 'longbow']);
  expect(gust()).toMatchObject({ id, slot: 1 });
  expect(state.shapes.find(s => s.weapon === 'iron_bulwark')?.slot).toBe(0);
  const resumed = resumeRide(structuredClone(state), buildModules());
  const play = (run: typeof sim) => {
    const { state: s, ctx: c } = run;
    const foe = c.modules.enemies.spawn(s, c, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: s.rider.pos.x - 2, y: s.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    const hand = s.run.overlay!;
    for (let i = 0; i < c.ticks(2) && s.run.gateTick < hand.inputFrom; i++) run.step([]);
    return run.step([{ type: 'face', side: -1, x: -1000, y: 0 }, { type: 'pick', position: 0 }]).events;
  };
  const events = play(sim);
  scene.tick(state, events);
  expect(gust()).toMatchObject({ id, slot: 1 });
  expect(events.some(e => e.type === 'enemyHit' && e.weapon === horn)).toBe(true);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(l => l.look === horn)!.painter;
  const row = scene.list(state, 1).find(r => r.id === id && r.look === horn && r.state === 'live')!;
  const angles: number[] = [];
  paint(row, { now: state.clock.tick, add() {}, picture(key, _x, _y, _w, _h, rot) {
    if (key === 'fx-horn/gust-60') angles.push(rot);
  } });
  expect(Math.cos(angles[0]!)).toBeCloseTo(-1);
  const after = play(resumed);
  // Resume discards the active gust, not the next shot of a bow that was idle.
  expect(resumed.state.shapes.some(s => s.weapon === horn)).toBe(false);
  expect(after.some(e => e.type === 'weaponFired' && e.weapon === 'longbow' && e.slot === 2)).toBe(true);
});
