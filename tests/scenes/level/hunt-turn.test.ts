import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { settingNumber } from '../../../src/data';
import { weaponLines } from '../../../src/world/effects';
import { riderPainter } from '../../../src/world/rider';
import { HUNT_ARROW } from '../../../src/world/effects/hunt';
import { FALCON_FRAME, FALCON_STRIKE } from '../../../src/world/effects/falcons';
import type { WorldSink } from '../../../src/contracts/world';

it('looses the Hunt off-axis through a left turn and lands both shaft and falcon on the moving prey', () => {
  const start = firstRideStart(), hunt = 'the_wild_hunt';
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: ['storm_falcons'],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (const id of ['longbow', 'storm_falcons']) {
    for (let rank = Number(id === 'longbow'); rank < settingNumber('rank_cap'); rank++) cards.grant(state, ctx, id);
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === hunt)!);
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: .6, y: 2.6 }, hpMult: 1, hp: 1000, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(l => l.look === hunt)!.painter;
  const ride = riderPainter(k => frames[k]);
  let arrow = false, bird = false, loose = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    const side = i < ctx.ticks(settingNumber('w_longbow_windup_s')) ? 1 : -1;
    const { events } = sim.step([{ type: 'steer', x: -1000, y: 0 }, { type: 'face', side, x: side * 1000, y: 0 }]);
    scene.tick(state, events);
    const release = events.some(e => e.type === 'weaponFired' && e.weapon === hunt && e.beat === 'volley');
    const land = events.some(e => e.type === 'weaponFired' && e.weapon === hunt && e.beat === 'land');
    const hit = events.find(e => e.type === 'enemyHit' && e.weapon === hunt && e.id === foe.id && e.arrowWay !== undefined);
    const rows = scene.list(state, release ? 0 : 1);
    const rider = rows.find(q => q.kind === 'rider')!;
    const pictures: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: state.clock.tick + (release ? 0 : 1), add() {}, picture(...args) { pictures.push(args); } };
    ride(rider, sink);
    for (const q of rows) if (q.look === hunt && q.endAt === undefined) paint(q, sink);
    const shafts = pictures.filter(([k]) => k === HUNT_ARROW);
    if (release) {
      expect(shafts).toHaveLength(2);
      const [, x, y, w, h, a, , , ax, ay] = pictures.find(([k]) => k === 'rider/knight-longbow')!;
      const u = (58 / 93 - ax!) * w, v = (76 / 158 - ay!) * h;
      const gx = x + u * Math.cos(a) - v * Math.sin(a), gy = y + u * Math.sin(a) + v * Math.cos(a);
      const [, sx, sy, length, , rot, , , anchor] = shafts[0]!;
      expect(rider.facing).toBe(-1);
      expect(state.rider.vel.x).toBeLessThan(0);
      expect(Math.cos(rot)).toBeGreaterThan(0);
      expect(Math.hypot(sx - length * anchor! * Math.cos(rot) - gx, sy - length * anchor! * Math.sin(rot) - gy)).toBeLessThan(.012);
      loose = true;
    }
    if (hit && !land) {
      if (hit.type !== 'enemyHit') throw Error('Expected arrow contact');
      const way = hit.arrowWay!;
      const shot = rows.find(q => q.look === hunt && q.shape === 'capsule' && q.endAt === undefined &&
        Math.cos(q.angle - way) > 1 - 1e-10)!;
      const [, x, y] = shafts.find(p => Math.cos(p[5] - way) > 1 - 1e-10)!;
      expect(Math.hypot(x - shot.x2, y - shot.y2)).toBeLessThan(.001);
      arrow = true;
    }
    if (land) {
      expect(pictures.some(([k]) => k === FALCON_FRAME)).toBe(true);
      expect(pictures.some(([k, x, y]) => k === FALCON_STRIKE && x === foe.pos.x && y === foe.pos.y)).toBe(true);
      bird = true;
    }
    if (loose && arrow && bird) return;
  }
  throw Error('No complete Hunt');
});
