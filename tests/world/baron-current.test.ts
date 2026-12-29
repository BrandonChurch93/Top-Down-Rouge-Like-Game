import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { lordOwn } from '../../src/sim/boss/lords/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { hazard, strikesNow } from '../../src/world/marks/paint';
import { steerTo } from '../sim/boss/can-do-ride';
import { StandRider } from '../sim/integration/bed';
import { inPart, recorder } from './marks/raster';

it('rides through the spent return of the Toll and off the next Empty Basin stem', () => {
  const level = 'LA3.10';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  let x = 0, y = 0, hits = 0, axis = 0, hp = 0;
  let drop = false, reachedNotch = false, escaped = false;
  for (let i = 0; i < 3200 && !state.run.end; i++) {
    const events = sim.step(state.run.overlay ? rider.inputs(state) : steerTo(x, y)).events;
    scene.tick(state, events);
    const f = state.boss, now = state.clock.tick;
    if (f?.stage !== 'fight') continue;
    const own = lordOwn(f), r = state.rider.pos, ring = f.ring!;
    const boss = state.enemies.find(e => e.id === f.enemyId)!;
    if (own.phase < 3 && own.step === 'strike') modules.enemies.damage(state, ctx, {
      enemyId: boss.id, amount: boss.maxHp * 2, weapon: 'greatsword', crit: false,
    });
    const rows = scene.list(state, 0).filter(q => q.kind === 'hazard' && !q.edges && !q.line);
    const stem = rows.find(q => q.basinArm === 'stem');
    const tide = rows.find(q => q.card === 'B5');
    const aim = (a: number, distance: number) => {
      x = ring.x + distance * Math.cos(a) - r.x;
      y = ring.y + distance * Math.sin(a) - r.y;
    };
    for (const e of events) if (e.type === 'riderHit' && e.attack === 'The Toll Returns') {
      hits++;
      hp = state.rider.hp;
    }
    if (hits && own.card === 'B5' && own.step === 'strike') {
      expect(tide?.seen).toBe('spent');
      const { sink, parts } = recorder(.01, now);
      hazard(tide!, sink);
      expect(strikesNow(tide!, sink)).toBe(false);
      expect(parts.length).toBeGreaterThan(0);
      if (tide!.form === 'tell') drop = true;
      else if (drop) {
        const distance = Math.hypot(r.x - ring.x, r.y - ring.y);
        const along = (r.x - ring.x) * Math.cos(axis) + (r.y - ring.y) * Math.sin(axis);
        if (distance >= 1.75 && distance < 3 && along > distance * Math.cos(Math.PI / 8)) {
          expect(parts.some(p => inPart(p, r.x, r.y))).toBe(false);
          reachedNotch = true;
        }
      }
      aim(axis, 2);
    } else if (stem) {
      const direction = Math.atan2(stem.y2 - stem.y, stem.x2 - stem.x);
      aim(direction - Math.PI / 2, 3);
      if (hits && stem.form === 'live') {
        expect(tide).toBeUndefined();
        expect(state.rider.hp).toBe(hp);
        for (const arm of rows.filter(q => q.basinArm)) {
          const { sink, parts } = recorder(.01, now);
          hazard(arm, sink);
          expect(parts.some(p => inPart(p, r.x, r.y))).toBe(false);
        }
        escaped = true;
        break;
      }
    } else if (tide) {
      axis = tide.angle + Math.PI;
      aim(axis + 1, 1.5);
    } else if (hits) {
      expect(tide).toBeUndefined();
      aim(axis, 2);
    } else aim(now * .025, 3);
  }
  expect(hits).toBe(1);
  expect(reachedNotch).toBe(true);
  expect(escaped).toBe(true);
});
