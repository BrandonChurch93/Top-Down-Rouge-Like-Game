// THE TRIES THE WINTER SOVEREIGN'S CARDS SHOW THE SEARCH (src/sim/boss/lords/sovereign.ts), held after the
// sweep of the file (Dec 11, 2026, 4:08 PM MT; see sovereign-edges.test.ts for the count). Five of his cards hand
// the search for a legal placement (late.ts, firstLegal) a list of tries and lay the one it names: F2's three
// rings with a side dropped, F4's cuts mirrored, F5's eight elbows, F6's three gates, F7's round of wedges.
// Under the folder's tests the order of the tries and their count stood under every change of them.
// Here the search is the test's own: it names a try by its place in the list, and the card must lay that one.
// What the search itself answers is no matter of this file. With the search in the test's
// hand the first try is laid whatever the field holds, so the clauses of F4's diamonds, F5's corner and its
// hold, F6's arc and F7's wedge that need a plain first try stand here too.
// The places, the ticks and the hairs are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { followedBy, frontFoot, heldMarks, hold, laid, lay, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { byName } from '../../../../src/sim/boss/lords/by-name';
import { TURN, along, bearing, dist, gateAngle, inShape, rad, unitOf, wrap } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { SOVEREIGN_LAND } from '../../../../src/sim/boss/lords/sovereign';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The search's answer, said by the test: which of the placements shown is taken, and how many were shown. */
const tries = vi.hoisted(() => ({ pick: (_n: number): number => 0, seen: 0 }));

vi.mock('../../../../src/sim/boss/lords/late', async (orig) => {
  const real = await orig<typeof import('../../../../src/sim/boss/lords/late')>();
  return {
    ...real,
    firstLegal: (_c: unknown, _strikeAt: number, placements: unknown[]): number => {
      tries.seen = placements.length;
      return tries.pick(placements.length);
    },
  };
});

/** The width of the arithmetic: of the test alone, no measure of the game. */
const HAIR = 2 ** -30;
/** A bearing of the test's own, on no axis of the plan. */
const ASLANT = TURN / 7;

interface Bed { c: CardCtx; card: LordCard; heading: string; strikeAt: number; fresh: () => Hazard[] }

/**
 * The Winter Sovereign in his ring with no mark standing, a card of his by its code, a tick a tell of his
 * fallback's length would strike on, and the marks laid since, spent or not.
 */
function bed(code: string): Bed {
  const f = lordFixture({ land: SOVEREIGN_LAND });
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  for (const h of laid(c)) spend(c, h);
  const old = new Set(f.state.hazards.map((h) => h.id));
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  tries.seen = 0;
  tries.pick = () => 0;
  return {
    c,
    card: c.lord.cards[code]!,
    heading: c.lord.section.cardHeading[code]!,
    strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz),
    fresh: () => f.state.hazards.filter((h) => !old.has(h.id)),
  };
}

const put = (at: Vec, to: Vec): void => { at.x = to.x; at.y = to.y; };
const near = (a: Vec, b: Vec): boolean => dist(a, b) < HAIR;

/** A mark of another card of his, kept past its card: a small disk of the test's own by the wall. */
function keep(b: Bed): Hazard {
  const ring = b.c.fight.ring!;
  const h = lay(b.c, b.c.lord.cards['F5']!, { kind: 'circle', x: ring.x, y: ring.y + ring.r / 2, r: HAIR }, b.strikeAt, 1);
  hold(b.c, h, b.strikeAt * 2);
  return h;
}

