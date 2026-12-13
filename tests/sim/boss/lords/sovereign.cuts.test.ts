// The Winter Sovereign's cards (game-plan/ENEMIES-lords.md l.384 to l.459; src/sim/boss/lords/sovereign.ts):
// the lines a probe of cuts of Dec 11, 2026, 1:31 to 2:28 AM MT found held by no test it ran. Each cut was
// laid in the working tree, the files run, the file put back; nothing of src was committed. Every cut ran
// against ten files of tests/sim/boss/lords (sovereign-cards, sovereign-fight, sovereign-front, the six files
// of the late lords together and late.cuts); the cuts those left green ran against the fourteen more files of
// that folder that name land 5. The other files of the folder ran against twelve cuts only, so a test of
// theirs may hold a line too. No fault of the module was found: the tests hold what is. These hold:
//  1. F1: a strike of one tick lays the beam on its far edge, and a strike whose mark is gone does nothing;
//  2. F2 with a mark of F5 kept (l.437 "Place the rings so the broad outside remains reachable"; l.397 "Drop
//     any illegal point"): the side ring that shuts the way out with the kept mark is dropped, either side;
//  3. F3: the warned rim's sign from the lock to the strike's end, the sign following a wait, "One shrink
//     only" (l.415), and the card's end ("Only the new non-damaging rim remains", l.412);
//  4. F6: the gate on the lord's side of the rider's bearing off the east and with the lord to the other
//     hand, the arc with the rider on the ring's middle, the gate with the lord on the ring's middle;
//  5. F7: "on the nearest legal bearing" (l.452) where the wedge on the lord's bearing leaves no room, to
//     either hand, and the wedge toward the gate where he stands on the ring's middle;
//  6. the wall that comes in with no card where F3 was cut short (sovereign.ts, tend), on the tick, under
//     another card's tell, said once, the lord held inside it;
//  7. a plan that names F3 the entry card of no phase is refused; every card of his is ready when asked.
// Of the 59 cuts the older files left green this file turns 32 red (MEASURED Dec 11, 2026, 2:40 AM MT, each
// cut against this file alone). Left unheld, 27, and why: the guards of the plan's own numbers (sovereign.ts
// l.40, l.178; l.526 for a first phase) and a point exactly on the wall (l.129, l.258) need a plan or a
// floating tie the test cannot lay honestly; F5's order of ways (l.348, l.349) and F2's drop with no mark kept
// (l.136) differ only where a first way leaves no room, which no place of the fight was found to make; a bank
// of no width (l.393, l.394) is none by the plan's own arc and gate; l.211 and l.432 guard a sign or a mark of
// another kind, and he has none; l.57, l.403 (its sign), l.469, l.470, l.474, l.544 and l.558 are the same
// thing either way in every state the fight comes to.
// What a test expects is the plan's own line (plan-lords.ts) or a setting; where the plan is silent it holds
// the reading sovereign.ts names in its own comments, and says so. The shares of a turn, of a length and of a
// time named below are the test's own places: no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Shape, Vec } from '../../../../src/sim/contract/index';
import { hold, lay } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { sovereign } from '../../../../src/sim/boss/lords/sovereign';
import { NEAR, at, enter, events, hazards, inside, kit, lordFixture, radians, rideTo, toPhase } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000"). These tests ride the lord's fixture to a phase and ask a card by hand, as
 * archon-edges.test.ts does under the same limit. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const F1 = 'F1. Boreal Sweep, The Winter Sovereign';
const F2 = 'F2. Needles in the Snow, The Winter Sovereign';
const F3 = 'F3. Glacier Draws In, The Winter Sovereign';
const F6 = 'F6. Avalanche Gate, The Winter Sovereign';
const F7 = 'F7. Crown of Rime, The Winter Sovereign';
const LAND = 5;
const EAST = 0;
const SOUTH = Math.PI / 2;
const QUARTER = Math.PI / 2;
const HALF = Math.PI;
const TURN = 2 * Math.PI;
/** A small turn beside an edge: of the test, no number of the game. */
const BESIDE = radians(1);
/** The two hands. */
const HANDS = [1, -1] as const;
/** The strike of one tick the test asks: a count of the test. */
const ONE_TICK = ['one tick'].length;

const [rim, oldRim] = take(F3, 'Tell', '^A non-damaging future Arena rim of radius NUM L, concentric with the old NUM L rim');

