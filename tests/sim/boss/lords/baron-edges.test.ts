// THE EDGES OF THE DROWNED BARON'S CARDS (src/sim/boss/lords/baron.ts), held after a sweep of the file
// (Dec 11, 2026, 10:00 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Eighty-four lines were changed one
// at a time; under thirty-four of them the whole of tests/sim/boss/lords stayed green. Thirty-one change what
// the file says and are held here, each by a clause that goes red under it. One more (the four causeway
// directions with the gate left out) is held in baron-axes.test.ts beside this file, with the gate turned.
// Two change nothing that can be read, so no clause is made of them: the wall's seeking with a point ON the
// wall counted as past it (the search meets no such point), and the back of a wake's front with its floor of
// nought taken off (a back before the wake's start reads as the start in every asking of it).
// The cards are the Baron's own, taken from his lord, and their tells and strikes are called by hand on him
// in his ring. The places, the ticks and the hairs are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { BARON_LAND, causewayAxes } from '../../../../src/sim/boss/lords/baron';
import { laid, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { TURN, along, dist, wrap } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { keyed, named } from '../../../../src/sim/boss/lords/numbers';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Box = { x: number; y: number; hx: number; hy: number };
const box = (h: Hazard): Box => h.shape as unknown as Box;
/** The length of a mark that is a box, along its aim. */
const lengthOf = (h: Hazard): number => 2 * Math.hypot(box(h).hx, box(h).hy);
/** The aim of a mark that is a box. */
const aimOf = (h: Hazard): number => Math.atan2(box(h).hy, box(h).hx);
/** The middle of the far end of a mark that is a box. */
const endOf = (h: Hazard): Vec => ({ x: box(h).x + box(h).hx, y: box(h).y + box(h).hy });

interface Bed { c: CardCtx; card: LordCard; heading: string; strikeAt: number; fresh: () => Hazard[] }

/**
 * The Baron in his ring with no mark standing (the marks of the tell he came in on are spent, the frame's
 * own way), a card of his by its code, a tick a tell of his fallback's length would strike on, and the
 * marks laid since, spent or not.
 */
function bed(code: string): Bed {
  const f = lordFixture({ land: BARON_LAND });
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  for (const h of laid(c)) spend(c, h);
  const old = new Set(f.state.hazards.map((h) => h.id));
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  return {
    c,
    card: c.lord.cards[code]!,
    heading: c.lord.section.cardHeading[code]!,
    strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz),
    fresh: () => f.state.hazards.filter((h) => !old.has(h.id)),
  };
}

/** A number moved on by so many of the smallest steps a number of its size can take. Of the test alone. */
function hairs(x: number, n: number): number {
  const f = new Float64Array([x]);
  const bits = new BigInt64Array(f.buffer);
  bits[0] = bits[0]! + BigInt(x > 0 ? n : -n);
  return f[0]!;
}

/** The first of a number and its nearest neighbours that a rule holds of to the bit, or null. */
function toTheBit(near: number, holds: (x: number) => boolean): number | null {
  for (const n of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
    const x = hairs(near, n);
    if (holds(x)) return x;
  }
  return null;
}

/**
 * A card that takes a place for a way out only as the test says: never against its first try's marks, and
 * against a later try's only if `later`. `asked` says whether the way out was asked of the first try at all.
 */
function picky(card: LordCard, later: boolean): { card: LordCard; asked: () => boolean } {
  let first: number | null = null;
  return {
    card: {
      ...card,
      refuge: (c) => {
        const id = laid(c)[0]!.id;
        first ??= id;
        return later && id !== first;
      },
    },
    asked: () => first !== null,
  };
}