describe('F2 Needles in the Snow, its three rings and the tries it shows the search', () => {
  /** The rider near the middle, steering aslant: the three points of the card, his own, his left, his right. */
  const scene = (b: Bed): { own: Vec; left: Vec; right: Vec } => {
    const ring = b.c.fight.ring!;
    const rider = b.c.state.rider.pos;
    put(rider, along(ring, ASLANT * 2, ring.r / 8));
    b.c.state.rider.steer = unitOf(ASLANT);
    const aside = byName(b.heading, 'aside_L');
    return { own: { ...rider }, left: along(rider, ASLANT - TURN / 4, aside), right: along(rider, ASLANT + TURN / 4, aside) };
  };
  const middles = (b: Bed, but?: Hazard): Vec[] =>
    b.fresh().filter((h) => h !== but).flatMap((h) => (h.shape.kind === 'circle' ? [{ x: h.shape.x, y: h.shape.y }] : []));

  it('with no mark kept it asks the search nothing and lays all three: his own, the one against the growing angle, the one with it', () => {
    const b = bed('F2');
    const at = scene(b);
    tries.pick = (n) => n - 1;
    b.card.tell(b.c, b.strikeAt);
    expect(tries.seen, 'the tries shown').toBe(0);
    const got = middles(b);
    expect(got, 'the rings').toHaveLength(3);
    expect(near(got[0]!, at.own), 'the first, on the rider').toBe(true);
    expect(near(got[1]!, at.left), 'the second, a quarter turn against the growing angle').toBe(true);
    expect(near(got[2]!, at.right), 'the third, a quarter turn with it').toBe(true);
  });

  it('with a mark kept it shows four tries: all three, then the far side dropped, then the near side, then both', () => {
    const want = (at: { own: Vec; left: Vec; right: Vec }): Vec[][] => [[at.own, at.left, at.right], [at.own, at.left], [at.own, at.right], [at.own]];
    for (const pick of [0, 1, 2, 3]) {
      const b = bed('F2');
      const at = scene(b);
      const kept = keep(b);
      tries.pick = () => pick;
      b.card.tell(b.c, b.strikeAt);
      expect(tries.seen, 'the tries shown').toBe(4);
      const got = middles(b, kept);
      const hoped = want(at)[pick]!;
      expect(got, `try ${pick}: the rings`).toHaveLength(hoped.length);
      hoped.forEach((p, i) => expect(near(got[i]!, p), `try ${pick}: ring ${i}`).toBe(true));
    }
  });
});