const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const on = (f: LordFixture, angle: number, r: number): Vec => at(ringOf(f), angle, r);
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
/** An angle brought into (-half a turn, half a turn]. */
const wrapped = (a: number): number => {
  let x = a;
  while (x > HALF) x -= TURN;
  while (x <= -HALF) x += TURN;
  return x;
};
/** The standing marks of one card of his. */
const marksOf = (f: LordFixture, code: string): Hazard[] => hazards(f).filter((h) => h.card === code);
/** True when a point is in a standing mark of one card of his. */
const marked = (f: LordFixture, code: string, p: Vec): boolean => marksOf(f, code).some((h) => inside(h.shape, p));
/** How many times a moment of his has been said. */
const said = (f: LordFixture, moment: string): number => events(f, 'bossBeat').filter((e) => e.moment === moment).length;

/**
 * A card asked by hand in a phase of the stub rider's fight: the marks, the kept marks and the signs before it
 * taken away, the rider put at a place and standing still, the card's tell laid with `ticks` to its strike;
 * his locked aim is the way from his body to the rider unless the test names one. THE TEST'S HAND, as
 * archon-edges.test.ts has it.
 */
function hand(phase: number): {
  f: LordFixture;
  c: CardCtx;
  bare: (p: Vec) => void;
  ask: (card: LordCard, p: Vec, ticks: number, aim?: number) => number;
} {
  const f = lordFixture({ land: LAND });
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  const bare = (p: Vec): void => {
    for (const h of hazards(f)) h.phase = 'spent';
    f.state.hazards.length = 0;
    c.own.hazards = [];
    c.own.held = [];
    c.own.mem = {};
    c.own.props = [];
    f.state.rider.steer = { x: 0, y: 0 };
    rideTo(f, p);
  };
  return {
    f,
    c,
    bare,
    ask(card, p, ticks, aim) {
      bare(p);
      c.own.card = card.code;
      c.own.aim = aim ?? bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}
/** His body put at a place by the test's hand. */
function stand(c: CardCtx, p: Vec): void {
  c.body.pos = { ...p };
  c.body.prev = { ...p };
}

describe('F1 Boreal Sweep, by hand (sovereign.ts l.90, l.95)', () => {
  const [left, right] = take(F1, 'When', "lay the beam's start NUM degrees left of that direction and end NUM degrees right");
  const [, reach] = take(F1, 'Tell', '^NUM-degree Cone to NUM L, NUM s\\.');

  it('a strike of one tick lays the beam on its far edge ("staff stops at the far edge", l.389), and no beam of no direction', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['F1']!;
    ask(card, on(f, SOUTH, ringOf(f).r / 4), f.ctx.ticks(card.tellS));
    const aim = c.own.aim;
    const foot = at(c.body.pos, aim, c.body.hurtRadius);
    card.strike(c, 0, ONE_TICK);
    const marks = marksOf(f, 'F1');
    expect(marks).toHaveLength(['the beam'].length);
    expect(marks[0]!.phase).toBe('live');
    expect(inside(marks[0]!.shape, at(foot, aim + radians(right!), reach! / 2))).toBe(true);
    expect(inside(marks[0]!.shape, at(foot, aim - radians(left!), reach! / 2))).toBe(false);
  });

  it('a strike whose mark is gone does nothing and does not fail', () => {
    const { f, c, ask, bare } = hand(1);
    const card = c.lord.cards['F1']!;
    const p = on(f, SOUTH, ringOf(f).r / 4);
    ask(card, p, f.ctx.ticks(card.tellS));
    bare(p);
    expect(() => card.strike(c, 0, ONE_TICK)).not.toThrow();
    expect(marksOf(f, 'F1')).toHaveLength(0);
  });
});

describe('F2 Needles in the Snow with a mark of F5 kept (l.397, l.437; l.33 "F5 to F2"; sovereign.ts l.136 to l.138)', () => {
  const [aside] = take(F2, 'When', 'on rider, and NUM L to either side of the locked steer line');
  const [r] = take(F2, 'Tell', '^Three Landing rings of radius NUM L, NUM s\\.');

  /**
   * The rider still, a quarter of the ring's radius under its middle, the lord's aim down the screen: the two
   * side points lie east and west of him. `hole`: a mark of F5 laid and kept by hand (frame.ts, `hold`) that
   * covers the whole ring but a round hole about one side point, a little wider than a ring of F2, so that the
   * only place left to answer is in that hole. The time to the strike is the test's: the knight's margin and
   * twice the ride from him to a side point.
   */
  function asked(hole: 1 | -1 | 0): { f: LordFixture; rider: Vec; side: (s: 1 | -1) => Vec } {
    const { f, c, bare } = hand(1);
    const ring = ringOf(f);
    const rider = on(f, SOUTH, ring.r / 4);
    const side = (s: 1 | -1): Vec => at(rider, SOUTH + s * QUARTER, aside!);
    bare(rider);
    const strikeAt = f.state.clock.tick + f.ctx.ticks(c.kit.reachMarginS + (2 * aside!) / c.kit.rideLs);
    if (hole !== 0) {
      const f5 = c.lord.cards['F5']!;
      c.own.card = f5.code;
      const mid = side(hole);
      const kept: Shape = { kind: 'ring', x: mid.x, y: mid.y, rInner: r! + c.kit.safeGapL / 2, rOuter: 4 * ring.r };
      hold(c, lay(c, f5, kept, strikeAt, ONE_TICK), strikeAt + ONE_TICK);
    }
    const f2 = c.lord.cards['F2']!;
    c.own.card = f2.code;
    c.own.aim = SOUTH;
    f2.tell(c, strikeAt);
    return { f, rider, side };
  }

  it('with no mark kept all three rings are laid there: on the rider and to either side of his line', () => {
    const { f, rider, side } = asked(0);
    expect(marksOf(f, 'F2')).toHaveLength(['on the rider', 'one side', 'the other'].length);
    for (const p of [rider, side(1), side(-1)]) expect(marked(f, 'F2', p)).toBe(true);
  });

  it.each(HANDS)('hand %i: where the kept mark leaves room only about one side point, the ring on that point is the illegal one and is dropped; the rider\'s own and the other side\'s are laid', (s) => {
    const { f, rider, side } = asked(s);
    expect(marksOf(f, 'F2')).toHaveLength(['on the rider', 'the other side'].length);
    expect(marked(f, 'F2', rider)).toBe(true);
    expect(marked(f, 'F2', side(s === 1 ? -1 : 1))).toBe(true);
    expect(marked(f, 'F2', side(s))).toBe(false);
  });
});

describe('F3 Glacier Draws In, by hand (l.408 to l.415; sovereign.ts l.186 to l.224)', () => {
  const [strikeS] = take(F3, 'Strike', '^NUM s, no damage\\.');
  const rims = (c: CardCtx) => c.own.props.filter((p) => p.kind === 'rim');

  it('its warning lays one sign of the rim to come, no solid, from the lock to the strike\'s end; in the strike the sign lasts as long as the step does', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['F3']!;
    expect(ring.r).toBe(oldRim);
    const tick = f.state.clock.tick;
    const strikeAt = tick + f.ctx.ticks(card.tellS);
    const of = ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    expect(of).toBe(f.ctx.ticks(strikeS!));
    expect(rims(c)).toHaveLength(['the rim to come'].length);
    expect(rims(c)[0]).toMatchObject({ card: 'F3', from: tick, until: strikeAt + of, solid: false });
    expect(ring.next).toEqual({ r: rim, from: strikeAt });
    // "No following tell until the rider stands inside" (l.411): the step's end is the frame's and the lord's
    // (tend); the sign's end follows it. Twice the strike's time: the test's own.
    c.own.until = strikeAt + 2 * of;
    card.strike(c, 0, of);
    expect(rims(c)[0]!.until).toBe(strikeAt + 2 * of);
  });

  it('"One shrink only" (l.415): asked again with the wall already on the new rim it warns no rim, lays no sign and says nothing', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['F3']!;
    ring.r = rim!;
    const before = said(f, 'rimWarned');
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    expect(rims(c)).toHaveLength(0);
    expect(ring.next).toBeUndefined();
    expect(said(f, 'rimWarned')).toBe(before);
  });

  it('its end, whenever it comes: "Only the new non-damaging rim remains" (l.412): the wall on the new rim, no sign, no rim to come, the lord inside the wall', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['F3']!;
    // The lord at the old wall on his own bearing, by the test's hand: outside the rim to come.
    stand(c, on(f, bearingOf(ring, c.body.pos), ring.r - c.body.radius));
    expect(away(c.body.pos, ring)).toBeGreaterThan(rim! - c.body.radius + NEAR);
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    expect(ring.r).toBe(oldRim);
    card.after!(c);
    expect(ring.r).toBe(rim);
    expect(rims(c)).toHaveLength(0);
    expect(ring.next).toBeUndefined();
    expect(away(c.body.pos, ring)).toBeLessThanOrEqual(rim! - c.body.radius + NEAR);
  });
});