describe('baron.ts, B3 Mire Breath, the far round', () => {
  /** The rider still, the lord aimed along the first axis, and the far round's middle so far from the ring's. */
  function farAt(b: Bed, out: (ringR: number, r: number) => number, exact = false): void {
    const { c, heading } = b;
    const ring = c.fight.ring!;
    const r = named(heading, 'Tell', 'radius_L');
    const farL = keyed(heading, 'far_L');
    const want = out(ring.r, r);
    c.own.aim = 0;
    c.state.rider.vel = { x: 0, y: 0 };
    const x = toTheBit(ring.x + want - farL, (v) => !exact || dist(along({ x: v, y: ring.y }, 0, farL), ring) === want);
    expect(x, 'a place of the rider that sets the far round there to the bit').not.toBeNull();
    c.state.rider.pos = { x: x!, y: ring.y };
  }

  it('is not laid where it would lie over the wall by any part', () => {
    const b = bed('B3');
    farAt(b, (ringR, r) => ringR - r / 2);
    b.card.tell(b.c, b.strikeAt);
    expect(b.fresh().map((h) => h.own['part'])).toEqual(['near']);
  });

  it('is laid where it touches the wall from within, to the bit', () => {
    const b = bed('B3');
    farAt(b, (ringR, r) => ringR - r, true);
    b.card.tell(b.c, b.strikeAt);
    expect(b.fresh().map((h) => h.own['part'])).toEqual(['near', 'far']);
  });

  it('is taken off where the two rounds would leave the rider no way out', () => {
    // The way out is asked of the card's own tell. A tell of no length (the test's own) leaves him none.
    const far = (tellS: number | null): Hazard => {
      const b = bed('B3');
      b.c.own.plainTells = true;
      b.c.own.aim = 0;
      b.c.state.rider.vel = { x: 0, y: 0 };
      const card: LordCard = tellS === null ? b.card : { ...b.card, tellS };
      card.tell(b.c, b.strikeAt);
      const h = b.fresh().find((x) => x.own['part'] === 'far');
      expect(h, 'the far round, laid').toBeDefined();
      return h!;
    };
    expect(far(null).phase).toBe('tell');
    expect(far(0).phase).toBe('spent');
  });
});

