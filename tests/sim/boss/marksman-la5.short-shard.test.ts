// Wall-Shatter Ricochet, the signature of the Frostbow Draugr: A SHARD THE WALL CUTS SHORTER THAN ITS OWN
// WIDTH STAYS LAID (work/OWED.md row O2526; the lead's ruling of Dec 9, 2026, 11:04 PM MT, by the lords'
// builder's mail: "YES to my pick, it stays laid, no build").
//
// game-plan/boss-cards/LA5-frostpeak-pass.md l.54: "two narrow reflected Bolt lines ... angled ... off the
// incoming line back into the ring ... immediately light up from the wall impact point"; ENEMIES-bosses.md
// l.154: "a mark that would pass the ring wall ... is drawn only up to it". The card names no least length.
// src/sim/boss/marksman-la5.ts, `flown`, says it in words: "A line the wall cuts short of its own width, yet
// longer than the rounding, stands as before". tests/sim/boss/marksman-la5.test.ts holds the rounding's case
// (a line of no length is no line); no case held the short line that IS a line. This file holds it.
//
// A HOLDING case of the role as built and as ruled: green on main. TO UNDO: the day the plan names a least
// length for a shard, this case turns to it in the rev that builds it. The case is laid by hand on the
// role's fixture, as the signature's own file lays its cases: an arrow that meets the ring's wall so aslant
// that one of its two shards runs along the wall and meets it again after HALF the shard's own width. No
// ride is waited on. No number of the game is typed: the width, the length and the angle are read from the
// data by their names, the chord from the ring itself.
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { marksman } from '../../../src/sim/boss/marksman';
import type { Bolt, MarksmanKit } from '../../../src/sim/boss/marksman';
import { WALL_SHATTER_RICOCHET, ricochetOwn, wallShatterRicochet } from '../../../src/sim/boss/marksman-la5';
import { boltTold } from '../../../src/sim/boss/role';
import { NEAR, at, rawOfClass, rideTo, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own. The
 * case rides the role's fixture, not the real loop, and reads no carried file. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<MarksmanKit>;
type Capsule = Shape & { kind: 'capsule' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The Pass. */
const LAND = wallShatterRicochet().land;
const long = (f: F) => n(f, 'frostbow.shard_length_L');
const wide = (f: F) => n(f, 'frostbow.shard_width_L');
const off = (f: F) => radians(n(f, 'frostbow.shard_angle_deg'));
/** The share of its own width the short shard is cut to: a half, a test's pick; any share under the whole serves. */
const SHARE = 1 / 2;
/** The bearing of the wall impact from the ring's middle, and how far inside the wall the arrow sets out: a test's, not the game's. */
const BEARING = 1;
const SET_OUT = 1;
/** A quarter turn. */
const QUARTER = Math.PI / 2;
/** Counts of the test. */
const TWO = 2;

/** An arrow's line from a place inside the ring along an aim to the ring's wall (as tests/sim/boss/marksman-la5.test.ts lays it). */
function arrow(f: F, from: Vec, aim: number): Bolt {
  const ring = f.fight.ring!;
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * Math.cos(aim) + oy * Math.sin(aim);
  const reach = -b + Math.sqrt(b * b - (ox * ox + oy * oy - ring.r * ring.r));
  const end = at(from, aim, reach);
  return { x0: from.x, y0: from.y, x1: end.x, y1: end.y };
}

function expectCapsule(got: Hazard['shape'], want: Shape): void {
  expect(got.kind).toBe('capsule');
  const a = got as Capsule;
  const b = want as Capsule;
  for (const k of ['x0', 'y0', 'x1', 'y1', 'r'] as const) expect(a[k]).toBeCloseTo(b[k], 9);
}

describe('Sees (l.54), a shard the wall cuts shorter than its own width: it is a line, told and flown as the other', () => {
  it('an arrow far aslant whose one shard meets the wall again after half its own width: both shards are told and travel, each has its hazard, the short one at its own short length', () => {
    const sign = wallShatterRicochet();
    const f: F = roleFixture((frame) => marksman(frame, [sign]), 'Marksman', false, LAND);
    const ring = f.fight.ring!;
    const middle: Vec = { x: ring.x, y: ring.y };
    // The Draugr stands across the ring and the knight at its middle: out of both shards' way.
    const stand = at(middle, BEARING + Math.PI, ring.r / TWO);
    f.body.pos = { ...stand };
    f.body.prev = { ...stand };
    rideTo(f, middle);
    // The chord a line makes that leaves the wall by a small angle off the wall's own way: twice the ring's
    // radius by the sine of that angle. The angle is picked so that the chord is SHARE of the shard's width.
    const cut = SHARE * wide(f);
    const lift = Math.asin(cut / (TWO * ring.r));
    // The short shard's aim: the wall's own way at the impact, lifted into the ring by that angle.
    const shortAim = BEARING + QUARTER + lift;
    // The arrow came back along the short shard's aim turned by the card's angle (the shards lie one to each
    // side of the way it came): from inside the ring.
    const cameBack = shortAim + off(f);
    const impact = at(middle, BEARING, ring.r);
    const from = at(impact, cameBack, SET_OUT);
    expect(far(from, middle)).toBeLessThan(ring.r);
    const line = arrow(f, from, cameBack + Math.PI);
    expect(far({ x: line.x1, y: line.y1 }, impact)).toBeLessThan(NEAR);

    const ground = sign.seams.flown!(f.state, f.ctx, f.fight, f.body, { ...line, attack: 'fan', nth: 0, hit: false })!;
    // Both are told and both travel.
    expect(ground.name).toBe(WALL_SHATTER_RICOCHET);
    expect(ground.marks).toHaveLength(TWO);
    expect(ground.travels).toHaveLength(TWO);
    const made = ricochetOwn(f.fight).shards;
    expect(made).toHaveLength(TWO);
    const short = made.reduce((a, b) => (a.length <= b.length ? a : b));
    const whole = made.find((s) => s !== short)!;
    // The short one is shorter than its own width and is a line all the same: the chord, to the test's hair.
    expect(short.length).toBeLessThan(wide(f));
    expect(short.length).toBeGreaterThan(NEAR);
    expect(Math.abs(short.length - cut)).toBeLessThan(NEAR);
    expect(far({ x: short.x1, y: short.y1 }, middle)).toBeLessThanOrEqual(ring.r + NEAR);
    // The other leads into the ring, longer than its width: the card's whole length or to the wall.
    expect(whole.length).toBeGreaterThan(wide(f));
    expect(whole.length).toBeLessThanOrEqual(long(f));
    // Each mark is the Bolt line of its own shard, the short one's of its short length.
    made.forEach((s, k) => expectCapsule(ground.marks[k]!, boltTold(s, wide(f))));
    // Laid as the role lays ground, the signature's word on the pair gives each shard its hazard and clock.
    const now = f.state.clock.tick;
    const liveAt = now + f.ctx.ticks(n(f, 'frostbow.shard_tell_s'));
    const endAt = liveAt + f.ctx.ticks(n(f, 'frostbow.shard_travel_s'));
    const laid = ground.marks.map((shape) => addHazard(f.state, {
      ownerId: f.body.id, owner: 'boss', attack: ground.name, class: ground.class, phase: 'tell', shape, liveAt, endAt, once: ground.once, raw: rawOfClass(f, ground.class), own: {},
    }));
    sign.seams.groundLaid!(f.state, f.ctx, f.fight, f.body, ground, { ids: laid.map((h) => h.id), liveAt, endAt });
    expect(ricochetOwn(f.fight).shards.map((s) => [s.hazard, s.liveAt, s.endAt])).toEqual(laid.map((h) => [h.id, liveAt, endAt]));
  });
});
