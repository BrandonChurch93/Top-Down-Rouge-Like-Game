import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { RAY_GLINT } from '../../../src/world/effects/ray';
import { recorder } from './run';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { settingNumbers } from '../../../src/data/index';

it('credits the single turning Ray at its original tip through a boss chest Eye Collect', () => {
  const ray = 'saints_ray', start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: ray } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, enemies, chests } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, ray);
  const facts = factsOf(ray)!;
  cards.grant(state, ctx, facts.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const beams = () => state.shapes.filter(s => s.weapon === ray && s.phase === 'live');
  for (let n = 0; n < data.stepHz && !beams().length; n++) step([{ type: 'face', side: 1, x: STEER_GRID, y: 0 }]);
  const { id, until } = beams()[0]!;
  for (let n = 0; n < 8; n++) step();
  chests.drop(state, ctx, { ...state.rider.pos }, 'boss');
  step();
  for (let n = 0; n < ctx.ticks(5); n++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: facts.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]?.form).toBe('evolved');
  const b = beams()[0]!.shape;
  if (b.kind !== 'box') throw Error('missing beam');
  const target = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: b.x + b.hx, y: b.y + b.hy }, hpMult: 1, hp: 500, slot: -1 });
  target.stunUntil = until;
  const events = step([{ type: 'steer', x: -STEER_GRID, y: 0 }, { type: 'face', side: -1, x: -STEER_GRID, y: 0 }]);
  expect(state.rider.pos.x).toBeLessThan(state.rider.prev.x);
  expect(beams()).toMatchObject([{ id, until, form: 'base' }]);
  const rows = scene.list(state, 1);
  const strip = rows.find(r => r.kind === 'shape' && r.id === id)!;
  expect(Math.hypot(strip.x2 - state.rider.pos.x, strip.y2 - state.rider.pos.y)).toBeCloseTo(Math.hypot(b.hx, b.hy) * 2);
  const hits = events.flatMap(e => e.type === 'enemyHit' && e.weapon === ray && e.id === target.id ? [e] : []);
  expect(hits).toHaveLength(1);
  const hit = hits[0]!;
  expect(hit.crit).toBe(false);
  expect(hit.amount).toBeCloseTo(settingNumbers('w_ray_damage').at(-1)! * state.build.derived.damageMult);
  expect(rows.some(r => r.kind === 'number' && r.value === Math.round(hit.amount))).toBe(false);
  for (let n = state.clock.tick; n < until; n++) {
    expect(step().some(e => e.type === 'enemyHit' && e.weapon === ray && e.id === target.id)).toBe(false);
  }
  for (let n = 0; n < ctx.ticks(3); n++) {
    step();
    if (beams().some(s => s.form === 'evolved')) break;
  }
  expect(beams().map(s => s.form)).toEqual(['evolved', 'evolved']);
});

it('keeps the painted Eye sweep and its evolved hit when Collect moves it into Cathedral', () => {
  const ray = 'saints_ray', cathedral = 'cathedral_of_dawn';
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [ray, 'censer'] }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  for (const id of ['censer', ray]) for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  const facts = factsOf(ray)!;
  cards.grant(state, ctx, facts.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(line => line.look === ray)!.painter;
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const beam = () => state.shapes.find(s => s.weapon === ray && s.phase === 'live');
  for (let i = 0; i < data.stepHz && !beam(); i++) step();
  const { id, until } = beam()!;
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: cathedral }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[1]?.item).toBe(cathedral);
  state.build.derived.critChancePct = 0;
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 3, y: 2 }, hpMult: 1, hp: 500, slot: -1 });
  foe.onScreenTick = foe.spawnTick = -100;
  foe.stunUntil = until;
  let contact = false;
  for (let n = 0; n < data.stepHz; n++) {
    const events = step();
    const items = scene.list(state, 1);
    const live = items.find(i => i.kind === 'shape' && i.look === ray && i.id === id)!;
    expect(live).toMatchObject({ form: 'evolved', value: 1, until, state: 'live' });
    const rec = recorder();
    paint(live, { ...rec.sink, now: state.clock.tick });
    expect(rec.pictures.some(p => p.frame === RAY_GLINT && p.alpha > 0)).toBe(true);
    const hit = events.find(e => e.type === 'enemyHit' && e.weapon === ray && e.id === foe.id);
    if (hit?.type !== 'enemyHit') continue;
    expect(items.some(i => i.kind === 'number' && i.value === Math.round(hit.amount))).toBe(true);
    contact = true;
    break;
  }
  expect(contact).toBe(true);
  for (let tick = state.clock.tick; tick < until - 1; tick++) step();
  const last = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x + 3, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const final = step();
  expect(final.filter(e => e.type === 'enemyHit' && e.id === last.id && e.weapon === ray)).toHaveLength(1);
  expect(final.filter(e => e.type === 'weaponFired' && e.weapon === ray && e.beat === 'end'))
    .toMatchObject([{ tick: until, form: 'evolved' }]);
  const glints = () => {
    const rec = recorder();
    for (const i of scene.list(state, 1)) {
      if (i.kind === 'shape' && i.look === ray && i.id === id) {
        paint(i, { ...rec.sink, now: state.clock.tick + shareOf(state, 1) });
      }
    }
    return rec.pictures.filter(p => p.frame === RAY_GLINT && p.alpha > 0);
  };
  expect(glints()).toHaveLength(1);
  step();
  expect(glints()).toHaveLength(0);
});

it.each([false, true])('aims edge sparks and death along the contacting Ray (Eye of Dawn: %s)', evolved => {
  const look = 'saints_ray', start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3', poolUnlocks: [look],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 0; i < (evolved ? data.number('rank_cap') : 1); i++) cards.grant(state, ctx, look);
  if (evolved) {
    const facts = factsOf(look)!;
    cards.grant(state, ctx, facts.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  }
  const scene = new SceneModel();
  let target: number | undefined;
  for (let i = 0; i < data.stepHz; i++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const beam = state.shapes.find(s => s.weapon === look && s.shape.kind === 'box' &&
      (evolved ? s.shape.hx < 0 : s.shape.hx > 0));
    if (!beam || beam.shape.kind !== 'box') continue;
    const b = beam.shape;
    if (target === undefined && beam.phase === 'tell') {
      // Just behind the starting strip on the clockwise turn, opposite
      // the knight's facing for the second beam of Eye of Dawn.
      const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
        pos: { x: b.x, y: b.y - Math.sign(b.hx) * b.w }, hpMult: 1, hp: 1, slot: -1 });
      foe.onScreenTick = foe.spawnTick = -100;
      foe.stunUntil = data.stepHz;
      target = foe.id;
    }
    const rows = scene.list(state, 1);
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.weapon !== look || e.id !== target) continue;
      for (const kind of ['spark', 'burst']) {
        const fx = rows.find(r => r.kind === kind && r.x === e.pos.x && r.y === e.pos.y);
        expect(Math.cos(fx!.angle)).toBeCloseTo(evolved ? -1 : 1, 8);
      }
      return;
    }
  }
  throw Error('No lethal beam edge hit');
});
