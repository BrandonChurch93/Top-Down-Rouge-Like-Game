import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { solidCapsule, STEER_GRID, type InputBody } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { weapons } from '../../../src/sim/weapons/index';
import { GLAIVE_CUT, GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';
import { checkRows, ridden } from '../../sim/weapons/helper';
import { fixtureOn, stand, stillAt, walledLevels } from '../../sim/weapons/wall_bed';

const rows = checkRows(GLAIVE_LOOK);
const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const paint = weaponLines(key => pack.frames[key] ?? null).find(line => line.look === GLAIVE_LOOK)!.painter;

it('sheds Winter ice on the return hit even when the War Wolf has outrun the throw radius', () => {
  const start = firstRideStart(), item = GLAIVE_LOOK;
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [item],
    loadout: { ...start.loadout, mount: 'mount_war_wolf' } }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const facts = factsOf(item)!;
  for (let i = 0; i < ctx.data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, facts.relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    hp: 500, hpMult: 1, slot: -1, pos: { x: -2.1, y: 0 } });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(3);
  const scene = new SceneModel();
  let hits = 0;
  for (let n = 0; n < ctx.ticks(1.3); n++) {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    const hit = events.find(e => e.type === 'enemyHit' && e.weapon === item && e.id === foe.id);
    if (hit?.type !== 'enemyHit') continue;
    expect(hit.arrowWay).toBeCloseTo(hits++ ? 0 : Math.PI);
    if (hits < 2) continue;
    const blade = scene.list(state, 1).find(q => q.look === item && q.form === 'evolved' && q.x < 0)!;
    expect(blade.x2 - blade.x).toBeGreaterThan(settingNumber('w_glaive_throw_L_evolved'));
    const chips: number[] = [];
    paint(blade, { now: state.clock.tick + 1, picture() {}, add(shape, x, _y, _w, _h, _angle, colour) {
      if (shape === 'tri' && colour === GLAIVE_CUT.cyan) chips.push(x);
    } });
    expect(chips.length).toBeGreaterThan(0);
    return;
  }
  throw Error('Missing second pass');
});

it('returns the backward Rime throw to the moving hand through Winter Collect', () => {
  const start = firstRideStart(), item = GLAIVE_LOOK;
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [item] }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { modules } = ctx;
  const facts = factsOf(item)!;
  for (let i = 0; i < ctx.data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, facts.relic);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    hp: 500, hpMult: 1, slot: -1, pos: { x: -2.7, y: 0 } });
  foe.stunUntil = ctx.ticks(3);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const ride: InputBody[] = [{ type: 'steer', x: STEER_GRID, y: 0 }, { type: 'face', side: -1, x: -STEER_GRID, y: 0 }];
  const hits: number[] = [];
  for (let n = 0; n < ctx.ticks(7); n++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = o?.kind !== 'chest' ? ride : state.run.gateTick < o.inputFrom ? []
      : o.stage === 'reveal' ? [{ type: 'skip' }]
      : o.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: facts.evolvedId }]
      : [{ type: 'prompt', prompt: 'chestCollect' }, ...ride];
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    const list = scene.list(state, 1);
    for (const e of events) {
      if (e.type === 'enemyHit' && e.id === foe.id && e.weapon === item) {
        hits.push(e.amount);
        expect(e.arrowWay).toBeCloseTo(hits.length === 1 ? Math.PI : 0);
        expect(state.build.weapons.find(w => w.item === item)?.form).toBe(hits.length === 1 ? 'base' : 'evolved');
        // A non-critical base throw on a regular foe is not a Big Hit on either leg.
        expect(list.filter(i => i.kind === 'number' && i.value === e.amount)).toHaveLength(0);
        if (hits.length === 1) modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      }
      if (e.type === 'weaponFired' && e.weapon === item && e.beat === 'catch') {
        expect(e.form).toBe('base');
        expect(hits).toEqual([16, 16]);
        const hand = list.find(q => q.look === item && q.state === 'catch')!;
        expect(hand.x).toBeCloseTo(state.rider.pos.x);
        expect(hand.x).toBeGreaterThan(4.2);
        const rec = recorder();
        paint(hand, { ...rec.sink, now: state.clock.tick + 1 });
        expect(rec.pictures.some(p => p.frame === GLAIVE_FRAME && p.alpha > 0)).toBe(true);
        return;
      }
    }
  }
  throw Error('missing catch');
});

