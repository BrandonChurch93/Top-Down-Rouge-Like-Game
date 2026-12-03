// The way-out check (lead ruling LR29; ENEMIES-bosses.md l.144, l.145, and card B3's Tell at l.280): run once
// when a tell locks. The rider, at the plain riding speed of the knight (knight_ride_speed_L_s), must be able
// to reach a place clear of the mark, where a clear disk of way_out_clear_L fits, in the tell less
// boss_reach_margin_s. The Quake's gap turns toward him by the step of its card until he can; an attack with
// no such place is swapped for its role's plain attack, played with its own full tell.
// Every expected number is read from the settings or from the plan's own line (plan-kit.ts). The distance to
// the gap is found here by a search over a grid of places, not by the module's own arithmetic.
import { describe, expect, it } from 'vitest';
import { at, bossBody, bossFixture, enter, hazard, own, planNumber, radians, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';
import type { Vec } from '../../../src/sim/contract/index';

/** The grid of the search: steps of length and of angle of a test, no numbers of the game. */
const GRID_L = 1 / 64;
const GRID_RAD = 1 / 512;
/** What the search may be off by: a few steps of its grid. */
const SLACK_L = GRID_L * 4;

const turn = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

/** How far the rider may ride in a tell before its strike. */
function reach(f: BossFixture, tellS: number): number {
  return (tellS - f.data.number('boss_reach_margin_s')) * f.data.number('knight_ride_speed_L_s');
}

/** True when a clear disk of way_out_clear_L at a place stands on the floor of the ring. */
function onFloor(f: BossFixture, p: Vec): boolean {
  const ring = ringOf(f);
  return Math.hypot(p.x - ring.x, p.y - ring.y) <= ring.r - f.data.number('way_out_clear_L') / 2;
}

/**
 * How far a place is from the nearest way out of a Quake whose gap has its middle at an angle: a place of the
 * gap, at least as far from the Ogre as where the gap is boss_safe_gap_L wide, where a clear disk of
 * way_out_clear_L touches neither edge of the gap nor the ring wall. A search over a grid; Infinity for none.
 */
function gapAway(f: BossFixture, ogre: Vec, mid: number, from: Vec): number {
  const half = radians(f.data.number('breaker.quake.gap_deg')) / 2;
  const clear = f.data.number('way_out_clear_L') / 2;
  const wide = f.data.number('boss_safe_gap_L') / (2 * Math.sin(half));
  let least = Infinity;
  for (let r = wide; r <= ringOf(f).r * 2; r += GRID_L) {
    for (let a = -half; a <= half; a += GRID_RAD) {
      // The disk is clear of both edges of the gap.
      if (r * Math.sin(half - Math.abs(a)) < clear) continue;
      const p = at(ogre, mid + a, r);
      if (!onFloor(f, p)) continue;
      least = Math.min(least, Math.hypot(p.x - from.x, p.y - from.y));
    }
  }
  return least;
}

/** The gap's middle, found from the shape: the direction straight away from the sector's middle. */
function gapMiddle(f: BossFixture): number {
  const s = hazard(f).shape as { kind: 'sector'; dir: number };
  return s.dir + Math.PI;
}

/** Run to the rest before the Quake of a loop, so that a test may place the two before its tell locks. */
function beforeQuake(f: BossFixture, loop: number): void {
  until(f, () => own(f).loop === loop && own(f).phase === 'recovery' && own(f).attack !== 'quake' && own(f).step > 0, 'the recovery before the Quake');
  untilPhase(f, 'rest');
}

/** The Ogre in the ring, at the rest before the Quake of its second loop (a plain tell, no first-loop extra). */
function ogre(loop = 1): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  beforeQuake(f, loop);
  return f;
}

/** Run to the last tick of the rest under way, place the Ogre and the rider, and take the tick the next tell locks on. */
function lockWith(f: BossFixture, ogreAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  const b = bossBody(f);
  b.pos = { ...ogreAt };
  b.prev = { ...ogreAt };
  rideTo(f, riderAt);
  // The tell locks at the top of the tick, before any walk: the two are where the test put them.
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(b.pos).toEqual(ogreAt);
}

