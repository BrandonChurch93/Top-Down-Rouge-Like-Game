import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../../sim/integration/bed';
import { solidCircle } from '../../../src/sim/contract/index';
import { weaponLines } from '../../../src/world/effects/index';
import pack from '../../../public/assets/common/pack.json';
import { factsOf } from '../../../src/sim/weapons/recipes';
import type { InputBody } from '../../../src/sim/index';

it('lands the airborne base shaft on an approaching Raider after Winter Collect on the War Wolf', () => {
  const start = firstRideStart(), bow = 'longbow';
  const sim = createSim({ ...start, firstRun: false,
    loadout: { ...start.loadout, starter: bow, mount: 'mount_war_wolf' } }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, bow);
  modules.cards.grant(state, ctx, partnerRelic(bow));
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 0, y: 2.4 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events.find(e => e.type === 'enemyHit' && e.weapon === bow && e.id === foe.id);
  };
  const flight = () => state.shapes.find(q => q.weapon === bow && q.flight);
  for (let i = 0; i < ctx.ticks(1) && !flight(); i++) step();
  const id = flight()!.id;
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === bow)!.painter;
  const head = () => {
    const shaft = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === id && q.look === bow)!;
    expect(shaft.form).toBe('base');
    const points: number[][] = [];
    paint(shaft, { now: state.clock.tick, add() {}, picture(key, x, y) {
      if (key === 'fx-longbow/arrow') points.push([x, y]);
    } });
    expect(points).toHaveLength(1);
    return { point: points[0]!, shaft };
  };
  head();
  const ride: InputBody = { type: 'steer', x: 1000, y: 0 };
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step([ride]);
  for (let i = 0; i < ctx.ticks(4); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: factsOf(bow)!.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }, ride]);
  }
  expect(state.build.weapons[0]!.form).toBe('evolved');
  head();
  for (let i = 0; i < ctx.ticks(.5); i++) {
    const hit = step([ride]);
    const { point, shaft } = head();
    if (!hit) continue;
    expect(hit).toMatchObject({ castForm: 'base', amount: 24 });
    expect(foe.status['chill']).toHaveLength(2);
    expect(foe.status['frozenUntil']).toBeUndefined();
    expect(point).toEqual([shaft.x2, shaft.y2]);
    return;
  }
  throw Error('No piercing hit after Collect');
});

it('trails the locked Winter shaft when the rider passes the nearest foe during draw', () => {
  const start = firstRideStart(), bow = 'longbow';
  const sim = createSim({ ...start, level: 'LA1.9', firstRun: false, loadout: { ...start.loadout, starter: bow } },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bow);
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  const scene = new SceneModel(), { x, y } = state.rider.pos;
  const [foe] = [[.28, 3], [-4, -1], [-3, -3]].map(([dx, dy]) => {
    const e = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: x + dx!, y: y + dy! }, hpMult: 1, hp: 500, slot: -1 });
    e.spawnTick = e.onScreenTick = -100;
    return e;
  });
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === bow)!.painter;
  let lane: number | undefined, way = 0;
  for (let i = 0; i < ctx.ticks(.7); i++) {
    const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 }, { type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const arrow = scene.list(state, 1).find(q => q.look === bow && q.shape === 'capsule' && (lane === undefined || q.id === lane));
    if (!arrow) continue;
    if (lane === undefined) {
      expect(foe!.pos.x).toBeLessThan(state.rider.pos.x);
      lane = arrow.id;
      way = Math.atan2(arrow.y2 - arrow.y, arrow.x2 - arrow.x);
      expect(Math.cos(way)).toBeLessThan(0);
    }
    const hit = events.find(e => e.type === 'enemyHit' && e.weapon === bow);
    if (hit?.type !== 'enemyHit') continue;
    expect(hit.id).toBe(foe!.id);
    expect(hit.arrowWay).toBeCloseTo(way);
    const trails: number[] = [];
    paint(arrow, { now: state.clock.tick + 1, picture(_key, _x, _y, _w, _h, rot) { expect(rot).toBeCloseTo(way); },
      add(shape, _x, _y, _w, _h, rot) { if (shape === 'fade') trails.push(rot); } });
    expect(trails.length).toBeGreaterThan(0);
    expect(trails.every(rot => Math.cos(rot - way) < -.99999)).toBe(true);
    return;
  }
  throw Error('No lead Winter hit');
});

