// J STEER: a boss and a giant walk round a solid that stands in their way (game-plan/BALANCE-feel.md l.326
// "It blocks the rider and ground enemies", read for bosses by LR71; l.331 "lightweight local avoidance (tangent
// slide plus two forward feeler rays at 1.2 L ahead, steering toward the clearer side)"; ENEMIES-behaviours.md
// l.25 "walks straight if clear, and otherwise keeps the nearer free side of a solid object until the goal
// opens"; the lead's order of Dec 3, 2026, 1:15 AM MT).
// The finding it mends, MEASURED on the bed (seed 20261202, the second fight of LA1.1): the Ogre leaned on a
// Medium solid with the knight behind it for 24,104 ticks. Its walk only slid along the edge, and head on that
// slide is nothing; its Charge, told into the solid, had no run and ended at once in a Wall Stun, which takes
// the next rest's place: so it never walked again.
// Whether the way is open is found here by a walk of the test's own along the line, not by the module's sum.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import { proseNumber } from '../../../src/data/index';
import { pushOut, solidCapsule, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { BossPhase } from '../../../src/sim/boss/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The step of the test's walk along a line; no number of the game. */
const GRID_L = 1 / 64;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

function clearOf(f: BossFixture, pos: Vec, radius: number): number {
  return Math.min(Infinity, ...solidsOf(f.state).map((s) => solidGap(s.shape, pos.x, pos.y, radius)));
}

/** The straight way from the body to where it would stop by the knight holds no solid: tried place by place. */
function wayOpen(f: BossFixture): boolean {
  const b = bossBody(f);
  const k = f.state.rider.pos;
  const far = away(b.pos, k) - b.radius - f.data.number('rider_body_radius_L');
  if (far <= 0) return true;
  const ux = (k.x - b.pos.x) / away(b.pos, k);
  const uy = (k.y - b.pos.y) / away(b.pos, k);
  for (let d = 0; d <= far; d += GRID_L) if (clearOf(f, { x: b.pos.x + ux * d, y: b.pos.y + uy * d }, b.radius) < -NEAR) return false;
  return true;
}

/** How far a solid reaches from its middle. */
function reachOf(s: Solid): number {
  return s.shape.kind === 'circle' ? s.shape.r : Math.hypot(s.shape.hx, s.shape.hy) + s.shape.r;
}

/**
 * The ticks of a walk once round a solid at the feelers' length from it, at the walk's speed: a boss that
 * walks round a solid on one side is past it in less.
 */
function roundTicks(f: BossFixture, s: Solid): number {
  const b = bossBody(f);
  const round = 2 * Math.PI * (reachOf(s) + b.radius + proseNumber('ground_enemy_feeler_ahead_L'));
  return Math.ceil(round / ((f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz));
}

interface Ride {
  /** The ticks it walked (its rests, and a giant's approach) until the way opened; -1 if it never did. */
  walked: number;
  ticks: number;
  phases: BossPhase[];
  /** The least clear ground between its body and the solids, over the ride. */
  least: number;
  /** How far out of the ring's wall its body came, at most. */
  out: number;
}

/** The fight run with a still knight until the boss's way to him is open, or a limit of the test. */
function rideUntilOpen(f: BossFixture, limit: number): Ride {
  const b = bossBody(f);
  const ring = ringOf(f);
  const ride: Ride = { walked: 0, ticks: 0, phases: [], least: Infinity, out: -Infinity };
  for (let i = 0; i < limit; i++) {
    if (wayOpen(f)) return ride;
    tick(f);
    ride.ticks += 1;
    const phase = own(f).phase;
    if (phase === 'rest' || phase === 'approach') ride.walked += 1;
    if (ride.phases[ride.phases.length - 1] !== phase) ride.phases.push(phase);
    ride.least = Math.min(ride.least, clearOf(f, b.pos, b.radius));
    ride.out = Math.max(ride.out, away(b.pos, ring) + b.radius - ring.r);
  }
  ride.walked = -1;
  return ride;
}

/** A fight on the tick its boss stands in the ring, its entry yet to run: the boss put at a place, the knight still at another. */
function fightAt(fight: number, solid: (f: BossFixture) => Solid, bossAt: (f: BossFixture, s: Solid) => Vec, riderAt: (f: BossFixture) => Vec): { f: BossFixture; s: Solid } {
  const f = bossFixture();
  enter(f, fight);
  const s = solid(f);
  f.state.field.solids = [s];
  const b = bossBody(f);
  const p = bossAt(f, s);
  b.pos = { ...p };
  b.prev = { ...p };
  rideTo(f, riderAt(f));
  return { f, s };
}

describe('J STEER: a boss walks round a solid that stands between it and the knight', () => {
  it('the measured stall: the Ogre leaning on a Medium solid with the knight straight behind it walks round it, is never in it, and no Charge is told into it', () => {
    // The places of the bed's ride at the tick the Ogre came to rest against the solid, from the ring's middle:
    // places of a witness, no numbers of the game.
    const { f, s } = fightAt(1,
      (f) => ({ id: 1, class: 'medium', shape: solidCircle(ringOf(f).x - 2.938, ringOf(f).y + 0.26, f.data.number('prop_medium_radius_L')) }),
      (f, s) => pushOut(s.shape, ringOf(f).x - 4.518, ringOf(f).y + 0.014, bossBody(f).radius),
      (f) => ({ x: ringOf(f).x + 5.64, y: ringOf(f).y - 0.017 }));
    expect(wayOpen(f)).toBe(false);
    const ride = rideUntilOpen(f, f.ctx.ticks(f.data.number('level_length_s')));
    console.log(`J STEER: the measured stall: way open after ${ride.ticks} ticks, ${ride.walked} of them walked (once round: ${roundTicks(f, s)}); phases ${ride.phases.join(' ')}`);
    expect(ride.walked).toBeGreaterThan(0);
    expect(ride.walked).toBeLessThanOrEqual(roundTicks(f, s));
    expect(ride.least).toBeGreaterThan(-NEAR);
    expect(ride.out).toBeLessThanOrEqual(NEAR);
    // The Charge, first in its loop with the knight this far, has no run: the Ogre rests in its place and walks.
    expect(ride.phases).toEqual(['entry', 'rest']);
  });

  it('each kind of solid, each way it lies, in the middle of the way and to either side of it; leaned on and walked up to; the giant and the Ogre: past it in less than a walk once round, never in it, never out of the ring, and no Charge ends on it at once', () => {
    const kinds: { name: string; make: (f: BossFixture, c: Vec) => Solid }[] = [
      { name: 'Small', make: (f, c) => ({ id: 1, class: 'small', shape: solidCircle(c.x, c.y, f.data.number('prop_small_radius_L')) }) },
      { name: 'Medium', make: (f, c) => ({ id: 1, class: 'medium', shape: solidCircle(c.x, c.y, f.data.number('prop_medium_radius_L')) }) },
      ...[0, 1, 2, 3].map((q) => ({
        name: `Long at ${q} eighths of a turn`,
        make: (_f: BossFixture, c: Vec): Solid => ({ id: 1, class: 'long', shape: solidCapsule(c.x, c.y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), (q * Math.PI) / 4) }),
      })),
    ];
    let cases = 0;
    let most = 0;
    for (const fight of [0, 1]) {
      for (const kind of kinds) {
        // The solid's middle off the straight way by the boss's body, to either side, and on the way itself.
        for (const off of [-1, 0, 1]) {
          for (const leaning of [true, false]) {
            const { f, s } = fightAt(fight,
              (f) => kind.make(f, { x: ringOf(f).x, y: ringOf(f).y + off * bossBody(f).radius }),
              (f, s) => {
                const from = at(ringOf(f), Math.PI, ringOf(f).r / 2);
                if (!leaning) return from;
                // Walked straight at the knight until its body meets the solid.
                let x = from.x;
                while (solidGap(s.shape, x + GRID_L, from.y, bossBody(f).radius) > 0) x += GRID_L;
                return { x, y: from.y };
              },
              (f) => at(ringOf(f), 0, ringOf(f).r / 2));
            const what = `fight ${fight}, ${kind.name}, off ${off}, ${leaning ? 'leaning' : 'walking up'}`;
            if (wayOpen(f)) continue;
            const ride = rideUntilOpen(f, f.ctx.ticks(f.data.number('level_length_s')));
            cases += 1;
            most = Math.max(most, ride.walked / roundTicks(f, s));
            expect(ride.walked, what).toBeGreaterThan(0);
            expect(ride.walked, what).toBeLessThanOrEqual(roundTicks(f, s));
            expect(ride.least, what).toBeGreaterThan(-NEAR);
            expect(ride.out, what).toBeLessThanOrEqual(NEAR);
            // A Charge that runs into a solid ends in the Wall Stun (BALANCE-feel.md l.326): one that starts
            // against it has no run and is not told.
            if (leaning) expect(ride.phases, what).not.toContain('wallStun');
          }
        }
      }
    }
    console.log(`J STEER: ${cases} cases with the way shut at the start; the longest walk round took ${(most * 100).toFixed(0)}% of a walk once round`);
    expect(cases).toBeGreaterThan(0);
  });
});
