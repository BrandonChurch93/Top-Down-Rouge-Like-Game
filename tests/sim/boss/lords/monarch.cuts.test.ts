// The Ashen Monarch's cards (game-plan/ENEMIES-lords.md l.473 to l.546; src/sim/boss/lords/monarch.ts): the
// lines a probe of cuts of Dec 11, 2026, 2:42 to 3:24 AM MT found held by no test it ran. Each cut was laid in
// the working tree, the files run, the file put back; nothing of src was committed. Every cut ran against ten
// files of tests/sim/boss/lords (monarch-cards, monarch-fight, monarch-front, the six files of the late lords
// together and late.cuts); the cuts those left green ran against 38 more files of that folder that name land
// 6 or go through every land. The other files of the folder were not run against the cuts, so a test of
// theirs may hold a line too. No fault of the module was found: the tests hold what is. These hold:
//  1. A1: the lunge with his aim off the screen's axes, both parts of the way (the older tests lunge him
//     straight down the screen);
//  2. A2: "Within NUM L" (l.486) at exactly that distance, and a strike of one tick, the ball on the far edge;
//  3. A5: "drop illegal points" (l.519) where both rings of the second group fall outside the wall: no ring
//     is the dotted one and the card does not fail;
//  4. A6: a strike that ends on the tick the sweep begins lays the head on the far edge;
//  5. A7: the rider on the ring's middle has no bearing, and the first funnel lies on the way back along
//     the lord's aim; "Rotate as one pair to a legal fit" (l.541) with one tick to the strike.
// MEASURED: 189 cuts; the ten files left 29 green, the 38 more turned 10 of those red, and this file alone
// turns 9 of the 19 left red. Left unheld, 10, and why: l.69, l.230, l.350, l.374 and l.431 (its sign) turn an
// angle by half a turn the other way round, the same angle; l.79 holds a body in the ring that the lunge's
// own reckoning has already stopped at the wall; l.283 is a point exactly on the wall; l.432's mirror pair
// has the same first funnel on the rider and its second a long way off, so it is never the first that fits;
// l.433's bounds drop the half-turn or add turns already tried, and a nearer turn always fits first (STATED,
// by reading). A5's test below holds a line an older file holds too (l.299, held by a file of the 38).
// What a test expects is the plan's own line (plan-lords.ts) or a setting; where the plan is silent it holds
// the reading monarch.ts names in its own comments, and says so. The shares of a turn, of a length and of a
// time named below are the test's own places: no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { NEAR, at, enter, hazards, inside, kit, lordFixture, radians, rideTo, toPhase } from './helpers';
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

const A1 = 'A1. Furnace Lance, The Ashen Monarch';
const A2 = 'A2. Iron Thurible, The Ashen Monarch';
const A5 = 'A5. Ember Litany, The Ashen Monarch';
const A6 = 'A6. Hung Chain, The Ashen Monarch';
const A7 = 'A7. Last Draught, The Ashen Monarch';
const LAND = 6;
const SOUTH = Math.PI / 2;
const QUARTER = Math.PI / 2;
const HALF = Math.PI;
const TURN = 2 * Math.PI;
/** A small turn beside an edge: of the test, no number of the game. */
const BESIDE = radians(1);
/** The strike of one tick the test asks: a count of the test. */
const ONE_TICK = ['one tick'].length;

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
/** The standing marks of one card of his, and the one of a part. */
const marksOf = (f: LordFixture, code: string): Hazard[] => hazards(f).filter((h) => h.card === code);
const partOf = (f: LordFixture, code: string, part: string): Hazard => {
  const marks = marksOf(f, code).filter((h) => h.own['part'] === part);
  expect(marks).toHaveLength(['the one of its part'].length);
  return marks[0]!;
};
/** How far it is from a point inside a circle to that circle along a direction: the test's own reckoning. */
function toCircle(mid: Vec, r: number, p: Vec, dir: number): number {
  const dx = p.x - mid.x;
  const dy = p.y - mid.y;
  const b = dx * Math.cos(dir) + dy * Math.sin(dir);
  return -b + Math.sqrt(b * b - (dx * dx + dy * dy - r * r));
}

/**
 * A card asked by hand in a phase of the stub rider's fight: the marks and the kept marks before it taken
 * away, the rider put at a place and standing still, the card's tell laid with `ticks` to its strike; his
 * locked aim is the way from his body to the rider unless the test names one. THE TEST'S HAND, as
 * archon-edges.test.ts has it.
 */
