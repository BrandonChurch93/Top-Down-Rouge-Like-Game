// The small changes of src/sim/boss/marksman-la7.ts, Follow Her Through, that no fast test of the land caught,
// each caught here or named as one that changes nothing (the lead's order cm186 (2) of Dec 10, 2026, 3:28 PM
// MT; the sweep, its kinds of change, its PICKs and the words DEAD, LIVES, EQUAL, EQUAL IN PLAY and THE
// NOUGHT'S SIGN are told at the head of ./small-changes.test.ts, and hold here).
//
// Fast tests: tests/sim/boss/marksman-la7.test.ts, tests/sim/boss/marksman-la7-lure.test.ts,
// tests/lands/la7/boss-loop.test.ts, tests/lands/la7/signatures.test.ts.
// MEASURED Dec 10, 2026, on main caf5e0f3 (6:21 PM to 6:56 PM MT): 226 changes, 193 dead by the fast tests, 33
// living; of the 33, 26 die on the tests of this file and 7 are not caught, each named:
//   EQUAL (6): l.201 (two), l.229, l.230, `+ 0` to `- 0` (the sum before it is a negative nought only where
//     her place is one and his share of the card's length is one too, and that share is none: `ux` and `uy`
//     are kept with a `+ 0` of their own, l.342 and l.343, held below, and the cosine of every step of the
//     search is above nought, its sine not nought); l.223, `k = 1` to `k = 0` (the place straight behind her,
//     refused the line before, is asked of the door twice more and refused again: the door's probe writes
//     nothing, src/sim/contract/modules.ts, carryFree); l.367, `-1` to `-0` (no body is asked out of the
//     entry's check: no body's id is nought, the ids begin at one, src/sim/contract/state.ts, `nextId`).
//     l.229 and l.230, `* own.behindL` to `/ own.behindL`, are equal on the data as it stands (the card's
//     length is one length) and no more: caught below on a data set that names another.
//   THE SEARCH'S GRID (1): l.103, the steps of a quarter turn, 12 to 13. The file's own limit, of no line of
//     the plan (its comment: "Limits of this file's search, no measures of the game"): the search goes as
//     far as a quarter turn by either number (held below), and a test of the number would type it.
// NOT MEASURED: the 33 against the other tests of the repo.
//
// WHY THESE LIVED (read in the unit file, tests/sim/boss/marksman-la7.test.ts): it turns the card's length to
// another number only where the hoof-mark lies straight behind her (its l.807, l.906), and to her side a
// product and a quotient by one length are the same; it tries a body a hair over his exit and a hair clear of
// it, and a knight a hair inside the mouth and a hair outside it, never the edge; its passes are a tick or
// longer; it reads the arches' clock while he passes and while they wilt (its l.329, l.391), never while they
// grow; and no scene of the fast tests has his first free place at the quarter turn itself.
//
// No number of the game is typed here: each is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { kitCardNumber } from '../../../src/data/index';
import { CLOCKWISE, addEnemy, buildData } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Leap, MarksmanKit } from '../../../src/sim/boss/marksman';
import { HOOF_STEP, archesOf, followHerThrough, followOwn } from '../../../src/sim/boss/marksman-la7';
import { NEAR, rideTo, roleFixture, tick, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { LA7_READ_MS } from './limits';

vi.setConfig({ testTimeout: LA7_READ_MS });

type F = RoleFixture<MarksmanKit>;
/** What the rider's door is asked with (Contract 4, src/sim/contract/types.ts, RiderCarry), and the tick of the asking. */
type Ask = { to: Vec; at: number; safeUntil: number; by: number; source: string };
type Doors = { probes: (Ask & { tick: number })[]; asks: (Ask & { tick: number })[] };

const SIGN = followHerThrough();
const LAND = SIGN.land;
const seams = SIGN.seams;
/** The data as it stands, by a number's name. */
const data = buildData();
const real = (name: Parameters<typeof data.number>[0]): number => data.number(name);
/** The names the data is asked for the card's numbers by. */
const PASS = 'courtier.arch_pass_s';
const BEHIND = 'courtier.arch_exit_behind_L';
const MOUTH = 'courtier.arch_mouth_L';
/** "when the rider closes inside 2.5 L" (LA7-gloaming-glade.md l.82): the Fall Back's own measure (kit card M3). */
const WITHIN = kitCardNumber('M3', 'When', 'within_L');
/** The places round a point the tests try, a whole turn in so many steps: the tests' own, no number of the game. */
const TURN_STEPS = 720;

/** `over` puts a number of the test's in a name's place, whatever the data holds. */
function courtier(over: Record<string, number> = {}): F {
  const f = roleFixture((frame) => marksman(frame, [followHerThrough()]), 'Marksman', false, LAND);
  const real = f.data.number.bind(f.data) as (name: string) => number;
  (f.data as { number: unknown }).number = (name: string): number => (name in over ? over[name]! : real(name));
  expect(f.ctx.data).toBe(f.data);
  return f;
}

const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => followOwn(f.fight);
const n = (f: F, name: string) => (f.data.number as (name: string) => number)(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const away = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const arches = (f: F) => archesOf(f.state, f.ctx, f.fight, f.body);

/** The rider's door, the tests' own: it writes down each asking and answers as the test says. It moves nobody. */
function door(f: F, free: (ask: Ask) => boolean = () => true): Doors {
  const out: Doors = { probes: [], asks: [] };
  const modules = f.ctx.modules as unknown as { rider: Record<string, unknown> };
  modules.rider = {
    ...modules.rider,
    carryFree(_state: unknown, _ctx: unknown, ask: Ask): boolean {
      out.probes.push({ ...structuredClone(ask), tick: now(f) });
      return free(ask);
    },
    carry(_state: unknown, _ctx: unknown, ask: Ask): boolean {
      out.asks.push({ ...structuredClone(ask), tick: now(f) });
      return true;
    },
  };
  return out;
}

/** The knight comes within the Fall Back's measure of her as she rests, and the Fall Back locks on the next tick. */
function lock(f: F): void {
  const her = f.body.pos;
  const share = (WITHIN / [her, her].length) / away(her, middle(f));
  rideTo(f, { x: her.x + (middle(f).x - her.x) * share, y: her.y + (middle(f).y - her.y) * share });
  tick(f);
  expect(own(f).attack).toBe('fallback');
  expect(own(f).phase).toBe('tell');
}
/** She is played to her first rest with the knight in the ring's middle, and her Fall Back locks. */
function firstLock(f: F): void {
  until(f, () => own(f).phase === 'rest', 'her first rest');
  lock(f);
}
/** From the lock, the knight in the ring's middle: to the tick she is out of the far arch, and the near one stands. */
function out(f: F): void {
  rideTo(f, middle(f));
  until(f, () => own(f).phase === 'recovery', 'her coming out of the far arch');
  expect(sign(f).arch).toBe('stands');
}
/** The knight rides into the near arch's mouth, to its middle, and the tick is played. */
function rideIn(f: F): void {
  rideTo(f, arches(f)!.near);
  tick(f);
}
/** The leap of a Fall Back as the role keeps it: its two ends, and the line it runs along, a length of one. */
function leapOf(f: F): { from: Vec; to: Vec; ux: number; uy: number } {
  const l = own(f).leap;
  const length = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
  return { from: { x: l.x0, y: l.y0 }, to: { x: l.x1, y: l.y1 }, ux: (l.x1 - l.x0) / length, uy: (l.y1 - l.y0) / length };
}
/** The leap of the fight as it will lock, learned from a fight played the same way (the role draws nothing). */
function foreseen(over: Record<string, number> = {}): ReturnType<typeof leapOf> {
  const f = courtier(over);
  door(f);
  firstLock(f);
  return leapOf(f);
}
/** How far a place lies beyond `her` along the leap's line (behind her: above nought), and to which hand of it. */
const along = (l: ReturnType<typeof leapOf>, her: Vec, p: Vec): number => (p.x - her.x) * l.ux + (p.y - her.y) * l.uy;
const hand = (l: ReturnType<typeof leapOf>, her: Vec, p: Vec): number => l.ux * (p.y - her.y) - l.uy * (p.x - her.x);

describe('src/sim/boss/marksman-la7.ts, Follow Her Through (LA7-gloaming-glade.md l.81 to l.86): the small changes no fast test caught', () => {
  // l.444, the ten places, lines and clocks the state begins with, each 0 to 1, and `wall: -1` to `-0`:
  // LIVED. None is read before it is written (the forming writes the places, the line, the length and the
  // clock, the entry his exit; the Bolt Wall's tick is compared with a tick of a strike, never nought), so
  // the rules play the same: but a state is hashed as it is written, and every tick of her fight before the
  // first arches would hash another state. The unit file reads the state's word, its flag and its counts.
  it('l.444: her fight begins with a state of noughts, no place, no line, no length, no clock and no count, and with the Bolt Wall\'s tick before every tick', () => {
    const f = courtier();
    const s = sign(f);
    const noughts = ['x0', 'y0', 'x1', 'y1', 'ux', 'uy', 'behindL', 'until', 'tx', 'ty', 'formed', 'plain', 'followed', 'refused', 'unused', 'aside'] as const;
    for (const part of noughts) expect(Object.is(s[part], 0), part).toBe(true);
    expect(s.arch).toBe('');
    expect(s.caught).toBe(false);
    // "-1 before the first" (the file's type FollowOwn): a tick no strike can begin on.
    expect(s.wall).toBeLessThan(0);
    expect(Number.isInteger(s.wall)).toBe(true);
    expect(Object.keys(s).sort()).toEqual([...noughts, 'arch', 'caught', 'wall'].sort());
  });

  // l.223, `k <= HOOF_STEPS` to `<`: LIVED. "as far as a quarter turn" (the PICK of `placeOf`): the last step
  // of the search is the quarter turn itself.
  it('l.223: where the rider\'s door takes no place of his nearer behind her than a quarter turn to her side, the arches form with his hoof-mark there, on the clockwise hand, the card\'s length from her', () => {
    const l = foreseen();
    const f = courtier();
    // Free: a place less than half the last step's share behind her (the quarter turn's own share is none).
    const edge = (n(f, BEHIND) * Math.sin(HOOF_STEP)) / [l, l].length;
    const d = door(f, (ask) => along(l, l.to, ask.to) < edge);
    firstLock(f);
    // What the door was asked at the forming, before the test reads the arches (the reading asks it again).
    const asked = [...d.probes];
    expect(leapOf(f)).toEqual(l);
    expect(sign(f).formed).toBe([f].length);
    const a = arches(f)!;
    expect(a.state).toBe('grows');
    expect(a.exit).not.toBeNull();
    expect(Math.abs(along(l, l.to, a.exit!))).toBeLessThan(NEAR);
    expect(away(a.exit!, l.to)).toBeCloseTo(n(f, BEHIND));
    expect(hand(l, l.to, a.exit!) * CLOCKWISE).toBeGreaterThan(NEAR);
    // Every place asked before it lay nearer behind her, and none past it was asked at the forming.
    expect(asked[asked.length - [f].length]!.to).toEqual(a.exit);
    for (const p of asked.slice(0, -[f].length)) expect(along(l, l.to, p.to)).toBeGreaterThan(edge);
  });

  // l.229 and l.230, `* own.behindL` to `/ own.behindL`: LIVED. The data's length is one length, where the two
  // are the same; on a data set that names another the place found to her side is that length from her.
  it('l.229, l.230: on a data set whose courtier.arch_exit_behind_L is not one length, a hoof-mark turned to her side lies that length from her, as the one straight behind her does', () => {
    const longer = { [BEHIND]: real(BEHIND) + real(MOUTH) };
    const l = foreseen(longer);
    const bare = { x: l.to.x + l.ux * longer[BEHIND]!, y: l.to.y + l.uy * longer[BEHIND]! };
    const straight = courtier(longer);
    door(straight);
    firstLock(straight);
    expect(away(arches(straight)!.exit!, bare)).toBeLessThan(NEAR);
    const turned = courtier(longer);
    door(turned, (ask) => away(ask.to, bare) > NEAR);
    firstLock(turned);
    const exit = arches(turned)!.exit!;
    expect(away(exit, bare)).toBeGreaterThan(NEAR);
    expect(away(exit, l.to)).toBeCloseTo(longer[BEHIND]!);
    // One step of the search from straight behind her, on the clockwise hand: both parts of the place.
    const turn = CLOCKWISE * HOOF_STEP;
    const want = {
      x: l.to.x + (l.ux * Math.cos(turn) - l.uy * Math.sin(turn)) * longer[BEHIND]!,
      y: l.to.y + (l.ux * Math.sin(turn) + l.uy * Math.cos(turn)) * longer[BEHIND]!,
    };
    expect(exit.x).toBeCloseTo(want.x);
    expect(exit.y).toBeCloseTo(want.y);
  });

  // l.279, `hypot(...) < e.radius + r` to `<=`: LIVED. The unit file tries a hair over and a hair clear.
  // PICK (LA7-gloaming-glade.md l.85 names marks, and the contract's word of a body, modules.ts carryFree, is
  // "a body over `to`", with no word of two circles that meet in one point): the file's own reading is held,
  // a body whose circle only touches his is not over his exit. To undo: the other sign here and at l.279.
  it('l.279: a body whose circle touches his body\'s circle at his exit in one point, by the game\'s own measure of length, shuts no arch: he is carried', () => {
    const f = courtier();
    const d = door(f);
    firstLock(f);
    out(f);
    const exit = arches(f)!.exit!;
    const reach = f.body.radius + n(f, 'rider_body_radius_L');
    // A place exactly that far from his exit, as the file measures it (src/core/math.ts, hypot), sought round it.
    let touching: Vec | null = null;
    for (let i = 0; i < TURN_STEPS && touching === null; i += 1) {
      const turn = (i / TURN_STEPS) * Math.PI * [f, f].length;
      const p = { x: exit.x + Math.cos(turn) * reach, y: exit.y + Math.sin(turn) * reach };
      if (hypot(p.x - exit.x, p.y - exit.y) === reach) touching = p;
    }
    expect(touching, 'a place exactly the two circles\' reach from his exit').not.toBeNull();
    const { id: _id, ...rest } = f.body;
    const twin: Enemy = addEnemy(f.state, { ...structuredClone(rest), pos: { ...touching! }, prev: { ...touching! } });
    expect(twin.radius).toBe(f.body.radius);
    rideIn(f);
    expect(d.asks).toHaveLength([f].length);
    expect(d.asks[0]!.to).toEqual(exit);
    expect(sign(f).arch).toBe('passes');
    expect(sign(f).refused).toBe(0);
  });

  // l.305, `Math.max(1, ctx.ticks(n.passS))` to `Math.max(0, ...)`: LIVED. The door is asked for "the world
  // tick he comes out (the tick of the ask and the card's wait)" (src/sim/contract/types.ts, RiderCarry), and
  // the tick of the ask is spent when it is asked: a wait of no tick comes out on the next.
  it('l.305: on a data set whose courtier.arch_pass_s is shorter than a tick the door is asked to bring him out on the tick after the ask, never on the tick of the ask itself, and she is caught then', () => {
    const f = courtier({ [PASS]: 0 });
    expect(f.ctx.ticks(n(f, PASS))).toBe(0);
    const d = door(f);
    firstLock(f);
    for (const p of d.probes) expect(p.at).toBeGreaterThan(p.tick);
    out(f);
    rideIn(f);
    expect(d.asks).toHaveLength([f].length);
    const ask = d.asks[0]!;
    expect(ask.tick).toBe(now(f));
    expect(ask.at).toBeGreaterThan(ask.tick);
    expect(ask.at - ask.tick).toBe([ask].length);
    expect(ask.safeUntil).toBe(ask.at + f.ctx.ticks(n(f, 'courtier.arch_arrival_grace_s')));
    expect(sign(f).arch).toBe('passes');
    expect(sign(f).followed).toBe(0);
    tick(f);
    expect(now(f)).toBe(ask.at);
    expect(sign(f).followed).toBe([f].length);
  });

  // l.351, `own.until = 0;` taken away, and its 0 to 1: LIVED. "the tick the state ends (0 while it is the
  // role's clock)" (the file's type Arches): while the arches grow their end is the role's, her leap's.
  it('l.351: while the arches grow their own clock is nought, at a fight\'s first Fall Back and at one that follows arches that wilted', () => {
    const f = courtier();
    door(f);
    firstLock(f);
    expect(arches(f)!.state).toBe('grows');
    expect(arches(f)!.until).toBe(0);
    out(f);
    expect(arches(f)!.until).toBeGreaterThan(now(f));
    // He follows her; the arches wilt and are gone; her second loop's Fall Back forms its own.
    rideIn(f);
    rideTo(f, middle(f));
    until(f, () => own(f).loop > 0 && own(f).phase === 'rest', 'a rest of her second loop');
    expect(arches(f)).toBeNull();
    expect(sign(f).until).toBeGreaterThan(0);
    lock(f);
    expect(sign(f).formed).toBe([f, f].length);
    expect(arches(f)!.state).toBe('grows');
    expect(arches(f)!.until).toBe(0);
    expect(sign(f).until).toBe(0);
  });

  // l.420, `hypot(...) <= n.mouthL` to `<`: LIVED. "rides into the near arch's mouth (within 0.5 L of its
  // centre)" (l.83): a knight exactly the mouth's measure from the arch's middle is within it. The unit file
  // tries a hair inside and a hair outside.
  it('l.420: a knight exactly courtier.arch_mouth_L from the near arch\'s middle, by the game\'s own measure of length, is in its mouth: the door is asked on that tick', () => {
    const f = courtier();
    const d = door(f);
    firstLock(f);
    out(f);
    const near = arches(f)!.near;
    const exit = arches(f)!.exit!;
    const mouth = n(f, MOUTH);
    let onEdge: Vec | null = null;
    for (let i = 0; i < TURN_STEPS && onEdge === null; i += 1) {
      const turn = (i / TURN_STEPS) * Math.PI * [f, f].length;
      const p = { x: near.x + Math.cos(turn) * mouth, y: near.y + Math.sin(turn) * mouth };
      if (hypot(p.x - near.x, p.y - near.y) === mouth) onEdge = p;
    }
    expect(onEdge, 'a place exactly the mouth\'s measure from the near arch\'s middle').not.toBeNull();
    expect(d.asks).toEqual([]);
    rideTo(f, onEdge!);
    expect(f.state.rider.pos).toEqual(onEdge);
    tick(f);
    expect(d.asks).toHaveLength([f].length);
    expect(d.asks[0]!.to).toEqual(exit);
    expect(sign(f).arch).toBe('passes');
  });

  // l.405, `hers.attack === 'fallback' && (tell or strike)` to `||`: LIVED, and EQUAL IN PLAY: the role breaks
  // a Fall Back off by its rest alone (marksman.ts, `rest`: no attack, the phase 'rest'), where both read the
  // same. The seam's own words: "A Fall Back broken off ...: nobody comes out of the far arch". Asked itself,
  // with the role in the tell of another attack while the arches grow.
  it('l.405: the arches\' clock, asked itself while they grow and the role tells another attack than the Fall Back, wilts them; in the Fall Back\'s own tell it leaves them', () => {
    const f = courtier();
    door(f);
    firstLock(f);
    seams.tick!(f.state, f.ctx, f.fight, f.body);
    expect(sign(f).arch).toBe('grows');
    own(f).attack = 'burst';
    expect(own(f).phase).toBe('tell');
    seams.tick!(f.state, f.ctx, f.fight, f.body);
    expect(sign(f).arch).toBe('wilts');
    expect(sign(f).until).toBe(now(f) + f.ctx.ticks(n(f, 'courtier.arch_wilt_s')));
  });

  // l.338 to l.343, `+ 0` to `- 0`, six: LIVED. THE NOUGHT'S SIGN: the seam is handed a leap whose ends lie on
  // a negative nought, and one whose line has a negative nought for a part (an end on a negative nought, the
  // other on nought).
  it('l.338 to l.343: the arches\' two middles and the line between them are never kept as a negative nought', () => {
    const length = real(BEHIND) + real(MOUTH);
    const leaps: { what: string; leap: Leap; parts: (keyof ReturnType<typeof followOwn>)[] }[] = [
      { what: 'from a negative nought', leap: { from: { x: -0, y: -0 }, to: { x: length, y: length }, rings: [], tellS: 0 }, parts: ['x0', 'y0'] },
      { what: 'to a negative nought of y', leap: { from: { x: 0, y: 0 }, to: { x: length, y: -0 }, rings: [], tellS: 0 }, parts: ['y1', 'uy'] },
      { what: 'to a negative nought of x', leap: { from: { x: 0, y: 0 }, to: { x: -0, y: length }, rings: [], tellS: 0 }, parts: ['x1', 'ux'] },
    ];
    for (const { what, leap, parts } of leaps) {
      const f = courtier();
      door(f);
      expect(seams.leaps!(f.state, f.ctx, f.fight, f.body, leap), what).toEqual({ unseen: true });
      expect(sign(f).arch, what).toBe('grows');
      for (const part of parts) expect(Object.is(sign(f)[part], 0), `${what}, ${part}`).toBe(true);
    }
  });
});
