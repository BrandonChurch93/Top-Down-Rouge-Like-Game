// The small changes of Land 7's own src that no fast test of the land caught, each caught here or named as one
// that changes nothing (the lead's order cm186 (2) of Dec 10, 2026, 3:28 PM MT: "A sweep of small changes over
// the src of Land 7 against its fast tests: name each change no test catches and write the missing test, tests
// alone").
//
// THE SWEEP. One small change at a time is made in one file of src, the land's fast tests are run on it, and
// the file is put back. A change is DEAD when a test fails on it and LIVES when none does. The changes are of
// these kinds, every place of each kind in the file: a comparison's edge moved (`<` and `<=`, `>` and `>=`);
// an equality turned (`===` and `!==`); a sum or a product turned (`+` and `-`, `*` and `/`, `+=` and `-=`; a
// `+` of words is left); `&&` and `||` exchanged; a `!` taken away; `true` and `false` exchanged; the test of
// an `if` turned; the two answers of a `? :` exchanged; a statement that is a call or an assignment taken
// away; a written whole number moved by one (0 to 1, 1 to 0, n to n + 1). Types and imports are left.
// PICK (the lead's order cm186 (2) names no list of the fast tests): the fast tests of a file are its unit file or files under
// tests/sim and the loop tests of tests/lands/la7 that ride its fight, named at each describe below. To undo:
// another list at the describe.
// PICK (the lead's order cm186 (2) names no tool; the one that makes the changes is not in the repo: it reads
// the source with a TypeScript parser of the machine, the repo's own TypeScript has none to call, and tools/ is
// not this seat's): the counts below are MEASURED by that tool on the day named, and what holds them after is
// the tests of this file alone. To undo: a tool of the repo, by its owner.
//
// EQUAL. A living change after which the rules do the same thing on every tick is no fault and no test can
// tell it: it is named with its reason, read from the source, and nothing is written for it.
// EQUAL IN PLAY. A living change that differs only in a state the frame never brings the seam: named with the
// reason; where the seam's own words say what it does there, the seam is asked itself and the change is caught.
// THE NOUGHT'S SIGN. A place is written `x + 0`, so that a negative nought is never kept (a state is hashed as
// it is written; tests/sim/boss/skylord-la8.test.ts, "the place given is never a negative nought"). The change
// to `x - 0` differs only where the sum before it is a negative nought: where a test can put one there it does
// (the body's or the block's own place on one), and where none can come it is EQUAL, with the reason.
//
// MEASURED Dec 10, 2026, on main caf5e0f3 (4:10 PM to 4:56 PM MT), the four files below together: 418 changes,
// 345 dead by the fast tests, 73 living; of the 73, 64 die on the tests of this file and 9 are EQUAL.
// NOT MEASURED: the 73 against the other tests of the repo (a test outside the fast ones may catch some).
// MEASURED Dec 10, 2026, on main caf5e0f3 (5:05 PM to 6:31 PM MT), src/sim/boss/marksman-la7-lure.ts: 266
// changes, 206 dead by the fast tests, 60 living; of the 60, 20 died on the tests of this file, 12 are EQUAL and
// 28 were not caught, named at its describe by what they are. MEASURED again Dec 11, 2026 (4:17 AM to 4:20 AM
// MT), the 60 against this file with its test of l.97: 21 die, 39 live (the 12 EQUAL and 27 not caught).
// src/sim/boss/breaker-la7.ts is in ./small-changes-breaker.test.ts.
//
// No number of the game is typed here: each is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardNumber, kitNumber } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import type { Bounds } from '../../../src/sim/contract/index';
import type { BeatNow } from '../../../src/sim/boss/beat';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, BombardierPhase, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { TRAMPLE_KEY, budsOf, trampleOwn, trampleTheBuds } from '../../../src/sim/boss/bombardier-la7';
import type { Bud } from '../../../src/sim/boss/bombardier-la7';
import { marksman } from '../../../src/sim/boss/marksman';
import { lureArc, lureLines, lurePieces } from '../../../src/sim/boss/marksman-la7-lure';
import type { LureArc } from '../../../src/sim/boss/marksman-la7-lure';
import { dist } from '../../../src/sim/boss/role';
import type { Ring, Signature } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { pinTheShadow, shadowOf, shadowOwn } from '../../../src/sim/boss/runner-la7';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { dustOwn, lostInTheDust } from '../../../src/sim/boss/skylord-la7';
import type { Cloud } from '../../../src/sim/boss/skylord-la7';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { betweenTheStilts, stiltsOwn } from '../../../src/sim/boss/warlord-la7';
import { NEAR, at, rideTo, roleFixture, tick, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { landFixture } from '../../sim/boss/signs-b-helpers';
import { LA7_LOOP_MS } from './limits';

vi.setConfig({ testTimeout: LA7_LOOP_MS });

const LAND = 7;
const real = buildData();

/** The places round a point the tests try, a whole turn in so many steps: the test's own, no number of the game. */
const TURN_STEPS = 720;

type P = { x: number; y: number };
const far = (a: P, b: P): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The knight stands at a place: there on this tick and on the one before. */
const stand = (f: RoleFixture, where: P): void => {
  rideTo(f, where);
  rideTo(f, where);
};
/** A bearing off both axes of the floor, and a second one beside it: the tests' own, no number of the game. */
const SLANT = Math.PI / 5;
const SLANT_BESIDE = SLANT + SLANT / 3;

// ---------------------------------------------------------------------------------------------------------------
// src/sim/boss/runner-la7.ts, Pin the Shadow (game-plan/boss-cards/LA7-gloaming-glade.md l.192 to l.197).
// Fast tests: tests/sim/boss/runner-la7.test.ts, tests/lands/la7/runner-loop.test.ts.
// 73 changes, 70 dead, 3 living: 1 caught here, 2 EQUAL.
//   l.167, `dist(...) > rider_body_radius_L` to `>=`: LIVED. The unit file tries a hair inside the footprint's
//     edge and a hair beyond it, never the edge. Caught below.
//   l.79, `runnerOwn(fight).head + Math.PI` to `- Math.PI`: EQUAL. Half a turn on is half a turn back: the
//     shadow lies along the same line behind the horse.
//   l.122, `own.pinned && role.phase === 'opening'` to `||`: EQUAL. The two differ where one side alone holds,
//     and there the next line finds the stretch broken (pinned and no opening; an opening and not pinned, which
//     is no rest) and ends it on the same tick: the end the changed line wrote into it is read by nothing.
// ---------------------------------------------------------------------------------------------------------------
describe('src/sim/boss/runner-la7.ts, Pin the Shadow: the small changes its fast tests let live', () => {
  type F = RoleFixture<RunnerKit>;
  const thief = (): F => landFixture((frame) => runner(frame, [pinTheShadow()]), LAND, 'Runner', false, real);
  const footprint = (f: F): number => f.data.number('rider_body_radius_L');
  /** One world tick with the knight close on its tail (or where the test puts him), as the unit file rides. */
  const step = (f: F, where?: P): void => {
    rideTo(f, where ?? at(f.body.pos, runnerOwn(f.fight).head + Math.PI, f.body.radius + footprint(f)));
    tick(f);
  };
  /** On its tail until the shadow stretches; the middle of its head on that tick. */
  const stretchedHead = (f: F): P => {
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && shadowOwn(f.fight).stretch === null; i++) step(f);
    const shadow = shadowOf(f.ctx, f.fight, f.body);
    if (!shadow) throw new Error('the shadow never stretched');
    return shadow.head;
  };

  it('l.167: the edge of his footprint on the middle of the shadow\'s head covers it (LA7 l.194)', () => {
    // "if the knight's footprint covers the centre of the shadow's head while the shadow is stretched, the
    // shadow is pinned" (l.194). PICK (the card names no fate of the edge itself): the edge covers, as the
    // signature has it (it pins unless he is farther off than his body's circle) and as a touch of two
    // circles is a touch. To undo: `toBe(false)` twice below, and `>=` at l.167 of the signature.
    const f = thief();
    const head = stretchedHead(f);
    // A place whose distance from the head's middle, as the signature itself measures it (role.ts, dist), is
    // the footprint to the last bit: sought round the head, since a sum of two numbers of the machine need not
    // give the footprint back.
    const edge = Array.from({ length: TURN_STEPS }, (_, i) => at(head, (i / TURN_STEPS) * 2 * Math.PI, footprint(f))).find((p) => dist(p, head) === footprint(f));
    if (!edge) throw new Error(`no place of ${TURN_STEPS} round the head lies at the footprint to the last bit: seek another way`);
    expect(f.fight.open).toBe(false);
    step(f, edge);
    expect(shadowOwn(f.fight).pinned).toBe(true);
    expect(f.fight.open).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// src/sim/boss/warlord-la7.ts, Between the Stilts (game-plan/boss-cards/LA7-gloaming-glade.md l.164 to l.170).
// Fast tests: tests/sim/boss/warlord-la7.test.ts, tests/sim/boss/warlord-la7-ride.test.ts,
// tests/lands/la7/boss-loop.test.ts.
// 102 changes, 83 dead, 19 living: 16 caught here, 3 EQUAL.
//   l.73 `side`, its `-` to `+`; l.141 and l.143, the first parts of the feet (taken away, `-` to `+`, `*` to
//     `/`): LIVED. The unit file plants the stilts with the knight along the floor's first axis alone, where
//     the step across his bearing has no first part. Caught below, at a slant.
//   l.90, `t0 * t1 <= 0` to `/`: LIVED. No stride of the unit file passes over the very foot. Caught below.
//   l.139, the fallback bearing 0 to 1: LIVED. No test stands the knight on its middle. Caught below.
//   l.139, `+ QUARTER` to `-`: LIVED. The two feet change names. Caught below (the feet's order, as it stands).
//   l.96, l.97, l.109 (four), l.142, `+ 0` to `- 0`: LIVED (the nought's sign). Caught below.
//   l.141, l.143, l.144, `+ 0` to `- 0`: EQUAL. The sum before is a negative nought only if the step's part is
//     a nought of the right sign: the first part is a cosine, which is a nought for no number a machine holds;
//     the second (l.144, a sum of two) only if the sine is a negative nought, which needs a bearing of negative
//     nought, and the bearing is a sum with a quarter turn above nought.
// ---------------------------------------------------------------------------------------------------------------
describe('src/sim/boss/warlord-la7.ts, Between the Stilts: the small changes its fast tests let live', () => {
  type F = RoleFixture<WarlordKit>;
  const herald = (): F => landFixture((frame) => warlord(frame, [betweenTheStilts()]), LAND, 'Warlord', false);
  const role = (f: F) => warlordOwn(f.fight);
  const stilts = (f: F) => stiltsOwn(f.fight);
  const gap = (f: F): number => f.data.number('herald.stilt_gap_L');
  /** A stride of the knight's, as long as his speed gives in a tick (the unit file's). */
  const stride = (f: F): number => f.data.number('knight_ride_speed_L_s') / f.ctx.ticks(1);
  /** Run to the tick the signature sees the stilts planted wide in the tell of the Call to Arms. */
  const planted = (f: F): void => {
    until(f, () => stilts(f).wide && role(f).phase === 'tell' && role(f).attack === 'call', 'the stilts planted wide in the call\'s tell');
  };
  /** The two feet, the middle between them, the step of length one along them, and the one across them. */
  const feet = (f: F) => {
    const s = stilts(f);
    const a = { x: s.x0, y: s.y0 };
    const b = { x: s.x1, y: s.y1 };
    const long = far(a, b);
    const along = { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
    return { a, b, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, along, across: { x: -along.y, y: along.x } };
  };
  /** A place by the line between the feet: so far along it from its middle, so far across it. */
  const by = (f: F, along: number, across: number): P => {
    const s = feet(f);
    return { x: s.mid.x + s.along.x * along + s.across.x * across, y: s.mid.y + s.along.y * along + s.across.y * across };
  };
  /** The knight is put a turn of the test's own round the Herald from where the fixture put him, as far off. */
  const slanted = (f: F): P => {
    const from = f.state.rider.pos;
    return at(f.body.pos, Math.atan2(from.y - f.body.pos.y, from.x - f.body.pos.x) + SLANT, far(from, f.body.pos));
  };

  it('l.73, l.141, l.143: with the knight at a slant from it the feet stand across his bearing, herald.stilt_gap_L apart, its middle between them, and the crossing counts between them and not beyond a foot (LA7 l.165, l.166)', () => {
    for (const [along, falls] of [[0, true], [0.5 - NEAR, true], [-0.5 + NEAR, true], [0.5 + NEAR, false], [-0.5 - NEAR, false]] as const) {
      const f = herald();
      const knight = slanted(f);
      stand(f, knight);
      planted(f);
      const s = feet(f);
      // The slant is one: the line of the feet lies along neither axis of the floor.
      expect(Math.abs(s.along.x)).toBeGreaterThan(NEAR);
      expect(Math.abs(s.along.y)).toBeGreaterThan(NEAR);
      expect(far(s.a, s.b)).toBeCloseTo(gap(f), 9);
      expect(far(s.mid, f.body.pos)).toBeLessThan(NEAR * NEAR);
      expect((knight.x - f.body.pos.x) * s.along.x + (knight.y - f.body.pos.y) * s.along.y).toBeCloseTo(0, 9);
      // One stride over the line, so far along it from its middle.
      rideTo(f, by(f, along * gap(f), stride(f) / 2));
      rideTo(f, by(f, along * gap(f), -stride(f) / 2));
      tick(f);
      expect(role(f).phase, `${along} of the gap along the line`).toBe(falls ? 'beat' : 'tell');
    }
  });

  it('l.90: a stride over the very foot counts, over either foot and from either side of the line (the signature\'s PICK at passesOver: "between the two feet or on a foot")', () => {
    for (const foot of ['a', 'b'] as const) {
      for (const side of [1, -1]) {
        const f = herald();
        planted(f);
        const s = feet(f);
        // The feet lie off the floor's first axis, so a stride along that axis through a foot passes over the line.
        expect(Math.abs(s.along.y)).toBeGreaterThan(NEAR);
        const on = s[foot];
        rideTo(f, { x: on.x + side * stride(f), y: on.y });
        rideTo(f, { x: on.x - side * stride(f), y: on.y });
        tick(f);
        expect(role(f).phase, `the foot ${foot}, from the side ${side}`).toBe('beat');
      }
    }
  });

  it('l.139: should the knight stand on its very middle when it plants them, the feet stand across the floor\'s first axis (the signature\'s PICK at tick)', () => {
    const f = herald();
    // The role's phase turns after the seam is asked: on the tick the call's tell is the role's and the stilts
    // are not yet seen planted, the knight is put on its middle; the next tick plants them by where he stood.
    until(f, () => role(f).phase === 'tell' && role(f).attack === 'call', 'the tell of the Call to Arms');
    expect(stilts(f).wide).toBe(false);
    stand(f, f.body.pos);
    tick(f);
    expect(stilts(f).wide).toBe(true);
    const s = feet(f);
    expect(far(s.a, s.b)).toBeCloseTo(gap(f), 9);
    expect(far(s.mid, f.body.pos)).toBeLessThan(NEAR * NEAR);
    expect(Math.abs(s.along.x)).toBeLessThan(NEAR * NEAR);
  });

  it('l.96, l.97, l.109, l.142: no part of a foot is a negative nought, though the Herald\'s own place holds one: at the fight\'s start, drawn in, and planted with the knight straight along the floor\'s second axis from it', () => {
    const PARTS = ['x0', 'y0', 'x1', 'y1'] as const;
    const noughts = (f: F, what: string): void => {
      for (const part of PARTS) expect(Object.is(stilts(f)[part], 0), `${what}, ${part}`).toBe(true);
    };
    const seams = betweenTheStilts().seams;
    // At the fight's start (l.109).
    const begun = herald();
    begun.body.pos = { x: -0, y: -0 };
    seams.begin!(begun.state, begun.ctx, begun.fight, begun.body);
    noughts(begun, 'at the start');
    // Drawn in (l.96, l.97): seen planted, in a phase that plants nothing.
    const drawn = herald();
    planted(drawn);
    until(drawn, () => !(role(drawn).phase === 'tell' || role(drawn).phase === 'recovery'), 'a phase that plants no stilt');
    stilts(drawn).wide = true;
    drawn.body.pos = { x: -0, y: -0 };
    seams.tick!(drawn.state, drawn.ctx, drawn.fight, drawn.body);
    expect(stilts(drawn).wide).toBe(false);
    noughts(drawn, 'drawn in');
    // Planted (l.142): the knight straight along the second axis, on its lesser side, so the feet lie along the
    // first and the first foot's second part is the Herald's own less nought.
    const f = herald();
    until(f, () => role(f).phase === 'tell' && role(f).attack === 'call', 'the tell of the Call to Arms');
    expect(stilts(f).wide).toBe(false);
    const away = far(f.state.rider.pos, f.body.pos);
    f.body.pos = { x: -0, y: -0 };
    stand(f, { x: 0, y: -away });
    seams.tick!(f.state, f.ctx, f.fight, f.body);
    expect(stilts(f).wide).toBe(true);
    expect(stilts(f).x1 - stilts(f).x0).toBeCloseTo(gap(f), 9);
    for (const part of ['y0', 'y1'] as const) expect(Object.is(stilts(f)[part], 0), `planted, ${part}`).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// src/sim/boss/skylord-la7.ts, Lost in the Dust (game-plan/boss-cards/LA7-gloaming-glade.md l.136 to l.142).
// Fast tests: tests/sim/boss/skylord-la7.test.ts, tests/lands/la7/boss-loop.test.ts,
// tests/lands/la7/moth-loop.test.ts.
// 106 changes, 86 dead, 20 living: 19 caught here, 1 EQUAL.
//   l.197, l.209, the second parts of the step to the Moth and of the place; l.202 to l.205, the ring's middle
//     and the wall's reach: LIVED. The unit file has the Moth along the floor's first axis from the cloud, in
//     a ring on the floor's middle. Caught below, at a slant, in a ring off the middle, by the wall.
//   l.186, `<= c.r` to `<`: LIVED. No test stands the knight on the very edge. Caught below.
//   l.197, `away > 0` to `>=` and the step of nought to one: LIVED. No test has the Moth over the cloud's
//     middle. Caught below (a pick of this file).
//   l.207, `root >= 0` to `>` and to `>= 1`: LIVED. No test has the line to the Moth touch the wall's reach.
//     Caught below.
//   l.157, l.209, `+ 0` to `- 0`: LIVED (the nought's sign). Caught below.
//   l.135, `c.id !== kept && tick >= c.until` to `||`: EQUAL. It only asks whether the list is to be made anew;
//     the list made is the same filter's either way, and holds the same clouds.
// ---------------------------------------------------------------------------------------------------------------
describe('src/sim/boss/skylord-la7.ts, Lost in the Dust: the small changes its fast tests let live', () => {
  type F = RoleFixture<SkylordKit>;
  const S = lostInTheDust().seams;
  const moth = (): F => landFixture((frame) => skylord(frame, [lostInTheDust()]), LAND, 'Skylord', false);
  const dust = (f: F) => dustOwn(f.fight);
  /** The Dust Ball's ring, the cloud's size (the card S2, Tell). */
  const ringOfBall = (): number => kitCardNumber('S2', 'Tell', 'radius_L');
  /** A cloud of the test's own at a place, as `landed` lays one (the unit file's way). */
  const hangs = (f: F, mid: P): Cloud => ({ id: dust(f).clouds.length + 1, x: mid.x, y: mid.y, r: ringOfBall(), until: f.state.clock.tick + f.ctx.ticks(f.data.number('deathshead.cloud_life_s')) });
  /**
   * The Swoop that follows a Dust Ball is asked, the one cloud hanging, the Moth and the knight where the test
   * puts them (the knight on the cloud's middle when not said): the place the Moth lands to search at; null
   * when it is not lost.
   */
  const asked = (f: F, cloud: Cloud, mothAt: P, knight: P = cloud): P | null => {
    const role = skylordOwn(f.fight);
    const own = dust(f);
    own.clouds = [cloud];
    own.burst = { loop: role.loop, step: role.step - 1 };
    f.body.pos = { x: mothAt.x, y: mothAt.y };
    stand(f, { x: knight.x, y: knight.y });
    const given = S.before!(f.state, f.ctx, f.fight, f.body, 'swoop');
    if (given === null) return null;
    if (!('at' in given)) throw new Error('the signature gave no stand with a place');
    return given.at;
  };

  it('l.197, l.202 to l.205, l.209: the Moth at a slant from the cloud, in a ring whose middle is not the floor\'s: it lands on the cloud\'s edge nearest it, and where that edge lies beyond the ring wall, a body of its own from the wall on the line to that edge (LA7 l.138; the signature\'s PICK at before)', () => {
    for (const byWall of [false, true]) {
      const f = moth();
      const ring = { ...f.fight.ring!, x: f.fight.ring!.x + f.fight.ring!.r / 3, y: f.fight.ring!.y - f.fight.ring!.r / 4 };
      f.fight.ring = ring;
      const most = ring.r - f.body.radius;
      const r = ringOfBall();
      expect(r + r / 2).toBeLessThan(most - r / 2);
      // The cloud: by the ring's middle, or its own middle half its radius inside the last place a body stands at.
      const cloud = hangs(f, at(ring, SLANT, byWall ? most - r / 2 : r / 2));
      const mothAt = at(cloud, SLANT_BESIDE, r + r);
      const got = asked(f, cloud, mothAt);
      if (got === null) throw new Error('the Moth is not lost');
      const away = far(mothAt, cloud);
      const along = { x: (mothAt.x - cloud.x) / away, y: (mothAt.y - cloud.y) / away };
      expect(Math.abs(along.x)).toBeGreaterThan(NEAR);
      expect(Math.abs(along.y)).toBeGreaterThan(NEAR);
      const reach = (got.x - cloud.x) * along.x + (got.y - cloud.y) * along.y;
      // On the line from the cloud's middle to the Moth.
      expect((got.x - cloud.x) * along.y - (got.y - cloud.y) * along.x, `by the wall: ${byWall}`).toBeCloseTo(0, 9);
      if (byWall) {
        expect(reach).toBeGreaterThan(0);
        expect(reach).toBeLessThan(r - NEAR);
        expect(far(got, ring)).toBeCloseTo(most, 9);
      } else {
        expect(reach).toBeCloseTo(r, 9);
      }
    }
  });

  it('l.186: the knight\'s middle on the cloud\'s very edge is inside the cloud, and a hair beyond it is not (the signature\'s PICK at before)', () => {
    for (const [beyond, lost] of [[0, true], [NEAR, false]] as const) {
      const f = moth();
      const cloud = hangs(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
      const knight = { x: cloud.x + cloud.r + beyond, y: cloud.y };
      if (beyond === 0) expect(dist(knight, cloud)).toBe(cloud.r);
      expect(asked(f, cloud, at(cloud, SLANT, cloud.r + cloud.r), knight) !== null, `${beyond} beyond the edge`).toBe(lost);
    }
  });

  // PICK (LA7 l.138 "It drops to land at the cloud's edge nearest it" names no edge when the Moth is over the
  // cloud's very middle; the source, l.197, lands it there and marks no pick): held here as the source stands.
  // To undo: this test and that branch.
  it('l.197: the Moth over the cloud\'s very middle, where no edge is the nearest, lands on that middle', () => {
    const f = moth();
    const cloud = hangs(f, at(f.fight.ring!, SLANT, ringOfBall()));
    expect(asked(f, cloud, cloud)).toEqual({ x: cloud.x, y: cloud.y });
  });

  it('l.207: a cloud whose middle stands a body of the Moth\'s from the wall, the Moth along the wall from it: every place toward it is nearer the wall, and it lands on the cloud\'s middle (the signature\'s PICK at before)', () => {
    const f = moth();
    // The ring's middle on the floor's, so the cloud's middle stands on the last line a body stands at to the bit.
    const ring = { ...f.fight.ring!, x: 0, y: 0 };
    f.fight.ring = ring;
    const most = ring.r - f.body.radius;
    const cloud = hangs(f, { x: most, y: 0 });
    expect(asked(f, cloud, { x: most, y: cloud.r + cloud.r })).toEqual({ x: most, y: 0 });
  });

  it('l.157, l.209: no part of a cloud\'s place or of the place it lands at is a negative nought, though the block\'s or the cloud\'s own holds one', () => {
    const laid = moth();
    S.landed!(laid.state, laid.ctx, laid.fight, laid.body, { ...hangs(laid, { x: -0, y: -0 }) });
    const cloud = dust(laid).clouds[dust(laid).clouds.length - 1]!;
    for (const part of ['x', 'y'] as const) expect(Object.is(cloud[part], 0), `the cloud, ${part}`).toBe(true);
    // A cloud on a negative nought whose middle stands nearer the wall than a body of the Moth's, the Moth
    // beyond it from the ring's middle: it lands on the cloud's middle, by a reach of nought along a step
    // below nought.
    const f = moth();
    const most = f.fight.ring!.r - f.body.radius;
    const off = (most + f.body.radius / 2) / Math.SQRT2;
    f.fight.ring = { ...f.fight.ring!, x: off, y: off };
    const edge = hangs(f, { x: -0, y: -0 });
    expect(far(edge, f.fight.ring)).toBeGreaterThan(most);
    expect(far(edge, f.fight.ring)).toBeLessThan(f.fight.ring.r);
    const got = asked(f, edge, { x: -(edge.r + edge.r), y: -(edge.r + edge.r) });
    if (got === null) throw new Error('the Moth is not lost');
    for (const part of ['x', 'y'] as const) expect(Object.is(got[part], 0), `the place, ${part}`).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// src/sim/boss/bombardier-la7.ts, Trample the Buds (game-plan/boss-cards/LA7-gloaming-glade.md l.108 to l.115).
// Fast tests: tests/sim/boss/bombardier-la7.test.ts, tests/lands/la7/boss-loop.test.ts.
// 137 changes, 106 dead, 31 living: 28 caught here, 3 EQUAL.
//   l.115 to l.117, the whole of `lobbing` after its first line (10 changes): LIVED. In every ride of the fast
//     tests a ring of the Cap Lob stands whenever one is to come, so the first line answers. Caught below.
//   l.142, l.148, l.150, the count of the Cap Lobs (its start, the first ring alone, the step of one; 8
//     changes): LIVED. The buds are told apart by any numbers that differ. Caught below, as a count.
//   l.193, `rider.x - b.x` to `+` and `<= b.r` to `<`: LIVED. The unit file's buds lie where the floor's
//     first part is nought, and no test stands the knight on the very rim. Caught below.
//   l.99, a growing of no length (2); l.224, the wilt's tell and strike (2); l.232, `||` to `&&`; l.234, the
//     seconds left (3): LIVED. The role asks the wilt's tick once, on its first tick. Caught below, by hand.
//   l.186, `own.buds.length > 0` to `>=`; l.207, `own.open.length > 0` to `>=`: EQUAL. An empty list is walked
//     and an empty list is written.
//   l.234, `left > 0 ? left : 0` to `>=`: EQUAL. Nought is nought by either answer.
// ---------------------------------------------------------------------------------------------------------------
describe('src/sim/boss/bombardier-la7.ts, Trample the Buds: the small changes its fast tests let live', () => {
  type F = RoleFixture<BombardierKit> & { sign: Signature<BombardierSeams> };
  /** The Duchess: the Bombardier's role with the Glade's signature, and the signature itself for a seam asked by hand. */
  const duchess = (): F => {
    let sign: Signature<BombardierSeams> | null = null;
    const f = roleFixture((frame) => bombardier(frame, [sign = trampleTheBuds(frame)]), 'Bombardier', false, LAND);
    if (sign === null) throw new Error('the role made no signature');
    return Object.assign(f, { sign: sign as Signature<BombardierSeams> });
  };
  const bag = (f: F) => bombardierOwn(f.fight);
  const own = (f: F) => trampleOwn(f.fight);
  /** The caps of a Cap Lob, and the name its rings carry: card Bo1's (the unit file's). */
  const COUNT = kitNumber('Bo1', 'Tell', 'count');
  const LOB = kitCard('Bo1').name;
  const caps = (f: F): number => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === LOB).length;
  /** A bud of the test's own at a place, as `burst` lays one; its growing as long as the data's, or as the test says. */
  const bud = (f: F, where: P, growTicks = f.ctx.ticks(f.data.number('duchess.bud_grow_s'))): Bud =>
    ({ x: where.x, y: where.y, r: f.data.number('duchess.trample_L'), born: f.state.clock.tick, grows: f.state.clock.tick + growTicks, lob: own(f).lobs, nth: 0 });
  const seamTick = (f: F): void => f.sign.seams.tick!(f.state, f.ctx, f.fight, f.body);

  // PICK (LA7 l.109 "the bud itself swells in three steps over `duchess.bud_grow_s`" names no share for a
  // growing of no length; the source, l.99, shows such a bud with nothing grown and marks no pick): held here
  // as the source stands. To undo: this test and that branch.
  it('l.99: a bud whose growing has no length is shown with nothing grown', () => {
    const f = duchess();
    own(f).buds.push(bud(f, { x: f.fight.ring!.x, y: f.fight.ring!.y }, 0));
    expect(budsOf(f.fight, f.state.clock.tick).map((b) => b.grown)).toEqual([0]);
  });

  it('l.142, l.148, l.150: its state at the fight\'s start counts nothing, and the Cap Lobs whose first ring has locked are counted one a Cap Lob, from one, whatever rings of it lock after', () => {
    const f = duchess();
    expect(f.fight.own[TRAMPLE_KEY]).toEqual({ buds: [], lobs: 0, open: [], owed: false, crushed: 0, grew: 0, withered: 0, wilts: 0, wilted: -1 });
    expect(Object.is(own(f).wilted, 0)).toBe(false);
    // Into the second Cap Lob: on every tick the count is that of the Cap Lobs begun, each of COUNT rings.
    until(f, () => {
      expect(own(f).lobs).toBe(Math.ceil(caps(f) / COUNT));
      return caps(f) > COUNT;
    }, 'the first ring of the second Cap Lob');
    expect(own(f).lobs).toBe(Math.ceil((COUNT + 1) / COUNT));
  });

  it('l.115 to l.117: a Cap Lob whose every bud was crushed is not judged while a ring of it is to come (its windup, its tell and its strike, a cap not thrown yet, the rest not cancelled), and is judged once none is (LA7 l.110)', () => {
    type Bag = { attack: BombardierAttack; phase: BombardierPhase; thrown: number; cancelled: boolean };
    const toCome: Bag = { attack: 'lob', phase: 'tell', thrown: COUNT - 1, cancelled: false };
    const cases: [string, Bag, boolean][] = [
      ['in its windup', { ...toCome, phase: 'windup' }, false],
      ['in its tell', toCome, false],
      ['in its strike', { ...toCome, phase: 'strike' }, false],
      ['every cap thrown', { ...toCome, thrown: COUNT }, true],
      ['the rest cancelled', { ...toCome, cancelled: true }, true],
      ['in its recovery', { ...toCome, phase: 'recovery' }, true],
      ['another attack under way', { ...toCome, attack: 'roll' }, true],
    ];
    for (const [what, put, judged] of cases) {
      const f = duchess();
      const least = f.data.number('duchess.wilt_buds_min');
      // The Cap Lob: no ring of it stands, no bud of it is left, and as many as the least count were left and crushed.
      own(f).lobs += 1;
      own(f).open = [{ lob: own(f).lobs, left: least, crushed: least }];
      bag(f).blasts = [];
      bag(f).attack = put.attack;
      bag(f).phase = put.phase;
      bag(f).lob = { ...bag(f).lob, thrown: put.thrown, cancelled: put.cancelled };
      seamTick(f);
      expect(own(f).owed, what).toBe(judged);
      expect(own(f).open.length, what).toBe(judged ? 0 : 1);
    }
  });

  it('l.193: a bud off the floor\'s axes is crushed by the knight\'s middle on the very rim of its circle, and not a hair beyond it (the signature\'s PICK at tick: "the rim counted")', () => {
    for (const [beyond, crushed] of [[0, true], [NEAR, false]] as const) {
      const f = duchess();
      const r = f.data.number('duchess.trample_L');
      // The bud's place a circle's radius along each axis from the floor's middle: the rim is then met to the bit.
      const b = bud(f, { x: r, y: r });
      own(f).buds.push(b);
      const knight = { x: b.x + r + beyond, y: b.y };
      if (beyond === 0) expect(Math.hypot(knight.x - b.x, knight.y - b.y)).toBe(r);
      stand(f, knight);
      seamTick(f);
      expect(own(f).crushed, `${beyond} beyond the rim`).toBe(crushed ? 1 : 0);
      expect(own(f).buds.length, `${beyond} beyond the rim`).toBe(crushed ? 0 : 1);
    }
  });

  it('l.224, l.232, l.234: the wilt has no tell and no strike, stands open for what is left of duchess.wilt_open_s from the tick it began, spills nothing, and answers for no beat but its own (LA7 l.110)', () => {
    const f = duchess();
    const openS = f.data.number('duchess.wilt_open_s');
    own(f).owed = true;
    const beat = f.sign.seams.beat!(f.state, f.ctx, f.fight, f.body, { next: 'rest', last: '', nth: 0, step: bag(f).step, loop: bag(f).loop });
    if (beat === null) throw new Error('no wilt is played');
    expect(beat).toEqual({ name: f.sign.name, marks: [], clearOf: null, tellS: 0, strikeS: 0, recoveryS: openS, openS, instead: true, by: f.body.id, face: null, helpers: null });
    const began = own(f).wilted;
    expect(began).toBe(f.state.clock.tick);
    const now = (name: string, at: number): BeatNow => ({ name, phase: 'recovery', from: at, until: at + f.ctx.ticks(openS), began: at });
    const ask = (name: string, at: number) => f.sign.seams.beatTick!(f.state, f.ctx, f.fight, f.body, now(name, at));
    // On its first tick: the whole of its seconds.
    expect(ask(beat.name, began)).toEqual({ openS, coins: 0, skip: 0, slowTo: null });
    // Not its own beat: another name on its tick, its name on another tick.
    expect(ask(`${beat.name}, not`, began)).toBeNull();
    expect(ask(beat.name, began + 1)).toBeNull();
    // A tick before its seconds are over: that tick's seconds are left; when they are over, none.
    const whole = f.ctx.ticks(openS);
    f.state.clock.tick = began + whole - 1;
    expect(ask(beat.name, began)!.openS).toBeCloseTo(openS - (whole - 1) / f.ctx.data.stepHz, 9);
    expect(ask(beat.name, began)!.openS).toBeGreaterThan(0);
    f.state.clock.tick = began + whole + 1;
    expect(ask(beat.name, began)).toEqual({ openS: 0, coins: 0, skip: 0, slowTo: null });
  });
});

// ---------------------------------------------------------------------------------------------------------------
// src/sim/boss/marksman-la7-lure.ts, the Lure Bolts (game-plan/boss-cards/LA7-gloaming-glade.md l.76).
// Fast tests: tests/sim/boss/marksman-la7-lure.test.ts, tests/sim/boss/marksman-la7.test.ts,
// tests/lands/la7/boss-loop.test.ts, tests/lands/la7/signatures.test.ts.
// 266 changes, 206 dead (4 of them by a run that never ends: the count of l.204 no longer rises), 60 living:
// 21 caught here, 39 not, each named.
//   CAUGHT BELOW (21):
//   l.40 `STRAY`: LIVED. The unit file bounds the pieces' stray from above and counts no piece at the bound.
//   l.71, the ring's middle taken from a place (`-` to `+`): LIVED. Every ring of the fast tests is on the
//     floor's middle.
//   l.74, l.75, l.77, a place beyond a wall of the map `return false` to `true`: LIVED. No fast test has a
//     wall of the map.
//   l.93 `way`, its first `*` to `/`; l.149, the first `||` to `&&`, `bulge > 0` to `>=`, `dx * ahead.x` to
//     `/`, `<= 0` to `<`; l.150, `||` to `&&` (the mouth or his place off the ground): LIVED. The fast tests
//     aim along the floor's x from a mouth and at a place on the ground, with the data's bow.
//   l.97, `1 - half * half` to `+`: LIVED. The turn from the mouth to his place is read too short, and the
//     walk to the first wall begins before him. No fast scene has a wall that the search's tightest circle
//     crosses on its way to him and the plan's arc does not (first named here as not caught, two scenes tried;
//     caught Dec 11 by the scene of l.165 with a second wall).
//   l.119, the mouth's `+ 0` to `- 0`: LIVED (the nought's sign).
//   l.165, `k <= BENDS` to `<`: LIVED. No fast scene needs the search's last bend, the half circle.
//   l.179, `arc.through * k` to `/ k`: LIVED. The walk from the mouth to his place walked the mouth's first
//     step alone: no fast scene has an arc that leaves the ground before him and comes back.
//   l.202, `most > 0` to `>=`: LIVED. No fast test asks pieces of a line of no breadth.
//   l.226, the second and third `||` to `&&`; l.229, the aim's second part `-` to `+`; l.235 `pieceOf`'s 0 to
//     1: LIVED. The seam is asked by the frame alone, one line at a time, from a mouth on the floor's x.
//   NOT CAUGHT, EQUAL (12): no place of the game differs.
//   l.93, `< 0` to `<=`: the number is the side, one or minus one, never nought.
//   l.119, the end's `+ 0` (two), l.210, l.211, the pieces' ends' `+ 0`, to `- 0`: a sum of a middle and a
//     radius times a cosine or a sine is a negative nought only if both are, and no cosine or sine of the
//     machine is a nought.
//   l.149, `away > 0` to `>=`: at no way between the two the aim's own check refuses the arc.
//   l.154, l.155, `* CLOCKWISE` to `/`: it is one.
//   l.164, `short(least) >= 0` to `>`, and its 0 to 1: read, not run: the least bend bows the length only
//     over the ring's whole breadth; an arc that ends in the ring is shorter and bows less, and both read
//     that nothing is found yet (but for a mouth on the wall and an end across the middle from it, to the bit).
//   l.165, `k = 1` to `0`: one step more that tries the least bend again.
//   l.234, `pieces.length === 0` to `=== 1`: the pieces are none only for a line of no breadth (the kit's has
//     one), and never one: one piece strays the arc's whole bow, the bound a twentieth of the line's breadth.
//   NOT CAUGHT, THE WALL'S OWN LINE (7): they differ for a place that lies on a wall to the last bit.
//   l.74 to l.77, `<` to `<=` and `>` to `>=` (four); l.100 `k = 1` to `0`, l.178 `k = 1` to `0` and `k < WALK`
//     to `<=`, which ask the mouth's place or his again, as the arc's own sum gives it. THE FORM: this file
//     reads a place on a wall as ground; the contract's `insideBounds` (src/sim/contract/ground.ts) reads it
//     as not inside. No test here pins either.
//   NOT CAUGHT, THE SEARCH'S GRID (20): the arc is sought by steps and halvings; these move a step or an end
//   of the search, and the arc found is the same to the last bits. No scene was found that tells them apart.
//   l.47 WALK, l.48 BENDS, l.49 HALVINGS, each one more; l.100 `k <= WALK` to `<` (the last 64th before the
//     half turn); l.109 and l.171, the halvings from 1 and one more (four); l.159 `most`, its 2 to 3 and `/`
//     to `*`; l.160 `across`, 2 to 3; l.161 `least` (six: equal outright while the data's bow is one length);
//     l.167, l.173 `>= 0` to `>` (a bow equal to the length to the bit); l.204 `> most` to `>=` (a stray equal
//     to the bound to the bit: the test of l.40 tries a hair to each side).
// ---------------------------------------------------------------------------------------------------------------
describe('src/sim/boss/marksman-la7-lure.ts, the Lure Bolts: the small changes its fast tests let live', () => {
  const bulge = (): number => real.number('courtier.lure_bulge_L');
  /** The breadth of the burst's line, by its kit card's name. */
  const wide = (): number => kitCardNumber('M2', 'Strike', 'wide_L');
  /** A ring of a boss's own size, by the data's name, round a place of the test's. */
  const ringAt = (x: number, y: number): Ring => ({ x, y, r: real.number('boss_arena_radius_L') });
  const O: P = { x: 0, y: 0 };
  const NO_WALLS: Bounds = { x0: null, y0: null, x1: null, y1: null };
  /** As near as two numbers of a search that closes in by halves need be (the unit file's CLOSE): no number of the game. */
  const CLOSE = 9;
  const TURN = 2 * Math.PI;
  /** The place of an arc a turn on from its mouth. */
  const placeAt = (arc: LureArc, turn: number): P => ({ x: arc.cx + arc.r * Math.cos(arc.from + arc.way * turn), y: arc.cy + arc.r * Math.sin(arc.from + arc.way * turn) });
  /** True where an arc passes through a place: the place is on its circle, between its mouth and its end. */
  const passes = (arc: LureArc, p: P): boolean => {
    const round = (Math.atan2(p.y - arc.cy, p.x - arc.cx) - arc.from) * arc.way;
    return Math.abs(far(p, { x: arc.cx, y: arc.cy }) - arc.r) < 10 ** -CLOSE && ((round % TURN) + TURN) % TURN <= arc.turn;
  };
  /** How far an arc stands at its mid-length from the straight line between its two ends. */
  const bow = (arc: LureArc): number => {
    const mid = placeAt(arc, arc.turn / 2);
    return Math.abs((arc.x1 - arc.x0) * (mid.y - arc.y0) - (arc.y1 - arc.y0) * (mid.x - arc.x0)) / far({ x: arc.x0, y: arc.y0 }, { x: arc.x1, y: arc.y1 });
  };
  const laid = (arc: LureArc | null): LureArc => {
    if (arc === null) throw new Error('no arc is laid');
    return arc;
  };

  it('l.71: in a ring off the floor\'s middle the arc is the arc of the same scene about the middle, moved with the ring', () => {
    const r = ringAt(0, 0).r;
    const mouth = at(O, SLANT + Math.PI, r / 4);
    const rider = at(O, SLANT_BESIDE, r / 4);
    const ahead = { x: rider.x - mouth.x, y: rider.y - mouth.y };
    // The ring moved off both axes, by more than its own breadth.
    const by = { x: r * 3, y: r * 4 };
    for (const side of [1, -1]) {
      const home = laid(lureArc(null, ringAt(0, 0), mouth, rider, ahead, bulge(), side));
      const moved = laid(lureArc(null, ringAt(by.x, by.y), { x: mouth.x + by.x, y: mouth.y + by.y }, { x: rider.x + by.x, y: rider.y + by.y }, ahead, bulge(), side));
      expect(bow(home)).toBeCloseTo(bulge(), CLOSE);
      expect(moved.way).toBe(home.way);
      for (const k of ['r', 'turn', 'from'] as const) expect(moved[k], k).toBeCloseTo(home[k], CLOSE);
      for (const k of ['cx', 'x0', 'x1'] as const) expect(moved[k] - by.x, k).toBeCloseTo(home[k], CLOSE);
      for (const k of ['cy', 'y0', 'y1'] as const) expect(moved[k] - by.y, k).toBeCloseTo(home[k], CLOSE);
    }
  });

  it('l.74 to l.77: each wall of the map ends the arc that runs into it, short of the ring\'s (ENEMIES-bosses.md l.154, l.156)', () => {
    const ring = ringAt(0, 0);
    const walls = [
      { wall: 'x1', way: { x: 1, y: 0 } },
      { wall: 'x0', way: { x: -1, y: 0 } },
      { wall: 'y1', way: { x: 0, y: 1 } },
      { wall: 'y0', way: { x: 0, y: -1 } },
    ] as const;
    for (const { wall, way } of walls) {
      // One wall alone, three quarters of the ring's reach out; the bow on the middle, the rider half the way
      // to the wall (a wall nearer than that leaves no arc that bows the length before it).
      const out = (ring.r * 3) / 4;
      const bounds: Bounds = { ...NO_WALLS, [wall]: (way.x + way.y) * out };
      const rider = { x: (way.x * out) / 2, y: (way.y * out) / 2 };
      for (const side of [1, -1]) {
        const arc = laid(lureArc(bounds, ring, O, rider, way, bulge(), side));
        expect(passes(arc, rider), `${wall}, side ${side}`).toBe(true);
        expect(arc.x1 * way.x + arc.y1 * way.y, `${wall}, side ${side}: its end is on the wall`).toBeCloseTo(out, CLOSE);
        expect(far({ x: arc.x1, y: arc.y1 }, O), `${wall}, side ${side}: short of the ring's wall`).toBeLessThan(ring.r - NEAR);
        expect(bow(arc), `${wall}, side ${side}`).toBeCloseTo(bulge(), CLOSE);
      }
    }
  });

  it('l.93, l.149: a bolt aimed straight along the floor\'s y is bent to each side, the one arc the other\'s picture in the line of aim', () => {
    const ring = ringAt(0, 0);
    const ahead = { x: 0, y: 1 };
    const rider = { x: 0, y: ring.r / 4 };
    const left = laid(lureArc(null, ring, O, rider, ahead, bulge(), 1));
    const right = laid(lureArc(null, ring, O, rider, ahead, bulge(), -1));
    for (const arc of [left, right]) {
      expect(passes(arc, rider)).toBe(true);
      expect(bow(arc)).toBeCloseTo(bulge(), CLOSE);
    }
    expect(right.way).toBe(-left.way);
    expect(right.cx).toBeCloseTo(-left.cx, CLOSE);
    expect(right.cy).toBeCloseTo(left.cy, CLOSE);
    expect(right.x1).toBeCloseTo(-left.x1, CLOSE);
    expect(right.y1).toBeCloseTo(left.y1, CLOSE);
    expect(Math.abs(left.cx)).toBeGreaterThan(NEAR);
    // A rider ahead of that bow and off its line to either hand has his arc too.
    for (const off of [-1, 1]) {
      const beside = { x: (off * ring.r) / 8, y: ring.r / 4 };
      for (const side of [1, -1]) expect(passes(laid(lureArc(null, ring, O, beside, ahead, bulge(), side)), beside), `off ${off}, side ${side}`).toBe(true);
    }
  });

  it('l.149, l.150: no arc for a rider level with the bow\'s mouth, for a bow of no length or less, or where the mouth or his place is off the ground', () => {
    const ring = ringAt(0, 0);
    const ahead = { x: 0, y: 1 };
    const rider = { x: 0, y: ring.r / 4 };
    expect(bow(laid(lureArc(null, ring, O, rider, ahead, bulge(), 1)))).toBeCloseTo(bulge(), CLOSE);
    // PICK (LA7-gloaming-glade.md l.76 names no arc for a rider at the bow; the file's PICK reads \"at the
    // bow's mouth or behind it\"): a rider exactly level with the mouth, a quarter turn off the aim, is not
    // ahead of it, as the file has it (`<= 0`). To undo: `not.toBeNull()` here and `< 0` at l.149.
    for (const off of [-1, 1]) expect(lureArc(null, ring, O, { x: (off * ring.r) / 4, y: 0 }, ahead, bulge(), 1), `level, to ${off}`).toBeNull();
    // A bow of no length, or of less, is no arc of the plan's (l.76 \"bowing ... to one side\"): the kit's line stands.
    expect(lureArc(null, ring, O, rider, ahead, 0, 1)).toBeNull();
    expect(lureArc(null, ring, O, rider, ahead, -bulge(), 1)).toBeNull();
    // The mouth a hair beyond the ring's wall, the rider on the middle; and the rider a hair beyond it, the
    // mouth on the middle (contract 3, S3: the legal ground is inside the ring's wall).
    const beyond = { x: 0, y: -(ring.r + NEAR) };
    expect(lureArc(null, ring, beyond, O, ahead, bulge(), 1)).toBeNull();
    expect(lureArc(null, ring, O, { x: 0, y: ring.r + NEAR }, ahead, bulge(), 1)).toBeNull();
    // And the same two beyond a wall of the map inside the ring (three quarters of its reach out, he half
    // the way to it: the scene of the walls above, whose arc bows the length itself).
    const out = (ring.r * 3) / 4;
    const bounds: Bounds = { ...NO_WALLS, y0: -out, y1: out };
    expect(bow(laid(lureArc(bounds, ring, O, { x: 0, y: out / 2 }, ahead, bulge(), 1)))).toBeCloseTo(bulge(), CLOSE);
    expect(lureArc(bounds, ring, { x: 0, y: -(out + NEAR) }, O, ahead, bulge(), 1)).toBeNull();
    expect(lureArc(bounds, ring, O, { x: 0, y: out + NEAR }, ahead, bulge(), 1)).toBeNull();
  });

  it('l.165: the tightest bend the search tries is the half circle across the bow\'s mouth and his place itself', () => {
    // He stands a tenth more than twice the bow's length from the mouth, a hair short of a wall of the map
    // that crosses the line of aim: every arc through his place ends on that wall just behind him, so its
    // bow is the bow over the way from the mouth to him, and only the arcs close to the half circle across
    // the two bow the length: nearer to it than the last step but one of the search's bends is.
    const ring = ringAt(0, 0);
    const ahead = { x: 1, y: 0 };
    const TENTH = 1 / 10;
    const rider = { x: 2 * bulge() * (1 + TENTH), y: 0 };
    const bounds: Bounds = { ...NO_WALLS, x1: rider.x + NEAR };
    for (const side of [1, -1]) {
      const arc = laid(lureArc(bounds, ring, O, rider, ahead, bulge(), side));
      expect(passes(arc, rider), `side ${side}`).toBe(true);
      expect(bow(arc), `side ${side}`).toBeCloseTo(bulge(), CLOSE);
      expect(arc.x1, `side ${side}: its end is on the wall`).toBeCloseTo(bounds.x1!, CLOSE);
      // Tighter than a tenth over the half circle across the two, and no tighter than it.
      expect(arc.r, `side ${side}`).toBeGreaterThanOrEqual(rider.x / 2);
      expect(arc.r, `side ${side}`).toBeLessThan((rider.x / 2) * (1 + TENTH));
    }
  });

  it('l.97: a wall of the map that only a tighter arc than the plan\'s would cross, between the bow\'s mouth and his place, takes no arc away and moves none', () => {
    // The scene of l.165: every arc ends on the wall just behind him, and the arc that bows the length is
    // close to the half circle across the mouth and his place, the tightest bend the search tries. That
    // half circle stands off their line by half the way between them, more than the bow's length; the arc
    // of the plan stands off it by the bow's length. A second wall, along their line and half way between
    // those two heights on the side the arc bows to, is crossed by the half circle and by no place of the
    // plan's arc: a wall can only end an arc sooner, so no gentler arc bows the length for it, and the
    // plan's arc is the gentlest still. (The turn from the mouth to his place read too short, the walk to
    // the first wall begins before him: the half circle then ends on the second wall, bows too little, and
    // the search finds nothing.)
    const ring = ringAt(0, 0);
    const ahead = { x: 1, y: 0 };
    const TENTH = 1 / 10;
    const rider = { x: 2 * bulge() * (1 + TENTH), y: 0 };
    const behind: Bounds = { ...NO_WALLS, x1: rider.x + NEAR };
    for (const side of [1, -1]) {
      const open = laid(lureArc(behind, ring, O, rider, ahead, bulge(), side));
      // Where the plan's arc stands farthest from their line: half the way round from the mouth to him.
      const through = ((((Math.atan2(rider.y - open.cy, rider.x - open.cx) - open.from) * open.way) % TURN) + TURN) % TURN;
      const top = placeAt(open, through / 2);
      const up = Math.sign(top.y);
      expect(Math.abs(top.y), `side ${side}`).toBeGreaterThan(NEAR);
      // The second wall: between the plan's arc and the half circle across the two, clear of each.
      const between = (Math.abs(top.y) + rider.x / 2) / 2;
      expect(between - Math.abs(top.y), `side ${side}: clear of the plan's arc`).toBeGreaterThan(NEAR);
      expect(rider.x / 2 - between, `side ${side}: crossed by the half circle`).toBeGreaterThan(NEAR);
      const walled: Bounds = up > 0 ? { ...behind, y1: between } : { ...behind, y0: -between };
      // No place of the plan's arc, the mouth to its end, is beyond that wall.
      for (let k = 0; k <= TURN_STEPS; k++) expect(placeAt(open, (open.turn * k) / TURN_STEPS).y * up, `side ${side}, step ${k}`).toBeLessThan(between);
      expect(lureArc(walled, ring, O, rider, ahead, bulge(), side), `side ${side}`).toEqual(open);
    }
  });

  it('l.178 to l.180: an arc that crosses a wall of the map between the bow\'s mouth and his place, and comes back to him, is no arc', () => {
    const ring = ringAt(0, 0);
    // The mouth and his place on the floor's x, the ring's middle between them.
    const mouth = { x: -ring.r / 3, y: 0 };
    const rider = { x: ring.r / 6, y: 0 };
    const ahead = { x: rider.x - mouth.x, y: 0 };
    for (const side of [1, -1]) {
      const open = laid(lureArc(NO_WALLS, ring, mouth, rider, ahead, bulge(), side));
      // Where the arc stands half the way from the mouth to him: off their line, to the side it bows to.
      const through = ((((Math.atan2(rider.y - open.cy, rider.x - open.cx) - open.from) * open.way) % TURN) + TURN) % TURN;
      const top = placeAt(open, through / 2);
      expect(Math.abs(top.y), `side ${side}`).toBeGreaterThan(NEAR);
      // A wall of the map along their line, half so far off it: the two stand on the ground and the arc between them does not.
      const wall: Bounds = top.y > 0 ? { ...NO_WALLS, y1: top.y / 2 } : { ...NO_WALLS, y0: top.y / 2 };
      expect(lureArc(wall, ring, mouth, rider, ahead, bulge(), side), `side ${side}`).toBeNull();
      // The arc that bows the other way leaves their line on the wall's far side: it is laid, through his place.
      expect(passes(laid(lureArc(wall, ring, mouth, rider, ahead, bulge(), -side)), rider), `side ${side}, bowed the other way`).toBe(true);
    }
  });

  it('l.119: a mouth on a negative nought is given as a plain nought', () => {
    const ring = ringAt(0, 0);
    const arc = laid(lureArc(null, ring, { x: -0, y: -0 }, { x: 0, y: ring.r / 4 }, { x: 0, y: 1 }, bulge(), 1));
    expect(Object.is(arc.x0, 0)).toBe(true);
    expect(Object.is(arc.y0, 0)).toBe(true);
    const first = lurePieces(arc, wide())[0]!;
    expect(Object.is(first.x0, 0)).toBe(true);
    expect(Object.is(first.y0, 0)).toBe(true);
  });

  it('l.40: the pieces are the least count whose middle line strays no more than a tenth of the line\'s half breadth, at the tenth itself', () => {
    // The lead's ruling of Dec 6, 2026, 11:42 AM MT, his number (typed from his mail, as the unit file has it):
    // \"strays from the arc of the plan by no more than a tenth of the half breadth of the shape, and the
    // count is the least that holds that\".
    const TENTH = 1 / 10;
    const most = (wide() / 2) * TENTH;
    const r = ringAt(0, 0).r;
    // The stray of `count` even pieces of an arc: this file's own reading (the middle of a piece from the arc).
    const stray = (turn: number, count: number): number => r * (1 - Math.cos(turn / (2 * count)));
    for (const count of [2, 5, 9]) {
      // The turn whose `count` pieces stray the tenth itself; a hair less of it and a hair more.
      const edge = 2 * count * Math.acos(1 - most / r);
      for (const [turn, pieces] of [[edge * (1 - NEAR), count], [edge * (1 + NEAR), count + 1]] as const) {
        expect(stray(turn, count) <= most, `${count} pieces, turn ${turn}`).toBe(pieces === count);
        const arc: LureArc = { cx: 0, cy: 0, r, from: 0, way: 1, turn, x0: r, y0: 0, x1: r * Math.cos(turn), y1: r * Math.sin(turn) };
        expect(lurePieces(arc, wide()).length, `${count} pieces, turn ${turn}`).toBe(pieces);
      }
    }
  });

  it('l.202: a line of no breadth is cut into no pieces', () => {
    // An arc of no turn, so that the count ends at once in a file that reads nought as a breadth: it would
    // answer one piece of no length. (On an arc that turns, that file counts without end.)
    const r = ringAt(0, 0).r;
    const still: LureArc = { cx: 0, cy: 0, r, from: 0, way: 1, turn: 0, x0: r, y0: 0, x1: r, y1: 0 };
    expect(lurePieces(still, 0)).toEqual([]);
    expect(lurePieces(still, -wide())).toEqual([]);
    expect(lurePieces(still, wide())).toHaveLength(1);
  });

  describe('the seam `lines` asked itself (l.225 to l.235)', () => {
    /** The Courtier in its ring, the role made with the seam handed in alone (as the unit file makes it). */
    const courtier = () => roleFixture((frame) => marksman(frame, [{ land: LAND, role: 'Marksman', name: 'the arc alone', key: 'lure.sweep', seams: { lines: lureLines } }]), 'Marksman', false, LAND);

    it('l.226, l.235: it bends one line of a Tracking Burst in a ring, its pieces one bolt: two lines, or no ring, and the kit\'s line is told', () => {
      const f = courtier();
      const ring = f.fight.ring!;
      const line = { x0: f.body.pos.x, y0: f.body.pos.y, x1: ring.x, y1: ring.y };
      stand(f, { x: (line.x0 + line.x1) / 2, y: (line.y0 + line.y1) / 2 });
      const told = lureLines(f.state, f.ctx, f.fight, f.body, 'burst', 0, [line]);
      if (told === null) throw new Error('the line is not bent');
      // l.235: its pieces are ONE bolt, the first of the answer (marksman.ts, MarksmanSeams.lines, `pieceOf`:
      // "a number a line, from nought").
      expect(told.lines.length).toBeGreaterThan(1);
      expect(told.pieceOf).toEqual(told.lines.map(() => 0));
      expect(lureLines(f.state, f.ctx, f.fight, f.body, 'burst', 0, [line, { ...line }])).toBeNull();
      expect(lureLines(f.state, f.ctx, f.fight, f.body, 'burst', 0, [])).toBeNull();
      f.fight.ring = null;
      expect(lureLines(f.state, f.ctx, f.fight, f.body, 'burst', 0, [line])).toBeNull();
    });

    it('l.229: a line told from a mouth off the floor\'s x, toward it: the way the line runs is from its mouth to its end', () => {
      const f = courtier();
      const ring = f.fight.ring!;
      // The mouth half the ring's reach to one side of the floor's x, the line and the knight from it toward the
      // ring's middle: the line's way and its mouth's place stand on opposite sides of nought.
      const side = ring.y > 0 ? 1 : -1;
      const mouth = { x: ring.x, y: ring.y + (side * ring.r) / 2 };
      const line = { x0: mouth.x, y0: mouth.y, x1: ring.x, y1: ring.y };
      expect(Math.abs(mouth.y) * 2).toBeGreaterThan(Math.abs(line.y1 - line.y0));
      stand(f, { x: ring.x, y: (mouth.y + ring.y) / 2 });
      for (const nth of [0, 1]) {
        const told = lureLines(f.state, f.ctx, f.fight, f.body, 'burst', nth, [line]);
        expect(told, `line ${nth}`).not.toBeNull();
        expect(told!.lines[0]!.x0).toBe(mouth.x);
        expect(told!.lines[0]!.y0).toBe(mouth.y);
      }
    });
  });
});
