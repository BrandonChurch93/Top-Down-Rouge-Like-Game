import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { makeFixture, STEER_GRID } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { COMET_BALL } from '../../../src/world/effects/comet';
import { FIREBALL_PART } from '../../../src/world/effects/open';
import { data, level } from '../../sim/integration/bed';
import { settingNumbers } from '../../../src/data/index';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { recorder } from './run';

it('shortens only Hellfire flight with Fletching when the rider turns at release', () => {
  const start = firstRideStart(), fire = 'fireball';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: fire } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, fire);
  cards.grant(state, ctx, factsOf(fire)!.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, 'relic_fletching');
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 4, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(2);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === fire)!.painter;
  const windup = ctx.ticks(data.number('w_fireball_windup_s'));
  const flight = ctx.ticks(data.number('w_fireball_lob_s') / state.build.derived.flightSpeedMult);
  expect(flight).toBeLessThan(ctx.ticks(data.number('w_fireball_lob_s')));
  let origin = 0;
  for (let age = 0; age <= windup + flight; age++) {
    const side = age < windup ? 1 : -1;
    const { events } = sim.step([{ type: 'steer', x: side * STEER_GRID, y: 0 }, { type: 'face', side, x: side * STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    const struck = events.some(e => e.type === 'enemyHit' && e.weapon === fire && e.id === foe.id);
    expect(struck).toBe(age === windup + flight);
    if (age === windup) origin = state.rider.pos.x;
    const shots = scene.list(state, 1).filter(r => r.kind === 'shape' && r.look === fire);
    expect(shots).toHaveLength(data.number('w_fireball_blasts_evolved'));
    for (const shot of shots) {
      const rec = recorder();
      paint(asWorldItem(shot), { ...rec.sink, now: state.clock.tick });
      const ball = rec.pictures.find(p => p.frame === FIREBALL_PART + '/ball');
      if (age < windup || struck) expect(ball).toBeUndefined();
      else expect(ball!.x).toBeCloseTo(origin + (shot.x - origin) * (age - windup) / flight);
    }
  }
});

it('lands the airborne base Fireball before showing Big Hits for the new Hellfire cluster', () => {
  const fire = 'fireball', start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: fire } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, enemies, chests } = ctx.modules;
  const facts = factsOf(fire)!;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, fire);
  cards.grant(state, ctx, facts.relic);
  const spawn = (x: number, hp: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y: 0 }, hpMult: 1, hp, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = ctx.ticks(4);
    return foe;
  };
  const damage = settingNumbers('w_fireball_damage').at(-1)! * state.build.derived.damageMult;
  let foe = spawn(4, damage);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === fire)!.painter;
  const pictures = () => {
    const rec = recorder();
    for (const item of scene.list(state, 1)) {
      if (item.kind === 'shape' && item.look === fire) paint(asWorldItem(item), { ...rec.sink, now: state.clock.tick });
    }
    return rec.pictures.filter(p => !p.add && p.alpha > 0).map(p => p.frame);
  };
  for (let i = 0; i < ctx.ticks(data.number('w_fireball_windup_s')) + 4; i++) step();
  const shot = state.shapes.find(s => s.weapon === fire && s.phase === 'tell')!;
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: facts.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]?.form).toBe('evolved');
  expect(pictures()).toContain('fx-fireball/ball');
  state.build.derived.critChancePct = 0;
  let landed = false;
  for (let i = 0; i < ctx.ticks(3); i++) {
    const hits = step().flatMap(e => e.type === 'enemyHit' && !e.kind && e.weapon === fire && e.id === foe.id ? [e] : []);
    if (!hits.length) continue;
    const live = state.shapes.filter(s => s.weapon === fire && s.phase === 'live');
    const painted = pictures();
    const numbers = scene.list(state, 1).filter(r => r.kind === 'number').map(r => r.value);
    if (!landed) {
      expect(live).toMatchObject([{ id: shot.id, form: 'base', shape: shot.shape }]);
      expect(hits).toHaveLength(1);
      expect(hits[0]!.amount).toBeCloseTo(damage);
      expect(painted).toContain('fx-fireball/blast');
      expect(numbers).toEqual([]);
      // A fresh body keeps ongoing Burn ticks out of the cluster's number.
      foe = spawn(-4, 500);
      landed = true;
      continue;
    }
    expect(live.filter(s => s.form === 'evolved')).toHaveLength(data.number('w_fireball_blasts_evolved'));
    expect(painted.filter(p => p === 'fx-fireball/blast')).toHaveLength(live.length);
    expect(numbers).toContain(hits.reduce((sum, hit) => sum + Math.round(hit.amount), 0));
    return;
  }
  throw Error('Missing Fireball or Hellfire landing');
});

