import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { HUNT_ARROW } from '../../../src/world/effects/hunt';
import { recorder } from './run';
import { EAGLE_FRAME, FALCON_FRAME } from '../../../src/world/effects/falcons';
import { factsOf } from '../../../src/sim/weapons/recipes';

it('steers the same Hunt shafts onto the nearest survivor when their marked prey falls in flight', () => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds],
    loadout: { ...start.loadout, starter: bow } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, enemies, chests } = ctx.modules;
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  const scene = new SceneModel();
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const spawn = (x: number, y: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hpMult: 1, hp: 1000, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = ctx.ticks(5);
    return foe;
  };
  const prey = spawn(5, 0);
  const both = () => [bow, birds].every(w => state.shapes.some(s => s.weapon === w && s.flight));
  for (let n = 0; n < data.stepHz && !both(); n++) step();
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  expect(both()).toBe(true);
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') throw Error('expected fusion chest');
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: hunt }]);
    else { step([{ type: 'prompt', prompt: 'chestCollect' }]); break; }
  }
  const marked = () => state.shapes.some(s => s.weapon === hunt && s.what === 'mark');
  for (let i = 0; i < ctx.ticks(3) && !marked(); i++) step();
  expect(marked()).toBe(true);
  for (let n = 0; n < data.stepHz; n++) {
    if (step().some(e => e.type === 'weaponFired' && e.weapon === hunt && e.beat === 'volley')) break;
  }
  const shafts = () => scene.list(state, 1).filter(q => q.look === hunt && q.shape === 'capsule' && q.endAt === undefined);
  const ids = shafts().map(q => q.id);
  expect(ids).toHaveLength(data.number('f_wildhunt_arrows'));
  expect(shafts().every(q => q.y2 === q.y)).toBe(true);
  const ride = () => step([{ type: 'steer', x: 0, y: -1000 }]);
  ride();
  const next = spawn(4, 1.1);
  spawn(-3.75, -1.2); // Nearer the retreating rider, farther from the arrows.
  expect(enemies.damage(state, ctx, { enemyId: prey.id, amount: prey.hp, weapon: null, crit: false }).killed).toBe(true);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === hunt)!.painter;
  const turn = data.number('f_wildhunt_turn_deg_s') * Math.PI / 180 / data.stepHz;
  let angle = 0;
  for (let i = 0; i < ctx.ticks(.5); i++) {
    const events = ride();
    expect(marked()).toBe(false);
    const arrows = shafts();
    expect(arrows.map(q => q.id)).toEqual(ids);
    const rec = recorder();
    for (const arrow of arrows) paint(arrow, { ...rec.sink, now: state.clock.tick + 1 });
    const art = rec.pictures.filter(p => p.frame === HUNT_ARROW);
    expect(art).toHaveLength(ids.length);
    for (const p of art) {
      expect(p.rot).toBeGreaterThan(0);
      expect(Math.abs(p.rot - angle)).toBeLessThanOrEqual(turn + 1e-6);
    }
    angle = art[0]!.rot;
    const hits = events.filter(e => e.type === 'enemyHit' && e.weapon === hunt && e.arrowWay !== undefined);
    if (!hits.length) continue;
    expect(hits).toMatchObject(ids.map(() => ({ id: next.id, arrowWay: expect.closeTo(angle, 5) })));
    expect(state.rider.pos.y).toBeLessThan(0);
    return;
  }
  throw Error('no Hunt contact');
});

