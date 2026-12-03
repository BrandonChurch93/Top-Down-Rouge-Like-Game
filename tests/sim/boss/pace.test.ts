// How often the loop of each boss of LA1.1 offers the rider an opening, in ticks of fight, against a rider
// who does what the cards ask of him and against a rider who only kites (the lead's question of 7:06 PM, Dec 2).
// The rider here is the stub, moved by the test at knight_ride_speed_L_s; the module's wall holds him.
// Every expected number is computed from the data: the settings, the kit cards, the card Giant Hook.
import { describe, expect, it } from 'vitest';
import { bossBody, bossFixture, enter, events, hookMeasure, own, planNumber, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';
import type { Vec } from '../../../src/sim/contract/index';

type Steer = (f: BossFixture) => Vec;

function unit(x: number, y: number): Vec {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

/** He rides up to the boss and stays inside the reach of its close attack. */
function staysClose(reach: number): Steer {
  return (f) => {
    const b = bossBody(f).pos;
    const r = f.state.rider.pos;
    return Math.hypot(b.x - r.x, b.y - r.y) > reach / 2 ? unit(b.x - r.x, b.y - r.y) : { x: 0, y: 0 };
  };
}

/**
 * He only kites, at full speed, always: straight out to the ring wall on the side away from the boss, then
 * round the wall. The wall turns what he rides into it into a ride along it.
 */
const kites: Steer = (f) => {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const out = unit(r.x - ring.x, r.y - ring.y);
  if (out.x === 0 && out.y === 0) return unit(r.x - b.x, r.y - b.y);
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const wall = ring.r - f.data.number('rider_body_radius_L');
  if (Math.hypot(r.x - ring.x, r.y - ring.y) < wall - stride) return out;
  return unit(out.x - out.y, out.y + out.x);
};

/** One tick: the rider's stride of the steering, then the boss's step. */
function ride(f: BossFixture, steer: Steer): void {
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const way = steer(f);
  const r = f.state.rider.pos;
  rideTo(f, { x: r.x + way.x * stride, y: r.y + way.y * stride });
  tick(f);
}

/** Ride until the boss has played so many whole loops. Gives the ticks ridden; throws if it never does. */
function rideLoops(f: BossFixture, steer: Steer, loops: number): number {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (own(f).loop >= loops) return i;
    ride(f, steer);
  }
  throw new Error(`the boss did not play ${loops} loops in the length of a level`);
}

/** The ticks at which the boss came open and closed again, in order. */
function openings(f: BossFixture): { from: number; ticks: number }[] {
  const out: { from: number; ticks: number }[] = [];
  for (const e of events(f, 'bossOpen')) {
    if (e.type !== 'bossOpen') continue;
    if (e.open) out.push({ from: e.tick, ticks: 0 });
    else out[out.length - 1]!.ticks = e.tick - out[out.length - 1]!.from;
  }
  return out;
}

/** The ticks of one loop of the giant after its first: two Hooks, two rests, the Warcry, the opening. */
function giantLoopTicks(f: BossFixture): number {
  const T = (s: number) => f.ctx.ticks(s);
  const hook = T(hookMeasure('Tell', 's')) + T(hookMeasure('Strike', 's')) + T(hookMeasure('Recovery', 's'));
  const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
  const cry = T(planNumber('giant.warcry.tell_s')) + T(planNumber('giant.warcry.strike_s')) + T(planNumber('giant.warcry.recovery_s'));
  return hook + rest + hook + rest + cry + T(f.data.number('boss_opening_s'));
}

describe('the pace of the giant\'s openings', () => {
  it('a rider who stays within the Hook\'s range is offered one opening of boss_opening_s in every loop, a loop apart', () => {
    const f = bossFixture();
    enter(f, 0);
    const LOOPS = 4;
    rideLoops(f, staysClose(hookMeasure('When', 'L')), LOOPS);
    const got = openings(f);
    expect(got.length).toBe(LOOPS);
    for (const o of got) expect(o.ticks).toBe(f.ctx.ticks(f.data.number('boss_opening_s')));
    // From the second loop on the loop is the same length: the giant never waits for a rider in its range.
    const loop = giantLoopTicks(f);
    for (let i = 2; i < got.length; i++) expect(got[i]!.from - got[i - 1]!.from).toBe(loop);
    // The first loop is longer by its three longer tells, no more.
    expect(got[1]!.from - got[0]!.from).toBe(loop);
    const fightStart = f.state.stats.bossStartTicks[0]!;
    const firstLoop = loop + f.ctx.ticks(f.data.number('boss_first_loop_extra_tell_s')) * 3;
    const walkUp = got[0]!.from + f.ctx.ticks(f.data.number('boss_opening_s')) - fightStart - f.ctx.ticks(planNumber('giant.entry_s')) - firstLoop;
    // What is left over is the walk up to him at the start: less than the ring's width at Walk.
    expect(walkUp).toBeGreaterThanOrEqual(0);
    const walk = f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s');
    expect(walkUp).toBeLessThan(f.ctx.ticks(f.data.number('boss_arena_radius_L') / walk));
  });

  it('PICK of the module: while the rider keeps out of the Hook\'s range the loop waits, with no Hook, no Warcry and no opening; the tell starts when he is in range', () => {
    const f = bossFixture();
    enter(f, 0);
    const ring = f.state.boss!.ring!;
    const range = hookMeasure('When', 'L');
    const wall = ring.r - f.data.number('rider_body_radius_L');
    // As long as four loops would take against a rider in range.
    const span = giantLoopTicks(f) * 4;
    for (let i = 0; i < span; i++) {
      // He is always at the wall, on the far side of the ring's centre from the giant.
      const b = bossBody(f).pos;
      const from = unit(ring.x - b.x, ring.y - b.y);
      const side = from.x === 0 && from.y === 0 ? { x: 1, y: 0 } : from;
      rideTo(f, { x: ring.x + side.x * wall, y: ring.y + side.y * wall });
      tick(f);
      expect(Math.hypot(b.x - f.state.rider.pos.x, b.y - f.state.rider.pos.y)).toBeGreaterThan(range);
    }
    expect(openings(f)).toEqual([]);
    expect(f.state.hazards).toEqual([]);
    expect(f.calls.spawned).toEqual([]);
    expect(own(f).phase).toBe('approach');
    expect(own(f).loop).toBe(0);
    // He stops, the giant walks into its range, and the Hook's tell starts.
    const walk = f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s');
    const walkUp = f.ctx.ticks((ring.r + ring.r) / walk);
    let waited = 0;
    while (own(f).phase === 'approach' && waited < walkUp) {
      tick(f);
      waited += 1;
    }
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('hook');
  });

  it('a rider who kites round the ring wall keeps the giant walking for most of the fight: fewer openings than a loop apart', () => {
    const f = bossFixture();
    enter(f, 0);
    const LOOPS = 8;
    const span = giantLoopTicks(f) * LOOPS;
    let walking = 0;
    for (let i = 0; i < span; i++) {
      ride(f, kites);
      if (own(f).phase === 'approach') walking += 1;
    }
    expect(openings(f).length).toBeLessThan(LOOPS / 2);
    expect(walking).toBeGreaterThan(span / 2);
  });
});

describe('the pace of the Ogre\'s openings', () => {
  it('the Ogre does not wait for the rider: against a rider who only kites every loop still ends in its opening', () => {
    const f = bossFixture();
    enter(f, 1);
    const LOOPS = 3;
    const seen = new Set<string>();
    let endings = 0;
    let before = own(f).phase;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && own(f).loop < LOOPS; i++) {
      ride(f, kites);
      const now = own(f).phase;
      seen.add(now);
      if (now === 'opening' && before !== 'opening') endings += 1;
      before = now;
    }
    expect(own(f).loop).toBe(LOOPS);
    expect(endings).toBe(LOOPS);
    expect(seen.has('approach')).toBe(false);
    // Each loop gave him the opening of boss_opening_s, whatever else came open besides.
    const whole = openings(f).filter((o) => o.ticks === f.ctx.ticks(f.data.number('boss_opening_s')));
    expect(whole.length).toBeGreaterThanOrEqual(LOOPS);
  });

  it('a rider who stays within the Smash\'s range is offered two openings a loop or more: the Smash\'s recovery and the loop\'s end', () => {
    const f = bossFixture();
    enter(f, 1);
    const LOOPS = 3;
    const ticksRidden = rideLoops(f, staysClose(f.data.number('breaker.smash.range_L')), LOOPS);
    const got = openings(f);
    expect(got.length).toBeGreaterThanOrEqual(LOOPS * 2);
    // The open Smash recovery of the card, once a loop.
    const smash = got.filter((o) => o.ticks === f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    expect(smash.length).toBe(LOOPS);
    // A loop is never longer than its parts at their longest: three attacks, two rests, the opening.
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const extra = T(n('boss_first_loop_extra_tell_s'));
    const charge = T(n('breaker.charge.tell_s')) + extra + T(n('breaker.charge.length_L') / n('breaker.charge.pace_L_per_s')) + Math.max(T(planNumber('breaker.charge.recovery_s')) + rest, T(n('breaker.wall_stun_s')));
    const smashAll = T(n('breaker.smash.tell_s')) + extra + T(planNumber('breaker.smash.strike_s')) + T(planNumber('breaker.smash.recovery_s')) + rest;
    const quake = T(n('breaker.quake.tell_s')) + extra + T(planNumber('breaker.quake.strike_s')) + T(planNumber('breaker.quake.recovery_s'));
    const longest = charge + Math.max(charge, smashAll) + quake + T(n('ogre.wrongfoot_open_s')) + T(n('boss_opening_s'));
    expect(ticksRidden).toBeLessThanOrEqual(T(planNumber('boss.entry_s')) + longest * LOOPS);
  });
});
