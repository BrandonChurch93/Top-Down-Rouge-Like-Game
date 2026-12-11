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
// THE NOUGHT'S SIGN. A place is written `x + 0`, so that a negative nought is never kept (a state is hashed as
// it is written; tests/sim/boss/skylord-la8.test.ts, "the place given is never a negative nought"). The change
// to `x - 0` differs only where the sum before it is a negative nought: where a test can put one there it does
// (the body's or the block's own place on one), and where none can come it is EQUAL, with the reason.
//
// MEASURED Dec 10, 2026, on main caf5e0f3 (4:10 PM to 4:56 PM MT), the four files below together: 418 changes,
// 345 dead by the fast tests, 73 living; of the 73, 64 die on the tests of this file and 9 are EQUAL.
// NOT MEASURED: the 73 against the other tests of the repo (a test outside the fast ones may catch some).
//
// No number of the game is typed here: each is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardNumber, kitNumber } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import type { BeatNow } from '../../../src/sim/boss/beat';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, BombardierPhase, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { TRAMPLE_KEY, budsOf, trampleOwn, trampleTheBuds } from '../../../src/sim/boss/bombardier-la7';
import type { Bud } from '../../../src/sim/boss/bombardier-la7';
import { dist } from '../../../src/sim/boss/role';
import type { Signature } from '../../../src/sim/boss/role';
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