it('stops Winter at a ridge raised after release while the other lanes keep flying', () => {
  const bow = 'longbow', start = firstRideStart();
  const sim = createSim({ ...start, level: 'LA1.5', firstRun: false, loadout: { ...start.loadout, starter: bow } },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies, field } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bow);
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  const { x, y } = state.rider.pos;
  const spawn = (dx: number, dy: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: x + dx, y: y + dy }, hpMult: 1, hp: 500, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = ctx.ticks(2);
    return foe;
  };
  const blocked = spawn(3, 0), open = spawn(-4, 0);
  spawn(0, 5);
  const scene = new SceneModel();
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === bow)!.painter;
  let face: number | undefined, stopped = false;
  for (let i = 0; i < ctx.ticks(.7); i++) {
    const side = i < 4 ? 1 : -1;
    const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 }, { type: 'face', side, x: side * 1000, y: 0 }]);
    scene.tick(state, events);
    expect(events.some(e => e.type === 'enemyHit' && e.id === blocked.id)).toBe(false);
    const rows = scene.list(state, 1);
    const arrows = rows.filter(r => r.look === bow && r.shape === 'capsule' && r.endAt === undefined);
    if (face === undefined && arrows.length) {
      expect(arrows).toHaveLength(3);
      expect(state.rider.facing).toBe(-1);
      expect(state.rider.vel.x).toBeGreaterThan(0);
      expect(rows.find(r => r.kind === 'rider')!.bowShot!.angle).toBeCloseTo(0);
      face = state.rider.pos.x + 1.2;
      field.raise!(state, ctx, { shape: solidCircle(face + .5, y, .5), until: ctx.ticks(2),
        owner: 'enemies', stopsShots: true, what: 'ridge' });
    }
    for (const arrow of arrows) {
      if (face === undefined || Math.abs(arrow.x2 + arrow.size - face) > 1e-6) continue;
      paint(arrow, { now: state.clock.tick, add() {}, picture(key, px, py) {
        if (key !== 'fx-longbow/arrow') return;
        expect(px).toBeCloseTo(arrow.x2);
        expect(py).toBeCloseTo(arrow.y2);
        stopped = true;
      } });
    }
    if (events.some(e => e.type === 'enemyHit' && e.id === open.id && e.weapon === bow)) {
      expect(stopped).toBe(true);
      return;
    }
  }
  throw Error('No open Winter hit');
});

