// The small changes of src/sim/boss/breaker-la7.ts, Standing Stone, that no fast test of the land caught, each
// caught here or named as one that changes nothing (the lead's order cm186 (2) of Dec 10, 2026, 3:28 PM MT; the
// sweep, its kinds of change, its PICKs and the words DEAD, LIVES and EQUAL are told at the head of
// ./small-changes.test.ts, and hold here).
//
// Fast tests: tests/sim/boss/breaker-la7.test.ts, tests/lands/la7/breaker-loop.test.ts,
// tests/lands/la7/signatures.test.ts.
// MEASURED Dec 10, 2026, on main caf5e0f3 (5:17 PM to 6:25 PM MT): 229 changes, 153 dead by the fast tests, 76
// living; of the 76, 60 die on the tests of this file and 16 are not caught, each named:
//   EQUAL (5): l.157, `delete own.solid` taken away (the stone is driven in only where none is kept, l.126:
//     there is nothing to delete); l.235, l.236, `* side` to `/ side` (it is one or minus one); l.274,
//     `own.mark < 0` to `<= 0` and to `< 1` (a mark is the file's -1 or a hazard's id, and the ids begin at one:
//     src/sim/contract/state.ts, `nextId`).
//   EQUAL IN PLAY (8), read, not run: l.120 (four: a line that misses the circle, or a way of under one length
//     to it: the Boggart's middle stands farther inside the wall than the knight's body is wide, and a strip
//     so short is refused before or after by its own measures); l.139, `Math.max(0, ...)` to 1 (the ring's
//     reach less half the stone is more than one length); l.183 (two) and l.185 (the loop's second place tells
//     the Smash, a ring, or the second Charge, a lane, ENEMIES-bosses.md l.253, and each arms the stone anew
//     on the lines below).
//   THE EDGE TO THE LAST BIT (3): l.140, `out > most` to `>=` (a stone exactly as far out as it may stand is
//     moved to where it stands, but for a rounding); l.237, `> ring.r` to `>=` (a corner on the wall itself:
//     the test below tries a hair to each side); l.255, `furthest < nearest` to `<=` (his body with one place
//     alone behind the stone: sought over 129 stones a step of the machine apart, none found).
// NOT MEASURED: the 76 against the other tests of the repo.
//
// WHY SO MANY LIVED: the unit file lays every scene on the floor's x axis, in a ring on the floor's middle,
// with the stone east of the Boggart. There a sine is nought and a cosine one, the ring's middle is nought, and
// a `y` that is never written is right by chance. The scenes here stand off both axes, in a ring moved off the
// floor's middle.
//
// HOW THE SEAMS ARE READ: the Smash, the second Charge and the Quake are ridden in the frame's own fixture, as
// the unit file rides them. The strip's measures and the knight's place in it are asked of the seam itself
// (`shelter`, `tick`), handed the fixture's own state with the stone, the Boggart and the knight where the
// test puts them: the frame lays its scenes where the loop brings them, and a corner a hair past the wall or
// a prop a hair inside the strip is not ridden to.
//
// No number of the game is typed here: each is read from the data by its name or off the kit's own marks.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { BreakerNow } from '../../../src/sim/boss/breaker';
import { standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import type { StandingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { boss } from '../../../src/sim/boss/index';
import { solidCircle, wholeOf } from '../../../src/sim/contract/index';
import type { Barrier, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hazard, laneOf, own, planNumber, rideTo, tick, until, untilPhase } from '../../sim/boss/helpers';
import type { BossFixture } from '../../sim/boss/helpers';
import { LA7_READ_MS } from './limits';

vi.setConfig({ testTimeout: LA7_READ_MS });

const SIGN = standingStone();
const LAND = SIGN.land;
const seams = SIGN.seams;

/** As near as two numbers need be that are the same but for their rounding: no number of the game. */
const CLOSE = 9;
/** A bearing off both axes of the floor: the tests' own, no number of the game. */
const SLANT = Math.PI / 5;

/** The Briar Boggart in its ring, plain: the first such fight of the land (as the unit file enters it). */
function boggart(): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

const s = (f: BossFixture): StandingStoneOwn => standingStoneOwn(f.state.boss!);
const barriers = (f: BossFixture): Barrier[] => f.state.field.barriers ?? [];
/** Half the stone's width on the floor, and half the strip's. */
const half = (f: BossFixture): number => f.data.number('boggart.stone_across_L') / 2;
const halfL = (f: BossFixture): number => f.data.number('boggart.lee_width_L') / 2;
/** From the Boggart's middle to the middle of the Smash's ring (card B2). */
const reach = (f: BossFixture): number => f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function put(f: BossFixture, where: Vec): void {
  const b = bossBody(f);
  b.pos = { ...where };
  b.prev = { ...where };
}

/**
 * The fight's ring moved off the floor's middle by more than its own breadth, off both axes, the Boggart and
 * the knight with it. Gives the ring.
 */
function movedRing(f: BossFixture): { x: number; y: number; r: number } {
  const ring = f.state.boss!.ring!;
  const by = { x: ring.r * 3, y: -ring.r * 4 };
  ring.x += by.x;
  ring.y += by.y;
  const b = bossBody(f);
  put(f, { x: b.pos.x + by.x, y: b.pos.y + by.y });
  const k = f.state.rider.pos;
  rideTo(f, { x: k.x + by.x, y: k.y + by.y });
  rideTo(f, { x: k.x + by.x, y: k.y + by.y });
  return ring;
}

/** The tick the rest before an attack ends, the Boggart and the knight where the test puts them: the attack locks on it. */
function lock(f: BossFixture, after: string, attack: string, boggartAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === after && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest before the ${attack}`);
  put(f, boggartAt);
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe(attack);
}

/** The one stone on the floor, as a circle. */
function stone(f: BossFixture): { id: number; x: number; y: number; r: number } {
  expect(barriers(f)).toHaveLength(1);
  const b = barriers(f)[0]!;
  expect(b.id).toBe(s(f).solid);
  if (b.shape.kind !== 'circle') throw new Error('the stone is not round');
  return { id: b.id, x: b.shape.x, y: b.shape.y, r: b.shape.r };
}

/** What the seams are told of the attack, where a test asks one itself (breaker.ts, BreakerNow). */
const now = (attack: string, place: number): BreakerNow => ({ attack, place, extraTellS: 0, raw: () => 0, wayOut: () => true });
/** The loop's places of the Smash and of the Quake Stomp, counted from nought (ENEMIES-bosses.md l.253). */
const SMASH_PLACE = 1;
const QUAKE_PLACE = 2;

/**
 * A stone stood by the test where it wants one, as the signature keeps a stone that stands: on the field, a
 * barrier of the boss's, and in the signature's own state by its id and its place.
 */
function standStone(f: BossFixture, where: Vec): { x: number; y: number; r: number } {
  const laid = f.ctx.modules.field.raise?.(f.state, f.ctx, {
    shape: solidCircle(where.x, where.y, half(f)), until: Number.MAX_SAFE_INTEGER, owner: 'boss', ownerId: bossBody(f).id, passUntilClear: true, what: 'stone',
  });
  if (laid === undefined) throw new Error('the fixture\'s field raises no barrier');
  const mine = s(f);
  mine.solid = laid;
  mine.x = where.x;
  mine.y = where.y;
  return { x: where.x, y: where.y, r: half(f) };
}

/** What the seam `shelter` answers for the scene as it stands, and every place it asked the knight's reach of. */
function sheltering(f: BossFixture, reaches = true): { lee: ReturnType<NonNullable<typeof seams.shelter>>; asked: { to: Vec; near: number }[] } {
  const asked: { to: Vec; near: number }[] = [];
  const lee = seams.shelter!(f.state, f.ctx, f.state.boss!, bossBody(f), now('quake', QUAKE_PLACE), (to, near) => {
    asked.push({ to: { ...to }, near });
    return reaches;
  });
  return { lee, asked };
}

describe('src/sim/boss/breaker-la7.ts, Standing Stone: the small changes its fast tests let live', () => {
  it('l.95: as the fight begins the signature keeps nothing: no stone armed, none standing, no strip, no mark, no pass, no tantrum', () => {
    // A state is hashed as it is written: what is kept here from the fight's first tick is in every stored
    // ride that meets the Boggart. `-1` is the file's own word for no mark (StandingStoneOwn.mark, its l.81).
    const f = boggart();
    expect(s(f)).toEqual({ armed: false, x: 0, y: 0, lee: null, mark: -1, passed: false, tantrum: false });
    expect('solid' in s(f)).toBe(false);
  });

  it('l.127, l.188: a Smash off both axes, in a ring off the floor\'s middle: the stone stands on the middle of its Landing ring, and is armed no longer', () => {
    const f = boggart();
    const ring = movedRing(f);
    const mid = { x: ring.x, y: ring.y };
    lock(f, 'charge', 'smash', mid, at(mid, SLANT, reach(f)));
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(far(mark, mid)).toBeCloseTo(reach(f), CLOSE);
    expect(Math.abs(mark.x - mid.x)).toBeGreaterThan(NEAR);
    expect(Math.abs(mark.y - mid.y)).toBeGreaterThan(NEAR);
    expect(s(f).armed).toBe(true);
    untilPhase(f, 'strike', 'smash');
    const st = stone(f);
    expect(st.x).toBe(mark.x);
    expect(st.y).toBe(mark.y);
    expect({ x: s(f).x, y: s(f).y }).toEqual({ x: mark.x, y: mark.y });
    expect(s(f).armed).toBe(false);
  });

  it('l.138 to l.142: a Smash that lands across the ring of light, off both axes, in a ring off the floor\'s middle: the stone stands whole inside it on the line to the ring\'s middle', () => {
    const f = boggart();
    const ring = movedRing(f);
    const mid = { x: ring.x, y: ring.y };
    const b = bossBody(f);
    // The Boggart near the wall on the slant, the knight beyond it: the Landing ring's middle is nearer the
    // wall than half the stone (the unit file's scene, turned off the axes).
    const from = at(mid, SLANT, ring.r - b.radius - reach(f) + half(f) / 2);
    lock(f, 'charge', 'smash', from, at(from, SLANT, b.radius + f.data.number('rider_body_radius_L')));
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(far(mark, mid) + half(f)).toBeGreaterThan(ring.r);
    untilPhase(f, 'strike', 'smash');
    const st = stone(f);
    const stands = at(mid, Math.atan2(mark.y - mid.y, mark.x - mid.x), ring.r - half(f));
    expect(st.x).toBeCloseTo(stands.x, CLOSE);
    expect(st.y).toBeCloseTo(stands.y, CLOSE);
    expect(far(st, mid) + half(f)).toBeCloseTo(ring.r, CLOSE);
  });

  it('l.196: a second Charge off both axes: the stone is driven in at the lane\'s end', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const mid = { x: ring.x, y: ring.y };
    // From the wall's side of the ring, across its middle on the slant, at a knight beyond the Smash's reach.
    const from = at(mid, SLANT + Math.PI, ring.r - bossBody(f).radius);
    lock(f, 'charge', 'charge', from, at(from, SLANT, f.data.number('breaker.smash.range_L') + NEAR));
    expect(own(f).step).toBe(SMASH_PLACE);
    const lane = laneOf(hazard(f));
    expect(own(f).toWall).toBe(false);
    expect(Math.abs(lane.y1 - mid.y)).toBeGreaterThan(NEAR);
    expect(Math.abs(lane.x1 - mid.x)).toBeGreaterThan(NEAR);
    expect(far({ x: lane.x1, y: lane.y1 }, mid) + half(f)).toBeLessThan(ring.r);
    untilPhase(f, 'recovery', 'charge');
    const st = stone(f);
    expect(st.x).toBe(lane.x1);
    expect(st.y).toBe(lane.y1);
    expect(s(f).armed).toBe(false);
  });

  it('l.126: a Smash that locked no place plants no stone', () => {
    // The seam itself, told a Smash is live at the loop's second place while none was locked there: the
    // signature drives a stone in only where its attack armed one (its l.63).
    const f = boggart();
    untilPhase(f, 'tell', 'charge');
    expect(s(f).armed).toBe(false);
    seams.live!(f.state, f.ctx, f.state.boss!, bossBody(f), now('smash', SMASH_PLACE), hazard(f));
    expect(barriers(f)).toHaveLength(0);
    expect(s(f).solid).toBeUndefined();
  });

  it('l.110: a Rise again in the Smash\'s tell: the stone it armed is armed no longer', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const mid = { x: ring.x, y: ring.y };
    lock(f, 'charge', 'smash', mid, at(mid, SLANT, reach(f)));
    expect(s(f).armed).toBe(true);
    // The knight's Rise again, as the rider's module calls it (the contract's revision 1: BossModule.rest).
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(s(f).armed).toBe(false);
    expect(barriers(f)).toHaveLength(0);
  });

  it('l.181: a Quake with no strip keeps no mark', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const mid = { x: ring.x, y: ring.y };
    // No stone stands (a second Charge into the wall would plant none; here the Smash's is taken off the floor).
    lock(f, 'charge', 'smash', mid, at(mid, SLANT, reach(f)));
    untilPhase(f, 'strike', 'smash');
    f.state.field.barriers = [];
    delete s(f).solid;
    lock(f, 'smash', 'quake', mid, at(mid, SLANT, ring.r / 2));
    expect(s(f).lee).toBeNull();
    expect(s(f).mark).toBe(-1);
    untilPhase(f, 'strike', 'quake');
    expect(s(f).mark).toBe(-1);
  });

  it('l.208: the strip is asked anew at each Quake: nothing of a strip, a mark, a pass or a tantrum before it is kept', () => {
    // Asked of the seam itself, the state laid by hand: the frame brings a Quake's tell none of the four (the
    // strike's end, the tantrum's and the loop's each clear what they kept), and the seam clears them all the same.
    const f = boggart();
    const mine = s(f);
    mine.lee = { x: 0, y: 0, dir: SLANT, halfL: halfL(f), fromL: half(f), toL: half(f) * 2 };
    mine.mark = f.state.nextId.hazard;
    mine.passed = true;
    mine.tantrum = true;
    expect(sheltering(f).lee).toBeNull();
    expect(s(f)).toMatchObject({ lee: null, mark: -1, passed: false, tantrum: false });
  });

  it('l.297: the Quake\'s strike over, a strip shown in it: no strip and no mark are kept', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const mid = { x: ring.x, y: ring.y };
    lock(f, 'charge', 'smash', mid, at(mid, SLANT, reach(f)));
    untilPhase(f, 'strike', 'smash');
    const st = stone(f);
    // The knight beside the strip as the band passes: no tantrum is owed.
    lock(f, 'smash', 'quake', mid, at(mid, SLANT, far(st, mid) + st.r + halfL(f)));
    expect(s(f).lee).not.toBeNull();
    expect(s(f).mark).toBe(own(f).hazard);
    untilPhase(f, 'recovery', 'quake');
    expect(s(f).lee).toBeNull();
    expect(s(f).mark).toBe(-1);
  });

  it('l.300: the first Charge\'s end drives no stone in', () => {
    // Asked of the seam itself with a stone armed by hand (the frame arms one at the loop's second place alone).
    const f = boggart();
    untilPhase(f, 'strike', 'charge');
    expect(own(f).step).toBe(0);
    const mine = s(f);
    mine.armed = true;
    const b = bossBody(f);
    mine.x = b.pos.x;
    mine.y = b.pos.y;
    seams.struck!(f.state, f.ctx, f.state.boss!, b, now('charge', 0), 'recovery');
    expect(barriers(f)).toHaveLength(0);
    expect(s(f).solid).toBeUndefined();
  });

  it('l.308: a second Charge that ends in the ring wall: the stone it armed is armed no longer, and none stands', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const mid = { x: ring.x, y: ring.y };
    lock(f, 'charge', 'charge', mid, at(mid, SLANT, ring.r - f.data.number('rider_body_radius_L')));
    expect(own(f).step).toBe(SMASH_PLACE);
    expect(own(f).toWall).toBe(true);
    expect(s(f).armed).toBe(true);
    untilPhase(f, 'wallStun');
    expect(s(f).armed).toBe(false);
    expect(barriers(f)).toHaveLength(0);
  });

  it('l.323: the beat after an attack is the tantrum\'s alone: a Quake that earned none asks for none, and no other attack does', () => {
    // In play the change is one number of the state: with a beat of no seconds after every Quake the tick the
    // loop's opening is counted from (the frame's own `from`) is the Quake's recovery's end, not its start.
    const f = boggart();
    const b = bossBody(f);
    expect(s(f).tantrum).toBe(false);
    expect(seams.after!(f.state, f.ctx, f.state.boss!, b, now('quake', QUAKE_PLACE))).toBeNull();
    s(f).tantrum = true;
    expect(seams.after!(f.state, f.ctx, f.state.boss!, b, now('quake', QUAKE_PLACE))).toEqual({ forS: 0 });
    expect(seams.after!(f.state, f.ctx, f.state.boss!, b, now('smash', SMASH_PLACE))).toBeNull();
  });

  describe('the strip, asked of the seam in a ring off the floor\'s middle, off both axes', () => {
    /**
     * The Boggart, the stone and the knight laid for a strip that is shown: the Boggart off the ring's middle
     * (`aside` of the ring's reach beside it, across the strip's line), the stone twice `boggart.stone_min_from_L` from it on the slant, the knight behind the stone on the
     * strip's middle line.
     */
    function scene(f: BossFixture, aside = 1 / 4) {
      const ring = movedRing(f);
      const mid = { x: ring.x, y: ring.y };
      const from = at(mid, SLANT + Math.PI / 2, ring.r * aside);
      put(f, from);
      const away = f.data.number('boggart.stone_min_from_L') * 2;
      const st = standStone(f, at(from, SLANT, away));
      const fromL = away + st.r;
      const knight = at(from, SLANT, fromL + halfL(f));
      rideTo(f, knight);
      rideTo(f, knight);
      return { ring, mid, from, st, fromL, knight };
    }

    it('l.116 to l.119: it runs from the stone\'s far side to the ring\'s wall on the line from the Boggart through the stone', () => {
      const f = boggart();
      const { ring, mid, from, fromL } = scene(f);
      const { lee } = sheltering(f);
      if (!lee) throw new Error('no strip is shown');
      expect(lee.dir).toBeCloseTo(SLANT, CLOSE);
      expect(lee.halfL).toBe(halfL(f));
      expect(lee.fromL).toBeCloseTo(fromL, CLOSE);
      // Its far end is on the ring's wall, ahead of the stone.
      expect(lee.toL).toBeGreaterThan(lee.fromL);
      expect(far(at(from, SLANT, lee.toL), mid)).toBeCloseTo(ring.r, CLOSE);
      expect(s(f).lee).toEqual({ x: from.x, y: from.y, dir: lee.dir, halfL: lee.halfL, fromL: lee.fromL, toL: lee.toL });
    });

    it('l.254, l.257, l.258: the place the knight is to reach is the place of the strip\'s middle line nearest him, his body clear of the stone and inside the wall', () => {
      const body = (f: BossFixture): number => f.data.number('rider_body_radius_L');
      const slack = (f: BossFixture): number => halfL(f) - f.data.number('rider_hurt_radius_L');
      // Beside the strip, between its ends: the foot of his place on its middle line.
      {
        const f = boggart();
        const { from, fromL } = scene(f);
        const along = fromL + body(f) + halfL(f);
        const foot = at(from, SLANT, along);
        const knight = at(foot, SLANT + Math.PI / 2, halfL(f) * 2);
        rideTo(f, knight);
        const { lee, asked } = sheltering(f);
        expect(lee).not.toBeNull();
        expect(asked).toHaveLength(1);
        expect(asked[0]!.to.x).toBeCloseTo(foot.x, CLOSE);
        expect(asked[0]!.to.y).toBeCloseTo(foot.y, CLOSE);
        expect(asked[0]!.near).toBe(slack(f));
      }
      // Behind the Boggart: the nearest place is where his body stands clear of the stone's far side.
      {
        const f = boggart();
        const { from, fromL } = scene(f);
        rideTo(f, at(from, SLANT + Math.PI, halfL(f)));
        const { asked } = sheltering(f);
        const nearest = at(from, SLANT, fromL + body(f));
        expect(asked).toHaveLength(1);
        expect(asked[0]!.to.x).toBeCloseTo(nearest.x, CLOSE);
        expect(asked[0]!.to.y).toBeCloseTo(nearest.y, CLOSE);
      }
      // Ahead of the strip's far end as its line runs: the furthest place is where his body stands inside the wall.
      {
        const f = boggart();
        // The Boggart half the ring's reach beside its middle: the wall runs on ahead of the line's own end.
        const { ring, mid, from } = scene(f, 1 / 2);
        const lee = sheltering(f).lee!;
        const knight = at(mid, SLANT, ring.r - body(f));
        expect((knight.x - from.x) * Math.cos(SLANT) + (knight.y - from.y) * Math.sin(SLANT)).toBeGreaterThan(lee.toL);
        rideTo(f, knight);
        const { asked } = sheltering(f);
        expect(asked).toHaveLength(1);
        const to = asked[0]!.to;
        // On the middle line, his body's circle against the wall from inside.
        expect(far(to, mid)).toBeCloseTo(ring.r - body(f), CLOSE);
        const along = (to.x - from.x) * Math.cos(SLANT) + (to.y - from.y) * Math.sin(SLANT);
        expect(far(to, at(from, SLANT, along))).toBeCloseTo(0, CLOSE);
        expect(along).toBeLessThan(lee.toL);
        expect(along).toBeGreaterThan(lee.fromL + body(f));
      }
    });

    it('where he does not reach it there is no strip, and none is kept', () => {
      const f = boggart();
      scene(f);
      expect(sheltering(f, false).lee).toBeNull();
      expect(s(f).lee).toBeNull();
    });

    it('l.234 to l.236: a corner of its near end a hair outside the ring, on either hand: no strip; a hair inside: the strip', () => {
      for (const hand of [1, -1]) {
        for (const [hair, shown] of [[NEAR, false], [-NEAR, true]] as const) {
          const f = boggart();
          const ring = movedRing(f);
          const mid = { x: ring.x, y: ring.y };
          // The strip runs along the wall: the corner of its near end on that hand lies straight out from the
          // ring's middle, a hair past the wall or a hair short of it.
          const side = SLANT + (hand * Math.PI) / 2;
          const corner = at(mid, side, ring.r + hair);
          const nearEnd = at(corner, side + Math.PI, halfL(f));
          const away = f.data.number('boggart.stone_min_from_L') + NEAR;
          const from = at(nearEnd, SLANT + Math.PI, away + half(f));
          expect(far(from, mid) + bossBody(f).radius).toBeLessThan(ring.r);
          put(f, from);
          const st = standStone(f, at(from, SLANT, away));
          expect(far(st, mid) + st.r).toBeLessThan(ring.r);
          // The other corner is well inside.
          expect(far(at(nearEnd, side + Math.PI, halfL(f)), mid)).toBeLessThan(ring.r - halfL(f));
          const knight = at(from, SLANT, away + st.r + f.data.number('rider_body_radius_L') + NEAR);
          rideTo(f, knight);
          rideTo(f, knight);
          expect(sheltering(f).lee !== null, `hand ${hand}, ${hair} past the wall`).toBe(shown);
        }
      }
    });

    it('l.245, l.246: a prop or another barrier a hair inside the strip\'s width, beside its near end on either hand or beside its far end: no strip; a hair clear: the strip', () => {
      const body = (f: BossFixture): number => f.data.number('rider_body_radius_L');
      for (const what of ['prop', 'barrier'] as const) {
        for (const where of ['near, left', 'near, right', 'far, left'] as const) {
          for (const [into, shown] of [[NEAR, false], [-NEAR, true]] as const) {
            const f = boggart();
            const { from, st, fromL } = scene(f);
            const lee = sheltering(f).lee!;
            const r = body(f);
            // Beside the swept line, so far from it that a circle of the strip's half width reaches it by a hair or misses it by one.
            const hand = where === 'near, right' ? -1 : 1;
            const along = where === 'far, left' ? (lee.fromL + lee.toL) / 2 + (lee.toL - lee.fromL) / 4 : fromL + halfL(f);
            const place = at(at(from, SLANT, along), SLANT + (hand * Math.PI) / 2, halfL(f) + r - into);
            if (what === 'prop') f.state.field.solids = [{ id: Math.abs(s(f).solid!) + 1, class: 'small', shape: solidCircle(place.x, place.y, r) }];
            else {
              const other = f.ctx.modules.field.raise?.(f.state, f.ctx, { shape: solidCircle(place.x, place.y, r), until: Number.MAX_SAFE_INTEGER, owner: 'boss', ownerId: bossBody(f).id, what: 'stone' });
              expect(other).not.toBe(s(f).solid);
              expect(barriers(f)).toHaveLength(2);
            }
            expect(far(place, st)).toBeGreaterThan(st.r + r);
            expect(sheltering(f).lee !== null, `${what}, ${where}, ${into} into the width`).toBe(shown);
          }
        }
      }
    });
  });

  describe('the knight in the strip as the band passes the stone, asked of the seam', () => {
    /** The Quake's strike in the frame's fixture, a strip shown: the band's mark is live and is the mark the signature keeps. */
    function striking(f: BossFixture): { rOuter: number } {
      const ring = f.state.boss!.ring!;
      const mid = { x: ring.x, y: ring.y };
      lock(f, 'charge', 'smash', mid, at(mid, SLANT, reach(f)));
      untilPhase(f, 'strike', 'smash');
      const st = stone(f);
      lock(f, 'smash', 'quake', mid, at(mid, SLANT, far(st, mid) + st.r + halfL(f)));
      expect(s(f).lee).not.toBeNull();
      untilPhase(f, 'strike', 'quake');
      const band = f.state.hazards.find((h) => h.id === s(f).mark);
      if (!band || band.phase !== 'live') throw new Error('the Quake\'s band is not live');
      const whole = wholeOf(band.shape);
      if (whole.kind !== 'sector') throw new Error('the Quake\'s band is no sector');
      return whole;
    }
    /** The seam's own tick with the band's outer edge and the knight where the test puts them, nothing passed before it. */
    function passes(f: BossFixture, band: { rOuter: number }, rOuter: number, knight: Vec): void {
      band.rOuter = rOuter;
      const mine = s(f);
      mine.passed = false;
      mine.tantrum = false;
      rideTo(f, knight);
      rideTo(f, knight);
      seams.tick!(f.state, f.ctx, f.state.boss!, bossBody(f));
    }
    const inStrip = (lee: NonNullable<StandingStoneOwn['lee']>, along: number, across: number): Vec =>
      ({ x: lee.x + Math.cos(lee.dir) * along - Math.sin(lee.dir) * across, y: lee.y + Math.sin(lee.dir) * along + Math.cos(lee.dir) * across });

    it('l.280: the band passes the stone on the tick that begins with its outer edge BEYOND the stone\'s far side: on the far side itself it has not passed', () => {
      // The file's PICK (its l.265 to l.270; LA7-gloaming-glade.md l.54 names no tick of "passes the stone"):
      // "its outer edge beyond the stone's far side". To undo: `toBe(true)` at the first, and `>=` at l.280.
      const f = boggart();
      const band = striking(f);
      const lee = s(f).lee!;
      const inside = inStrip(lee, lee.fromL + lee.halfL, 0);
      passes(f, band, lee.fromL, inside);
      expect(s(f).passed).toBe(false);
      expect(s(f).tantrum).toBe(false);
      passes(f, band, lee.fromL + NEAR, inside);
      expect(s(f).passed).toBe(true);
      expect(s(f).tantrum).toBe(true);
    });

    it('l.286, l.287: in a strip off both axes, from a Boggart off the floor\'s middle, he is inside a hair within its edge on either hand and its near end, and outside a hair beyond them', () => {
      const f = boggart();
      const band = striking(f);
      // The strip the signature keeps, laid by the test off the axes: the seam reads the knight against it.
      const mine = s(f);
      const kept = mine.lee!;
      const lee = { x: kept.x + kept.halfL, y: kept.y - kept.halfL * 2, dir: SLANT + Math.PI / 2, halfL: kept.halfL, fromL: kept.fromL, toL: kept.toL };
      mine.lee = lee;
      const cases = [
        [lee.fromL + NEAR, lee.halfL - NEAR, true], [lee.fromL + NEAR, -(lee.halfL - NEAR), true],
        [lee.fromL + NEAR, lee.halfL + NEAR, false], [lee.fromL + NEAR, -(lee.halfL + NEAR), false],
        [lee.fromL - NEAR, 0, false], [lee.fromL + lee.halfL, 0, true],
      ] as const;
      for (const [along, across, earns] of cases) {
        passes(f, band, lee.fromL + NEAR, inStrip(lee, along, across));
        expect(s(f).passed).toBe(true);
        expect(s(f).tantrum, `${along} along, ${across} across`).toBe(earns);
      }
    });

    it('l.329: the tantrum resolved, the loop not yet over: no pass is kept with it', () => {
      const f = boggart();
      striking(f);
      const loop = own(f).loop;
      until(f, () => s(f).tantrum, 'the band passing the stone, the knight in the strip');
      expect(s(f).passed).toBe(true);
      until(f, () => !s(f).tantrum, 'the tantrum');
      expect(own(f).loop).toBe(loop);
      expect(barriers(f)).toHaveLength(1);
      expect(s(f).passed).toBe(false);
    });

    it('l.288: his middle on the strip\'s near end itself, or on its edge itself, is inside', () => {
      // PICK (LA7-gloaming-glade.md l.54 "inside the strip" names no fate of its edge; the file's PICK reads a
      // rider inside a patch as the contract does, H4): on the near end and on the edge he is inside, as the
      // file has it (`>=`, `<=`). To undo: `toBe(false)` twice below, and `>` and `<` at l.288.
      // A strip along the floor's x from the floor's middle, so that his place by it is his place to the bit.
      const f = boggart();
      const band = striking(f);
      const mine = s(f);
      const kept = mine.lee!;
      const lee = { x: 0, y: 0, dir: 0, halfL: kept.halfL, fromL: kept.fromL, toL: kept.toL };
      mine.lee = lee;
      passes(f, band, lee.fromL + NEAR, { x: lee.fromL, y: 0 });
      expect(s(f).tantrum).toBe(true);
      passes(f, band, lee.fromL + NEAR, { x: lee.fromL + lee.halfL, y: lee.halfL });
      expect(s(f).tantrum).toBe(true);
      passes(f, band, lee.fromL + NEAR, { x: lee.fromL + lee.halfL, y: -lee.halfL });
      expect(s(f).tantrum).toBe(true);
    });
  });
});