it('shows the whole airborne Hellfire hit after Comet Collect without a second flail contact', () => {
  const flail = 'spiked_flail', fire = 'fireball', comet = 'comet_flail';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: flail } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  for (const id of [flail, fire]) for (let i = Number(id === flail); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  const facts = factsOf(fire)!;
  cards.grant(state, ctx, facts.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const spawn = (x: number, y: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hpMult: 1, hp: 500, slot: -1 });
    foe.stunUntil = data.stepHz * 2;
    foe.spawnTick = foe.onScreenTick = -100;
    return foe.id;
  };
  const far = spawn(4, 0);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  for (let i = 0; i < ctx.ticks(data.number('w_fireball_windup_s')) + 3; i++) step();
  const head = state.shapes.find(s => s.weapon === flail)!.shape;
  if (head.kind !== 'circle') throw Error('No flail head');
  const near = spawn(head.x, head.y);
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  expect(step().some(e => e.type === 'enemyHit' && e.weapon === flail && e.id === near)).toBe(true);
  const shots = state.shapes.filter(s => s.weapon === fire && s.phase === 'tell').map(s => s.id);
  expect(shots).toHaveLength(data.number('w_fireball_blasts_evolved'));
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: comet }]);
    else {
      const collected = step([{ type: 'prompt', prompt: 'chestCollect' }]);
      expect(collected.some(e => e.type === 'enemyHit' && e.weapon === comet && e.id === near)).toBe(false);
    }
  }
  expect(state.build.weapons.map(w => w.item)).toEqual([comet]);
  state.build.derived.critChancePct = 0;
  for (let i = 0; i < ctx.ticks(data.number('w_fireball_lob_s')); i++) {
    const events = step();
    expect(events.some(e => e.type === 'enemyHit' && e.weapon === comet && e.id === near)).toBe(false);
    const hits = events.flatMap(e => e.type === 'enemyHit' && e.weapon === fire && e.id === far ? [e.amount] : []);
    if (!hits.length) continue;
    // The outer blasts can push a survivor out of another strike.
    expect(hits.length).toBeLessThanOrEqual(shots.length);
    expect(state.shapes.filter(s => s.weapon === fire && s.phase === 'live').map(s => s.id)).toEqual(shots);
    const total = hits.reduce((sum, amount) => sum + Math.round(amount), 0);
    expect(scene.list(state, 1).filter(i => i.kind === 'number').map(i => i.value)).toContain(total);
    return;
  }
  throw Error('No Hellfire landing');
});

it('keeps the launched Fireball on its original line while steering through Comet fusion', () => {
  const { state, ctx, modules: { weapons, enemies, rider } } = makeFixture({ modules: buildModules() });
  state.build.weapons = ['spiked_flail', 'fireball'].map(item => ({
    item, rank: data.number('rank_cap'), form: 'base', since: 0, own: {},
  }));
  weapons.rebuild(state, ctx);
  const target = enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: 0, y: 4 }, hpMult: 1, hp: 500, slot: -1,
  });
  const model = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(name => frames[name]).find(l => l.look === 'fireball')!.painter;
  const release = state.clock.tick + 1 + ctx.ticks(data.number('w_fireball_windup_s'));
  const land = release + ctx.ticks(data.number('w_fireball_lob_s') / state.build.derived.flightSpeedMult);
  const xs = new Map<number, number>();
  let hits = 0;
  while (state.clock.tick < land + ctx.ticks(data.number('w_fireball_hit_s'))) {
    if (state.clock.tick === release + 1) {
      weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === 'comet_flail')!);
      rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: STEER_GRID, y: 0 });
    }
    state.clock.tick++;
    ctx.events.length = 0;
    rider.move(state, ctx);
    weapons.fire(state, ctx);
    model.tick(state, ctx.events);
    hits += ctx.events.filter(e => e.type === 'enemyHit' && e.weapon === 'fireball' && e.id === target.id && e.kind !== 'status').length;
    const shot = model.list(state, 1).find(a => a.kind === 'shape' && a.look === 'fireball' && a.state === 'tell');
    if (shot) paint(shot, { now: state.clock.tick, add() {}, picture(name, x) {
      if (name === FIREBALL_PART + '/ball') xs.set(state.clock.tick, x);
    } });
  }
  expect(state.rider.pos.x).toBeGreaterThan(0);
  expect(hits).toBe(1);
  for (let t = release; t < land; t++) expect(xs.get(t)).toBeCloseTo(0);
});

