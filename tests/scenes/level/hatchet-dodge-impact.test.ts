import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { made, put } from '../../sim/weapons/made_loop';
import { settingNumber } from '../../../src/data/index';
import { weaponLines } from '../../../src/world/effects/index';
import { HATCHETS } from '../../../src/world/effects/hatchets';
import pack from '../../../public/assets/common/pack.json';
import type { InputBody } from '../../../src/sim/index';

it('starts the last hit at the prior pierce, not the glove, on Wildfire Collect', () => {
  const id = 'cinder_hatchets', facts = factsOf(id)!;
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [id],
    loadout: { ...start.loadout, mount: 'mount_war_wolf', starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, id);
  modules.cards.grant(state, ctx, facts.relic);
  const scene = new SceneModel();
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events.filter(e => e.type === 'enemyHit' && e.weapon === id && e.arrowWay === 0);
  };
  const straight = () => state.shapes.find(s => s.weapon === id && s.flight && s.shape.kind === 'capsule'
    && s.shape.y1 === s.shape.y0 && s.shape.x1 > s.shape.x0);
  for (let i = 0; i < ctx.ticks(1) && !straight(); i++) step();
  const blade = straight()!;
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  const point = (alpha: number) => {
    const row = scene.list(state, alpha).find(q => q.kind === 'shape' && q.look === id && q.id === blade.id)!;
    expect(row.form).toBe('base');
    const axes: number[][] = [];
    paint(row, { now: state.clock.tick + alpha, add() {}, picture(key, x, y) {
      if (key === 'fx-hatchet/flight') axes.push([x, y]);
    } });
    expect(axes).toHaveLength(1);
    return axes[0]!;
  };
  const spawn = (x: number, y: number) => modules.enemies.spawn(state, ctx, {
    body: 'enemy_la1_boar_raider', form: 'regular', pos: { x, y }, hp: 500, hpMult: 1, slot: -1,
  });
  const first = spawn(.74, -.26), last = spawn(.96, .26);
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  expect(step()).toMatchObject([{ id: first.id }]);
  const pierced = point(1);
  for (let i = 0; i < ctx.ticks(4); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') throw Error('Expected Wildfire chest');
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: facts.evolvedId }]);
    else break;
  }
  expect(step([{ type: 'prompt', prompt: 'chestCollect' }, { type: 'steer', x: -1000, y: 0 }]))
    .toMatchObject([{ id: last.id, castForm: 'base' }]);
  expect(state.build.weapons.find(w => w.item === id)?.form).toBe('evolved');
  expect(point(0)).toEqual(pierced);
  const end = straight()!.shape;
  if (end.kind !== 'capsule') throw Error('Missing final flight');
  expect(point(1)).toEqual([end.x1, end.y1]);
});

it('keeps the Wildfire release at the drawing Longbow glove even if the launch frame is skipped', () => {
  const start = firstRideStart(), look = 'cinder_hatchets', facts = factsOf(look)!;
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [look],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, data, modules } = sim;
  for (let i = 0; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, look);
  modules.cards.grant(state, ctx, facts.relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -3, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(2);
  const every = new SceneModel(), skipped = new SceneModel();
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === look)!.painter;
  const fan = (scene: SceneModel) => scene.list(state, 1).filter(r => r.look === look && r.shape === 'capsule');
  const painted = (scene: SceneModel) => fan(scene).map(blade => {
    const positions: number[] = [];
    paint(blade, { now: state.clock.tick + 1, add() {}, picture(key, x, y) {
      if (key === 'fx-hatchet/flight') positions.push(x, y);
    } });
    expect(positions.length).toBeGreaterThan(0);
    return positions;
  });
  const release = ctx.ticks(data.number('w_hatchets_windup_s'));
  let compared = false;
  for (let i = 0; i < ctx.ticks(1); i++) {
    const side = i === release ? -1 : 1;
    const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 }, { type: 'face', side, x: side * 1000, y: 0 }]);
    every.tick(state, events);
    skipped.tick(state, events);
    if (i === release) {
      const blades = fan(every);
      expect(blades).toHaveLength(6 + state.build.derived.extraCount);
      expect(blades.every(b => b.x2 < b.x)).toBe(true);
    }
    if (i === release + 1) {
      expect(painted(skipped)).toEqual(painted(every));
      compared = true;
    }
    const hit = events.find(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === 'longbow');
    if (hit?.type === 'enemyHit') {
      expect(compared).toBe(true);
      const arrow = skipped.list(state, 1).find(r => r.look === 'longbow' && r.shape === 'capsule')!;
      const bow = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === 'longbow')!.painter;
      const angles: number[] = [];
      bow(arrow, { now: state.clock.tick, add() {}, picture(key, _x, _y, _w, _h, rot) {
        if (key === 'fx-longbow/arrow') angles.push(rot);
      } });
      expect(Math.cos(angles[0]!)).toBeCloseTo(-1);
      expect(Math.cos(angles[0]! - hit.arrowWay!)).toBeCloseTo(1);
      return;
    }
  }
  throw Error('Missing Longbow hit');
});