describe('F4 Low Diamonds, where its two diamonds hang and which throw a cut', () => {
  interface Hung { near: Vec; far: Vec; aim: number; spread: number }
  /**
   * He stands off the ring's middle and aims aslant, the rider still: the diamond on his right as he faces the
   * rider (with the state's growing angle) and the one on his left, as the card hangs them.
   */
  const scene = (b: Bed): Hung => {
    const ring = b.c.fight.ring!;
    put(b.c.body.pos, along(ring, ASLANT * 3, b.c.body.radius));
    b.c.state.rider.steer = { x: 0, y: 0 };
    b.c.own.aim = ASLANT;
    const foot = frontFoot(b.c, ASLANT);
    const apart = byName(b.heading, 'apart_L');
    return { near: along(foot, ASLANT + TURN / 4, apart / 2), far: along(foot, ASLANT - TURN / 4, apart / 2), aim: ASLANT, spread: rad(byName(b.heading, 'spread_deg')) };
  };
  const cuts = (b: Bed): { from: Vec; dir: number }[] => b.fresh().map((h) => ({ from: { x: h.own['x'] as number, y: h.own['y'] as number }, dir: h.own['dir'] as number }));

  it('"mirrored if needed": it shows the search two tries, the cuts as steered and the same two mirrored', () => {
    const first = bed('F4');
    const at = scene(first);
    first.card.tell(first.c, first.strikeAt);
    expect(tries.seen, 'the tries shown').toBe(2);
    const as = cuts(first);
    expect(as, 'the cuts as steered').toHaveLength(2);
    expect(near(as[0]!.from, at.near) && near(as[1]!.from, at.far), 'as steered: the straight cut from his right, the other from his left').toBe(true);
    expect(Math.abs(wrap(as[0]!.dir - at.aim)), 'as steered: the first cut, down his aim').toBeLessThan(HAIR);
    expect(Math.abs(wrap(as[1]!.dir - (at.aim - at.spread))), 'as steered: the second, turned away from the first').toBeLessThan(HAIR);

    const second = bed('F4');
    const to = scene(second);
    tries.pick = () => 1;
    second.card.tell(second.c, second.strikeAt);
    const mirrored = cuts(second);
    expect(mirrored, 'the cuts mirrored').toHaveLength(2);
    expect(near(mirrored[0]!.from, to.far) && near(mirrored[1]!.from, to.near), 'mirrored: the straight cut from his left, the other from his right').toBe(true);
    expect(Math.abs(wrap(mirrored[0]!.dir - to.aim)), 'mirrored: the first cut, down his aim').toBeLessThan(HAIR);
    expect(Math.abs(wrap(mirrored[1]!.dir - (to.aim + to.spread))), 'mirrored: the second, turned away from the first').toBeLessThan(HAIR);
  });

  it('a diamond that hangs on the wall to the bit hangs inside no wall and throws no cut; the other throws its own', () => {
    const b = bed('F4');
    const at = scene(b);
    const ring = b.c.fight.ring!;
    const outs = [dist(at.near, ring), dist(at.far, ring)];
    expect(outs[0], 'the two diamonds, as far from the middle as each other').not.toBe(outs[1]);
    ring.r = Math.max(outs[0]!, outs[1]!);
    const inside = outs[0]! < outs[1]! ? at.near : at.far;
    const of = b.card.tell(b.c, b.strikeAt);
    const got = cuts(b);
    expect(got, 'the cuts').toHaveLength(1);
    expect(near(got[0]!.from, inside), 'the cut, from the diamond inside').toBe(true);
    expect(of, 'the ticks of the strike').toBeGreaterThanOrEqual(1);
  });

  it('with both diamonds outside the wall it throws no cut, and its strike is still a tick long', () => {
    const b = bed('F4');
    const at = scene(b);
    const ring = b.c.fight.ring!;
    ring.r = Math.min(dist(at.near, ring), dist(at.far, ring)) / 2;
    const of = b.card.tell(b.c, b.strikeAt);
    expect(cuts(b), 'the cuts').toHaveLength(0);
    expect(of, 'the ticks of the strike').toBe(1);
  });

  it('a cut too short for a tick of travel still has a tick of its own: it is live on the strike\'s first tick and cut off on the next', () => {
    const b = bed('F4');
    const ring = b.c.fight.ring!;
    // He stands off the middle and aims straight away from it: the two diamonds hang as far out as each other,
    // and the wall is drawn to a hair outside them, so each cut meets it at once.
    const out = ASLANT * 3;
    put(b.c.body.pos, along(ring, out, b.c.body.radius));
    b.c.state.rider.steer = { x: 0, y: 0 };
    b.c.own.aim = out;
    const foot = frontFoot(b.c, out);
    ring.r = dist(along(foot, out + TURN / 4, byName(b.heading, 'apart_L') / 2), ring) * (1 + HAIR);
    const of = b.card.tell(b.c, b.strikeAt);
    const pace = byName(b.heading, 'pace_L') / byName(b.heading, 'pace_s');
    const thrown = b.fresh();
    expect(thrown, 'the cuts').toHaveLength(2);
    for (const h of thrown) expect(b.c.ctx.ticks((h.own['travel'] as number) / pace), 'the ticks of its travel').toBe(0);
    expect(of, 'the ticks of the strike').toBe(1);
    for (const h of thrown) expect(h.own['of'], 'the ticks of its own').toBe(1);
    b.card.strike(b.c, 0, of);
    expect(thrown.map((h) => h.phase), 'on the first tick').toEqual(['live', 'live']);
    b.card.strike(b.c, 1, of);
    expect(thrown.map((h) => h.phase), 'on the next').toEqual(['spent', 'spent']);
  });

  it('the strike is as long as its longest cut, and each cut is cut off after its own travel', () => {
    const pace = (b: Bed): number => byName(b.heading, 'pace_L') / byName(b.heading, 'pace_s');
    // A ring as small as a cut is long, he off its middle: over a round of aims the two cuts meet the wall at
    // different lengths. The scene is the first aim whose first cut travels longer than its second.
    let found: { b: Bed; of: number } | null = null;
    for (let k = 0; k < 14 && !found; k += 1) {
      const b = bed('F4');
      const ring = b.c.fight.ring!;
      ring.r = byName(b.heading, 'long_L');
      put(b.c.body.pos, along(ring, ASLANT * 3, b.c.body.radius));
      b.c.state.rider.steer = { x: 0, y: 0 };
      b.c.own.aim = (TURN * k) / 14;
      const of = b.card.tell(b.c, b.strikeAt);
      const thrown = b.fresh();
      if (thrown.length === 2 && (thrown[0]!.own['of'] as number) > (thrown[1]!.own['of'] as number)) found = { b, of };
    }
    expect(found, 'an aim whose first cut travels longer than its second').not.toBeNull();
    const { b, of } = found!;
    const [first, second] = b.fresh();
    expect(of, 'the ticks of the strike').toBe(first!.own['of']);
    expect(second!.own['of'], 'the ticks of the shorter cut').toBe(Math.max(1, b.c.ctx.ticks((second!.own['travel'] as number) / pace(b))));
    const short = second!.own['of'] as number;
    b.card.strike(b.c, short, of);
    expect([first!.phase, second!.phase], 'on the tick the shorter cut arrives').toEqual(['live', 'spent']);
  });
});