it('holds the original Longbow release through Collect and the last pierce of a close shot', () => {
  const start = firstRideStart(), bow = 'longbow';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: bow } },
    1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, bow);
  modules.cards.grant(state, ctx, partnerRelic(bow));
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events.filter(e => e.type === 'enemyHit' && e.weapon === bow);
  };
  const { x, y } = state.rider.pos;
  const spawn = (distance: number) => modules.enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hpMult: 1, hp: 500, slot: -1, pos: { x, y: y - distance },
  });
  const first = spawn(2);
  for (let i = 0; i < ctx.ticks(data.number('w_longbow_windup_s')); i++) step();
  const edge = first.hurtRadius + data.number('w_longbow_arrow_radius_L');
  first.pos.y = y - edge - .2;
  modules.chests.drop(state, ctx, { x, y }, 'elite');
  expect(step()).toMatchObject([{ id: first.id, amount: 24 }]);
  const release = state.clock.tick;
  const targets = [.4, .45, .5, .55].map(d => spawn(edge + d));
  for (let i = 0; i < ctx.ticks(4); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') throw Error('expected chest');
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: factsOf(bow)!.evolvedId }]);
    else break;
  }
  const hits = step([{ type: 'prompt', prompt: 'chestCollect' }]);
  expect(state.build.weapons[0]!.form).toBe('evolved');
  expect(hits).toMatchObject(targets.slice(0, 3).map(e => ({ id: e.id, amount: 24 })));
  expect(targets[0]!.status['chill']).toHaveLength(2);
  expect(targets[0]!.status['frozenUntil']).toBeUndefined();
  expect(scene.list(state, 1).filter(q => q.kind === 'number')).toHaveLength(0);
  expect(hits).toMatchObject(targets.slice(0, 3).map(() => ({ castForm: 'base' })));
  expect(state.shapes.filter(s => s.weapon === bow)).toMatchObject([{ form: 'base', from: release }]);
  const shaft = scene.list(state, 1).find(i => i.look === bow && i.shape === 'capsule')!;
  expect(shaft.form).toBe('base');
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === bow)!.painter;
  const angles: number[] = [];
  paint(shaft, { now: state.clock.tick, add() {}, picture(key, _x, _y, _w, _h, angle) {
    if (key === 'fx-longbow/arrow') angles.push(angle);
  } });
  expect(angles).toHaveLength(1);
  expect(angles[0]).toBeCloseTo(-Math.PI / 2);
  step();
  expect(state.shapes.some(s => s.weapon === bow)).toBe(false);
  expect(scene.list(state, 1).find(i => i.kind === 'rider')?.bowShot?.angle).toBeCloseTo(angles[0]!);
  step();
  expect(scene.list(state, 1).find(i => i.kind === 'rider')?.bowShot).toBeUndefined();
  // The next volley belongs to Winter, not to the piercing shaft that just expired.
  for (let i = 0; i < ctx.ticks(2); i++) {
    const fresh = step();
    if (!fresh.length) continue;
    expect(state.shapes.filter(s => s.weapon === bow && s.form === 'evolved')).toHaveLength(3);
    expect(scene.list(state, 1).some(q => q.kind === 'number')).toBe(true);
    expect([first, ...targets].some(e => Number(e.status['frozenUntil']) > state.clock.tick)).toBe(true);
    return;
  }
  throw Error('missing Winter volley');
});

it('seats the shortened arrowhead against cover while the mount rides into it', () => {
  const bow = 'longbow', start = firstRideStart();
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === bow)!.painter;
  const counts: number[] = [];
  for (const winter of [false, true]) {
    const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: bow } },
      1, 'computer', buildModules());
    const { state, ctx } = sim;
    const { cards, weapons, enemies, field } = ctx.modules;
    if (winter) {
      for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bow);
      cards.grant(state, ctx, partnerRelic(bow));
      weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
    }
    const { x, y } = state.rider.pos, face = x + .45;
    enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      hpMult: 1, hp: 500, slot: -1, pos: { x: x + 4, y } });
    field.raise!(state, ctx, { shape: solidCircle(face + .5, y, .5), until: ctx.ticks(2), owner: 'enemies', stopsShots: true });
    const scene = new SceneModel();
    let contacts = 0;
    for (let i = 0; i < ctx.ticks(.6) && !contacts; i++) {
      const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 }]);
      scene.tick(state, events);
      for (const arrow of scene.list(state, 1)) {
        if (arrow.look !== bow || arrow.what !== 'cover' || arrow.endAt !== undefined) continue;
        expect(arrow.x2 + arrow.size).toBeCloseTo(face);
        paint(arrow, { now: state.clock.tick, add() {},
          picture(key, px, _py, w, _h, angle, _tint, _alpha, ax = .5) {
            if (key !== 'fx-longbow/arrow') return;
            expect(px + Math.cos(angle) * w * (1 - ax)).toBeCloseTo(face);
            expect(px - w * ax).toBeGreaterThanOrEqual(state.rider.pos.x - 1e-6);
            contacts++;
          } });
      }
    }
    counts.push(contacts);
  }
  expect(counts).toEqual([1, 3]);
});