it('releases the fused lob at the orbiting head and keeps its landing fixed as the rider moves', () => {
  const { state, ctx, modules: { weapons, enemies, rider } } = makeFixture({ modules: buildModules() });
  const comet = 'comet_flail';
  state.build.weapons = ['spiked_flail', 'fireball'].map(item => ({
    item, rank: data.number('rank_cap'), form: 'base', since: 0, own: {},
  }));
  state.build.relics.push({ item: 'relic_fletching', rank: 1, form: 'base', since: 0, own: {} });
  weapons.rebuild(state, ctx);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === comet)!);
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(name => frames[name]).find(l => l.look === comet)!.painter;
  const model = new SceneModel();
  const spawn = (x: number, y: number, elite = false) => enemies.spawn(state, ctx, {
    body: elite ? 'enemy_la1_ironclad_captain' : taughtBodies(data, level)[0]!.id,
    form: elite ? 'elite' : 'regular', pos: { x, y }, hpMult: 1, hp: 500, slot: -1,
  });
  const captain = spawn(2.8, 0, true);
  for (let i = 0; i < 5; i++) spawn(3.4, i * .52 - 1);
  const wall = { kind: 'capsule' as const, x: 0, y: 2.4, hx: 4, hy: 0, r: .25 };
  state.field.barriers = [{ id: 1, class: 'barrier', shape: wall, owner: 'field', until: ctx.ticks(3) }];
  let release = -1;
  let launch: { x: number; y: number } | undefined;
  let guarded = false, landed = false;
  const lob = ctx.ticks(data.number('w_fireball_lob_s') / state.build.derived.flightSpeedMult);
  for (let i = 0; i < ctx.ticks(2); i++) {
    state.clock.tick++;
    ctx.events.length = 0;
    if (i === 48) rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: 0, y: STEER_GRID });
    rider.move(state, ctx);
    enemies.move(state, ctx);
    weapons.fire(state, ctx);
    enemies.cleanUp(state, ctx);
    model.tick(state, ctx.events);
    const pics = new Map<string, { x: number; y: number }>();
    const items = model.list(state, 1);
    for (const item of items) {
      if (item.kind !== 'shape' || item.look !== comet) continue;
      paint(item, { now: state.clock.tick, add() {}, picture(name, x, y) { pics.set(name, { x, y }); } });
    }
    for (const event of ctx.events) {
      if (event.type === 'enemyHit' && event.weapon === comet && event.id === captain.id && event.guarded) guarded = true;
      if (event.type !== 'weaponFired' || event.weapon !== comet) continue;
      if (event.beat === 'fire') release = event.tick + ctx.ticks(data.number('w_fireball_windup_s'));
      if (event.beat === 'land') {
        expect(event.tick).toBe(release + lob);
        expect(pics.get(FIREBALL_PART + '/blast')).toEqual(event.pos);
        expect(ctx.events.some(e => e.type === 'enemyHit' && e.weapon === comet && e.kind !== 'status'
          && !e.guarded && Math.hypot(e.pos.x - event.pos.x, e.pos.y - event.pos.y) <= data.number('f_comet_blast_radius_L'))).toBe(true);
        landed = true;
      }
    }
    if (release > 0 && state.clock.tick < release) expect(pics.has(FIREBALL_PART + '/ball')).toBe(false);
    if (state.clock.tick === release) {
      launch = pics.get(COMET_BALL);
      expect(launch).toBeDefined();
      expect(pics.get(FIREBALL_PART + '/ball')).toEqual(launch);
    }
    if (launch && !landed) {
      const tell = items.find(a => a.look === comet && a.state === 'tell')!;
      expect([tell.x2, tell.y2]).toEqual([launch.x, launch.y]);
    }
    if (landed) break;
  }
  expect(guarded).toBe(true);
  expect(landed).toBe(true);
  expect(state.rider.pos.y).toBeLessThan(wall.y - wall.r);
  expect(state.rider.pos.y).toBeCloseTo(state.rider.prev.y);
});
