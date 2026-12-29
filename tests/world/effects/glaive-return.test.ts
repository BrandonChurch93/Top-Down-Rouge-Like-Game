import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { solidCapsule } from '../../../src/sim/contract/index';
import { ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { weapons } from '../../../src/sim/weapons/index';
import { GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';
import { checkRows, ridden } from '../../sim/weapons/helper';
import { fixtureOn, stand, stillAt, walledLevels } from '../../sim/weapons/wall_bed';

const rows = checkRows(GLAIVE_LOOK);
const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const paint = weaponLines(key => pack.frames[key] ?? null).find(line => line.look === GLAIVE_LOOK)!.painter;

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