describe('baron.ts, B4 Undertow Mooring', () => {
  const lane = (c: CardCtx, side: number): Hazard[] => laid(c).filter((h) => h.own['side'] === side);
  const piece = (hs: Hazard[], side: number, i: number): Hazard => hs.find((h) => h.own['side'] === side && h.own['piece'] === i)!;
  const piecesOf = (c: CardCtx): number => 1 + Math.max(...laid(c).map((h) => h.own['piece'] as number));
  const strideOf = (b: Bed): number => keyed(b.heading, 'pace_L') / keyed(b.heading, 'pace_s') / b.c.ctx.data.stepHz;
  const setTravel = (c: CardCtx, side: number, travel: number): void => {
    for (const h of lane(c, side)) h.own['travel'] = travel;
  };

  /** He stands at the ring's middle, aimed along the first axis. */
  function middle(c: CardCtx): void {
    const ring = c.fight.ring!;
    c.own.aim = 0;
    c.body.pos = { x: ring.x, y: ring.y };
    c.state.rider.pos = { x: ring.x, y: ring.y + ring.r / 2 };
    c.state.rider.vel = { x: 0, y: 0 };
  }

  /** He stands half way out to the wall, aimed aslant at it: a lane of his meets the wall. */
  function byWall(c: CardCtx): void {
    const ring = c.fight.ring!;
    c.own.aim = TURN / 8;
    c.body.pos = { x: ring.x + ring.r / 2, y: ring.y };
    c.state.rider.pos = { x: ring.x - ring.r / 2, y: ring.y };
    c.state.rider.vel = { x: 0, y: 0 };
  }

  it('a lane that meets the wall ends inside it, and no farther from it than a hair', () => {
    const b = bed('B4');
    byWall(b.c);
    b.card.tell(b.c, b.strikeAt);
    const ring = b.c.fight.ring!;
    const over = keyed(b.heading, 'over_L');
    const pieces = piecesOf(b.c);
    const cut = [-1, 1].filter((side) => (piece(laid(b.c), side, 0).own['travel'] as number) < over);
    expect(cut.length, 'lanes the wall cut').toBeGreaterThan(0);
    for (const side of cut) {
      const gap = ring.r - dist(endOf(piece(laid(b.c), side, pieces - 1)), ring);
      expect(gap, `side ${side}, the end inside the wall`).toBeGreaterThanOrEqual(0);
      // The hair is the test's own: the lane's length over two to the twentieth.
      expect(gap, `side ${side}, the end by the wall`).toBeLessThan(over / 2 ** 20);
    }
  });

  it('with his front foot past the wall still strikes for a tick', () => {
    const b = bed('B4');
    const ring = b.c.fight.ring!;
    b.c.own.aim = 0;
    b.c.body.pos = { x: ring.x + ring.r, y: ring.y };
    expect(b.card.tell(b.c, b.strikeAt)).toBe(1);
  });

  it('strikes for as long as its longer lane runs', () => {
    const b = bed('B4');
    byWall(b.c);
    const of = b.card.tell(b.c, b.strikeAt);
    const reach = [-1, 1].map((side) => piece(laid(b.c), side, 0).own['travel'] as number);
    const ticks = reach.map((r) => b.c.ctx.ticks(r / (keyed(b.heading, 'pace_L') / keyed(b.heading, 'pace_s'))));
    expect(ticks[0], 'the two lanes run unlike times').not.toBe(ticks[1]);
    expect(of).toBe(Math.max(...ticks));
  });

  /**
   * A mooring told from the middle, its left lane's length set so that a tick's front, or its back, stands
   * on a joint of two pieces to the bit: the tick, the joint (the piece that begins there) and the marks.
   */
  function onJoint(back: boolean, stretch = 1): { b: Bed; t: number; i: number; hs: Hazard[] } {
    const b = bed('B4');
    middle(b.c);
    const of = b.card.tell(b.c, b.strikeAt);
    const pieces = piecesOf(b.c);
    const stride = strideOf(b);
    const depth = named(b.heading, 'Strike', 'deep_L');
    for (let t = 0; t < of; t++) {
      const front = stride * (t + 1);
      const on = back ? front - depth : front;
      if (on <= 0) continue;
      for (let i = 1; i < pieces; i++) {
        const travel = toTheBit((on * pieces) / i, (x) => (x * i) / pieces === on);
        if (travel === null || travel < front) continue;
        setTravel(b.c, -1, travel * stretch);
        return { b, t, i, hs: lane(b.c, -1) };
      }
    }
    throw new Error('no tick of the strike stands on a joint to the bit');
  }
  /** A part in two to the thirtieth: the test's own hair of a length. */
  const HAIR = 2 ** -30;

  it('a piece does not hurt on the tick the front stands on its start', () => {
    const { b, t, i, hs } = onJoint(false);
    b.card.strike(b.c, t, 0);
    expect(piece(hs, -1, i).phase).toBe('tell');
  });

  it('a piece hurts to its end, its corner filled, on the tick the front stands on its end', () => {
    const on = onJoint(false);
    on.b.card.strike(on.b.c, on.t, 0);
    // The same with the lane a hair shorter: the front is past the piece's end.
    const past = onJoint(false, 1 - HAIR);
    past.b.card.strike(past.b.c, past.t, 0);
    expect(piece(on.hs, -1, on.i - 1).phase).toBe('live');
    expect(lengthOf(piece(on.hs, -1, on.i - 1))).toBeCloseTo(lengthOf(piece(past.hs, -1, past.i - 1)), 6);
  });

  it('a piece is spent on the tick the front\'s back stands on its end', () => {
    const { b, t, i, hs } = onJoint(true);
    b.card.strike(b.c, t, 0);
    expect(piece(hs, -1, i - 1).phase).toBe('spent');
  });

  it('a piece hurts from its start, its corner filled, on the tick the front\'s back stands on its start', () => {
    const on = onJoint(true);
    on.b.card.strike(on.b.c, on.t, 0);
    // The same with the lane a hair longer: the front's back is not yet at the piece's start.
    const before = onJoint(true, 1 + HAIR);
    before.b.card.strike(before.b.c, before.t, 0);
    expect(piece(on.hs, -1, on.i).phase).toBe('live');
    expect(lengthOf(piece(on.hs, -1, on.i))).toBeCloseTo(lengthOf(piece(before.hs, -1, before.i)), 6);
  });

  it('a lane is spent on the tick its front set out from its end, and the other goes on', () => {
    const b = bed('B4');
    middle(b.c);
    b.card.tell(b.c, b.strikeAt);
    const stride = strideOf(b);
    const k = 1;
    setTravel(b.c, -1, stride * (k + 1) - stride);
    b.card.strike(b.c, k, 0);
    expect(lane(b.c, -1)).toEqual([]);
    expect(lane(b.c, 1).some((h) => h.phase === 'live')).toBe(true);
  });

  it('on its last tick the front stands on the lane\'s end and not past it', () => {
    // The left lane's length set between two ticks' fronts, and so long that the front's back is in its last piece.
    const last = (at: (k: number, travel: number, stride: number) => number): Hazard => {
      const b = bed('B4');
      middle(b.c);
      b.card.tell(b.c, b.strikeAt);
      const pieces = piecesOf(b.c);
      const stride = strideOf(b);
      const k = Math.ceil((2 * pieces * named(b.heading, 'Strike', 'deep_L')) / stride);
      const travel = stride * (k + 1 / 2);
      setTravel(b.c, -1, travel);
      const hs = lane(b.c, -1);
      b.card.strike(b.c, at(k, travel, stride), 0);
      return piece(hs, -1, pieces - 1);
    };
    // The tick whose front is past the end, and a moment of the test's own whose front stands on it.
    const past = last((k) => k);
    const on = last((_k, travel, stride) => travel / stride - 1);
    expect(past.phase).toBe('live');
    expect(on.phase).toBe('live');
    expect(lengthOf(past)).toBeCloseTo(lengthOf(on), 6);
  });

  /** A mooring told from the middle by a picky card: the first try's marks leave no way out, the second's as `second` says. */
  function tried(second: boolean): Bed {
    const b = bed('B4');
    middle(b.c);
    const p = picky(b.card, second);
    p.card.tell(b.c, b.strikeAt);
    expect(p.asked(), 'the way out was asked of the first try').toBe(true);
    return b;
  }
  const told = (b: Bed): Array<{ side: unknown; piece: unknown; aim: number; length: number }> =>
    laid(b.c).map((h) => ({ side: h.own['side'], piece: h.own['piece'], aim: aimOf(h), length: lengthOf(h) }));
  const plain = (): Bed => {
    const b = bed('B4');
    middle(b.c);
    b.card.tell(b.c, b.strikeAt);
    return b;
  };

  it('takes its lanes mirrored where the first try leaves no way out, and the first try\'s marks are gone', () => {
    const first = told(plain());
    const b = tried(true);
    expect(told(b).length).toBe(first.length);
    // Mirrored: the left lane turns as the right one did.
    const end = first.length / 2 - 1;
    const turned = (rows: ReturnType<typeof told>, side: number): number => Math.abs(rows.find((r) => r.side === side && r.piece === end)!.aim);
    expect(turned(first, -1)).not.toBeCloseTo(turned(first, 1), 6);
    expect(turned(told(b), -1)).toBeCloseTo(turned(first, 1), 9);
    expect(turned(told(b), 1)).toBeCloseTo(turned(first, -1), 9);
  });

  it('a mirrored mooring strikes down the lanes it told', () => {
    const b = tried(true);
    const before = laid(b.c).map((h) => ({ h, aim: aimOf(h) }));
    b.card.strike(b.c, 0, 0);
    const live = before.filter((x) => x.h.phase === 'live');
    expect(live.length).toBeGreaterThan(0);
    for (const x of live) expect(aimOf(x.h), `side ${x.h.own['side']} piece ${x.h.own['piece']}`).toBeCloseTo(x.aim, 9);
  });

  it('where neither try leaves a way out it lays the first again, and that alone', () => {
    expect(told(tried(false))).toEqual(told(plain()));
  });
});

