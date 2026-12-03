// The way-out check (lead ruling LR29; ENEMIES-bosses.md l.144, l.145, and card B3's Tell at l.280): run once
// when a tell locks. The measure is LR471 (1) (game-plan/LEAD-RULINGS.md l.594). Point 1: a place counts when a
// clear disk of way_out_clear_L fits there, its centre boss_safe_gap_L / 2 or more from every damage shape and
// way_out_clear_L / 2 or more from every solid (way_out_solid_L between a mark and a solid). Point 2: it is in
// reach when the rider's ground pivot, at the plain riding speed of the knight (knight_ride_speed_L_s), can
// get to any point of such a disk in the tell less boss_reach_margin_s. The Quake's gap turns toward him by the
// step of its card until he can; an attack with no such place is swapped for its role's plain attack, played
// with its own full tell; a plain attack with no such place gives way to the rest (l.145).
// Every expected number is read from the settings or from the plan's own line (plan-kit.ts). The distance to
// the gap is found here by a search over a grid of places, not by the module's own arithmetic.
import { describe, expect, it } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, hazard, hookMeasure, own, planNumber, radians, rideTo, tick, until, untilPhase } from './helpers';
import { boss } from '../../../src/sim/boss/index';
import type { BossFixture } from './helpers';
import type { Vec } from '../../../src/sim/contract/index';

/** The grid of the search: the step of a test between two places, along a row and between rows; no number of the game. */
const GRID_L = 1 / 64;
/** What the search may be off by: a few steps of its grid. */
const SLACK_L = GRID_L * 4;
/** The limit of the test that searches the grid for many places, in ms: a loaded machine's, no number of the game. */
const SEARCH_LIMIT_MS = 60 * 1000;

const turn = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

/** How far the rider may ride in a tell before its strike. */
function reach(f: BossFixture, tellS: number): number {
  return (tellS - f.data.number('boss_reach_margin_s')) * f.data.number('knight_ride_speed_L_s');
}

/** How far the centre of a disk that counts may be from the rider: his pivot gets to the nearest point of the disk (LR471 (1) point 2). */
function centreIn(f: BossFixture, tellS: number): number {
  return reach(f, tellS) + f.data.number('way_out_clear_L') / 2;
}

/** How far the centre of a disk that counts keeps from a damage shape (LR471 (1) point 1). */
function fromDamage(f: BossFixture): number {
  return f.data.number('boss_safe_gap_L') / 2;
}

/** True when a clear disk of way_out_clear_L at a place stands on the floor of the ring. */
function onFloor(f: BossFixture, p: Vec): boolean {
  const ring = ringOf(f);
  return Math.hypot(p.x - ring.x, p.y - ring.y) <= ring.r - f.data.number('way_out_clear_L') / 2;
}

/**
 * How far a place is from the nearest way out of a Quake whose gap has its middle at an angle: the centre of a
 * disk in the gap, boss_safe_gap_L / 2 or more from both edges of the gap (so no nearer the Ogre than where the
 * gap is boss_safe_gap_L wide) and way_out_clear_L / 2 or more from the ring wall. A search over a grid;
 * Infinity for none.
 */