describe('F5 Glass Faults, its corner', () => {
  it('"it never becomes a gap": the outer corner of the elbow, behind the corner along both ridges, lies in both', () => {
    const b = bed('F5');
    const ring = b.c.fight.ring!;
    const rider = b.c.state.rider.pos;
    put(rider, along(ring, ASLANT * 2, ring.r / 8));
    b.card.tell(b.c, b.strikeAt);
    const arms = b.fresh().map((h) => h.shape);
    expect(arms, 'the ridges').toHaveLength(2);
    const dirs = arms.map((s) => {
      if (s.kind !== 'box') throw new Error('a ridge is no box');
      return bearing({ x: 0, y: 0 }, { x: s.hx, y: s.hy });
    });
    expect(Math.abs(Math.abs(wrap(dirs[0]! - dirs[1]!)) - TURN / 4), 'the two ridges, off a right angle').toBeLessThan(HAIR);
    // Nine tenths of half a ridge's width behind the corner along each ridge: inside the square the two make.
    const back = (byName(b.heading, 'wide_L') / 2) * 0.9;
    const outer = along(along(rider, dirs[0]!, -back), dirs[1]!, -back);
    expect(arms.map((s) => inShape(s, outer)), 'the outer corner, in each ridge').toEqual([true, true]);
  });

  it('"toward the gate or its nearest legal quarter-turn": eight tries, the gate, a quarter turn with the growing angle, one against it, then away; each with its other ridge toward the middle first', () => {
    const turns = [0, 1, -1, 2];
    for (let pick = 0; pick < turns.length * 2; pick += 1) {
      const b = bed('F5');
      const ring = b.c.fight.ring!;
      const rider = b.c.state.rider.pos;
      put(rider, along(ring, ASLANT * 2, ring.r / 8));
      tries.pick = () => pick;
      b.card.tell(b.c, b.strikeAt);
      expect(tries.seen, 'the tries shown').toBe(turns.length * 2);
      const dirs = b.fresh().map((h) => {
        if (h.shape.kind !== 'box') throw new Error('a ridge is no box');
        return bearing({ x: 0, y: 0 }, { x: h.shape.hx, y: h.shape.hy });
      });
      expect(dirs, `try ${pick}: the ridges`).toHaveLength(2);
      const first = gateAngle() + (turns[pick >> 1]! * TURN) / 4;
      expect(Math.abs(wrap(dirs[0]! - first)), `try ${pick}: the first ridge, off its quarter turn of the gate`).toBeLessThan(HAIR);
      expect(Math.abs(Math.abs(wrap(dirs[1]! - dirs[0]!)) - TURN / 4), `try ${pick}: the second, off a right angle to the first`).toBeLessThan(HAIR);
      // The side of the first ridge the ring's middle is on: the second ridge runs toward the middle or away.
      const toMiddle = unitOf(wrap(dirs[1]! - bearing(rider, ring))).x;
      expect(Math.abs(toMiddle), `try ${pick}: the middle, on the first ridge's own line`).toBeGreaterThan(HAIR);
      expect(toMiddle > 0, `try ${pick}: the second ridge, toward the middle`).toBe(pick % 2 === 0);
    }
  });

  it('a rider on the ring\'s very middle has the middle on no side: the other ridge turns with the growing angle first', () => {
    // The try of a quarter turn from the gate: its first ridge lies along the bearing the card reads for a
    // corner on the middle itself, so the middle is on neither side of it.
    const b = bed('F5');
    const ring = b.c.fight.ring!;
    put(b.c.state.rider.pos, ring);
    tries.pick = () => 2;
    b.card.tell(b.c, b.strikeAt);
    const dirs = b.fresh().map((h) => {
      if (h.shape.kind !== 'box') throw new Error('a ridge is no box');
      return bearing({ x: 0, y: 0 }, { x: h.shape.hx, y: h.shape.hy });
    });
    expect(dirs, 'the ridges').toHaveLength(2);
    expect(Math.abs(wrap(dirs[0]! - bearing(b.c.state.rider.pos, ring))), 'the first ridge, off the bearing read for the middle').toBeLessThan(HAIR);
    expect(Math.abs(wrap(dirs[1]! - dirs[0]!) - TURN / 4), 'the second, a quarter turn with the growing angle').toBeLessThan(HAIR);
  });

  it('"When followed by F2": on the strike\'s last tick the ridges are kept before F2 alone, and before another card they stay the card\'s own', () => {
    for (const before of [true, false]) {
      const b = bed('F5');
      const ring = b.c.fight.ring!;
      put(b.c.state.rider.pos, along(ring, ASLANT * 2, ring.r / 8));
      // The slot he stands in, by search: one whose next card is F2, or one whose next is another.
      const slots = [0, 1, 2, 3, 4, 5, 6, 7].filter((slot) => {
        b.c.own.slot = slot;
        return (followedBy(b.c) === 'F2') === before;
      });
      expect(slots.length, `a slot ${before ? 'before F2' : 'before another card'}`).toBeGreaterThan(0);
      b.c.own.slot = slots[0]!;
      const of = b.card.tell(b.c, b.strikeAt);
      b.card.strike(b.c, of - 1, of);
      const ridges = b.fresh();
      expect(ridges.map((h) => h.phase), 'the ridges on the last tick').toEqual(['live', 'live']);
      expect(heldMarks(b.c), `the ridges kept ${before ? 'before F2' : 'before another card'}`).toHaveLength(before ? 2 : 0);
      expect(laid(b.c), 'the ridges still the card\'s own').toHaveLength(before ? 0 : 2);
    }
  });
});