describe('baron.ts, B5 The Toll Returns', () => {
  it('takes the second nearest causeway for its notch where the nearest leaves no way out', () => {
    const b = bed('B5');
    const p = picky(b.card, true);
    p.card.tell(b.c, b.strikeAt);
    expect(p.asked()).toBe(true);
    expect(b.c.own.mem['notch']).toBe(causewayAxes(b.c)[1]);
    expect(laid(b.c).length).toBe(1);
  });

  it('where no causeway leaves a way out it lays the nearest again, and that mark alone', () => {
    const b = bed('B5');
    const p = picky(b.card, false);
    p.card.tell(b.c, b.strikeAt);
    expect(p.asked()).toBe(true);
    expect(b.c.own.mem['notch']).toBe(causewayAxes(b.c)[0]);
    expect(laid(b.c).length).toBe(1);
  });

  it('its refuge begins on the stated distance from the ring\'s middle, to the bit', () => {
    const b = bed('B5');
    const ring = b.c.fight.ring!;
    const from = named(b.heading, 'When', 'from_L');
    const x = toTheBit(ring.x + from, (v) => dist({ x: v, y: ring.y }, ring) === from);
    expect(x).not.toBeNull();
    expect(b.card.refuge!(b.c, { x: x!, y: ring.y })).toBe(true);
  });

  /** The ring the mark is drawn on, as the strike left it. */
  const drawn = (b: Bed): { rInner: number; rOuter: number } => laid(b.c)[0]!.shape as unknown as { rInner: number; rOuter: number };

  it('a return of no length (a strike that ends as the return begins, the test\'s own) stands at the middle at once', () => {
    const b = bed('B5');
    b.card.tell(b.c, b.strikeAt);
    const backAt = b.c.ctx.ticks(keyed(b.heading, 'backAt_s'));
    b.card.strike(b.c, backAt, backAt);
    expect(drawn(b).rInner).toBe(0);
    expect(drawn(b).rOuter).toBeCloseTo(Math.min(named(b.heading, 'Strike', 'radius_L'), named(b.heading, 'Strike', 'deep_L')));
  });

  it('a tick past the return\'s end (the test\'s own) the front is held at the middle, no nearer than nought', () => {
    const b = bed('B5');
    const of = b.card.tell(b.c, b.strikeAt);
    b.card.strike(b.c, of, of);
    expect(drawn(b).rInner).toBe(0);
  });
});