function gapAway(f: BossFixture, ogre: Vec, mid: number, from: Vec): number {
  const half = radians(f.data.number('breaker.quake.gap_deg')) / 2;
  const clear = fromDamage(f);
  const wide = f.data.number('boss_safe_gap_L') / (2 * Math.sin(half));
  let least = Infinity;
  const ring = ringOf(f);
  // No place of the floor is farther from the Ogre than the far side of the ring wall.
  const farthest = Math.hypot(ogre.x - ring.x, ogre.y - ring.y) + ring.r;
  const fromOgre = Math.hypot(from.x - ogre.x, from.y - ogre.y);
  for (let r = wide; r <= farthest; r += GRID_L) {
    // A place this far from the Ogre is at least the difference of the two distances from the rider: a row
    // that cannot hold a nearer place than the nearest found is passed over.
    if (Math.abs(r - fromOgre) >= least) continue;
    // Along a row the places are a step of the grid apart.
    for (let a = -half; a <= half; a += GRID_L / r) {
      // The disk's centre keeps its distance from both edges of the gap.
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
function lockWith(f: BossFixture, ogreAt: Vec, riderAt: Vec, phase = 'tell'): void {
  until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  const b = bossBody(f);
  b.pos = { ...ogreAt };
  b.prev = { ...ogreAt };
  rideTo(f, riderAt);
  // The tell locks at the top of the tick, before any walk: the two are where the test put them.
  tick(f);
  expect(own(f).phase).toBe(phase);
  if (phase === 'tell') expect(b.pos).toEqual(ogreAt);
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
        const can = centreIn(f, f.data.number('breaker.quake.tell_s'));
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
  }, SEARCH_LIMIT_MS);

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
    const can = centreIn(f, f.data.number('breaker.quake.tell_s') + f.data.number('boss_first_loop_extra_tell_s'));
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
    // A ring whose wall is where the gap starts to count: no disk of the gap stands on its floor. Behind the
    // Ogre the floor has a place clear of the Charge's lane.
    ring.r = planNumber('breaker.quake.gap_from_L');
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
    // A ring round the Smash's mark with its wall boss_safe_gap_L / 2 from the mark: no disk between the two is
    // that far from the mark and way_out_clear_L / 2 from the wall. Its middle is where the mark's middle
    // falls, the rider there; to the side of the Charge's lane the floor has a place clear of it.
    ring.r = planNumber('breaker.smash.radius_L') + fromDamage(f);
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

/** The giant at the last tick's rest before a place of a loop (the second loop tells plain). */
function giant(loop: number, step: number): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  until(f, () => own(f).loop === loop && own(f).phase === 'rest' && own(f).step === step - 1, 'the rest before the place');
  return f;
}

describe('the one measure of every card (LR471 (1), game-plan/LEAD-RULINGS.md l.594)', () => {
  it('way_out_solid_L is the two distances of a disk that counts: boss_safe_gap_L / 2 from damage and way_out_clear_L / 2 from a solid', () => {
    const n = f0().data.number;
    expect(n('boss_safe_gap_L') / 2 + n('way_out_clear_L') / 2).toBeCloseTo(n('way_out_solid_L'));
  });

  it('a lane between the cry and the ring wall counts from way_out_solid_L wide, and no narrower (l.144)', () => {
    for (const [more, attack] of [[NEAR, 'warcry'], [-NEAR, 'hook']] as const) {
      const f = giant(0, 2);
      const ring = ringOf(f);
      const cry = planNumber('giant.warcry.radius_L');
      // The giant at the ring's middle, the wall round its cry at the lane's width, the rider at the cry's edge.
      ring.r = cry + f.data.number('way_out_solid_L') + more;
      lockWith(f, { x: ring.x, y: ring.y }, at(ring, 0, cry));
      expect(own(f).attack).toBe(attack);
    }
  });

  it("the rider's pivot has to get to the nearest point of the disk, not to its centre: in the open ring the cry is played from the distance that gives", () => {
    const f1 = giant(1, 2);
    const cry = planNumber('giant.warcry.radius_L');
    // The disk's centre stands boss_safe_gap_L / 2 outside the cry; the pivot rides to way_out_clear_L / 2 short of it.
    const from = cry + fromDamage(f1) - centreIn(f1, planNumber('giant.warcry.tell_s'));
    expect(from).toBeGreaterThan(NEAR);
    for (const [more, attack] of [[NEAR, 'warcry'], [-NEAR, 'hook']] as const) {
      const f = giant(1, 2);
      const ring = ringOf(f);
      lockWith(f, { x: ring.x, y: ring.y }, at(ring, 0, from + more));
      expect(own(f).attack).toBe(attack);
    }
  });
});

describe('the way-out check on the plain attack itself (ENEMIES-bosses.md l.145)', () => {
  /** Places of a boss and a rider in the ring: the boss from the middle out to the wall, the rider all round it. */
  function places(f: BossFixture, aways: number[]): { boss: Vec; rider: Vec }[] {
    const ring = ringOf(f);
    const out: { boss: Vec; rider: Vec }[] = [];
    const ROUND = 8;
    const OUT = 4;
    for (let i = 0; i <= OUT; i++) {
      const boss = at(ring, 0, ((ring.r - bossBody(f).radius) * i) / OUT);
      for (let k = 0; k < ROUND; k++) {
        for (const away of aways) {
          const rider = at(boss, (k * 2 * Math.PI) / ROUND, away);
          // The rider stands in the ring. One place is his nearest to the wall: pinned between it and the boss.
          const far = ring.r - f.data.number('rider_body_radius_L');
          if (Math.hypot(rider.x - ring.x, rider.y - ring.y) > far) {
            if (k !== 0) continue;
            out.push({ boss, rider: at(ring, 0, far) });
          } else out.push({ boss, rider });
        }
      }
    }
    return out;
  }

  it("in a ring with no block the giant's Hook never fails it: a plain tell, the rider anywhere in its range, the giant anywhere from the middle to the wall", () => {
    const range = hookMeasure('When', 'L');
    const all = places(giant(1, 1), [range / 4, range / 2, range - NEAR]);
    expect(all.length).toBeGreaterThan(0);
    for (const p of all) {
      const f = giant(1, 1);
      lockWith(f, p.boss, p.rider);
      expect(own(f).attack).toBe('hook');
    }
  });

  it("in a ring with no block the Ogre's Charge never fails it: a plain tell, the rider near and far, the Ogre anywhere from the middle to the wall", () => {
    const f1 = bossFixture();
    enter(f1, 1);
    const ring = ringOf(f1);
    const all = places(f1, [f1.data.number('breaker.smash.range_L') / 2, ring.r / 2, ring.r, ring.r * 2 - NEAR]);
    let charges = 0;
    for (const p of all) {
      const f = bossFixture();
      enter(f, 1);
      // The rest after a Rise again: the loop starts again at its first place, the Charge, with plain tells.
      untilPhase(f, 'tell');
      boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
      expect(own(f).phase).toBe('rest');
      lockWith(f, p.boss, p.rider);
      expect(own(f).attack).toBe('charge');
      expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('breaker.charge.tell_s')));
      charges += 1;
    }
    expect(charges).toBe(all.length);
    expect(charges).toBeGreaterThan(0);
  });

  it('a Hook with no place clear of its fan in reach is not told: the giant takes its rest instead, lays no mark, and the loop goes on to its opening', () => {
    const f = giant(1, 1);
    const ring = ringOf(f);
    // A ring with no floor but its middle point, and the giant on it: the fan's point is nearer than a disk may stand.
    ring.r = f.data.number('way_out_clear_L') / 2;
    expect(bossBody(f).hurtRadius).toBeLessThan(fromDamage(f));
    const marks = f.state.hazards.length;
    lockWith(f, { x: ring.x, y: ring.y }, at(ring, 0, ring.r / 2), 'rest');
    expect(own(f).attack).toBe('');
    expect(own(f).step).toBe(1);
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!));
    // The last place: the Warcry has no way out, its swap the Hook has none, a rest stands for it; then the opening.
    const seen: string[] = [];
    until(f, () => {
      if (seen[seen.length - 1] !== own(f).phase) seen.push(own(f).phase);
      const b = bossBody(f);
      b.pos = { x: ring.x, y: ring.y };
      return own(f).phase === 'opening';
    }, 'the opening');
    expect(seen).toEqual(['rest', 'opening']);
    expect(own(f).step).toBe(2);
    expect(own(f).loop).toBe(1);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.hazards.length).toBe(marks);
  });

  it('a Charge with no place clear of its lane in reach is not told: the Ogre takes its rest instead, and after the rest that stands for the last attack the opening comes', () => {
    const f = ogre();
    const ring = ringOf(f);
    // A ring so small that no clear disk stands in it clear of the gap or of the lane.
    ring.r = f.data.number('way_out_clear_L');
    const marks = f.state.hazards.length;
    lockWith(f, { x: ring.x, y: ring.y }, at(ring, 0, ring.r / 2), 'rest');
    expect(own(f).attack).toBe('');
    expect(own(f).step).toBe(2);
    const rest = f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    expect(own(f).until - f.state.clock.tick).toBe(rest);
    const b = bossBody(f);
    let waited = 0;
    until(f, () => {
      b.pos = { x: ring.x, y: ring.y };
      waited += 1;
      return own(f).phase === 'opening';
    }, 'the opening');
    expect(waited).toBe(rest + 1);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.hazards.length).toBe(marks);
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