describe('F6 Avalanche Gate, by hand (l.441 to l.448; sovereign.ts l.387 to l.414)', () => {
  const [arc, outer, inner, gap] = take(F6, 'When', 'Lock a NUM-degree inward arc from radius NUM L to NUM L centered near rider bearing, with a NUM-degree opening');
  const half = radians(arc!) / 2;
  const wideG = radians(gap!);
  const middle = (outer! + inner!) / 2;
  /** Two banks of an arc about `mid` with the gate from `from` to `from` and its width on. */
  function banked(f: LordFixture, mid: number, from: number): void {
    expect(marksOf(f, 'F6')).toHaveLength(['one bank', 'the other'].length);
    const is = (a: number): boolean => marked(f, 'F6', on(f, a, middle));
    // The arc's two ends.
    expect(is(mid - half + BESIDE)).toBe(true);
    expect(is(mid - half - BESIDE)).toBe(false);
    expect(is(mid + half - BESIDE)).toBe(true);
    expect(is(mid + half + BESIDE)).toBe(false);
    // The gate, and a bank to either side of it.
    for (const a of [from + BESIDE, from + wideG / 2, from + wideG - BESIDE]) expect(is(a)).toBe(false);
    expect(is(from - BESIDE)).toBe(true);
    expect(is(from + wideG + BESIDE)).toBe(true);
  }

  it('the rider off the east and the lord to the hand of the growing angle: the gate lies beside the rider\'s bearing on the lord\'s side, its near edge on that bearing', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['F6']!;
    // The lord east of the middle, as far from it as he stood; the rider a quarter-turn and a half against
    // the growing angle from him: the lord's bearing is on the growing side of the rider's.
    stand(c, on(f, EAST, away(c.body.pos, ringOf(f))));
    const mid = EAST - (QUARTER + QUARTER / 2);
    ask(card, on(f, mid, middle), f.ctx.ticks(card.tellS));
    banked(f, mid, mid);
  });

  it('the rider on the ring\'s middle has no bearing: the arc is laid about the way back along the lord\'s aim, and the gate, with the lord on that way, in its middle', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['F6']!;
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    const mid = c.own.aim + HALF;
    expect(wrapped(bearingOf(ring, c.body.pos) - mid)).toBeCloseTo(0);
    banked(f, mid, mid - wideG / 2);
  });

  it('the lord on the ring\'s middle has no bearing: the gate lies on the rider\'s own bearing, a bank to either side', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['F6']!;
    stand(c, { x: ring.x, y: ring.y });
    ask(card, on(f, SOUTH, middle), f.ctx.ticks(card.tellS));
    banked(f, SOUTH, SOUTH - wideG / 2);
  });
});

