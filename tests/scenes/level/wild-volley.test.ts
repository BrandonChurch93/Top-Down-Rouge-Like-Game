import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { statusRow } from '../../../src/sim/weapons/frame';
import { weaponLines } from '../../../src/world/effects/index';
import { HUNT_ARROW } from '../../../src/world/effects/hunt';
import { data, level } from '../../sim/integration/bed';
import { FALCON_CUT, FALCON_FRAME, FALCON_STRIKE } from '../../../src/world/effects/falcons';
import { recorder } from './run';
import { solidCircle } from '../../../src/sim/contract/index';

it('holds the mounted Hunt release when cover stops the lead shaft and the other arrow flies on', () => {
  const start = firstRideStart(), hunt = 'the_wild_hunt';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: ['storm_falcons'],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies, field } = ctx.modules;
  for (const id of ['longbow', 'storm_falcons']) {
    for (let rank = Number(id === 'longbow'); rank < data.number('rank_cap'); rank++) cards.grant(state, ctx, id);
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === hunt)!);
  const { x, y } = state.rider.pos;
  for (const dx of [-3, 4]) {
    const foe = enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
      pos: { x: x + dx, y }, hpMult: 1, hp: 500, slot: -1 });
    foe.stunUntil = ctx.ticks(2);
  }
  field.raise!(state, ctx, { shape: solidCircle(x - 1.04, y, .5), until: ctx.ticks(2),
    owner: 'enemies', stopsShots: true });
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === hunt)!.painter;
  let released = -1;
  let stopped = false;
  for (let n = 0; n < ctx.ticks(1); n++) {
    const { events } = sim.step(released < 0 ? [] : [{ type: 'steer', x: 1000, y: 0 }]);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const arrows = rows.filter(q => q.look === hunt && q.shape === 'capsule' && q.endAt === undefined);
    if (!arrows.length) continue;
    if (released < 0) {
      expect(arrows).toHaveLength(2);
      released = state.clock.tick;
    }
    const draw = rows.find(q => q.kind === 'rider')!.bowShot!;
    expect(Math.cos(draw.angle)).toBeCloseTo(-1);
    for (const arrow of arrows) {
      const rec = recorder();
      paint(arrow, { ...rec.sink, now: state.clock.tick });
      const shaft = rec.pictures.find(p => p.frame === HUNT_ARROW)!;
      if (Math.cos(shaft.rot) < 0 && arrow.x2 < x - .4) {
        expect(shaft.x).toBeCloseTo(arrow.x2);
        expect(shaft.y).toBeCloseTo(arrow.y2);
        stopped = true;
      }
    }
    if (state.clock.tick === released + 2) {
      expect(stopped).toBe(true);
      expect(arrows).toHaveLength(1);
      expect(arrows[0]!.x2).toBeGreaterThan(x);
      return;
    }
  }
  throw Error('No Hunt release');
});

it('keeps the Hunt mark on the moving elite from the dive through the homing volley', () => {
  const start = firstRideStart(), hunt = 'the_wild_hunt';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: ['storm_falcons'],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (const id of ['longbow', 'storm_falcons']) {
    for (let rank = Number(id === 'longbow'); rank < data.number('rank_cap'); rank++) cards.grant(state, ctx, id);
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === hunt)!);
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'elite',
    pos: { x: 4, y: 2 }, hpMult: 1, hp: 1000, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === hunt)!.painter;
  let fired = false;
  for (let n = 0; n < ctx.ticks(2); n++) {
    const { events } = sim.step([{ type: 'steer', x: 0, y: 1000 }]);
    scene.tick(state, events);
    const rows = scene.list(state, .25);
    const mark = rows.find(q => q.look === hunt && q.what === 'mark' && q.endAt === undefined);
    if (!mark) continue;
    const body = rows.find(q => q.kind === 'enemy' && q.id === foe.id)!;
    expect(mark.x).toBeCloseTo(body.x, 7);
    expect(mark.y).toBeCloseTo(body.y, 7);
    if (events.some(e => e.type === 'weaponFired' && e.weapon === hunt && e.beat === 'volley')) fired = true;
    if (!fired) continue;
    const hit = events.find(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === hunt && e.amount === 22);
    if (hit?.type !== 'enemyHit') continue;
    const rec = recorder();
    for (const q of scene.list(state, 1)) if (q.look === hunt && q.shape === 'capsule') paint(q, rec.sink);
    expect(rec.pictures.some(p => p.frame === HUNT_ARROW && Math.cos(p.rot - hit.arrowWay!) > .99999)).toBe(true);
    return;
  }
  throw Error('Missing marked volley hit');
});