function hand(phase: number): { f: LordFixture; c: CardCtx; ask: (card: LordCard, p: Vec, ticks: number, aim?: number) => number } {
  const f = lordFixture({ land: LAND });
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  return {
    f,
    c,
    ask(card, p, ticks, aim) {
      for (const h of hazards(f)) h.phase = 'spent';
      f.state.hazards.length = 0;
      c.own.hazards = [];
      c.own.held = [];
      c.own.mem = {};
      f.state.rider.steer = { x: 0, y: 0 };
      rideTo(f, p);
      c.own.card = card.code;
      c.own.aim = aim ?? bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}

describe('A1 Furnace Lance, by hand (l.473 to l.480; monarch.ts l.75 to l.79)', () => {
  const [far] = take(A1, 'When', 'set the end to NUM L or the first rim stop\\. Mark a NUM-degree rear cone at the predicted stop, radius NUM L');

  it('with his aim off both of the screen\'s axes the lunge carries his body along that aim, across and down, to the named end or the first rim stop', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['A1']!;
    const start = { ...c.body.pos };
    // The rider half the radius out, half a quarter-turn past the way straight down: of the test.
    const of = ask(card, on(f, SOUTH + QUARTER / 2, ring.r / 2), f.ctx.ticks(card.tellS));
    const aim = c.own.aim;
    const reach = Math.min(far!, toCircle(ring, ring.r - c.body.radius, start, aim));
    expect(reach).toBeGreaterThan(NEAR);
    // The case: the way has a part across the screen and a part down it.
    expect(Math.abs(Math.cos(aim) * reach)).toBeGreaterThan(c.body.radius);
    expect(Math.abs(Math.sin(aim) * reach)).toBeGreaterThan(c.body.radius);
    for (let t = 0; t < of; t++) card.strike(c, t, of);
    expect(c.body.pos.x).toBeCloseTo(start.x + Math.cos(aim) * reach);
    expect(c.body.pos.y).toBeCloseTo(start.y + Math.sin(aim) * reach);
    expect(away(c.body.pos, ring)).toBeLessThanOrEqual(ring.r - c.body.radius + NEAR);
  });
});

describe('A2 Iron Thurible, by hand (l.484 to l.491; monarch.ts l.111, l.140)', () => {
  const [within] = take(A2, 'When', '^Within NUM L, once per slot');
  const [full, reach] = take(A2, 'Tell', '^NUM-degree Cone out to NUM L, NUM s\\.');

  it('"Within NUM L": ready with the rider exactly that far from his body, not ready a little farther', () => {
    const { f, c } = hand(1);
    const card = c.lord.cards['A2']!;
    // Straight across the screen from his body: the distance is the named length itself, with no rounding.
    rideTo(f, { x: c.body.pos.x + within!, y: c.body.pos.y });
    expect(away(f.state.rider.pos, c.body.pos)).toBe(within);
    expect(card.ready(c)).toBe(true);
    rideTo(f, { x: c.body.pos.x + within! + NEAR, y: c.body.pos.y });
    expect(card.ready(c)).toBe(false);
  });

  it('a strike of one tick lays the ball on the fan\'s far edge, the edge of the growing angle, and nowhere near the first', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['A2']!;
    ask(card, on(f, SOUTH, ringOf(f).r / 4), f.ctx.ticks(card.tellS));
    const aim = c.own.aim;
    const foot = at(c.body.pos, aim, c.body.hurtRadius);
    card.strike(c, 0, ONE_TICK);
    const marks = marksOf(f, 'A2');
    expect(marks).toHaveLength(['the fan'].length);
    expect(marks[0]!.phase).toBe('live');
    const edge = radians(full!) / 2;
    expect(inside(marks[0]!.shape, at(foot, aim + edge - BESIDE, reach! / 2))).toBe(true);
    expect(inside(marks[0]!.shape, at(foot, aim - edge + BESIDE, reach! / 2))).toBe(false);
  });
});