describe('F7 Crown of Rime, by hand: "a continuous ... clear wedge on the nearest legal bearing" (l.452; l.30 "nearest legal rotation"; sovereign.ts l.464 to l.476)', () => {
  const [, wedge, split] = take(F7, 'When', 'Leave a center refuge radius NUM L and a continuous NUM-degree clear wedge on the nearest legal bearing\\. Mark two bands outside the refuge, split at radius NUM L and extending to the NUM L rim');
  const wide = radians(wedge!);
  /** The bearing of the wedge's middle: both bands leave the same wedge. */
  function wedgeOf(f: LordFixture): number {
    const marks = marksOf(f, 'F7');
    expect(marks.map((h) => h.own['part'])).toEqual(['outer', 'inner']);
    const mids = marks.map((h) => {
      if (h.shape.kind !== 'sector') throw new Error('a band of F7 is a sector of the ring');
      return wrapped(h.shape.dir + HALF);
    });
    expect(wrapped(mids[0]! - mids[1]!)).toBeCloseTo(0);
    return mids[0]!;
  }

  it('the rider in the outer band on the lord\'s bearing, with one tick to the strike: the wedge is on the lord\'s bearing', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const home = bearingOf(ring, c.body.pos);
    ask(c.lord.cards['F7']!, on(f, home, (split! + ring.r) / 2), ONE_TICK);
    expect(wrapped(wedgeOf(f) - home)).toBeCloseTo(0);
  });

  it.each(HANDS)('hand %i: the rider in the outer band a wedge\'s width from the lord\'s bearing, with one tick to the strike: the wedge is turned from the lord\'s bearing to the rider\'s hand, far enough to clear him and no farther than his own bearing', (s) => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const home = bearingOf(ring, c.body.pos);
    const rider = on(f, home + s * wide, (split! + ring.r) / 2);
    ask(c.lord.cards['F7']!, rider, ONE_TICK);
    const turned = wrapped(wedgeOf(f) - home);
    // The wedge on the lord's own bearing would leave him in a band with no time to ride.
    expect(marked(f, 'F7', rider)).toBe(false);
    expect(turned * s).toBeGreaterThan(0);
    expect(Math.abs(turned)).toBeLessThan(wide);
    // Nearest: he stands in the outer half of that side of the wedge, not near its middle.
    expect(wide - Math.abs(turned)).toBeGreaterThan(wide / 4);
  });

  it('the lord on the ring\'s middle has no bearing: the wedge is toward the gate (sovereign.ts, "toward the gate if he stands on it")', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    stand(c, { x: ring.x, y: ring.y });
    ask(c.lord.cards['F7']!, on(f, gateAngle(), (split! + ring.r) / 2), ONE_TICK);
    expect(wrapped(wedgeOf(f) - gateAngle())).toBeCloseTo(0);
  });
});

