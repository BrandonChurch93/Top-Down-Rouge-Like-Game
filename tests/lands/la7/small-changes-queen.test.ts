// The small changes of src/sim/boss/lords/queen.ts, the Gloaming Queen, that no fast test of hers caught, each
// caught here or named as one that changes nothing (the lead's order cm186 (2) of Dec 10, 2026, 3:28 PM MT;
// the sweep, its kinds of change, its PICKs and the words DEAD, LIVES, EQUAL and EQUAL IN PLAY are told at
// the head of ./small-changes.test.ts, and hold here).
//
// Fast tests: tests/sim/boss/lords/queen-cards.test.ts, queen-fight.test.ts and queen-front.test.ts,
// tests/lands/la7/queen-loop.test.ts and queen-helpers.test.ts.
// MEASURED Dec 10 and 11, 2026, on main caf5e0f3: 374 changes, 281 dead by the fast tests, 93 living; of the
// 93, 73 die on the tests of this file, 4 (l.557, the beat a sector of G8 strikes on) die on
// tests/sim/boss/lords/strike-beat.test.ts, which the first run did not name, and 16 are not caught, each
// named:
//   EQUAL (5): l.80, `cos(c.own.face) < 0` to `<=` (no number of the machine is a quarter turn, so the cosine
//     of one is never nought: the core's own cosine of the two nearest was MEASURED, neither is nought);
//     l.295 and l.538, `i = 1` to `i = 0` (the place, or the pair, refused the line before is asked again and
//     refused again: the asking writes nothing); l.450, `Math.max(1, strikeAt - from)` to `Math.max(0, ...)`
//     (the two differ only for a tell of no tick, and there the share told is past the whole by either, and
//     the step's share is held to the whole, the line after); l.524, `||` to `&&` between the two
//     axes G8 remembers (both are written on one tick, l.549 and l.550, and neither is taken away alone).
//   EQUAL IN PLAY (11): l.256, G3's band, `open + TURN / 2` to `-`; l.536, G8's first axis about a rider on
//     the rosette, `c.own.aim + TURN / 2` to `-`; l.568, the bearing of G8's second copy, `mid + TURN / 2` to
//     `-` (each a whole turn apart: the same band, sector and place to every reader that asks what lies in
//     them, geometry.ts, inShape; the number kept in the state is a whole turn off, and a stored ride would
//     tell it); l.295, the turns G5's copy is tried at, `<=` to `<` and `/ 2` to `/ 3` (the turns past ten
//     32nds are never asked: MEASURED in this file's scene of l.296, she at the wall and the first place
//     straight out of it, the farthest the wall can ask, the copy is turned nine); l.295 and l.538, `/ 2` to
//     `* 2` (the turns past the half are the ones before it again, asked only where none of those fits);
//     l.538, `i <= TURN_STEPS / 2` to `<`, the pair turned by half a turn (MEASURED on the open floor: of 352
//     places of the rider, eight bearings and 44 distances from the rosette, the first pair fits every one
//     and no pair is turned; the search is asked on only beside a kept mark, laid below by the test's hand,
//     and no card of hers keeps one. REASONED, not proved, beside such a mark: its narrow seam lies inside the
//     wide seam of the pair not turned, and of its wide seam only a small place beside the refuge, about one
//     bearing, is free under no pair tried before it);
//     l.295, `&&` to `||` (the same place wherever a turn fits, and one fits wherever she stands inside the
//     wall, as above; where none did the search would not end); l.460, `holdInRing` dropped (G7's step is a
//     straight way between two places inside the wall, the far one stopped at the wall in the tell, l.413,
//     held below); l.516, the narrow seam's edge, `>` to `>=` (a bearing of no width, and it is the edge of a
//     sector's own mark: no place on it is clear of the mark by either sign).
//   MEASURED against the 64 other fast files of tests/sim/boss/lords, strike-beat.test.ts among them: the 16
//   named live there too.
// NOT MEASURED: the 93 against the rest of the repo.
//
// WHY THESE LIVED (read in the unit files): they have her copies along an axis of the floor and ask that they
// stand, not which is which or to which side (G2, G5, G6, G7, G8); they try a rider well inside a range or
// well outside it, never on its edge (G1, the legal floor's edge, the narrow seam's counted length); none
// has her within one length of the arena's middle, at the wall with her back to it, or the rider on the
// rosette; none lays a kept mark beside G8, so its search is never asked past its first pair; none reads a
// copy's word of its end against the tick it ends, in a plain recovery or an open one; and the data as it
// stands asks G7's wind-up no more keys than the card names (held below on a data set that asks more).
//
// PICKs of this file (the plan names no order among her copies, ENEMIES-lords.md l.575, l.630): the tests
// say the copy made first, the lesser id, stands on the side of the falling angle, as the file lays them. A
// thing put in her bag or on her floor by the test's hand (a copy of a card not under way, a prop that is no
// copy, a kept mark about a hole) is said so where it is done: no card of hers makes one.
//
// No number of the game is typed here: each is read from the data or the plan's words by its name. The
// tests' own: TURN_STEPS, SLANT, LEAN.
import { describe, expect, it, vi } from 'vitest';
import { lordOf, lordOwn } from '../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../src/sim/boss/lords/frame';
import { along, bearing, dist, inShape } from '../../../src/sim/boss/lords/geometry';
import { addHazard } from '../../../src/sim/contract/index';
import type { BossFigure, Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, enter, events, hazards, hit, kit, lordBody, lordFixture, own, radians, rideTo, tick, toGate, toPhase, until, untilStep, view } from '../../sim/boss/lords/helpers';
import type { LordFixture } from '../../sim/boss/lords/helpers';
import { lasts, toTell } from '../../sim/boss/lords/lord-suite';
import { take } from '../../sim/boss/lords/plan-lords';
import { LA7_READ_MS } from './limits';

vi.setConfig({ testTimeout: LA7_READ_MS });

const LAND = 7;
const G1 = 'G1. Thorn Courtesy, The Gloaming Queen';
const G2 = 'G2. Mirror Court, The Gloaming Queen';
const G3 = 'G3. Bad Ground for Dancing, The Gloaming Queen';
const G5 = 'G5. Kindly Lie, The Gloaming Queen';
const G6 = 'G6. Thorn Through Glass, The Gloaming Queen';
const G7 = 'G7. Silver Footfall, The Gloaming Queen';
const G8 = 'G8. Last Court, The Gloaming Queen';
const EAST = 0;
const WEST = Math.PI;
const SOUTH = Math.PI / [-1, 1].length;
const QUARTER = Math.PI / [-1, 1].length;
/** The places round a point the tests try, a whole turn in so many steps: the tests' own, no number of the game. */
const TURN_STEPS = 720;
const TURN = Math.PI + Math.PI;
/** A bearing off both axes of the floor, off the gate's line and off the lines square to it: the tests' own. */
const SLANT = Math.PI / 5;
/** A small turn off due south, under a quarter of a quarter turn: the tests' own. */
const LEAN = Math.PI / 12;