describe('F6 Avalanche Gate, where its arc and its gate lie', () => {
  /** The banks of the tell: the bearing each looks down and its half angle, in the order laid. */
  const banks = (b: Bed): { dir: number; half: number }[] =>
    b.fresh().map((h) => {
      if (h.shape.kind !== 'sector') throw new Error('a bank is no sector');
      return { dir: h.shape.dir, half: h.shape.halfAngle };
    });
  /** The bearing the gate lies on: the middle of the gap between the two banks. */
  const gateOf = (list: { dir: number; half: number }[]): number => {
    const [one, two] = list;
    const from = one!.dir + one!.half;
    return from + wrap(two!.dir - two!.half - from) / 2;
  };

  it('a rider on the ring\'s very middle has no bearing: the arc lies behind him as the lord faces him', () => {
    const b = bed('F6');
    const ring = b.c.fight.ring!;
    put(b.c.state.rider.pos, ring);
    b.c.own.aim = ASLANT;
    // The last try: the gate on the arc's own middle.
    tries.pick = (n) => n - 1;
    b.card.tell(b.c, b.strikeAt);
    expect(tries.seen, 'the tries shown').toBe(3);
    const got = banks(b);
    expect(got, 'the banks').toHaveLength(2);
    expect(Math.abs(wrap(gateOf(got) - (ASLANT + TURN / 2))), 'the gate, off the bearing straight on from his aim').toBeLessThan(HAIR);
    expect(Math.abs(got[0]!.half - got[1]!.half), 'the two banks, as wide as each other').toBeLessThan(HAIR);
  });

  it('a lord on the ring\'s very middle has no bearing: the gate of the first try lies on the rider\'s own bearing', () => {
    const b = bed('F6');
    const ring = b.c.fight.ring!;
    put(b.c.body.pos, ring);
    put(b.c.state.rider.pos, along(ring, ASLANT, ring.r / 2));
    b.card.tell(b.c, b.strikeAt);
    const got = banks(b);
    expect(got, 'the banks').toHaveLength(2);
    expect(Math.abs(wrap(gateOf(got) - ASLANT)), 'the gate, off the rider\'s bearing').toBeLessThan(HAIR);
    expect(Math.abs(got[0]!.half - got[1]!.half), 'the two banks, as wide as each other').toBeLessThan(HAIR);
  });

  it('lord and rider to either side of the bearing where the angle turns over: the gate still lies toward the lord, the short way round', () => {
    const b = bed('F6');
    const ring = b.c.fight.ring!;
    // A step of the test's own, small beside the gate: the two stand that far to either side of half a turn.
    const step = TURN / 64;
    put(b.c.body.pos, along(ring, TURN / 2 - step, ring.r / 2));
    put(b.c.state.rider.pos, along(ring, -TURN / 2 + step, ring.r / 2));
    const lordAt = bearing(ring, b.c.body.pos);
    const riderAt = bearing(ring, b.c.state.rider.pos);
    expect(Math.abs(lordAt - riderAt), 'the two bearings as numbers, more than half a turn apart').toBeGreaterThan(TURN / 2);
    b.card.tell(b.c, b.strikeAt);
    const got = banks(b);
    expect(got, 'the banks').toHaveLength(2);
    expect(Math.abs(wrap(gateOf(got) - lordAt)), 'the gate, off the lord\'s bearing').toBeLessThan(HAIR);
  });

  it('"Rotate the arc if needed": three tries, the gate toward the lord, then as far to the other side of the rider\'s bearing, then on it', () => {
    const step = TURN / 64;
    const want = [step, -step, 0];
    for (const pick of [0, 1, 2]) {
      const b = bed('F6');
      const ring = b.c.fight.ring!;
      put(b.c.state.rider.pos, along(ring, ASLANT, ring.r / 2));
      put(b.c.body.pos, along(ring, ASLANT + step, ring.r / 2));
      tries.pick = () => pick;
      b.card.tell(b.c, b.strikeAt);
      expect(tries.seen, 'the tries shown').toBe(3);
      const got = banks(b);
      expect(got, `try ${pick}: the banks`).toHaveLength(2);
      expect(Math.abs(wrap(gateOf(got) - (ASLANT + want[pick]!))), `try ${pick}: the gate, off its place`).toBeLessThan(HAIR);
    }
  });
});