it('keeps a close piercing blade on its hit lane after Wildfire evolution and an aim reversal', () => {
  const id = 'cinder_hatchets', facts = factsOf(id)!;
  const run = made('LA1.5', { id, rank: settingNumber('rank_cap'), form: 'base' }, { poolUnlocks: [id] });
  const { state, ctx } = run.sim;
  run.modules.cards.grant(state, ctx, facts.relic);
  const scene = new SceneModel();
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  let target: number | undefined, pierced = false;
  for (let i = 0; i < ctx.ticks(1); i++) {
    const side = target === undefined ? 1 : -1;
    const { events } = run.sim.step([{ type: 'face', side, x: side * 1000, y: 0 }]);
    scene.tick(state, events);
    const blade = scene.list(state, 1).find(b => b.look === id && b.shape === 'capsule' && b.x2 > b.x && b.y2 === b.y);
    if (!blade) continue;
    if (target === undefined) {
      run.modules.weapons.applyRecipe(state, ctx, run.modules.weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
      target = put(run, 'enemy_la1_boar_raider', { x: blade.x + .89, y: blade.y }, 100).id;
      continue;
    }
    const hit = events.some(e => e.type === 'enemyHit' && e.weapon === id && e.id === target && e.arrowWay === 0);
    if (!hit && !pierced) continue;
    expect(blade.form).toBe('base');
    expect(blade.endAt).toBeUndefined();
    const points: number[][] = [];
    paint(blade, { now: state.clock.tick + 1, add() {}, picture(key, x, y) {
      if (key === 'fx-hatchet/flight') points.push([x, y]);
    } });
    expect(points[0]![0]).toBeCloseTo(blade.x2);
    expect(points[0]![1]).toBeCloseTo(blade.y2 - settingNumber('shot_flight_height_L') * HATCHETS.low);
    if (pierced) return;
    pierced = true;
  }
  throw Error('No piercing contact and onward flight');
});

it('keeps the old fan out of Big Hits when the rider turns after Wildfire Collect', () => {
  const id = 'cinder_hatchets', facts = factsOf(id)!;
  const run = made('LA1.5', { id, rank: settingNumber('rank_cap'), form: 'base' }, { poolUnlocks: [id] });
  const { state, ctx } = run.sim;
  run.modules.cards.grant(state, ctx, facts.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof run.sim.step>[0] = []) => {
    const { events } = run.sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const straight = () => state.shapes.find(s => s.weapon === id && s.flight && s.shape.kind === 'capsule'
    && s.shape.y1 === s.shape.y0 && s.shape.x1 > s.shape.x0);
  for (let i = 0; i < ctx.ticks(1) && !straight(); i++) step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
  const blade = straight()!;
  run.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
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
  state.build.derived.critChancePct = 0;
  const foe = put(run, 'enemy_la1_boar_raider', { x: state.rider.pos.x + 5, y: state.rider.pos.y }, 100);
  for (let i = 0; i < ctx.ticks(1); i++) {
    const events = step([{ type: 'face', side: -1, x: -1000, y: 0 }]);
    const hit = events.find(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === id);
    if (hit?.type !== 'enemyHit') continue;
    expect(hit.arrowWay).toBeCloseTo(0);
    const rows = scene.list(state, 1);
    expect(rows).toContainEqual(expect.objectContaining({ kind: 'shape', look: id, id: blade.id, form: 'base' }));
    expect(rows.filter(r => r.kind === 'number').map(r => r.value)).toEqual([]);
    return;
  }
  throw Error('No contact from the old fan');
});

it('separates the airborne fan at Collect from the first Wildfire burst on a moving foe', () => {
  const look = 'cinder_hatchets', start = firstRideStart(), facts = factsOf(look)!;
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3', poolUnlocks: [look],
    loadout: { ...start.loadout, starter: look } }, 1, 'computer', buildModules());
  const { state, ctx, data, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, look);
  modules.cards.grant(state, ctx, facts.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }, ...inputs]);
    scene.tick(state, events);
    return events;
  };
  const { x, y } = state.rider.pos;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: x + 4.8, y }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  for (let i = 0; i < ctx.ticks(.5) && !state.shapes.some(s => s.weapon === look && s.shape.kind === 'capsule'); i++) step();
  modules.chests.drop(state, ctx, { x, y }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(4); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') throw Error('expected chest');
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: facts.evolvedId }]);
    else break;
  }
  step([{ type: 'prompt', prompt: 'chestCollect' }]);
  expect(state.build.weapons[0]!.form).toBe('evolved');
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === look)!.painter;
  let old = false;
  const contacts: { x: number; y: number }[] = [];
  for (let i = 0; i < ctx.ticks(2); i++) {
    const events = step();
    const rows = scene.list(state, 1);
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.id !== foe.id || e.weapon !== look || e.kind === 'status') continue;
      if (e.amount === 12) {
        old = true;
        expect(rows.some(r => r.kind === 'number')).toBe(false);
      } else if (e.amount === 14) {
        contacts.push({ ...e.pos });
        expect(rows.some(r => r.kind === 'number')).toBe(true);
        const blade = rows.find(r => r.look === look && r.shape === 'capsule' && r.form === 'evolved' &&
          Math.abs(Math.atan2(r.y2 - r.y, r.x2 - r.x) - e.arrowWay!) < 1e-5)!;
        const distances: number[] = [];
        const lift = data.number('shot_flight_height_L') * HATCHETS.low;
        paint(blade, { now: state.clock.tick + 1, add() {}, picture(key, x, y) {
          if (key === 'fx-hatchet/flight') distances.push(Math.hypot(x - e.pos.x, y + lift - e.pos.y));
        } });
        expect(distances[0]).toBeLessThanOrEqual(foe.hurtRadius + blade.size);
      }
    }
    const circles = rows.filter(r => r.look === look && r.shape === 'circle');
    if (!circles.length) continue;
    expect(old).toBe(true);
    for (const circle of circles) {
      expect(foe.pos.x).not.toBe(circle.x);
      const blasts: { x: number; y: number }[] = [];
      paint(circle, { now: state.clock.tick + 1, add() {}, picture(key, x, y) {
        if (key === 'fx-fireball/blast') blasts.push({ x, y });
      } });
      expect(contacts).toContainEqual(blasts[0]);
      expect(events.some(e => e.type === 'weaponFired' && e.weapon === look && e.beat === 'burst' &&
        e.pos.x === blasts[0]!.x && e.pos.y === blasts[0]!.y)).toBe(true);
    }
    return;
  }
  throw Error('missing first Wildfire burst');
});