it('Winter arrows finish against close cover instead of carrying the glove offset through it', () => {
  const bow = 'longbow', start = firstRideStart();
  const sim = createSim({ ...start, level: 'LA1.5', firstRun: false, loadout: { ...start.loadout, starter: bow } },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies, field } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bow);
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  const { x, y } = state.rider.pos;
  const foe = enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    hpMult: 1, hp: 500, slot: -1, pos: { x, y: y - 4 } });
  const face = y - 1.25;
  field.raise!(state, ctx, { shape: solidCircle(x, face - .5, .5), until: ctx.ticks(2), owner: 'enemies', stopsShots: true });
  const scene = new SceneModel();
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === bow)!.painter;
  let aimed = false, flight = false, stopped = 0;
  for (let i = 0; i < ctx.ticks(.6); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    expect(events.some(e => e.type === 'enemyHit' && e.id === foe.id)).toBe(false);
    const items = scene.list(state, 1);
    const draw = items.find(o => o.kind === 'rider' && o.bowShot)?.bowShot;
    if (draw && draw.pull > 0) {
      expect(draw.angle).toBeCloseTo(-Math.PI / 2);
      aimed = true;
    }
    const arrows = items.filter(o => o.look === bow && o.shape === 'capsule' && o.endAt === undefined);
    if (!arrows.length) {
      if (flight) break;
      continue;
    }
    flight = true;
    expect(arrows).toHaveLength(3);
    for (const arrow of arrows) {
      expect(arrow.form).toBe('evolved');
      paint(arrow, { now: state.clock.tick, add() { throw Error('stand-in'); },
        picture(key, px, py, w, _h, angle, _tint, _alpha, ax = .5) {
          expect(key).toBe('fx-longbow/arrow');
          const tip = py + Math.sin(angle) * w * (1 - ax);
          if (Math.abs(arrow.y2 - arrow.size - face) < 1e-6) {
            expect(px).toBeCloseTo(x);
            expect(py).toBeCloseTo(arrow.y2);
            stopped++;
          }
          expect(tip).toBeGreaterThanOrEqual(face - 1e-6);
        } });
    }
  }
  expect({ aimed, stopped }).toEqual({ aimed: true, stopped: 3 });
});

it('keeps each Winter arrow’s impact direction and freeze on its target while the rider crosses the shot', () => {
  const bow = 'longbow', start = firstRideStart(), modules = buildModules();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: bow } },
    1, 'computer', { ...modules, enemies: { ...modules.enemies, move() {} } });
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bow);
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  const scene = new SceneModel();
  const step = () => {
    const flying = state.shapes.some(q => q.weapon === bow && q.flight);
    const { events } = sim.step(flying ? [{ type: 'steer', x: 0, y: 1000 }] : []);
    scene.tick(state, events);
    return events;
  };
  const rider = state.rider;
  const y = rider.pos.y;
  const targets = [-0.45, 0, 0.45].map(angle => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hpMult: 1, hp: 500, slot: -1,
    pos: { x: rider.pos.x + 4 * Math.cos(angle), y: y + 4 * Math.sin(angle) },
  }));
  for (let i = 0; i < ctx.ticks(data.number('w_longbow_cooldown_s_evolved')); i++) {
    const hits = step().filter(e => e.type === 'enemyHit' && e.weapon === bow);
    if (!hits.length) continue;
    expect(hits).toHaveLength(3);
    expect(rider.pos.y).toBeGreaterThan(y);
    const rows = scene.list(state, 1);
    for (const target of targets) {
      const ice = rows.find(q => q.kind === 'status' && q.id === target.id && q.look === 'frozen')!;
      const spark = rows.find(q => q.kind === 'spark' && q.x === target.pos.x && q.y === target.pos.y)!;
      expect([ice.x, ice.y, ice.stateSince, ice.until]).toEqual([target.pos.x, target.pos.y, state.clock.tick, target.stunUntil]);
      expect([spark.x, spark.y]).toEqual([ice.x, ice.y]);
      const arrow = rows.find(q => q.look === bow && q.shape === 'capsule' &&
        Math.hypot(q.x2 - target.pos.x, q.y2 - target.pos.y) <= q.size + target.hurtRadius)!;
      expect(spark.angle).toBeCloseTo(Math.atan2(arrow.y2 - arrow.y, arrow.x2 - arrow.x), 6);
    }
    return;
  }
  throw new Error('No Winter volley landed');
});