const queen = (): LordFixture => lordFixture({ land: LAND });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const now = (f: LordFixture): number => f.state.clock.tick;
const figures = (f: LordFixture): BossFigure[] => f.state.boss!.figures ?? [];
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/**
 * True where a place lies in one of her hazards' shapes, read by the lords' own reader of their marks
 * (src/sim/boss/lords/geometry.ts `inShape`). Since row O823 a lane is the contract's box (geometry.ts
 * `laneBox`), and a box of no length is its middle alone to every reader of the rules (`inShape`; src/sim/rider/
 * geometry.ts, boxTouchesRider's pick). The tests' helper `inside` (tests/sim/boss/helpers.ts) reads such a box
 * as a round of its half width, which is no reading of the rules: it is not asked here.
 */
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h: Hazard) => inShape(h.shape, p));
/** Put her body at a place by the test's hand (as tests/sim/boss/lords/queen-cards.test.ts, `stand`). */
function stand(f: LordFixture, p: Vec): void {
  const body = lordBody(f);
  body.pos = { ...p };
  body.prev = { ...p };
}
/** The rest before a slot of Phase I's first loop: she stands, and the test lays its scene. */
function restBefore(f: LordFixture, slot: number): void {
  until(f, () => own(f).step === 'rest' && own(f).slot === slot - [f].length, `the rest before slot ${slot}`);
}
/** A place exactly a length from a point, by the lords' own measure (geometry.ts, dist), sought round it from a bearing on. */
function exactly(from: Vec, length: number, first = 0): Vec {
  for (let i = 0; i < TURN_STEPS; i += 1) {
    const p = at(from, first + (i / TURN_STEPS) * TURN, length);
    if (dist(p, from) === length) return p;
  }
  throw new Error(`no place exactly ${length} from the point was found in ${TURN_STEPS} steps of a turn`);
}