it.each(['the_wild_hunt', 'evolved_storm_eagles'])('paints one returning bird per perch when Collect takes a moving-target dive into %s', choice => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds],
    loadout: { ...start.loadout, starter: bow } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, enemies, chests } = ctx.modules;
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  if (choice !== hunt) cards.grant(state, ctx, factsOf(birds)!.relic);
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 5, y: 1 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const lines = weaponLines(key => frames[key]);
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => scene.tick(state, sim.step(inputs).events);
  const dive = () => state.shapes.find(s => s.weapon === birds && s.flight);
  for (let n = 0; n < ctx.ticks(1) && !dive(); n++) step();
  const id = dive()!.id;
  const before = foe.pos.x;
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') {
      expect(chest.choices).toEqual(expect.arrayContaining([hunt, choice]));
      step([{ type: 'prompt', prompt: 'chestChoice', choice }]);
    }
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons.map(w => [w.item, w.form])).toEqual(choice === hunt
    ? [[hunt, 'fusion']] : [[bow, 'base'], [birds, 'evolved']]);
  const count = data.number(choice === hunt ? 'f_wildhunt_falcons' : 'w_falcons_count_evolved') + state.build.derived.extraCount;
  expect(dive()?.id).toBe(id);
  let returned = false;
  for (let i = 0; i < ctx.ticks(1); i++) {
    step();
    const rec = recorder();
    for (const item of scene.list(state, 1)) {
      if (item.kind !== 'shape' || (item.look !== birds && item.look !== hunt)) continue;
      lines.find(l => l.look === item.look)!.painter(item, { ...rec.sink, now: state.clock.tick });
      if (item.id === id && item.endAt !== undefined) {
        expect(item.state).toBe('return');
        returned = true;
      }
    }
    const flock = rec.pictures.filter(p => p.alpha > 0 && (p.frame === FALCON_FRAME || p.frame === EAGLE_FRAME));
    expect(flock, 'tick ' + state.clock.tick).toHaveLength(count);
    expect(flock.every(p => p.alpha === 1)).toBe(true);
  }
  expect(foe.pos.x).not.toBe(before);
  expect(returned).toBe(true);
});

it('counts both airborne evolved parents in Big Hits after Wild Hunt Collect', () => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds],
    loadout: { ...start.loadout, starter: bow } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
    const facts = factsOf(id)!;
    cards.grant(state, ctx, facts.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  }
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 5, y: 1 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const flying = (weapon: string) => state.shapes.some(s => s.weapon === weapon && s.flight);
  for (let n = 0; n < data.stepHz && !(flying(bow) && flying(birds)); n++) step();
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  const flights = state.shapes.filter(s => s.flight && s.form === 'evolved');
  expect(new Set(flights.map(s => s.weapon))).toEqual(new Set([bow, birds]));
  let collected: ReturnType<typeof step> = [];
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: hunt }]);
    else {
      collected = step([{ type: 'prompt', prompt: 'chestCollect' }]);
      break;
    }
  }
  expect(state.build.weapons.map(w => w.item)).toEqual([hunt]);
  state.build.derived.critChancePct = 0;
  const hits = new Set<string>();
  let total = 0;
  for (let n = 0; n < data.stepHz && hits.size < 2; n++) {
    // The volley lands on Collect itself, before the Eagle reaches the target.
    const events = n === 0 ? collected : step();
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.id !== foe.id || !e.weapon) continue;
      expect(flights.some(f => f.weapon === e.weapon && state.shapes.some(s =>
        s.id === f.id && s.slot === 0 && s.form === 'evolved' && s.phase === 'live'))).toBe(true);
      hits.add(e.weapon);
      total += Math.round(e.amount);
    }
    if (total) expect(scene.list(state, 1).filter(i => i.kind === 'number').map(i => i.value)).toEqual([total]);
  }
  expect(hits).toEqual(new Set([bow, birds]));
});

