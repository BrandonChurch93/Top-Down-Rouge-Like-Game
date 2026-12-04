// The ring wall and the rider (ENEMIES-bosses.md l.84: "Ours is a solid wall. Riding into it stops the horse
// against it ...; the rider slides along it"). The rider module holds him, in its step 5 (on main since
// 07158ab); the boss module's stand-in is gone. These tests keep the wall true beside the boss's fight.
// Every expected number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID, createSim, firstRideStart, stubModules } from '../../../src/sim/index';
import type { Modules } from '../../../src/sim/index';
import { boss } from '../../../src/sim/boss/index';
import { rider } from '../../../src/sim/rider/index';
import { at, bossFixture, enter, hit, bossBody, rideTo, tickWithWall, warn } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 1:22 AM MT, and none stands on
 * vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** How far from the ring's centre the rider's centre may stand: the wall less his body. */
function most(f: BossFixture): number {
  return f.data.number('boss_arena_radius_L') - f.data.number('rider_body_radius_L');
}

function fromCentre(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  return Math.hypot(f.state.rider.pos.x - ring.x, f.state.rider.pos.y - ring.y);
}

describe('the ring wall and the rider', () => {
  it('a rider who rode past the wall is put back on it, on his line from the centre', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const ring = f.state.boss!.ring!;
    const angle = Math.PI / 3;
    rideTo(f, at(ring, angle, ring.r + ring.r));
    tickWithWall(f);
    expect(fromCentre(f)).toBeCloseTo(most(f));
    expect(Math.atan2(f.state.rider.pos.y - ring.y, f.state.rider.pos.x - ring.x)).toBeCloseTo(angle);
  });

  it('he slides along it: what he rides along the wall stays, what he rides into it is lost', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const ring = f.state.boss!.ring!;
    const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
    // He rides the wall on the side of the ring across from the boss, so that for this second only the wall
    // holds him: no body is near enough to touch him or to move him (the rider's soft shove off a boss's body).
    const b = bossBody(f).pos;
    const start = Math.atan2(b.y - ring.y, b.x - ring.x) + Math.PI;
    const turned = (): number => {
      const now = Math.atan2(f.state.rider.pos.y - ring.y, f.state.rider.pos.x - ring.x) - start;
      return Math.atan2(Math.sin(now), Math.cos(now));
    };
    rideTo(f, at(ring, start, most(f)));
    tickWithWall(f);
    expect(turned()).toBeCloseTo(0);
    let round = 0;
    const steps = f.data.stepHz;
    for (let i = 0; i < steps; i++) {
      // Half out through the wall, half along it.
      const p = f.state.rider.pos;
      const out = Math.atan2(p.y - ring.y, p.x - ring.x);
      rideTo(f, at(p, out + Math.PI / 4, stride));
      tickWithWall(f);
      // Never through the wall ...
      expect(fromCentre(f)).toBeCloseTo(most(f));
      // ... and always on along it.
      expect(turned()).toBeGreaterThan(round);
      round = turned();
      // The boss's body stays clear of his for the whole second.
      const body = bossBody(f);
      expect(Math.hypot(body.pos.x - f.state.rider.pos.x, body.pos.y - f.state.rider.pos.y)).toBeGreaterThan(body.radius + f.data.number('rider_body_radius_L'));
    }
    // Along the wall he made about the sideways half of every stride.
    const along = stride * Math.sin(Math.PI / 4) * steps;
    expect(round * most(f)).toBeCloseTo(along, 1);
  });

  it('a rider inside the wall is left where he is', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const ring = f.state.boss!.ring!;
    const pos = at(ring, Math.PI, most(f) / 2);
    rideTo(f, pos);
    tickWithWall(f);
    expect(f.state.rider.pos).toEqual(pos);
  });

  it('nothing holds him through the warning: the faint ring moves with him and has no wall', () => {
    const f = bossFixture({ rider: true });
    warn(f, 0);
    tickWithWall(f);
    const far = at(f.state.rider.pos, 0, f.data.number('boss_arena_radius_L') + f.data.number('boss_arena_radius_L'));
    rideTo(f, far);
    tickWithWall(f);
    expect(f.state.boss!.stage).toBe('warning');
    expect(f.state.rider.pos).toEqual(far);
    expect(f.state.boss!.ring).toMatchObject({ x: far.x, y: far.y, locked: false });
  });

  it('nothing holds him once the middle boss is dead: the wall broke with it', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const ring = { ...f.state.boss!.ring! };
    hit(f, bossBody(f).hp);
    const far = at(ring, 0, ring.r + ring.r);
    rideTo(f, far);
    tickWithWall(f);
    expect(f.state.rider.pos).toEqual(far);
  });
});

describe('the ring wall, with the real rider in the loop of the rules', () => {
  it('a rider who rides straight away from the boss for the whole fight never passes the wall, and stands at it', () => {
    const modules: Modules = stubModules();
    modules.rider = rider;
    modules.boss = boss;
    // A seed of the test: not a number of the game.
    const sim = createSim(firstRideStart(), 7, 'computer', modules);
    const row = sim.data.level(sim.state.meta.start.level).fights[0]!;
    const wall = sim.data.number('boss_arena_radius_L') - sim.data.number('rider_body_radius_L');
    // Time for the wave clock to meet the fight, the warning, and to ride the ring across more than once.
    const cross = (sim.data.number('boss_arena_radius_L') / sim.data.number('knight_ride_speed_L_s')) * 4;
    const bound = sim.ctx.ticks(row.atS + sim.data.number('boss_warning_s') + cross);
    let inFight = 0;
    let farthest = 0;
    for (let i = 0; i < bound && sim.state.run.end === null; i++) {
      // The boss enters on the side he faces, so he rides one way to the fight and the other way in it: away
      // from the boss, which walks slower than he rides.
      const way = sim.state.boss?.stage === 'fight' ? -STEER_GRID : STEER_GRID;
      sim.step(sim.state.run.overlay === null ? [{ type: 'steer', x: way, y: 0 }] : []);
      const fight = sim.state.boss;
      if (!fight || fight.stage !== 'fight') continue;
      inFight += 1;
      const ring = fight.ring!;
      const out = Math.hypot(sim.state.rider.pos.x - ring.x, sim.state.rider.pos.y - ring.y);
      farthest = Math.max(farthest, out);
    }
    expect(inFight).toBeGreaterThan(sim.ctx.ticks(cross / 2));
    expect(farthest).toBeCloseTo(wall);
  });
});