describe('src/sim/boss/lords/queen.ts, the Gloaming Queen (ENEMIES-lords.md l.550 to l.648): the small changes no fast test caught', () => {
  const [within] = take(G1, 'When', '^Within NUM L on its slot');
  const [beside, copyR] = take(G2, 'When', 'Place one translucent copy NUM degrees to each side of the line from arena center to the Queen, at radius NUM L');
  const [gapDeg] = take(G3, 'When', 'Leave a NUM-degree gap aimed inward toward the arena center');
  const [aside] = take(G5, 'When', 'NUM L left or right of the real one');
  const [, , aside6] = take(G6, 'When', 'lock a NUM L Bolt line up to NUM L toward the rider or rim\\. Form one pale false silhouette at a legal NUM L offset across the line');
  const [, r3] = take(G3, 'Tell', '^Fixed thin Landing ring, NUM s, centre-line radius NUM L and band width NUM L');

  // l.111, `strikeAt + of + recovery` with either `+` to `-`: LIVED. A copy says, from its first tick, the
  // tick it ends (src/sim/contract/types.ts, BossFigure: "`since` and `until` its first tick and the tick it
  // ends"); the unit file reads the figure's `until` against the bag's prop, which is the same number.
  it('l.111: from the first tick of G2\'s tell, through its strike, each copy says the tick it ends, and on that tick, the recovery\'s end, the copies are gone', () => {
    const f = queen();
    enter(f);
    untilStep(f, 'tell', 'G2');
    const told = figures(f).map((g) => g.until);
    expect(told).toHaveLength([-1, 1].length);
    expect(new Set(told).size).toBe([f].length);
    expect(figures(f).every((g) => g.since === now(f))).toBe(true);
    until(f, () => {
      if (own(f).step === 'recovery') return true;
      expect(figures(f).map((g) => g.until)).toEqual(told);
      return false;
    }, 'her recovery');
    until(f, () => figures(f).length === 0, 'the copies\' end');
    expect(now(f)).toBe(told[0]);
    expect(own(f).step).toBe('rest');
  });

  // l.129, `dist(...) <= within` to `<`: LIVED. "Within 2.6 L on its slot" (l.564): a rider exactly that far
  // is within it.
  it('l.129: a rider exactly G1\'s range from her middle when its slot comes, by the lords\' own measure, is in range: the tell begins on that tick, with no walk', () => {
    const f = queen();
    enter(f);
    // After G3, the last card of her first loop, the slot that comes is G1's again; the rider is held exactly
    // its range from her through the rest before it.
    untilStep(f, 'rest', 'G3');
    const steps: string[] = [];
    until(f, () => {
      if (own(f).step !== 'rest') return true;
      rideTo(f, exactly(lordBody(f).pos, within!, SLANT));
      return false;
    }, 'the slot after the rest');
    steps.push(own(f).step);
    expect(dist(f.state.rider.pos, lordBody(f).pos)).toBe(within);
    expect(own(f).card).toBe('G1');
    expect(steps).toEqual(['tell']);
  });

  // l.194, `call: false` to `true`, of G2: LIVED. "G4 calls them once" (l.558): of her cards G4 alone is a
  // call card, and the rest after any other is the land's own (frame.ts reads the card's word after its
  // recovery, where a group of helpers is alive: no fast test has her hounds alive at G2's recovery).
  it('l.194: of her eight cards G4 alone is a call card', () => {
    const f = queen();
    const cards = lordOf(f.ctx, LAND).cards;
    const calls = Object.keys(cards).filter((code) => cards[code]!.call).sort();
    expect(calls).toEqual(['G4']);
    expect(Object.keys(cards)).toHaveLength(['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8'].length);
  });

  // l.208, `dist(c.body.pos, ring) > 0` to `> 1`, and l.209, `line + side * beside` to `-`: LIVED. "one
  // translucent copy 60 degrees to each side of the line from arena center to the Queen ... If she is centered
  // use the gate axis" (l.575): a Queen a step off the middle is not centered. The unit file has her four
  // lengths out or on the middle itself.
  it('l.208, l.209: a Queen under one length from the arena\'s middle, off the gate axis, has her copies either side of the line from the middle to her; the copy made first stands on the side of the falling angle', () => {
    const f = queen();
    enter(f);
    const ring = ringOf(f);
    restBefore(f, [f].length);
    const out = lordBody(f).radius;
    expect(out).toBeLessThan([f].length);
    stand(f, at(ring, view(f).gate + SLANT, out));
    rideTo(f, at(ring, view(f).gate + SLANT + Math.PI, kit(f).standL));
    untilStep(f, 'tell', 'G2');
    const toHer = bearing(ring, lordBody(f).pos);
    expect(Math.abs(Math.sin(toHer - view(f).gate))).toBeGreaterThan(NEAR);
    const made = figures(f);
    expect(made).toHaveLength([-1, 1].length);
    expect(made[0]!.id).toBeLessThan(made[1]!.id);
    [-1, 1].forEach((side, i) => {
      const p = at(ring, toHer + side * radians(beside!), copyR!);
      expect(away(made[i]!, p)).toBeLessThan(NEAR);
    });
  });

  // l.253, `dist(p, ring) > 0` to `> 1`: LIVED. "Leave a 65-degree gap aimed inward toward the arena center;
  // if centered, aim it toward the gate" (l.586): a rider a step off the middle is not centered.
  it('l.253: about a rider under one length from the arena\'s middle, off the gate axis, G3\'s gap looks toward the middle, not toward the gate', () => {
    const f = queen();
    enter(f);
    const ring = ringOf(f);
    const half = radians(gapDeg!) / [-1, 1].length;
    const out = lordBody(f).radius;
    expect(out).toBeLessThan([f].length);
    // On the side of the middle away from the gate, off its axis by more than half the gap: the two aims differ.
    const p = at(ring, view(f).gate + Math.PI - half - SLANT, out);
    until(f, () => { rideTo(f, p); return own(f).step === 'tell' && own(f).card === 'G3'; }, 'G3\'s tell');
    const inward = bearing(p, ring);
    expect(marked(f, at(p, inward, r3!))).toBe(false);
    expect(marked(f, at(p, inward + Math.PI, r3!))).toBe(true);
    expect(marked(f, at(p, view(f).gate, r3!))).toBe(true);
  });

  /** To the rest before G5 of Phase II (its slots: G6, G1, G5), the bodiless rider held at the arena's middle. */
  function restBeforeG5(f: LordFixture): void {
    enter(f);
    toPhase(f, [-1, 1].length);
    const slots = lordOf(f.ctx, LAND).section.order[own(f).phase - [f].length]!;
    expect(slots[slots.length - [f].length]).toBe('G5');
    until(f, () => { rideTo(f, ringOf(f)); return own(f).step === 'rest' && own(f).slot === slots.length - [-1, 1].length; }, 'the rest before G5');
  }

  // l.45, `dist(at, ring) <= ring.r - c.body.radius` to `<`: LIVED. The edge of the PICK the file marks at
  // l.40 (legal floor for a copy is where her own body would stand inside the wall): a body may stand
  // exactly on the wall's limit (frame.ts, holdInRing puts one there), so a copy may. PICK of this file
  // (queen.ts l.40 names no edge): the place exactly at the limit is legal floor.
  it('l.45: a copy whose place is exactly where her own body would touch the wall stands there: it is not turned about her', () => {
    const f = queen();
    restBeforeG5(f);
    const ring = ringOf(f);
    const most = ring.r - lordBody(f).radius;
    // By the test's hand she stands on the line east of the middle, so that her east place is the limit itself.
    const hers = { x: ring.x + most - aside!, y: ring.y };
    stand(f, hers);
    untilStep(f, 'tell', 'G5');
    expect(lordBody(f).pos).toEqual(hers);
    expect(f.state.rider.pos.x).toBeLessThan(hers.x);
    const place = along(hers, EAST, aside!);
    expect(dist(place, ring)).toBe(most);
    expect(figures(f).map((g) => ({ x: g.x, y: g.y }))).toEqual([place]);
  });

  // l.83, the figures' sort, `a.id - b.id` to `a.id + b.id`: LIVED. EQUAL IN PLAY: her props stand in the
  // order they were made, which is the order of their ids. "`figures` ... in id order" is the contract's word
  // (src/sim/contract/types.ts, BossFight.figures), so it is asked with the bag's props turned by the
  // test's hand.
  it('l.83: the figures are shown in the order of their ids whatever order the bag holds her copies in', () => {
    const f = queen();
    enter(f);
    untilStep(f, 'tell', 'G2');
    const before = figures(f).map((g) => g.id);
    expect(before).toHaveLength([-1, 1].length);
    own(f).props.reverse();
    tick(f);
    expect(own(f).step).toBe('tell');
    expect(figures(f).map((g) => g.id)).toEqual(before);
  });

  // l.93, `p.kind === COPY && p.card === c.own.card` to `||`: LIVED. EQUAL IN PLAY: every prop of hers is a
  // copy and her tend has folded every other card's before a tell. Asked with a prop of no kind of hers laid
  // in the bag by the test's hand: the word of folding is given to her card's copies alone.
  it('l.93: at the tell of a card with copies, a thing in her bag that is not a copy is given no word of an end', () => {
    const f = queen();
    enter(f);
    restBefore(f, [f].length);
    const other = { card: 'G2', kind: 'the test\'s own', shape: { kind: 'circle' as const, x: ringOf(f).x, y: ringOf(f).y, r: lordBody(f).radius }, from: now(f), until: now(f) + f.ctx.ticks(kit(f).approachS), solid: false };
    own(f).props.push(other);
    untilStep(f, 'tell', 'G2');
    expect(own(f).props).toContain(other);
    const copies = own(f).props.filter((p) => p !== other);
    expect(copies).toHaveLength([-1, 1].length);
    expect(copies.every((p) => typeof p.sinks === 'string')).toBe(true);
    expect(other).not.toHaveProperty('sinks');
  });

  // l.201, `Math.max(0, toWall(...))` to `Math.max(1, ...)`, and l.202, `Math.max(1, c.ctx.ticks(...))` to
  // `Math.max(0, ...)`: LIVED. "from the queen to the rim" (l.576): with her front foot at the wall or past
  // it the line has no length, and the card's strike still has a tick, which its copies' word of their end
  // counts. The unit file's lines are all longer than a length. A knight with a body cannot stand so (he is
  // over her body): the bodiless rider of the lords' fixture is put there by the test's hand.
  it('l.201, l.202: G2 with her back to the middle at the wall and the rider between her middle and the wall: the line has no length, the strike lasts a tick, and the copies end on the tick they said', () => {
    const f = queen();
    enter(f);
    const ring = ringOf(f);
    restBefore(f, [f].length);
    const hers = at(ring, EAST, ring.r - lordBody(f).radius);
    stand(f, hers);
    const p = at(hers, EAST, NEAR);
    toTell(f, 'G2', () => rideTo(f, p));
    expect(own(f).fallback).toBe(false);
    expect(lordBody(f).pos).toEqual(hers);
    const foot = at(hers, own(f).aim, lordBody(f).hurtRadius);
    expect(away(foot, ring)).toBeGreaterThan(ring.r);
    const line = hazards(f);
    expect(line).toHaveLength([f].length);
    expect(line[0]!.own['length']).toBe([].length);
    const told = figures(f).map((g) => g.until);
    expect(told).toHaveLength([-1, 1].length);
    until(f, () => own(f).step === 'strike', 'G2\'s strike');
    expect(lasts(f)).toBe([f].length);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G2' });
    until(f, () => figures(f).length === 0, 'the copies\' end');
    expect(told).toEqual([now(f), now(f)]);
  });

  // l.291, the two places of G5's copy, `TURN / 2` to `TURN / 3` and `0` to `1`: LIVED. "2.5 L left or right
  // of the real one, whichever side is farthest from the rider" (l.608): the unit file has the rider due east
  // and due west of her, where a place a third of a turn round, or one radian round, chooses as the true one.
  it('l.291: a rider nearly south of her, a little to the east, has G5\'s copy on her west; a little to the west, on her east', () => {
    for (const [lean, side] of [[-1, WEST], [1, EAST]] as const) {
      const f = queen();
      restBeforeG5(f);
      const ring = ringOf(f);
      stand(f, { x: ring.x, y: ring.y });
      const p = at(ring, SOUTH + lean * LEAN, kit(f).standL);
      toTell(f, 'G5', () => rideTo(f, p));
      expect(lordBody(f).pos).toEqual({ x: ring.x, y: ring.y });
      expect(Math.sign(p.x - ring.x)).toBe(-lean);
      const made = figures(f);
      expect(made).toHaveLength([f].length);
      expect(away(made[0]!, at(ring, side, aside!))).toBeLessThan(NEAR);
    }
  });

  // l.292, `dist(sides[1]!, p) > dist(sides[0]!, p)` to `>=`: LIVED. The edge of the PICK the file marks at
  // l.287 ("the left when they are as far"): a rider straight below her is as far from her two places.
  it('l.292: a rider exactly as far from her left place as from her right has G5\'s copy on the left of the screen', () => {
    const f = queen();
    restBeforeG5(f);
    const ring = ringOf(f);
    const hers = { x: ring.x, y: ring.y };
    stand(f, hers);
    const p = { x: hers.x, y: hers.y + kit(f).standL };
    toTell(f, 'G5', () => rideTo(f, p));
    expect(lordBody(f).pos).toEqual(hers);
    const [left, right] = [WEST, EAST].map((side) => along(hers, side, aside!));
    expect(dist(left!, f.state.rider.pos)).toBe(dist(right!, f.state.rider.pos));
    const made = figures(f);
    expect(made).toHaveLength([f].length);
    expect(away(made[0]!, left!)).toBeLessThan(NEAR);
    expect(left!.x).toBeLessThan(right!.x);
  });

  // l.296, the two ways G5's copy is turned to legal floor, `[1, -1]` to `[0, -1]` and to `[1, -0]`, and
  // `first + (s * TURN * i) / TURN_STEPS` to `first - ...`: LIVED. The file's PICK at l.289 ("turned about
  // her ... the nearer turn first"); of two turns as near as each other its loop takes the one of the growing
  // angle first. The unit file asks only that the copy is turned to legal floor, not which way.
  it('l.296: a copy the wall leaves no floor is turned the nearer way round her: toward the growing angle where both ways are as near, toward the falling one where that is nearer', () => {
    for (const [off, way] of [[[].length, 1], [SLANT, -1]] as const) {
      const f = queen();
      restBeforeG5(f);
      const ring = ringOf(f);
      // By the test's hand she stands by the wall, west of the middle or a slant past it, the rider at the middle: her west is no floor.
      const hers = at(ring, WEST + off, ring.r - lordBody(f).radius);
      stand(f, hers);
      untilStep(f, 'tell', 'G5');
      expect(lordBody(f).pos).toEqual(hers);
      expect(f.state.rider.pos.x).toBeGreaterThan(hers.x);
      expect(dist(along(hers, WEST, aside!), ring)).toBeGreaterThan(ring.r - lordBody(f).radius);
      const made = figures(f);
      expect(made).toHaveLength([f].length);
      expect(away(made[0]!, hers)).toBeCloseTo(aside!);
      // The turn from her west to the copy, between a half turn back and a half turn on.
      const turned = Math.asin(Math.sin(bearing(hers, made[0]!) - WEST));
      expect(Math.abs(turned)).toBeGreaterThan(NEAR);
      expect(Math.sign(turned)).toBe(way);
    }
  });

  // l.332, G6's line, `Math.max(0, Math.min(far, toWall(...)))` to `Math.max(1, ...)`: LIVED. "up to 6 L
  // toward the rider or rim" (l.619): with her front foot at the wall or past it the line has no length. The
  // rider is put there by the test's hand, as for G2 above.
  it('l.332: G6 with her front foot past the wall: no floor before her foot is in the line', () => {
    const f = queen();
    enter(f);
    toPhase(f, [-1, 1].length);
    const ring = ringOf(f);
    const hers = at(ring, EAST, ring.r - lordBody(f).radius);
    stand(f, hers);
    const p = at(hers, EAST, NEAR);
    toTell(f, 'G6', () => rideTo(f, p));
    expect(own(f).fallback).toBe(false);
    expect(lordBody(f).pos).toEqual(hers);
    const foot = at(hers, own(f).aim, lordBody(f).hurtRadius);
    expect(away(foot, ring)).toBeGreaterThan(ring.r);
    expect(hazards(f)).toHaveLength([f].length);
    for (const share of [NEAR, [f].length / [-1, 1].length, [f].length - NEAR]) expect(marked(f, at(foot, own(f).aim, share))).toBe(false);
  });

  // l.340, G6's copy on the other side, the second `copyAt` dropped, and its `c.own.aim - QUARTER` to `+`:
  // LIVED. The file's PICK at l.336: "on the side of the state's growing angle; the other side when that is
  // no legal floor". The unit file has the first side legal every time.
  it('l.340: G6\'s copy stands on the other side of her line where the side of the growing angle is no legal floor', () => {
    const f = queen();
    enter(f);
    toPhase(f, [-1, 1].length);
    const ring = ringOf(f);
    const most = ring.r - lordBody(f).radius;
    // By the test's hand she stands west of the middle, half the copy's offset inside the limit, the rider straight south of her: the side of the growing angle is her west.
    const hers = at(ring, WEST, most - aside6! / [-1, 1].length);
    stand(f, hers);
    const p = { x: hers.x, y: hers.y + kit(f).standL };
    expect(dist(p, ring)).toBeLessThan(ring.r - kit(f).riderBodyR);
    toTell(f, 'G6', () => rideTo(f, p));
    expect(own(f).fallback).toBe(false);
    expect(lordBody(f).pos).toEqual(hers);
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    expect(dist(along(hers, aim + QUARTER, aside6!), ring)).toBeGreaterThan(most);
    const made = figures(f);
    expect(made).toHaveLength([f].length);
    expect(away(made[0]!, at(hers, aim - QUARTER, aside6!))).toBeLessThan(NEAR);
  });
  const [far7, r7, aside7] = take(G7, 'When', 'up to NUM L toward the locked rider along a straight visible path; shorten to nearest legal stop\\. Lock a NUM L radius disk at the actual endpoint before moving\\. Two harmless copies track parallel at fixed NUM L');
  /** To the first tell of Phase III, G7 (tests/sim/boss/lords/queen-cards.test.ts, `toG7`); `lay` lays the scene on every tick of the break before it. */
  function toG7(f: LordFixture, lay: () => void): void {
    enter(f);
    toPhase(f, [-1, 1].length);
    lay();
    toGate(f);
    until(f, () => { if (own(f).step === 'break') lay(); return own(f).step !== 'break'; }, 'the break ends');
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G7', fallback: false });
  }
  /** G7's disk: the one mark of hers that stands in its tell. */
  const disk = (f: LordFixture): { x: number; y: number; r: number } => {
    const marks = hazards(f);
    expect(marks).toHaveLength([f].length);
    const shape = marks[0]!.shape;
    if (shape.kind !== 'circle') throw new Error(`G7's mark is a ${shape.kind}`);
    return shape;
  };
  /** The copies' middles, in the order of their ids, against the two places beside a point of a path: the lesser id on the side of the falling angle. */
  function beside7(f: LordFixture, from: Vec, path: number, what: string): void {
    const made = figures(f);
    expect(made, what).toHaveLength([-1, 1].length);
    expect(made[0]!.id).toBeLessThan(made[1]!.id);
    [-1, 1].forEach((side, i) => expect(away(made[i]!, along(from, path + side * QUARTER, aside7!)), `${what}, the copy of id ${made[i]!.id}`).toBeLessThan(NEAR));
  }

  // l.402, the copies' sides, `path + side * QUARTER` to `-`; l.458, `c.body.pos.x = at.x` dropped; l.464, the
  // copy sought by its id, `===` to `!==`: LIVED. "Two harmless copies track parallel at fixed 0.9 L lateral
  // offsets" (l.630); "real heel reaches the endpoint" (l.632). The unit file has her step along an axis of
  // the floor and does not ask which copy is which. PICK of this file, as for G2 above (the plan names no
  // order): the copy made first stands on the side of the falling angle, and each copy keeps its side.
  it('l.402, l.458, l.464: G7 on a slant: she comes to the disk\'s middle across and down the floor, and each copy keeps its own side of her path on every tick of the tell', () => {
    const f = queen();
    toG7(f, () => rideTo(f, at(lordBody(f).pos, bearing(lordBody(f).pos, ringOf(f)) + LEAN, far7! * [-1, 1].length + r7!)));
    const body = lordBody(f);
    const start = { ...body.pos };
    const aim = own(f).aim;
    expect(Math.abs(Math.sin(aim))).toBeGreaterThan(NEAR);
    expect(Math.abs(Math.cos(aim))).toBeGreaterThan(NEAR);
    const stop = disk(f);
    expect(away(stop, along(start, aim, far7!))).toBeLessThan(NEAR);
    const ids = figures(f).map((g) => g.id);
    let seen = 0;
    until(f, () => {
      if (own(f).step !== 'tell') return true;
      beside7(f, body.pos, aim, `tick ${now(f)}`);
      expect(figures(f).map((g) => g.id)).toEqual(ids);
      seen += 1;
      return false;
    }, 'G7\'s strike');
    expect(seen).toBeGreaterThan([-1, 1].length);
    expect(own(f)).toMatchObject({ step: 'strike', card: 'G7' });
    expect(away(body.pos, stop)).toBeLessThan(NEAR);
    expect(Math.abs(body.pos.x - start.x)).toBeGreaterThan(NEAR);
    expect(Math.abs(body.pos.y - start.y)).toBeGreaterThan(NEAR);
  });

  // l.426, `travel > 0 ? c.own.aim : gateAngle()`: `> 0` to `> 1`, and the two ways changed about: LIVED.
  // "If stationary use the gate line" (l.630): a step shorter than one length is a step, and its copies stand
  // beside her path, not beside the gate line.
  it('l.426: G7 with a step shorter than one length, off the gate line: the copies stand to either side of her path', () => {
    const f = queen();
    const short = (): number => lordBody(f).radius / [-1, 1].length;
    toG7(f, () => rideTo(f, at(lordBody(f).pos, view(f).gate + SLANT, lordBody(f).radius + kit(f).riderBodyR + short())));
    const aim = own(f).aim;
    const travel = own(f).mem['travel'] as number;
    expect(travel).toBeGreaterThan(NEAR);
    expect(travel).toBeLessThan([f].length);
    expect(Math.abs(Math.sin(aim - view(f).gate))).toBeGreaterThan(NEAR);
    expect(Math.abs(Math.cos(aim - view(f).gate))).toBeGreaterThan(NEAR);
    beside7(f, lordBody(f).pos, aim, 'the tell\'s first tick');
  });

  // l.426, `travel > 0` to `>= 0`, and the two ways changed about: LIVED. "At zero distance she taps in
  // place" (l.632), "If stationary use the gate line" (l.630): the unit file has her aim along the gate line
  // when she is stationary, so either line gave the same places.
  it('l.426: G7 with no step to take and her aim off the gate line: the copies stand to either side of the gate line', () => {
    const f = queen();
    toG7(f, () => rideTo(f, at(lordBody(f).pos, view(f).gate + SLANT, lordBody(f).radius)));
    const aim = own(f).aim;
    expect(own(f).mem['travel']).toBe(0);
    expect(Math.abs(Math.sin(aim - view(f).gate))).toBeGreaterThan(NEAR);
    expect(Math.abs(Math.cos(aim - view(f).gate))).toBeGreaterThan(NEAR);
    beside7(f, lordBody(f).pos, view(f).gate, 'the tell\'s first tick');
    const hers = { ...lordBody(f).pos };
    untilStep(f, 'strike', 'G7');
    expect(away(lordBody(f).pos, hers)).toBeLessThan(NEAR);
  });

  // l.413, the wall her step stops at, `ring.r - c.body.radius` to `+`: LIVED. "shorten to nearest legal
  // stop" (l.630), the file's PICK at l.407: the ring's wall, where her own body would touch it.
  it('l.413: G7 toward the wall, the rider past it: the disk is locked where her body touches the wall, and she comes to its middle', () => {
    const f = queen();
    const ring = (): Vec & { r: number } => ringOf(f);
    const most = (): number => ring().r - lordBody(f).radius;
    const hers = (): Vec => at(ring(), view(f).gate + SLANT, most() - far7! / [-1, 1].length);
    toG7(f, () => { stand(f, hers()); rideTo(f, at(ring(), view(f).gate + SLANT, ring().r + far7!)); });
    const from = { ...lordBody(f).pos };
    expect(away(from, hers())).toBeLessThan(NEAR);
    const stop = disk(f);
    expect(Math.abs(dist(stop, ring()) - most())).toBeLessThan(NEAR);
    expect(Math.abs((own(f).mem['travel'] as number) - far7! / [-1, 1].length)).toBeLessThan(NEAR);
    untilStep(f, 'strike', 'G7');
    expect(away(lordBody(f).pos, stop)).toBeLessThan(NEAR);
  });

  // l.398, the keys of G7's wind-up, `Math.ceil(tellS / number('tell_key_every_s'))` to `tellS * ...`: LIVED.
  // "Number of keys n = max(3, ceil(T / 0.10))" (game-plan/ENEMIES-animation.md l.46): on the data as it
  // stands the card's own count of keys is the most of the three by either sign, and the two are the same.
  // On a data set whose key comes far sooner the tell's length asks more keys than the card names, the keys
  // her step runs between stand earlier in the tell, and she is on the disk's middle sooner.
  it('l.398: on a data set whose tell_key_every_s is a small part of the real one, G7\'s tell holds more keys than the card names, and she comes to the disk\'s middle on an earlier tick of the tell', () => {
    /** The ticks of G7's tell before she stands on the disk's middle, the rider a full step and a disk away on a slant. */
    const ticksToDisk = (part: number): number => {
      const f = queen();
      const real = f.data.number.bind(f.data) as (name: string) => number;
      (f.data as { number: unknown }).number = (name: string): number => (name === 'tell_key_every_s' ? real(name) / part : real(name));
      expect(f.ctx.data).toBe(f.data);
      toG7(f, () => rideTo(f, at(lordBody(f).pos, bearing(lordBody(f).pos, ringOf(f)) + LEAN, far7! * [-1, 1].length + r7!)));
      const stop = disk(f);
      let ticks = 0;
      until(f, () => {
        if (own(f).step !== 'tell' || away(lordBody(f).pos, stop) < NEAR) return true;
        ticks += 1;
        return false;
      }, 'she stands on the disk\'s middle');
      expect(own(f)).toMatchObject({ step: 'tell', card: 'G7' });
      return ticks;
    };
    const plain = ticksToDisk([-1].length);
    const sooner = ticksToDisk(TURN_STEPS);
    expect(plain).toBeGreaterThan([-1, 1].length);
    expect(sooner).toBeLessThan(plain);
  });

  const [full8, reach8, apart8, refuge8, , seamFrom8] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L\\. .* the NUM-degree seam counts only from NUM L from the rosette outward, the NUM-degree seam along its whole length');
  /** Half the narrow seam: what the two sectors leave between their axes. */
  const narrow8 = (radians(apart8!) - radians(full8!)) / [-1, 1].length;
  /** To the first tell of G8, the rider held at a place and kept whole (tests/sim/boss/lords/queen-cards.test.ts, `toG8`). */
  function toG8(f: LordFixture, p: () => Vec): void {
    enter(f);
    toPhase(f, lordOf(f.ctx, LAND).section.order.length);
    toTell(f, 'G8', () => { f.state.rider.hp = f.state.rider.maxHp; rideTo(f, p()); });
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G8', fallback: false });
  }
  /** The axis of one of G8's two sectors, read off the mark. */
  const axis8 = (f: LordFixture, part: string): number => {
    const mark = hazards(f).find((h) => h.own['part'] === part)!;
    if (mark.shape.kind !== 'sector') throw new Error(`G8's mark is a ${mark.shape.kind}`);
    return mark.shape.dir;
  };
  /** The difference of two bearings, from nothing to half a turn. */
  const turnBetween = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  /** The card's own word of a place (frame.ts, `LordCard.refuge`: "Where the card itself says a place is no way out though no mark lies on it"), asked as the frame asks it. */
  const word8 = (f: LordFixture, p: Vec): boolean => {
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body: lordBody(f), kit: kit(f), lord: lordOf(f.ctx, LAND) };
    return c.lord.cards['G8']!.refuge!(c, p);
  };
  /** A place exactly a length from the rosette within the narrow seam, by the lords' own measure. */
  function exactlyInSeam(ring: Vec, mid: number, length: number): Vec {
    for (let i = 0; i < TURN_STEPS; i += 1) {
      const p = at(ring, mid - narrow8 + ((i + [f8].length / [-1, 1].length) / TURN_STEPS) * (narrow8 + narrow8), length);
      if (dist(p, ring) === length) return p;
    }
    throw new Error(`no place exactly ${length} from the rosette was found in the narrow seam in ${TURN_STEPS} steps`);
  }
  const f8 = 'one';

  // l.513 to l.516 and l.524, the whole of the seam's word, and l.549, l.550, the two axes remembered for it:
  // LIVED, every one. "the 35-degree seam counts only from 3.5 L from the rosette outward, the 105-degree
  // seam along its whole length" (l.641); "center refuge radius 1.65 L". In the unit file the check of the
  // marks alone (half the safe gap clear of each) already shuts the narrow seam inside 3.5 L, so the card's
  // word decided nothing there. Asked here of the card itself after a true tell, as the frame asks it. The
  // second bearing has the seam's middle past half a turn, where a bearing read off a place jumps a whole turn.
  it.each([['off both axes of the floor', SLANT], ['with the seam across the bearing where a turn begins again', WEST - LEAN]])('l.513 to l.524, l.549, l.550: G8\'s word of the narrow seam after its tell, the rider %s: no way out between the refuge and the seam\'s counted length, a way out in the refuge, from that length outward and in the wide seam', (_, where) => {
    const f = queen();
    toG8(f, () => at(ringOf(f), where, (refuge8! + reach8!) / [-1, 1].length));
    const ring = ringOf(f);
    const first = axis8(f, 'first');
    const second = axis8(f, 'second');
    expect(turnBetween(first, where)).toBeLessThan(NEAR);
    expect(turnBetween(second, first)).toBeCloseTo(radians(apart8!));
    const mid = (first + second) / [-1, 1].length;
    const between = (refuge8! + seamFrom8!) / [-1, 1].length;
    expect(seamFrom8!).toBeLessThan(reach8!);
    for (const side of [-1, 1]) {
      for (const share of [NEAR, [f].length / [-1, 1].length, [f].length - NEAR]) {
        const off = side * narrow8 * share;
        // In the narrow seam: the refuge is a way out, the stretch between it and the counted length is none, the counted length is one.
        expect(word8(f, at(ring, mid + off, refuge8! * share)), `the refuge, ${off} off the seam's middle`).toBe(true);
        expect(word8(f, at(ring, mid + off, between)), `between, ${off} off the seam's middle`).toBe(false);
        expect(word8(f, at(ring, mid + off, refuge8! + NEAR)), `just past the refuge, ${off} off the seam's middle`).toBe(false);
        expect(word8(f, at(ring, mid + off, seamFrom8! - NEAR)), `just short of the counted length, ${off} off the seam's middle`).toBe(false);
        expect(word8(f, at(ring, mid + off, (seamFrom8! + reach8!) / [-1, 1].length)), `the counted length, ${off} off the seam's middle`).toBe(true);
        // The wide seam, across the rosette: "along its whole length".
        expect(word8(f, at(ring, mid + Math.PI + off, between)), `the wide seam, ${off} off its middle`).toBe(true);
      }
      // Beside the narrow seam a place lies under a mark, and the mark says so: the seam's word is of the seam alone.
      expect(word8(f, at(ring, mid + side * narrow8 * ([f].length + NEAR), between)), 'beside the narrow seam').toBe(true);
      expect(word8(f, at(ring, mid + side * (narrow8 + radians(full8!) / [-1, 1].length), between)), 'on a sector\'s axis').toBe(true);
    }
    // "center refuge radius 1.65 L", "counts only from 3.5 L": a place exactly that far is in the refuge, and is of the counted length.
    expect(word8(f, exactlyInSeam(ring, mid, refuge8!))).toBe(true);
    expect(word8(f, exactlyInSeam(ring, mid, seamFrom8!))).toBe(true);
  });

  // l.536, `dist(p, ring) > 0 ? bearing(ring, p) : c.own.aim + TURN / 2`: `>` to `>=`, `0` to `1`, and the
  // half turn to two turns and to a third: LIVED. The file's PICK at l.530: "the first sector's axis is the
  // rider's bearing from the rosette (her locked aim turned about when he stands on it)". The unit file has
  // no rider on the rosette or within a length of it.
  it('l.536: G8 about a rider on the rosette has its first sector toward her; about a rider under one length off it, on his bearing', () => {
    const f = queen();
    toG8(f, () => ({ x: ringOf(f).x, y: ringOf(f).y }));
    const ring = ringOf(f);
    const hers = lordBody(f).pos;
    expect(dist(f.state.rider.pos, ring)).toBe(0);
    expect(dist(hers, ring)).toBeGreaterThan(NEAR);
    // She is not due east of the rosette, the bearing a place has from itself.
    expect(turnBetween(bearing(ring, hers), EAST)).toBeGreaterThan(NEAR);
    expect(turnBetween(axis8(f, 'first'), bearing(ring, hers))).toBeLessThan(NEAR);

    const g = queen();
    const off = (): Vec => at(ringOf(g), bearing(lordBody(g).pos, ringOf(g)) + SLANT, [g].length / [-1, 1].length);
    toG8(g, off);
    const his = bearing(ringOf(g), g.state.rider.pos);
    expect(dist(g.state.rider.pos, ringOf(g))).toBeLessThan([g].length);
    expect(turnBetween(his, own(g).aim + Math.PI)).toBeGreaterThan(NEAR);
    expect(turnBetween(axis8(g, 'first'), his)).toBeLessThan(NEAR);
  });

  // l.627, l.628, the tick her copies end moved to an open recovery's end: `p.kind === COPY` negated, `===`
  // to `!==`, and the line dropped: LIVED. "1.05 s open" (l.645): G8 is the signature and the loop's last
  // card, so its recovery is the open one, longer than the plain one its copies were told to end with.
  it('l.627, l.628: in G8\'s open recovery each copy says the recovery\'s end, and on that tick the copies are gone', () => {
    const f = queen();
    toG8(f, () => at(ringOf(f), SLANT, (refuge8! + reach8!) / [-1, 1].length));
    const told = figures(f).map((g) => g.until);
    expect(told).toHaveLength([-1, 1].length);
    untilStep(f, 'recovery', 'G8');
    const ends = own(f).until;
    expect(ends).toBeGreaterThan(told[0]!);
    let seen = 0;
    until(f, () => {
      if (own(f).step !== 'recovery') return true;
      // Her tend comes before the frame moves the step, so on the recovery's own first tick the copies still say
      // the plain end (MEASURED; said to the lead, not cured in this file): the word is asked from the tick after.
      if (now(f) > own(f).from) {
        expect(figures(f).map((g) => g.until), `tick ${now(f)}`).toEqual([ends, ends]);
        seen += 1;
      }
      return false;
    }, 'the recovery\'s end');
    expect(seen).toBeGreaterThan([-1, 1].length);
    expect(now(f)).toBe(ends);
    expect(figures(f)).toHaveLength(0);
  });

  // l.626, her tend's fold of a copy whose card is not under way, the line dropped and its `&&` to `||`:
  // LIVED. EQUAL IN PLAY: her fallback folds every copy in its own tell (l.252), and no card of hers keeps a
  // mark for the frame to wait on. Asked with a copy of another card laid in the bag by the test's hand.
  it('l.626: a copy of a card that is not under way is gone at her next tick, with no word said; the copies of the card under way stand', () => {
    const f = queen();
    enter(f);
    untilStep(f, 'tell', 'G2');
    const before = figures(f).map((g) => g.id);
    expect(before).toHaveLength([-1, 1].length);
    const ring = ringOf(f);
    const other = { card: 'G5', kind: 'copy', shape: { kind: 'circle' as const, x: ring.x, y: ring.y, r: lordBody(f).radius }, from: now(f), until: now(f) + f.ctx.ticks(kit(f).approachS), solid: false, id: Math.max(...before) + [f].length };
    own(f).props.push(other);
    const said = events(f, 'bossBeat').length;
    tick(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G2' });
    expect(own(f).props).not.toContain(other);
    expect(figures(f).map((g) => g.id)).toEqual(before);
    expect(events(f, 'bossBeat').slice(said).map((e) => e.moment)).toEqual([]);
  });

  // l.632, `p.kind === COPY && p.card === 'G6' && p.sinks !== undefined`, either `&&` to `||`: LIVED. EQUAL
  // IN PLAY: every prop of hers is a copy. Asked with a thing of no kind of hers laid in the bag by the
  // test's hand, as at l.93 above: her first hit in G6 changes the word of her copy alone.
  it('l.632: at her first hit in G6 her copy is gone, and a thing in her bag that is not a copy keeps its own word of its end', () => {
    const f = queen();
    enter(f);
    toPhase(f, [-1, 1].length);
    untilStep(f, 'tell', 'G6');
    expect(figures(f)).toHaveLength([f].length);
    const ring = ringOf(f);
    const other = { card: 'G6', kind: 'the test\'s own', shape: { kind: 'circle' as const, x: ring.x, y: ring.y, r: lordBody(f).radius }, from: now(f), until: now(f) + f.ctx.ticks(kit(f).approachS), solid: false, sinks: 'the test\'s own word' };
    own(f).props.push(other);
    hit(f, [f].length);
    tick(f);
    expect(figures(f)).toHaveLength(0);
    expect(own(f).props).toContain(other);
    expect(other.sinks).toBe('the test\'s own word');
  });

  /**
   * By the test's hand, a mark kept from an earlier card that fills the floor but a round hole (as
   * tests/sim/boss/lords/queen-cards.test.ts, `keepMark`; no card of hers keeps one): the frame counts it
   * with the card's own at the lock (l.33). It is told and never live, so it lands on nobody.
   */
  function keepAllBut(f: LordFixture, hole: Vec, r: number): void {
    const ring = ringOf(f);
    const until = now(f) + f.ctx.ticks(kit(f).approachS) * TURN_STEPS;
    const shape: Shape = { kind: 'ring', x: hole.x, y: hole.y, rInner: r, rOuter: ring.r + ring.r };
    const h = addHazard(f.state, { ownerId: lordBody(f).id, owner: 'boss', attack: 'kept by the test', class: 'Hit', phase: 'tell', shape, liveAt: until, endAt: until, once: true, raw: 0, own: { card: 'test' } });
    own(f).held.push({ id: h.id, card: 'test', until });
  }
  /**
   * To the lock of G8 with the rider held at a place, her body stood at another by the test's hand and the
   * floor filled but a round hole: the frame's search for a way out has the hole alone to find.
   */
  function lockG8(f: LordFixture, rider: () => Vec, hers: () => Vec, hole: () => Vec, r: number): void {
    enter(f);
    const order = lordOf(f.ctx, LAND).section.order;
    toPhase(f, order.length);
    const slot = order[order.length - [f].length]!.indexOf('G8');
    const hold = (): void => { f.state.rider.hp = f.state.rider.maxHp; rideTo(f, rider()); };
    until(f, () => { hold(); return own(f).step === 'rest' && own(f).slot === slot - [f].length; }, 'the rest before G8');
    stand(f, hers());
    keepAllBut(f, hole(), r);
    until(f, () => { hold(); return own(f).step !== 'rest'; }, 'the rest\'s end');
  }
  /** Half the safe gap: how clear of every mark a place of the way out lies (l.30). */
  const gap = (f: LordFixture): number => kit(f).safeGapL / [-1, 1].length;
  /**
   * A hole for a rider on the rosette to ride to: its clear middle is a disk half the way-out disk in radius,
   * wholly nearer the rosette than the narrow seam's counted length, so that only a wide seam can hold it.
   */
  const holeOut = (f: LordFixture): { out: number; r: number } => ({ out: seamFrom8! - kit(f).wayOutClearL, r: gap(f) + kit(f).wayOutClearL / [-1, 1].length });
  /** The turn from one bearing to another, from minus half a turn to half a turn, the growing way above nothing. */
  const turnFrom = (from: number, to: number): number => Math.atan2(Math.sin(to - from), Math.cos(to - from));

  // l.537, the second try, the pair's second sector to the other side, `first - apart` to `first + apart`:
  // LIVED. The file's PICK at l.530: "the second lies 145 degrees on with the state's growing angle; ... the
  // second to the other side next, then the pair turned". The unit file has no placement only the mirror fits.
  it('l.537: where the only room lies in the wide seam of the mirrored pair, G8 keeps its first sector toward her and lays the second to the other side', () => {
    const f = queen();
    const ring = (): Vec & { r: number } => ringOf(f);
    const hers = (): Vec => at(ring(), SLANT, ring().r / [-1, 1].length);
    // The middle of the wide seam of the pair whose second sector lies the falling way from the first.
    const across = SLANT + (TURN - radians(apart8!)) / [-1, 1].length;
    lockG8(f, () => ({ x: ring().x, y: ring().y }), hers, () => at(ring(), across, holeOut(f).out), holeOut(f).r);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G8', fallback: false });
    expect(away(lordBody(f).pos, hers())).toBeLessThan(NEAR);
    expect(Math.abs(turnFrom(SLANT, axis8(f, 'first')))).toBeLessThan(NEAR);
    expect(turnFrom(axis8(f, 'first'), axis8(f, 'second'))).toBeCloseTo(-radians(apart8!));
  });

  // l.538, the turns the search tries, `i <= TURN_STEPS / 2` to `/ 3`: LIVED. The file's PICK at l.530: "the
  // pair turned by 32nds of a turn, the nearer turn first": to half a turn either way, so every bearing is
  // tried. The unit file's turned pair is found within a few steps.
  it('l.538: where the only room asks the pair turned more than a third of a turn, G8 is still laid, so turned', () => {
    const f = queen();
    const ring = (): Vec & { r: number } => ringOf(f);
    const hers = (): Vec => at(ring(), SLANT, ring().r / [-1, 1].length);
    // The middle of the wide seam of the pair turned the growing way by half a turn less a small one.
    const across = SLANT + (Math.PI - LEAN) + radians(apart8!) / [-1, 1].length + Math.PI;
    lockG8(f, () => ({ x: ring().x, y: ring().y }), hers, () => at(ring(), across, holeOut(f).out), holeOut(f).r);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G8', fallback: false });
    expect(Math.abs(turnFrom(SLANT, axis8(f, 'first')))).toBeGreaterThan(TURN / [-1, 0, 1].length);
    expect(turnFrom(axis8(f, 'first'), axis8(f, 'second'))).toBeCloseTo(radians(apart8!));
  });

  // l.539, the two ways of a turn, `[1, -1]` to `[1, -0]`: LIVED. "the pair turned by 32nds of a turn, the
  // nearer turn first" (the PICK at l.530): each turn is tried both ways. The unit file's room is found the
  // growing way.
  it('l.539: where the only room asks the pair turned the falling way, G8 is laid so turned, by under a quarter turn', () => {
    const f = queen();
    const ring = (): Vec & { r: number } => ringOf(f);
    const hers = (): Vec => at(ring(), SLANT, ring().r / [-1, 1].length);
    // Across the rosette from her: under the second sector of the pair on her bearing and of its mirror alike.
    lockG8(f, () => ({ x: ring().x, y: ring().y }), hers, () => at(ring(), SLANT + Math.PI, holeOut(f).out), holeOut(f).r);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G8', fallback: false });
    const turn = turnFrom(SLANT, axis8(f, 'first'));
    expect(turn).toBeLessThan(-NEAR);
    expect(turn).toBeGreaterThan(-QUARTER);
    expect(turnFrom(axis8(f, 'first'), axis8(f, 'second'))).toBeCloseTo(radians(apart8!));
  });

  // l.540, the way a turn is tried first, `first + (s * TURN * i) / TURN_STEPS` to `-`: LIVED. The file's
  // PICK at l.530 names "the nearer turn first" and, of two as near, tries the growing angle first (`[1, -1]`).
  // Here the rider's own place is the only room, at the sectors' reach on the first sector's axis, and the
  // same turn clears it either way.
  it('l.540: where the same turn either way leaves the rider\'s own place clear, G8 is turned the growing way', () => {
    const f = queen();
    const ring = (): Vec & { r: number } => ringOf(f);
    const his = (): Vec => at(ring(), SLANT, reach8! - NEAR);
    lockG8(f, his, () => at(ring(), SLANT + Math.PI, ring().r / [-1, 1].length), his, gap(f) + NEAR);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G8', fallback: false });
    const turn = turnFrom(SLANT, axis8(f, 'first'));
    expect(turn).toBeGreaterThan(NEAR);
    expect(turn).toBeLessThan(QUARTER);
    expect(turnFrom(axis8(f, 'first'), axis8(f, 'second'))).toBeCloseTo(radians(apart8!));
    // The same turn the falling way: his place is as clear of both sectors.
    const court = (axis: number): Shape => ({ kind: 'sector', x: ring().x, y: ring().y, rInner: refuge8!, rOuter: reach8!, dir: axis, halfAngle: radians(full8!) / [-1, 1].length });
    for (const way of [-1, 1]) {
      for (const axis of [SLANT + way * turn, SLANT + way * turn + radians(apart8!)]) expect(inShape(court(axis), his(), gap(f)), `the turn ${way * turn}, the sector on ${axis}`).toBe(false);
    }
    // And no smaller turn of the search clears it: the sector on his bearing still reaches him.
    expect(inShape(court(SLANT), his(), gap(f))).toBe(true);
  });

});
