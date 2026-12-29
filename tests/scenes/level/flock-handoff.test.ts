import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID, type InputBody } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { EAGLE_BOLT, EAGLE_FRAME, FALCON_FRAME, FALCONS } from '../../../src/world/effects/falcons';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { recorder } from './run';

it('lands the Storm Eagle and lightning together when prey disappears during a mounted turn', () => {
  const birds = 'storm_falcons', start = firstRideStart(), facts = factsOf(birds)!;
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, data, modules } = sim;
  for (let i = 0; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, birds);
  modules.cards.grant(state, ctx, facts.relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 4, y: 2 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === birds)!.painter;
  let id: number | undefined, lost: { x: number; y: number } | undefined;
  for (let n = 0; n < ctx.ticks(1.5); n++) {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 },
      { type: 'face', side: -1, x: lost ? 0 : -STEER_GRID, y: lost ? -STEER_GRID : 0 }]);
    scene.tick(state, events);
    const rows = scene.list(state, 0.25);
    id ??= rows.find(q => q.look === birds && q.state === 'rise')?.id;
    if (!lost && state.shapes.some(s => s.id === id && s.flight)) {
      lost = { ...foe.pos };
      foe.gone = true;
    }
    const land = events.find(e => e.type === 'weaponFired' && e.weapon === birds && e.beat === 'land');
    if (land?.type !== 'weaponFired') continue;
    expect(land.pos).toEqual(lost);
    const points = new Map<string, number[]>();
    for (const row of rows) if (row.look === birds && (row.id === id || row.stateSince === row.until)) {
      paint(row, { now: state.clock.tick + 0.25, add() {}, picture(key, x, y) { points.set(key, [x, y]); } });
    }
    expect(points.get(EAGLE_BOLT)).toEqual([land.pos.x, land.pos.y]);
    expect(points.get(EAGLE_FRAME)).toEqual([land.pos.x, land.pos.y - data.number('shot_flight_height_L') * FALCONS.strikeLow]);
    return;
  }
  throw Error('Eagle never landed');
});

it('keeps the returning bird through Hunt Collect and releases the next from its turning perch', () => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds],
    loadout: { ...start.loadout, starter: bow, mount: 'mount_war_wolf' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, enemies, chests } = ctx.modules;
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 4, y: 1 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const lines = weaponLines(key => frames[key]);
  const count = data.number('f_wildhunt_falcons') + state.build.derived.extraCount;
  let dropped = false, collected = false, released = false, back = false, id = -1;
  for (let n = 0; n < ctx.ticks(7) && !back; n++) {
    const o = state.run.overlay;
    const input: InputBody[] = [];
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') input.push({ type: 'skip' });
      else if (o.stage === 'choice') input.push({ type: 'prompt', prompt: 'chestChoice', choice: hunt });
      else input.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    const rise = scene.list(state, 1).find(q => q.look === hunt && q.state === 'rise');
    if (!released && rise && rise.t >= 1) input.push({ type: 'steer', x: -STEER_GRID, y: 0 });
    const { events } = sim.step(input);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const rec = recorder();
    for (const row of rows) {
      if (row.kind !== 'shape' || (row.look !== birds && row.look !== hunt)) continue;
      lines.find(l => l.look === row.look)!.painter(row, { ...rec.sink, now: state.clock.tick });
      if (!dropped && row.look === birds && row.state === 'return') {
        chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        dropped = true;
      }
      if (released && row.id === id && row.state === 'return') back = true;
    }
    const flock = rec.pictures.filter(p => p.alpha > 0 && (p.frame === FALCON_FRAME || p.frame === EAGLE_FRAME));
    expect(flock, 'tick ' + state.clock.tick).toHaveLength(count);
    expect(flock.every(p => p.alpha === 1)).toBe(true);
    if (!collected && state.build.weapons.some(w => w.item === hunt)) collected = true;
    const flight = state.shapes.find(s => s.weapon === hunt && s.flight && s.shape.kind === 'circle');
    if (released || !flight || flight.shape.kind !== 'circle') continue;
    id = flight.id;
    const bird = rows.find(q => q.id === id && q.look === hunt)!;
    expect(bird.size2).toBeCloseTo(flight.sinceTurn!);
    const launch = scene.list(state, 0).find(q => q.id === id && q.look === hunt)!;
    expect(Math.hypot(launch.x - state.rider.pos.x, launch.y - state.rider.pos.y)).toBeCloseTo(data.number('w_falcons_orbit_L'));
    expect(enemies.damage(state, ctx, { enemyId: foe.id, amount: foe.hp, crit: false, weapon: bow }).killed).toBe(true);
    released = true;
  }
  expect([dropped, collected, released, back]).toEqual([true, true, true, true]);
});