describe('A5 Ember Litany, by hand: "If still, use the gate line; drop illegal points" (l.519; monarch.ts l.283, l.297 to l.299)', () => {
  const [, step, side] = take(A5, 'When', 'First group is two radius NUM L rings, one on the locked rider and one NUM L along their travel line\\. Second group is two matching rings NUM L at right angles');

  it('the rider still at the wall straight across from the gate: both rings of the second group fall outside the wall and are dropped, no ring is the dotted one, and the two of the first group are laid', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['A5']!;
    const out = ring.r - c.kit.riderBodyR;
    const rider = on(f, gateAngle() + HALF, out);
    // The case, by the test's own reckoning: a point the named step square to the gate line lies past the
    // wall, and the point that step along the gate line lies inside it.
    expect(Math.hypot(out, side!)).toBeGreaterThan(ring.r + NEAR);
    expect(Math.abs(out - step!)).toBeLessThan(ring.r - NEAR);
    expect(() => ask(card, rider, f.ctx.ticks(card.tellS))).not.toThrow();
    const marks = marksOf(f, 'A5');
    expect(marks.map((h) => h.own['part'])).toEqual(['first', 'first']);
    expect(marks.some((h) => inside(h.shape, rider))).toBe(true);
    expect(marks.some((h) => inside(h.shape, at(rider, gateAngle(), step!)))).toBe(true);
    expect(marks.filter((h) => h.own['dotted'] === true)).toHaveLength(0);
  });
});

describe('A6 Hung Chain, by hand (l.528 to l.535; monarch.ts l.371)', () => {
  const [, full, reach] = take(A6, 'When', 'Put a radius NUM L disk at the rider and a NUM-degree cone to NUM L');
  const [, , , sweepOn] = take(A6, 'Strike', '^NUM s, Heavy once\\. At NUM s his lead wrist .* At NUM s the censer rebounds, .* At NUM s he swings the lance from the hip and its leading head, a NUM degree wedge \\(NUM L of arc at the NUM L rim, .*\\), enters the marked fan\\. At NUM s');

  it('a strike that ends on the tick the sweep begins lays the lance\'s head on the fan\'s far edge, the edge of the growing angle, and nowhere near the first', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['A6']!;
    ask(card, on(f, SOUTH, ringOf(f).r / 4), f.ctx.ticks(card.tellS));
    const back = c.own.aim + HALF;
    const from = { ...c.body.pos };
    const begins = f.ctx.ticks(sweepOn!);
    card.strike(c, begins, begins + ONE_TICK);
    const sweep = partOf(f, 'A6', 'sweep');
    expect(sweep.phase).toBe('live');
    const edge = radians(full!) / 2;
    expect(inside(sweep.shape, at(from, back + edge - BESIDE, reach! / 2))).toBe(true);
    expect(inside(sweep.shape, at(from, back - edge + BESIDE, reach! / 2))).toBe(false);
  });
});

describe('A7 Last Draught, by hand (l.539 to l.546; monarch.ts l.431 to l.440)', () => {
  const [apart, rim, , , hub] = take(A7, 'When', 'outward axes separated by NUM degrees around arena center\\. Each starts at the NUM L rim, NUM L across, and tapers to NUM L across at radius NUM L');
  const middle = (rim! + hub!) / 2;
  /** The outward axis of a funnel, as its mark's own bag says it. */
  const axisOf = (h: Hazard): number => h.own['axis'] as number;

  it('the rider on the ring\'s middle has no bearing: the first funnel lies on the way back along the lord\'s aim, the second its named turn from it', () => {
    const { f, c, ask } = hand(1);
    const ring = ringOf(f);
    const card = c.lord.cards['A7']!;
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    const back = c.own.aim + HALF;
    const first = partOf(f, 'A7', 'first');
    const second = partOf(f, 'A7', 'second');
    expect(wrapped(axisOf(first) - back)).toBeCloseTo(0);
    expect(inside(first.shape, on(f, back, middle))).toBe(true);
    expect(Math.abs(wrapped(axisOf(second) - axisOf(first)))).toBeCloseTo(radians(apart!));
    expect(inside(second.shape, on(f, axisOf(second), middle))).toBe(true);
  });

  it('"Rotate as one pair to a legal fit": the rider between hub and rim with one tick to the strike has no ride out of a funnel on his bearing; the pair is turned off him as one, its two axes still their named turn apart, by less than a quarter-turn', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['A7']!;
    const bearing = SOUTH;
    const rider = on(f, bearing, middle);
    ask(card, rider, ONE_TICK);
    const first = partOf(f, 'A7', 'first');
    const second = partOf(f, 'A7', 'second');
    expect(inside(first.shape, rider)).toBe(false);
    expect(inside(second.shape, rider)).toBe(false);
    expect(Math.abs(wrapped(axisOf(second) - axisOf(first)))).toBeCloseTo(radians(apart!));
    const turned = Math.abs(wrapped(axisOf(first) - bearing));
    expect(turned).toBeGreaterThan(0);
    expect(turned).toBeLessThan(QUARTER);
  });
});