describe("the way-out check on the Quake Stomp's gap", () => {
  it('the reach of a plain Quake tell is the tell less boss_reach_margin_s at knight_ride_speed_L_s: the reach and the time that card B3 names', () => {
    const f = ogre();
    const tell = f.data.number('breaker.quake.tell_s');
    expect(tell - f.data.number('boss_reach_margin_s')).toBeCloseTo(planNumber('breaker.quake.reach_s'));
    expect(reach(f, tell)).toBeCloseTo(planNumber('breaker.quake.reach_L'));
  });

  it('the gap counts from where it is boss_safe_gap_L wide: the distance from the Ogre that card B3 names', () => {
    const f = ogre();
    const half = radians(f.data.number('breaker.quake.gap_deg')) / 2;
    // The plan writes the distance to two places.
    expect(f.data.number('boss_safe_gap_L') / (2 * Math.sin(half))).toBeCloseTo(planNumber('breaker.quake.gap_from_L'), 2);
  });

  it('a gap in reach stays where its card puts it; a gap out of reach turns toward the rider by whole steps of its card, and stops at the first in reach', () => {
    const offset = radians(f0().data.number('breaker.quake.gap_offset_deg'));
    const step = radians(planNumber('breaker.quake.gap_turn_step_deg'));
    const turned = new Set<number>();
    // The rider at many distances along one line from an Ogre at the ring's middle, and off that line.
    const ring = ringOf(f0());
    const far = ring.r - f0().data.number('rider_body_radius_L');
    const COUNT = 12;
    for (let i = 1; i <= COUNT; i++) {
      for (const bearing of [0, Math.PI / 3, -Math.PI / 2]) {
        const f = ogre();
        const centre = { x: ring.x, y: ring.y };
        // The Ogre half-way out along a line, the rider on a line through the ring's middle.
        const ogreAt = at(centre, bearing + Math.PI / 2, (ring.r / 2) * (i % 2));
        const riderAt = at(centre, bearing, (far * i) / COUNT);
        lockWith(f, ogreAt, riderAt);
        if (own(f).attack !== 'quake') continue;
        const b = bossBody(f).pos;
        const aim = Math.atan2(riderAt.y - b.y, riderAt.x - b.x);
        const can = reach(f, f.data.number('breaker.quake.tell_s'));
        // The second loop: the gap starts on the right, the aim plus the offset (the module's PICK of l.280).
        const k = Math.round((offset - turn(gapMiddle(f) - aim)) / step);
        expect(turn(gapMiddle(f) - aim)).toBeCloseTo(offset - k * step);
        expect(k).toBeGreaterThanOrEqual(0);
        expect(offset - k * step).toBeGreaterThanOrEqual(-step / 2);
        // The gap it locked is in the rider's reach ...
        expect(gapAway(f, b, gapMiddle(f), riderAt)).toBeLessThanOrEqual(can + SLACK_L);
        // ... and no gap of a smaller turn was.
        for (let j = 0; j < k; j++) expect(gapAway(f, b, aim + offset - j * step, riderAt)).toBeGreaterThan(can - SLACK_L);
        turned.add(k);
      }
    }
    // Both were seen: a gap that stayed and a gap that turned.
    expect(turned.has(0)).toBe(true);
    expect([...turned].some((k) => k > 0)).toBe(true);
  });

  it('in the first loop the gap starts on the other side and turns the other way round', () => {
    const f = ogre(0);
    const ring = ringOf(f);
    const offset = radians(f.data.number('breaker.quake.gap_offset_deg'));
    const step = radians(planNumber('breaker.quake.gap_turn_step_deg'));
    const riderAt = at(ring, 0, ring.r - f.data.number('rider_body_radius_L'));
    lockWith(f, at(ring, Math.PI, ring.r / 2), riderAt);
    expect(own(f).attack).toBe('quake');
    const b = bossBody(f).pos;
    const aim = Math.atan2(riderAt.y - b.y, riderAt.x - b.x);
    const k = Math.round((offset + turn(gapMiddle(f) - aim)) / step);
    expect(k).toBeGreaterThan(0);
    expect(turn(gapMiddle(f) - aim)).toBeCloseTo(-(offset - k * step));
    // The first loop tells longer, and the rider's reach is longer by it.
    const can = reach(f, f.data.number('breaker.quake.tell_s') + f.data.number('boss_first_loop_extra_tell_s'));
    expect(gapAway(f, b, gapMiddle(f), riderAt)).toBeLessThanOrEqual(can + SLACK_L);
    expect(gapAway(f, b, aim - offset + (k - 1) * step, riderAt)).toBeGreaterThan(can - SLACK_L);
  });

  it('the band of the strike leaves the turned gap clear: a rider who rides to the way out is not in the band', () => {
    const f = ogre();
    const ring = ringOf(f);
    const riderAt = at(ring, 0, ring.r - f.data.number('rider_body_radius_L'));
    lockWith(f, at(ring, Math.PI, ring.r / 2), riderAt);
    const b = bossBody(f).pos;
    const mid = gapMiddle(f);
    const half = radians(f.data.number('breaker.quake.gap_deg')) / 2;
    untilPhase(f, 'strike', 'quake');
    expect(turn(gapMiddle(f) - mid)).toBeCloseTo(0);
    const s = hazard(f).shape as { kind: 'sector'; dir: number; halfAngle: number };
    expect(s.halfAngle).toBeCloseTo(Math.PI - half);
    expect(b).toEqual(bossBody(f).pos);
  });

  it('with no way out even from a gap on his own line, the Ogre plays its plain attack, the Charge, with its own full tell, and the loop goes on to its opening', () => {
    const f = ogre();
    const ring = ringOf(f);
    // A ring so small that no clear disk stands in it as far from the Ogre as the gap counts from.
    ring.r = f.data.number('way_out_clear_L');
    lockWith(f, { x: ring.x, y: ring.y }, at(ring, 0, ring.r / 2));
    expect(gapAway(f, bossBody(f).pos, 0, f.state.rider.pos)).toBe(Infinity);
    expect(own(f).attack).toBe('charge');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('breaker.charge.tell_s')));
    // After it (in so small a ring the Charge ends in the wall) the loop's own opening comes, as after the Quake.
    untilPhase(f, 'opening');
    expect(own(f).attack).toBe('charge');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).loop).toBe(1);
  });
});