describe('F7 Crown of Rime, the bearing of its clear wedge', () => {
  /** The bearing the clear wedge lies on: straight across from the bearing the bands look down. */
  const wedgeOf = (b: Bed): number => {
    const outer = b.fresh().find((h) => h.own['part'] === 'outer')!.shape;
    if (outer.kind !== 'sector') throw new Error('a band is no sector');
    return wrap(outer.dir - TURN / 2);
  };

  it('a lord on the ring\'s very middle has no bearing: the wedge of the first try lies toward the gate', () => {
    const b = bed('F7');
    put(b.c.body.pos, b.c.fight.ring!);
    b.card.tell(b.c, b.strikeAt);
    expect(Math.abs(wrap(wedgeOf(b) - gateAngle())), 'the wedge, off the gate\'s bearing').toBeLessThan(HAIR);
  });

  it('"on the nearest legal bearing": the tries go round from the lord\'s own bearing, a step with the growing angle, the same step against it, then a step farther, to half a turn either way', () => {
    let shown = 0;
    {
      const b = bed('F7');
      put(b.c.body.pos, along(b.c.fight.ring!, ASLANT, b.c.fight.ring!.r / 2));
      b.card.tell(b.c, b.strikeAt);
      shown = tries.seen;
      expect(Math.abs(wrap(wedgeOf(b) - ASLANT)), 'the first try: the wedge, off his own bearing').toBeLessThan(HAIR);
    }
    // One try on his bearing and a pair for every step: an odd count.
    expect(shown % 2, 'the tries shown, an odd count').toBe(1);
    expect(shown, 'the tries shown').toBeGreaterThan(4);
    const steps = shown - 1;
    for (const pick of [1, 2, 3, 4, shown - 2, shown - 1]) {
      const b = bed('F7');
      put(b.c.body.pos, along(b.c.fight.ring!, ASLANT, b.c.fight.ring!.r / 2));
      tries.pick = () => pick;
      b.card.tell(b.c, b.strikeAt);
      expect(tries.seen, 'the tries shown').toBe(shown);
      const far = Math.ceil(pick / 2);
      const way = pick % 2 === 1 ? 1 : -1;
      expect(Math.abs(wrap(wedgeOf(b) - (ASLANT + (way * TURN * far) / steps))), `try ${pick}: the wedge, off its place`).toBeLessThan(HAIR);
    }
  });

  it('a wall that stands inside the split leaves the outer band no depth, and never turns it inside out', () => {
    const b = bed('F7');
    const ring = b.c.fight.ring!;
    const split = byName(b.heading, 'split_L');
    ring.r = split / 2;
    put(b.c.body.pos, ring);
    put(b.c.state.rider.pos, ring);
    b.card.tell(b.c, b.strikeAt);
    const outer = b.fresh().find((h) => h.own['part'] === 'outer')!.shape;
    if (outer.kind !== 'sector') throw new Error('a band is no sector');
    expect([outer.rInner, outer.rOuter], 'the outer band, from the split to the split').toEqual([split, split]);
  });
});
