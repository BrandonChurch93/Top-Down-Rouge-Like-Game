import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { solidCircle } from '../../../src/sim/contract/index';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';

it('tracks the piercing Longbow volley while retreating from the ring edge', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3',
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  state.due.bossWarning = 1;
  ctx.modules.boss.warning(state, ctx);
  for (let i = 0; i < 600 && !state.boss?.ring?.locked; i++) sim.step([]);
  const ring = state.boss!.ring!;
  expect(ring.locked).toBe(true);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === 'longbow')!.painter;
  state.build.relics.push({ item: 'relic_quiver', rank: 1, form: 'base', since: state.clock.tick, own: {} });
  ctx.modules.weapons.rebuild(state, ctx);
  const at = { x: ring.x + (ring.r - 5) * .8, y: ring.y - (ring.r - 5) * .6 };
  Object.assign(state.rider.pos, at);
  const foe = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: at.x + 1.8, y: at.y - 1.8 }, hp: 200, hpMult: 1, slot: -1 });
  foe.stunUntil = state.clock.tick + 100;
  ctx.modules.field.raise!(state, ctx, { shape: solidCircle(at.x + 3.3, at.y - 3, .55),
    until: state.clock.tick + 100, owner: 'enemies', stopsShots: true });
  let id: number | undefined, bearing = 0, hit = false, stopped = false;
  for (let i = 0; i < 45; i++) {
    const { events } = sim.step([{ type: 'steer', x: -1000, y: 0 }]);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const arrows = rows.filter(q => q.look === 'longbow' && q.shape === 'capsule');
    if (id === undefined && arrows.length) {
      expect(arrows).toHaveLength(2);
      const shot = arrows.find(q => q.y2 < q.y && q.x2 > q.x)!;
      id = shot.id;
      bearing = shot.angle;
    }
    const arrow = arrows.find(q => q.id === id);
    if (!arrow) continue;
    const rec = recorder();
    paint(arrow, { ...rec.sink, now: state.clock.tick });
    if (arrow.endAt !== undefined) {
      expect(rec.pictures).toHaveLength(0);
      expect(stopped).toBe(true);
      break;
    }
    const shaft = rec.pictures.find(p => p.frame === 'fx-longbow/arrow')!;
    expect(shaft.rot).toBeCloseTo(bearing, 5);
    if (events.some(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === 'longbow')) {
      expect(state.rider.pos.x).toBeLessThan(at.x - 1);
      const spark = rows.find(q => q.kind === 'spark' && q.x === foe.pos.x);
      expect(spark?.angle).toBeCloseTo(bearing, 5);
      hit = true;
    }
    if (!hit) continue;
    expect(shaft.x).toBeCloseTo(arrow.x2, 5);
    expect(shaft.y).toBeCloseTo(arrow.y2, 5);
    const gap = Math.hypot(shaft.x - at.x - 3.3, shaft.y - at.y + 3) - .55 - arrow.size;
    expect(gap).toBeGreaterThanOrEqual(-1e-6);
    if (gap < 1e-6) stopped = true;
  }
  expect(stopped).toBe(true);
});