describe('the way-out check on a round mark', () => {
  it("the Ogre's Smash with no place clear of its ring in reach is swapped for the Charge", () => {
    const f = bossFixture();
    enter(f, 1);
    until(f, () => own(f).phase === 'rest' && own(f).step === 0, 'the rest before the Smash');
    const ring = ringOf(f);
    // A ring that lies whole under the Smash's mark: its middle where the mark's middle falls, the rider there.
    ring.r = planNumber('breaker.smash.radius_L');
    const b = bossBody(f);
    lockWith(f, at(ring, Math.PI, b.hurtRadius + planNumber('breaker.smash.offset_L')), { x: ring.x, y: ring.y });
    expect(b.pos).toEqual(at(ring, Math.PI, b.hurtRadius + planNumber('breaker.smash.offset_L')));
    expect(own(f).attack).toBe('charge');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('breaker.charge.tell_s') + f.data.number('boss_first_loop_extra_tell_s')));
  });

  it("the Ogre's Smash in the open ring is played: the rider can ride clear of it", () => {
    const f = bossFixture();
    enter(f, 1);
    until(f, () => own(f).phase === 'rest' && own(f).step === 0, 'the rest before the Smash');
    const ring = ringOf(f);
    lockWith(f, { x: ring.x, y: ring.y }, at(ring, 0, f.data.number('breaker.smash.range_L') / 2));
    expect(own(f).attack).toBe('smash');
  });

  it("the giant's Warcry with no place clear of the cry in reach is swapped for its inherited move, the Hook; in the open ring it is played", () => {
    const small = bossFixture();
    enter(small, 0);
    untilPhase(small, 'recovery', 'hook');
    const ring = ringOf(small);
    until(small, () => own(small).phase === 'rest' && own(small).step === 1, 'the rest before the Warcry');
    ring.r = small.data.number('way_out_clear_L');
    lockWith(small, { x: ring.x, y: ring.y }, at(ring, 0, ring.r / 2));
    expect(own(small).attack).toBe('hook');

    const open = bossFixture();
    enter(open, 0);
    until(open, () => own(open).phase === 'rest' && own(open).step === 1, 'the rest before the Warcry');
    untilPhase(open, 'tell');
    expect(own(open).attack).toBe('warcry');
  });
});

/** A fixture read only for its settings and its ring. */
let shared: BossFixture | null = null;
function f0(): BossFixture {
  if (!shared) {
    shared = bossFixture();
    enter(shared, 1);
  }
  return shared;
}
