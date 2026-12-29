import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../src/sim/index';
import { frameInfo, register, unregister } from '../../src/world/index';
import { installBodies } from '../../src/world/bodies';
import { regularBody, regularPainter } from '../../src/world/bodies/regular';
import { drop, hold } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { StandRider } from '../sim/integration/bed';

it('lands Kennel Call under a Greatsword swing and keeps the surviving pack visible', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const caller = 'enemy_la1_houndmaster', hound = 'enemy_la1_gargoyle_hound';
  installBodies({ frameInfo, paint(_, kind, look, form, painter) {
    if (look !== hound || form !== 'regular') return;
    register(kind, look, form, painter);
    onTestFinished(() => unregister(kind, look, form));
  } });
  const level = 'LA1.2';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false, keptAlive: true }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim, rider = new StandRider(), scene = new SceneModel();
  state.clock.tick = state.clock.wave = ctx.ticks(ctx.data.level(level).eliteTimesS[0]! - 10) - 1;
  let turn = -1, born = -1, struck = false, dead = false, survived = false;
  for (let i = 0; i < ctx.ticks(25) && !survived; i++) {
    const master = state.enemies.find(e => e.body === caller);
    const inputs = rider.inputs(state);
    if (turn < 0 && master?.act?.card === 'Kennel Call, Houndmaster') turn = master.act.until - 26;
    if (master && turn >= 0 && !state.run.overlay) {
      const dx = master.pos.x - state.rider.pos.x, dy = master.pos.y - state.rider.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      const x = Math.round(STEER_GRID * dx / d), y = Math.round(STEER_GRID * dy / d);
      inputs.push({ type: 'face', x, y, side: x < 0 ? -1 : 1 });
      if (state.clock.tick >= turn) inputs.push({ type: 'steer', x: d > .55 ? x : 0, y: d > .55 ? y : 0 });
      // Leave him a finishing blow once the pack is on the ground.
      if (born === state.clock.tick) master.hp = 1;
    }
    const { events } = sim.step(inputs), now = state.clock.tick;
    if (turn < 0) continue;
    scene.tick(state, events);
    if (events.some(e => e.type === 'enemyKilled' && e.body === caller)) dead = true;
    const rows = scene.list(state, 1);
    for (const dog of state.enemies) {
      if (dog.body !== hound || !dog.ai['summon']) continue;
      if (born < 0) born = now;
      const row = rows.find(r => r.id === dog.id && r.kind === 'enemy')!;
      const rec = recorder();
      layItem(row, { ...rec.sink, now }, undefined, false, state);
      const pic = rec.pictures.find(p => p.frame.startsWith('body-la1-gargoyle-hound/'));
      expect(pic?.alpha).toBeGreaterThan(0);
      if (now === born) {
        if (events.some(e => e.type === 'enemyHit' && e.id === dog.id && e.weapon === 'greatsword')) struck = true;
        expect(pic?.frame).toBe('body-la1-gargoyle-hound/arrival-1');
      }
      if (now - born < ctx.ticks(.6)) expect(dog.contact).toBe(false);
      if (dead) survived = true;
    }
  }
  expect(struck && survived).toBe(true);
});

it('runs Kennel Call hounds on their first stride without skipping a stationary landing', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const hound = 'enemy_la1_gargoyle_hound', level = 'LA1.2';
  const paint = regularPainter(regularBody(hound, 'body-la1-gargoyle-hound'), k => frames[k]);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false, keptAlive: true }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim, rider = new StandRider(), scene = new SceneModel();
  state.clock.tick = state.clock.wave = ctx.ticks(ctx.data.level(level).eliteTimesS[0]! - 10) - 1;
  const poses = new Set<string>();
  for (let i = 0; i < ctx.ticks(25) && poses.size < 2; i++) {
    const { events } = sim.step(rider.inputs(state)), now = state.clock.tick;
    scene.tick(state, events);
    const pack = state.enemies.filter(e => e.body === hound && e.ai['summon'] && now === e.spawnTick + 1);
    if (!pack.length) continue;
    const rows = scene.list(state, 1);
    for (const dog of pack) {
      const row = rows.find(r => r.id === dog.id && r.kind === 'enemy')!;
      const { sink, pictures } = recorder();
      paint(row, { ...sink, now });
      // A birth hit deliberately keeps the landing key under the recoil.
      const pose = row.hitAt === undefined && (row.speed ?? 0) > 0 ? 'move' : 'arrival';
      const pic = pictures.find(p => p.frame.startsWith('body-la1-gargoyle-hound/'));
      expect(pic?.alpha).toBeGreaterThan(0);
      expect(pic?.frame).toContain('/' + pose + '-');
      if (row.hitAt === undefined) poses.add(pose);
    }
  }
  expect(poses.size).toBe(2);
});