it.each([false, true])('carries the Hunt through a marked elite and fires at the next pack (smoke kill: %s)', smoke => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds, 'censer'],
    loadout: { ...start.loadout, starter: bow } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, enemies, chests } = ctx.modules;
  const scene = new SceneModel();
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  if (smoke) cards.grant(state, ctx, 'censer');
  const step = (inputs: Parameters<typeof sim.step>[0]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step([]);
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') throw new Error('Chest did not open');
    if (state.run.gateTick < chest.inputFrom) step([]);
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: hunt }]);
    else { step([{ type: 'prompt', prompt: 'chestCollect' }]); break; }
  }
  expect(state.build.weapons.map(w => w.item)).toEqual(smoke ? [hunt, 'censer'] : [hunt]);
  const spawn = (x: number, y: number, hp: number, elite = false) => {
    const foe = enemies.spawn(state, ctx, { body: elite ? 'enemy_la1_ironclad_captain' : 'enemy_la1_boar_raider',
      form: elite ? 'namedElite' : 'regular', pos: { x, y }, hpMult: 1, hp, slot: elite ? 0 : -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = 300;
    return foe;
  };
  // Let the second volley leave on the next smoke pulse, after the dive has marked the captain.
  const pulse = Number(state.build.weapons[1]?.own['nextAt']);
  const draw = ctx.ticks(data.number('f_wildhunt_arrow_cooldown_s')) + ctx.ticks(data.number('w_longbow_windup_s'));
  if (smoke) for (let t = state.clock.tick; t < pulse - draw - 1; t++) step([]);
  const captain = spawn(smoke ? 1.5 : 4, 0, 500, true);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === hunt)!.painter;
  let released = -1, rear = -1, pack = -1;
  const victims: number[] = [];
  let firedAgain = false;
  let resumed = false, flewOn = false;
  for (let n = 0; n < ctx.ticks(3); n++) {
    if (smoke && state.clock.tick === pulse - 2) {
      expect(state.shapes.some(s => s.weapon === hunt && s.what === 'mark')).toBe(true);
      captain.hp = 1;
      pack = spawn(-3, 2, 200).id;
    }
    const hand = state.run.overlay;
    if (hand?.kind === 'hand') {
      step(state.run.gateTick < hand.inputFrom ? [] : [{ type: 'skip' }]);
      resumed = !state.run.overlay;
      continue;
    }
    const events = step([{ type: 'steer', x: 0, y: released < 0 || n - released > 19 ? 0 : 1000 }]);
    const rows = scene.list(state, 1);
    const marked = rows.some(q => q.look === hunt && q.what === 'mark' && q.endAt === undefined);
    const volley = events.some(e => e.type === 'weaponFired' && e.weapon === hunt && e.beat === 'volley');
    if (smoke && resumed && !flewOn) {
      const flying = rows.filter(q => q.look === hunt && q.shape === 'capsule' && q.endAt === undefined);
      expect(flying).toHaveLength(data.number('f_wildhunt_arrows'));
      expect(flying.every(q => q.stateSince === pulse && q.x2 > q.x && q.x > 0)).toBe(true);
      flewOn = true;
    }
    if (smoke && events.some(e => e.type === 'enemyKilled' && e.id === captain.id && e.weapon === 'censer')) {
      expect(volley).toBe(true);
      expect(marked).toBe(false);
      const shafts = rows.filter(q => q.look === hunt && q.shape === 'capsule' && q.endAt === undefined);
      expect(shafts).toHaveLength(data.number('f_wildhunt_arrows'));
      expect(shafts.every(q => q.x2 > q.x)).toBe(true);
      released = n;
      continue;
    }
    if (!smoke && volley && marked && released < 0) {
      released = n;
      captain.hp = 1;
      rear = spawn(5.5, 0, 1).id;
      pack = spawn(-3, 2, 200).id;
    }
    if (volley && n > released && released >= 0) {
      expect(marked).toBe(false);
      firedAgain = true;
    }
    for (const hit of events) {
      if (released < 0 || hit.type !== 'enemyHit' || hit.weapon !== hunt || hit.arrowWay === undefined) continue;
      const foe = hit.id === captain.id ? captain : state.enemies.find(e => e.id === hit.id);
      const arrow = rows.find(q => q.look === hunt && q.shape === 'capsule' && q.endAt === undefined &&
        Math.hypot(q.x2 - hit.pos.x, q.y2 - hit.pos.y) <= q.size + (foe?.hurtRadius ?? .4));
      const rec = recorder();
      if (arrow) paint(arrow, { ...rec.sink, now: state.clock.tick });
      const shaft = rec.pictures.find(p => p.frame === HUNT_ARROW)!;
      expect(shaft.rot).toBeCloseTo(hit.arrowWay, 6);
      if (hit.id === pack) {
        expect(firedAgain).toBe(true);
        if (smoke) expect(flewOn).toBe(true);
        expect(victims).toEqual(smoke ? [] : [captain.id, rear]);
        expect(Math.cos(shaft.rot)).toBeLessThan(0);
        return;
      }
      expect(marked).toBe(false);
      expect(firedAgain).toBe(false);
      expect(shaft.rot).toBeCloseTo(0);
      const death = rows.find(q => q.kind === 'burst' && q.x === hit.pos.x && q.y === hit.pos.y);
      expect(death?.angle).toBeCloseTo(shaft.rot, 6);
      victims.push(hit.id);
    }
  }
  throw Error('No transfer');
});