describe('baron.ts, B6 The Empty Basin', () => {
  const stemAim = (b: Bed): number => aimOf(laid(b.c).find((h) => h.own['part'] === 'stem')!);
  const off = (a: number, to: number): number => Math.abs(wrap(a - to));

  it('takes the second nearest causeway for its stem where the nearest leaves no way out', () => {
    const b = bed('B6');
    const p = picky(b.card, true);
    p.card.tell(b.c, b.strikeAt);
    expect(p.asked()).toBe(true);
    expect(off(stemAim(b), causewayAxes(b.c)[1]!)).toBeLessThan(1e-9);
    expect(laid(b.c).map((h) => h.own['part'])).toEqual(['stem', 'back', 'forth']);
  });

  it('where no causeway leaves a way out it lays the nearest again, and those three marks alone', () => {
    const b = bed('B6');
    const p = picky(b.card, false);
    p.card.tell(b.c, b.strikeAt);
    expect(p.asked()).toBe(true);
    expect(off(stemAim(b), causewayAxes(b.c)[0]!)).toBeLessThan(1e-9);
    expect(laid(b.c).map((h) => h.own['part'])).toEqual(['stem', 'back', 'forth']);
  });

  it('"Clip at the rim": in a ring too small for it (the test\'s own, half the stem\'s length) no lane passes the wall', () => {
    const b = bed('B6');
    const ring = b.c.fight.ring!;
    ring.r = keyed(b.heading, 'stemLong_L') / 2;
    b.card.tell(b.c, b.strikeAt);
    expect(laid(b.c).map((h) => h.own['part'])).toEqual(['stem', 'back', 'forth']);
    for (const h of laid(b.c)) {
      const { x, y, hx, hy } = box(h);
      for (const end of [{ x: x + hx, y: y + hy }, { x: x - hx, y: y - hy }]) {
        expect(dist(end, ring), `the ${h.own['part']}`).toBeLessThanOrEqual(ring.r + 1e-9);
      }
    }
  });
});

describe('baron.ts, B1', () => {
  it('is ready with the rider on its stated range from him, to the bit', () => {
    const b = bed('B1');
    const ring = b.c.fight.ring!;
    const within = named(b.heading, 'When', 'within_L');
    b.c.body.pos = { x: ring.x, y: ring.y };
    const x = toTheBit(ring.x + within, (v) => dist({ x: v, y: ring.y }, b.c.body.pos) === within);
    expect(x).not.toBeNull();
    b.c.state.rider.pos = { x: x!, y: ring.y };
    expect(b.card.ready(b.c)).toBe(true);
  });
});