describe('the wall that comes in with no card where F3 was cut short (l.411, l.43, l.376; sovereign.ts, tend)', () => {
  /** Phase II at the tick F3's warning begins, then another card's tell under way in its place, by the test's hand. */
  function cutShort(): { f: LordFixture; c: CardCtx } {
    const { f, c } = hand(2);
    expect(c.own).toMatchObject({ phase: 2, card: 'F3', step: 'tell' });
    expect(ringOf(f).r).toBe(oldRim);
    expect(ringOf(f).next).toMatchObject({ r: rim });
    expect(ringOf(f).next!.from).toBeGreaterThan(f.state.clock.tick);
    c.own.card = 'F4';
    c.own.step = 'tell';
    return { f, c };
  }

  it('under another card\'s tell the wall comes in on that very tick to the rider\'s outer edge, the slabs are said to rise once, and a second asking on the tick says nothing more', () => {
    const { f, c } = cutShort();
    const ring = ringOf(f);
    const out = (rim! + oldRim!) / 2;
    rideTo(f, on(f, SOUTH, out));
    const before = said(f, 'rimRises');
    c.lord.tend!(c);
    expect(ring.next).toEqual({ r: rim, from: f.state.clock.tick });
    expect(said(f, 'rimRises')).toBe(before + 1);
    expect(ring.r).toBeCloseTo(out + c.kit.riderBodyR);
    c.lord.tend!(c);
    expect(said(f, 'rimRises')).toBe(before + 1);
    expect(ring.r).toBeCloseTo(out + c.kit.riderBodyR);
  });

  it('with the rider inside the new rim the wall stands on it at once, the tick is written, and the lord at the old wall is held inside the new', () => {
    const { f, c } = cutShort();
    const ring = ringOf(f);
    stand(c, on(f, bearingOf(ring, c.body.pos), ring.r - c.body.radius));
    rideTo(f, { x: ring.x, y: ring.y });
    const before = events(f, 'ringChanged').length;
    c.lord.tend!(c);
    expect(ring.r).toBe(rim);
    expect(ring.next).toEqual({ r: rim, from: f.state.clock.tick, at: f.state.clock.tick });
    expect(events(f, 'ringChanged')).toHaveLength(before + 1);
    expect(away(c.body.pos, ring)).toBeLessThanOrEqual(rim! - c.body.radius + NEAR);
  });
});

describe('the lord of land 5 as he is made (sovereign.ts l.185, l.526)', () => {
  it('a plan whose Fight order names F3 the entry card of no phase is refused; the plan as it stands is taken', () => {
    const f = lordFixture({ land: LAND });
    const section = lordOf(f.ctx, LAND).section;
    expect(section.entry).toContain('F3');
    expect(() => sovereign(f.ctx, section, kit(f))).not.toThrow();
    expect(() => sovereign(f.ctx, { ...section, entry: section.entry.filter((code) => code !== 'F3') }, kit(f))).toThrow();
  });

  it('every card of his is ready whenever its slot asks: none of them waits on a range', () => {
    const { c } = hand(1);
    const cards = Object.values(c.lord.cards);
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) expect(card.ready(c), card.code).toBe(true);
  });
});