it('keeps Winter’s Crescent continuous across the saddle while its twin stops at a ridge', () => {
  const fx = fixtureOn(GLAIVE_LOOK, rows.at(-1)!, 'LA5.3');
  const { state, ctx, bounds } = fx;
  // Reach the wall partway through a tick so the remaining time is spent homing.
  const wall = bounds.y1!, y = wall - 1.95;
  stand(fx, { x: 0, y }, { x: 0, y: 1 });
  const target = stillAt(fx, { x: 0, y: wall });
  const behind = stillAt(fx, { x: 0, y: y - 2.5 });
  target.body = behind.body = 'enemy_la5_glacial_ram';
  const ridge = ridgeMeasures(), face = y - 1.6;
  fx.modules.field.raise!(state, ctx, { shape: solidCapsule(0, face - ridge.thick / 2, ridge.across, ridge.thick, 0),
    owner: 'enemies', what: 'ridge', until: ctx.ticks(ridge.solid), stopsShots: true });
  const scene = new SceneModel();
  let age = 0, caught = false, stopped = false, jump = -1;
  let blockedId = -1, returningId = -1;
  let previousY = y, turned = false;
  for (let tick = 0; tick < ctx.ticks(1) && !caught; tick++, state.clock.tick++) {
    const r = state.rider;
    r.prev = { ...r.pos };
    // Ride across the throw and double back as the wall blade comes home.
    if (age) r.pos.x = Math.min(age, 22 - age) * .04;
    weapons.fire(state, ctx);
    const events = ctx.takeEvents();
    scene.tick(state, events);
    for (const shot of state.shapes) if (shot.weapon === GLAIVE_LOOK && shot.shape.kind === 'circle') {
      if (shot.shape.y < y) blockedId = shot.id;
      else returningId = shot.id;
    }
    for (const e of events) if (e.type === 'weaponFired') {
      if (e.beat === 'catch') {
        const hands = scene.list(state, 1).filter(q => q.look === GLAIVE_LOOK && q.state === 'catch');
        expect(hands.map(q => q.id)).toEqual([returningId]);
        expect(hands[0]!.x).toBeCloseTo(r.pos.x);
        caught = true;
      }
      if (e.beat === 'end') {
        expect(e.pos.y).toBeCloseTo(face + settingNumber('w_glaive_radius_L'));
        const blocked = scene.list(state, 1).find(q => q.id === blockedId && q.kind === 'shape')!;
        expect(blocked.y).toBeCloseTo(e.pos.y);
        expect(blocked.angle).toBeCloseTo(-Math.PI / 2);
        expect(blocked.glaivePose).toBeUndefined();
        const rec = recorder();
        paint(blocked, { ...rec.sink, now: state.clock.tick + 1 });
        const ice = rec.pictures.find(p => p.frame === GLAIVE_FRAME)!;
        expect(ice.x).toBeCloseTo(e.pos.x);
        expect(ice.y).toBeCloseTo(e.pos.y - settingNumber('shot_flight_height_L') * .5);
        stopped = true;
      }
    }
    const shot = state.shapes.find(q => q.flight && q.shape.kind === 'circle' && q.shape.y > y);
    if (!shot || shot.shape.kind !== 'circle') continue;
    age++;
    expect(shot.shape.y).toBeLessThanOrEqual(wall);
    const sample = (alpha: number) => {
      const row = scene.list(state, alpha).find(q => q.kind === 'shape' && q.id === shot.id)!;
      const rec = recorder();
      paint(row, { ...rec.sink, now: state.clock.tick + alpha });
      const ice = rec.pictures.find(p => p.frame === GLAIVE_FRAME)!;
      return { offset: row.x - row.x2, x: ice.x, y: ice.y, angle: row.angle };
    };
    const a = sample(0), b = sample(1);
    if (!turned && shot.sinceTurn! < previousY - y) {
      const out = wall - previousY;
      expect(out).toBeGreaterThan(0);
      expect(shot.sinceTurn).toBeGreaterThan(0);
      const tip = sample(out / (out + shot.sinceTurn!));
      expect(tip.x).toBeCloseTo(0, 6);
      expect(tip.y).toBeCloseTo(wall - settingNumber('shot_flight_height_L') * .5, 6);
      expect(b.angle).toBeCloseTo(Math.atan2(r.pos.y - wall, r.pos.x), 6);
      turned = true;
    }
    previousY = shot.shape.y;
    if (a.offset < 0 && b.offset > 0) {
      const t = -a.offset / (b.offset - a.offset);
      jump = Math.abs(sample(t + .0001).x - sample(t - .0001).x);
    }
  }
  expect(stopped && turned && caught).toBe(true);
  expect(fx.hits.filter(h => h.kind !== 'status').map(h => h.enemyId)).toEqual([target.id, target.id]);
  expect(jump).toBeGreaterThanOrEqual(0);
  expect(jump).toBeLessThan(.001);
});

