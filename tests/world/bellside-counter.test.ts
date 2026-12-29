import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { vulnerableLA3 } from '../../src/world/bodies/vulnerable-la3';
import { recorder } from './marks/raster';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { register, unregister } from '../../src/world/index';
import { paintBellside } from '../../src/world/bellside';
import { breakersOf, steerTo, STAND } from '../sim/boss/can-do-ride';
import { EveryTickRider } from '../sim/integration/bed';

it('rides the painted Bellside lip and counters through the extended opening', () => {
  const { level, fight } = breakersOf(3)[0]!;
  const seed = 20261204;
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, seed, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new EveryTickRider(seed);
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;
  register('burst', 'bellside', '', paintBellside);
  try {
    let steer: typeof STAND | null = null, start = -1, caught = -1, hp = 0;
    let counter = false, left = false, right = false;
    for (let i = 0; i < 2400; i++) {
      const inputs = rider.inputs(state);
      const events = sim.step(steer ? [...inputs.filter(e => e.type !== 'steer'), ...steer] : inputs).events;
      scene.tick(state, events);
      const f = state.boss, now = state.clock.tick;
      if (f?.stage !== 'fight') continue;
      const rows = scene.list(state, 0);
      const lip = rows.find(q => q.look === 'bellside');
      const boss = state.enemies.find(e => e.id === f.enemyId)!;
      const body = rows.find(q => q.kind === 'enemy' && q.id === boss.id)!;
      if (!lip) {
        if (caught >= 0) break;
        steer = STAND;
        continue;
      }
      if (!hp) hp = state.rider.hp;
      expect(state.rider.hp).toBe(hp);
      const p = state.rider.pos;
      if (lip.state === 'preview') {
        const d = lip.size + ctx.data.number('rider_body_radius_L') * 1.5;
        const dx = lip.x + d*Math.cos(lip.angle) - p.x, dy = lip.y + d*Math.sin(lip.angle) - p.y;
        steer = Math.hypot(dx,dy) < .06 ? STAND : steerTo(dx,dy);
      } else {
        if (start < 0) start = now;
        steer = steerTo(lip.x-p.x, lip.y-p.y);
        if (lip.state === 'caught' && caught < 0) caught = now;
        expect(f.open).toBe(true);
        const pose = vulnerableLA3(body, recorder(0, now).sink, 'field-la3/' + boss.body + '_open', 0, 0, 1, 1, 0);
        if (caught < 0) expect(pose?.pins).toBeUndefined();
        else {
          // Ride around the outside to sword range, not through the disk.
          steer = steerTo(boss.pos.x - p.x, boss.pos.y - p.y);
          expect(Math.hypot(p.x - lip.x, p.y - lip.y)).toBeGreaterThan(lip.size);
          expect(body.until).toBe(start + ctx.ticks(ctx.data.number('colossus.sinkhole.open_s')));
          const swing = pose?.pins?.points.find(p => p.du !== 0)?.du ?? 0;
          left ||= swing < 0;
          right ||= swing > 0;
          counter ||= events.some(e => e.type === 'enemyHit' && e.id === boss.id &&
            e.weapon === 'greatsword' && e.kind !== 'status' && e.amount > 0);
        }
      }
    }
    expect(left && right).toBe(true);
    expect(counter).toBe(true);
    expect(caught).toBeGreaterThan(0);
  } finally {
    unregister('burst', 'bellside', '');
  }
});