it.each([false, true])('keeps impact cues on the thrown fan while dodging (Wildfire: %s)', evolved => {
  const look = 'cinder_hatchets', start = firstRideStart();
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
  state.rider.pos = { x: state.field.bounds!.x1! - 4.5, y: 0 };
  state.rider.prev = { ...state.rider.pos };
  const spawn = (x: number, y: number, hp: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hpMult: 1, hp, slot: -1 });
    foe.onScreenTick = foe.spawnTick = -100;
    foe.stunUntil = 100;
    return foe;
  };
  const scene = new SceneModel();
  let target: ReturnType<typeof spawn> | undefined, splash: ReturnType<typeof spawn> | undefined;
  let angle = 0, landed = false;
  for (let i = 0; i < 48; i++) {
    const side = target ? -1 : 1;
    const { events } = sim.step([{ type: 'steer', x: 0, y: -1000 }, { type: 'face', side, x: side * 1000, y: 0 }]);
    scene.tick(state, events);
    if (!target) {
      const fan = state.shapes.flatMap(s => s.weapon === look && s.shape.kind === 'capsule' ? [s.shape] : []);
      if (!fan.length) continue;
      const outer = fan.sort((a, b) => b.y1 - a.y1)[0]!;
      angle = Math.atan2(outer.y1 - outer.y0, outer.x1 - outer.x0);
      const c = Math.cos(angle), s = Math.sin(angle);
      target = spawn(outer.x0 + 4 * c, outer.y0 + 4 * s, evolved ? 500 : 1);
      if (evolved) splash = spawn(target.pos.x - .76 * s, target.pos.y + .76 * c, 1);
      continue;
    }
    const rows = scene.list(state, 1);
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.weapon !== look || e.kind === 'status') continue;
      const direct = e.id === target.id;
      const direction = direct ? angle : angle + Math.PI / 2;
      const sparks = rows.filter(r => r.kind === 'spark' && r.x === e.pos.x && r.y === e.pos.y);
      expect(sparks.length).toBeGreaterThan(0);
      for (const spark of sparks) expect(spark.angle).toBeCloseTo(direction, 6);
      expect(e.arrowWay).toBeCloseTo(direction, 6);
      if (direct) landed = true;
      if (!evolved || !direct) {
        expect(landed).toBe(true);
        if (evolved) {
          expect(e.id).toBe(splash!.id);
          expect(events.some(b => b.type === 'weaponFired' && b.weapon === look && b.beat === 'burst' &&
            b.pos.x === target!.pos.x && b.pos.y === target!.pos.y)).toBe(true);
        }
        const death = rows.find(r => r.kind === 'burst' && r.x === e.pos.x && r.y === e.pos.y);
        expect(death?.angle).toBeCloseTo(direction, 6);
        return;
      }
    }
  }
  throw Error('No lethal Hatchet impact');
});