it.each([rows[0]!, rows.at(-1)!])('$label: turning at the LA5 wall does not invent a trail past the face', row => {
  const courtyard = walledLevels().find(w => w.shape === WALLED_COURTYARD)!;
  const fx = fixtureOn(GLAIVE_LOOK, row, `LA5.${Number(courtyard.level.split('.')[1])}`);
  const { state, ctx, bounds } = fx;
  const wall = bounds.x1!;
  stand(fx, { x: wall - 1.9, y: 0 }, { x: 1, y: 0 });
  const target = stillAt(fx, { x: wall, y: 0 });
  target.body = 'enemy_la5_glacial_ram';
  const scene = new SceneModel();
  let turned = false, shed = false;
  for (let tick = 0; tick < 120; tick++, state.clock.tick++) {
    weapons.fire(state, ctx);
    scene.tick(state, ctx.takeEvents());
    const shots = state.shapes.filter(s => s.weapon === GLAIVE_LOOK && s.flight);
    if (!shots.length) continue;
    const items = scene.list(state, 1);
    for (const shot of shots) {
      if (shot.shape.kind !== 'circle') throw new Error('expected a glaive');
      const item = items.find(o => o.kind === 'shape' && o.id === shot.id)!;
      const draw = () => {
        const rec = recorder();
        paint(item, { ...rec.sink, now: state.clock.tick });
        return [rec.parts, rec.pictures] as const;
      };
      const [parts, pictures] = draw();
      expect(pictures.map(p => p.frame)).toEqual([GLAIVE_FRAME]);
      if (Math.abs(shot.shape.x - state.rider.pos.x) > 1) expect(pictures[0]!.x).toBeCloseTo(shot.shape.x);
      if (shot.shape.x <= state.rider.pos.x) continue;
      ridden(fx, 0, 1);
      if (item.size2 > 0 && Math.cos(item.angle) < 0) {
        expect(draw()).toEqual([parts, pictures]);
        expect(parts.filter(p => p.shape === 'tri' && p.x > wall + item.size)).toHaveLength(0);
        turned = true;
        if (parts.some(p => p.shape === 'tri')) shed = true;
      }
    }
    if (turned && shed && !shots.some(s => s.shape.kind === 'circle' && s.shape.x > state.rider.pos.x + .5)) break;
  }
  expect(turned).toBe(true);
  expect(shed).toBe(true);
  expect(fx.hits.filter(hit => hit.enemyId === target.id && hit.kind !== 'status')).toHaveLength(2);
});