it('keeps the Hunt falcon pointed along its dive at the marked hit while the rider moves', () => {
  const start = firstRideStart(), hunt = 'the_wild_hunt';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: ['storm_falcons'],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (const id of ['longbow', 'storm_falcons']) {
    for (let rank = Number(id === 'longbow'); rank < data.number('rank_cap'); rank++) cards.grant(state, ctx, id);
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === hunt)!);
  const foe = enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x + .4, y: state.rider.pos.y + 3 }, hpMult: 1, hp: 500, slot: -1 });
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === hunt)!.painter;
  let last: { id: number; x: number; y: number } | undefined;
  let landing: number | undefined;
  for (let n = 0; n < ctx.ticks(2); n++) {
    const { events } = sim.step([{ type: 'steer', x: -1000, y: 0 }, { type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const dive = state.shapes.find(s => s.weapon === hunt && s.flight && s.shape.kind === 'circle');
    if (dive?.shape.kind === 'circle') last = { id: dive.id, x: dive.shape.x, y: dive.shape.y };
    if (!last) continue;
    const bird = rows.find(r => r.kind === 'shape' && r.id === last!.id)!;
    if (events.some(e => e.type === 'weaponFired' && e.weapon === hunt && e.beat === 'land')) {
      expect(events.some(e => e.type === 'enemyHit' && e.weapon === hunt && e.id === foe.id)).toBe(true);
      expect([bird.x, bird.y]).toEqual([foe.pos.x, foe.pos.y]);
      expect(rows.some(r => r.look === hunt && r.what === 'mark' && r.x === bird.x && r.y === bird.y)).toBe(true);
      landing = Math.atan2(bird.y - last.y, bird.x - last.x);
    }
    if (landing === undefined) continue;
    const rec = recorder();
    paint(bird, { ...rec.sink, now: state.clock.tick });
    const falcon = rec.pictures.find(p => p.frame === FALCON_FRAME)!;
    expect(rec.pictures.some(p => p.frame === FALCON_STRIKE && p.x === bird.x)).toBe(true);
    expect(Math.cos(falcon.rot + Math.sign(falcon.sy) * FALCON_CUT.ownRad - landing)).toBeCloseTo(1, 7);
    if (state.clock.tick === bird.until) return;
  }
  throw Error('No Hunt strike completed');
});

it('keeps Winter’s airborne Freeze and points the first Hunt impacts along the new Chill arrows', () => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart(), modules = buildModules();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds], loadout: { ...start.loadout, starter: bow } },
    1, 'computer', { ...modules, enemies: { ...modules.enemies, move() {} } });
  const { state, ctx } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  const scene = new SceneModel();
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const spawn = (x: number, y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hpMult: 1, hp: 500, slot: -1,
    pos: { x: state.rider.pos.x + x, y: state.rider.pos.y + y },
  });
  const winter = [spawn(4, -2), spawn(4, 0), spawn(4, 2)];
  const arrows = (look: string) => state.shapes.filter(q => q.weapon === look && q.flight);
  const step = (inputs: Parameters<typeof sim.step>[0]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  for (let n = 0; n < ctx.ticks(1) && !arrows(bow).length; n++) step([]);
  expect(arrows(bow)).toHaveLength(3);
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step([]);
  const fresh = [spawn(-2.8, -1), spawn(-2.8, 1)];
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') throw new Error('Chest did not open');
    if (state.run.gateTick < chest.inputFrom) step([]);
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: hunt }]);
    else { step([{ type: 'prompt', prompt: 'chestCollect' }]); break; }
  }
  expect(state.build.weapons.map(w => w.item)).toEqual([hunt]);
  expect(arrows(bow)).toHaveLength(3);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const lines = weaponLines(key => frames[key]);
  const struck: number[] = [];
  for (let n = 0; n < ctx.ticks(0.6) && struck.length < 5; n++) {
    const events = step([{ type: 'steer', x: 0, y: 1000 }]);
    const rows = scene.list(state, 1);
    for (const hit of events) {
      if (hit.type !== 'enemyHit' || (hit.weapon !== bow && hit.weapon !== hunt)) continue;
      const target = [...winter, ...fresh].find(e => e.id === hit.id)!;
      const arrow = rows.find(q => q.look === hit.weapon && q.shape === 'capsule' && q.endAt === undefined &&
        Math.hypot(q.x2 - hit.pos.x, q.y2 - hit.pos.y) <= q.size + target.hurtRadius);
      if (!arrow) continue; // Falcon dives are not arrows.
      const directions: number[] = [];
      lines.find(line => line.look === hit.weapon)!.painter(arrow, { now: state.clock.tick, add() {},
        picture(key, _x, _y, _w, _h, angle) { if (key === HUNT_ARROW) directions.push(angle); } });
      expect(directions).toHaveLength(1);
      if (hit.weapon === bow) {
        expect(winter).toContain(target);
        expect(rows.some(q => q.look === 'frozen' && q.id === hit.id)).toBe(true);
      } else {
        expect(fresh).toContain(target);
        expect(statusRow(target, state.clock.tick).chill).toBe(1);
      }
      const spark = rows.find(q => q.kind === 'spark' && q.x === hit.pos.x && q.y === hit.pos.y)!;
      expect(Math.cos(spark.angle - directions[0]!)).toBeCloseTo(1, 7);
      struck.push(hit.id);
    }
  }
  expect(struck.sort()).toEqual([...winter, ...fresh].map(e => e.id).sort());
});
