// Fixed Angles, the signature of the Arbiter of Rays (game-plan/boss-cards/LA8-dawnreach-terrace.md l.84 and
// l.85): a Fan of an even count and a sidestep at a slowed pace, the places
// tests/sim/boss/marksman-la8.test.ts did not stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/marksman-la8.ts was changed at a time; where its test file stayed green the place was read.
// Held here:
// - the file's own word over `lines` ("where the count is even, the line before the middle's two is on it:
//   every line is on a bearing"): the kit's Fan has an odd count in both forms, so the middle of an even
//   count was never asked, in `lines` nor in `locked` (the bearing the halo clicks to, l.84);
// - l.85 "at Walk ..., taking arbiter.realign_s", with a body slowed (the first file asks a body of full
//   pace and one slowed to no pace at all): slowed to less than a length a second it still walks, and the
//   time of its walk is counted at that pace.
//
// The seams are asked as the role asks them, on the fixture of the first file. The list of an even count is
// a stage of the test. Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { kitNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { marksman } from '../../../src/sim/boss/marksman';
import type { Bolt, MarksmanKit } from '../../../src/sim/boss/marksman';
import { fixedAngles, fixedAnglesOwn } from '../../../src/sim/boss/marksman-la8';
import { NEAR, at, rideTo, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<MarksmanKit>;

const LAND = fixedAngles().land;
const S = fixedAngles().seams;
/** The name the data is asked for the step between two bearings by. */
const STEP = 'arbiter.bearing_step_deg';
/** "the eight compass bearings" (l.84): the eight, by their names. */
const COMPASS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
/** A whole turn and a half turn in degrees: units of an angle, no number of the game. */
const WHOLE_TURN_DEG = 360;
const HALF_TURN_DEG = WHOLE_TURN_DEG / 2;
const EIGHTH_DEG = WHOLE_TURN_DEG / COMPASS.length;
/** A bearing of the compass the tests ride on: none of the axes'. */
const POINT = COMPASS.indexOf('SW');
/** Shares of a step, the tests' own: between two bearings (well past the tolerance), and beside one (well inside it). */
const BETWEEN = 2 / 5;
const BESIDE = 1 / 50;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 7;
/** The kit's count of a Fan's lines. */
const FAN_COUNT = kitNumber('M1', 'Tell', 'count');

/** The fixture's data names the step, as the first file's: its own where it names one, the eighth of a turn where it names none. */
function named<T extends F>(f: T): T {
  const real = f.data.number.bind(f.data);
  const number = (name: string): number => {
    try {
      return real(name as Parameters<typeof real>[0]);
    } catch (thrown) {
      if (name !== STEP) throw thrown;
      return EIGHTH_DEG;
    }
  };
  (f.data as { number: unknown }).number = number;
  expect(f.ctx.data).toBe(f.data);
  return f;
}

/** The Arbiter: the Marksman's role with the Terrace's signature, in the ring's middle (a sidestep meets no wall there). */
function arbiter(): F {
  const f = named(roleFixture((frame) => marksman(frame, [fixedAngles()]), 'Marksman', false, LAND));
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}

const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The step between two bearings, in radians. */
const step = (f: F) => (n(f, STEP) * Math.PI) / HALF_TURN_DEG;
const bearingOf = (line: Bolt) => Math.atan2(line.y1 - line.y0, line.x1 - line.x0);
/** The Walk of a body (ENEMIES-bosses.md: Walk, a share of the knight's ride). */
const walk = (f: F) => n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s');

/** The rider is put a share of a step round from the tests' bearing of the body, the Marksman's own length away. */
function hold(f: F, share: number): Vec {
  const to = at(f.body.pos, (POINT + share) * step(f), n(f, 'marksman.keep_L'));
  rideTo(f, to);
  return to;
}

describe('Fixed Angles, Sees (LA8 l.84): a Fan of an even count', () => {
  /** A list as long as the kit's Fan and one line more where that is odd: an even count (a stage of the test). */
  const even = (f: F): Bolt[] => Array.from({ length: FAN_COUNT + (FAN_COUNT % 2) }, () => ({ x0: f.body.pos.x, y0: f.body.pos.y, x1: f.body.pos.x, y1: f.body.pos.y }));

  it('the line before the middle\'s two lies on the bearing nearest the rider, the others a step apart to its two hands: every line on a bearing', () => {
    const f = arbiter();
    hold(f, BESIDE);
    const asked = even(f);
    expect(asked.length % 2).toBe(0);
    const got = S.lines!(f.state, f.ctx, f.fight, f.body, 'fan', 0, asked);
    if (!got) throw new Error('no lines');
    expect(got.lines).toHaveLength(asked.length);
    const before = asked.length / 2 - 1;
    for (const [k, line] of got.lines.entries()) {
      expect(Math.abs(turn(bearingOf(line) - (POINT + k - before) * step(f))), `line ${k}`).toBeLessThan(NEAR);
    }
  });

  it('the halo clicks to the bearing of that line: the state names the bearing nearest the rider', () => {
    const f = arbiter();
    hold(f, BESIDE);
    const got = S.lines!(f.state, f.ctx, f.fight, f.body, 'fan', 0, even(f));
    if (!got) throw new Error('no lines');
    S.locked!(f.state, f.ctx, f.fight, f.body, 'fan', 0, got.lines);
    expect(fixedAnglesOwn(f.fight).bearing).toBe(POINT);
  });
});

describe('Fixed Angles, Happens (LA8 l.85): the sidestep of a slowed body', () => {
  it('slowed to less than a length a second it walks at that pace: a near place leaves what is left of arbiter.realign_s after that walk, a far one is walked toward for the whole of it', () => {
    const ask = (f: F) => S.before!(f.state, f.ctx, f.fight, f.body, 'fan') as { at: Vec; openS: number; waitS: number };
    const realign = (f: F) => n(f, 'arbiter.realign_s');
    /** A length a second: the pace the tests stay under. No number of the game. */
    const ONE = 1;
    /** The Arbiter slowed to a pace in lengths a second, by the body's own slowing (a stage of the test). */
    const slowed = (pace: number): F => {
      const f = arbiter();
      expect(pace).toBeGreaterThan(0);
      expect(pace).toBeLessThan(ONE);
      f.body.slowMult = pace / walk(f);
      return f;
    };
    // Far: half a length a second, the rider the Marksman's own length away between two bearings: the place
    // is more than the time's walk away.
    const half = ONE / 2;
    const f = slowed(half);
    hold(f, BETWEEN);
    const long = ask(f);
    expect(far(f.body.pos, long.at)).toBeCloseTo(half * realign(f), CLOSE);
    expect(long.waitS).toBe(0);
    expect(long.openS).toBe(0);
    // Near: the rider a hair past the tolerance of the bearing, the pace half way between the least that
    // reaches the place in the time and a length a second.
    const probe = arbiter();
    const past = n(probe, 'arbiter.bearing_tolerance_L') + NEAR;
    const pace = (past / realign(probe) + ONE) / 2;
    const g = slowed(pace);
    const rider = at(at(g.body.pos, POINT * step(g), n(g, 'marksman.keep_L')), POINT * step(g) + Math.PI / 2, past);
    rideTo(g, rider);
    const near = ask(g);
    const walked = far(g.body.pos, near.at) / pace;
    expect(walked).toBeGreaterThan(0);
    expect(walked).toBeLessThan(realign(g));
    expect(near.waitS).toBeCloseTo(realign(g) - walked, CLOSE);
  });
});
