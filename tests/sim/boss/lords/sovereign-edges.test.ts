// THE EDGES OF THE WINTER SOVEREIGN'S CARDS (src/sim/boss/lords/sovereign.ts), held after a sweep of the file
// (Dec 11, 2026, 4:08 PM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see whether a test
// goes red, and write tests for the changes that stood"). 141 lines were changed one at a time; under 53 of
// them the whole of tests/sim/boss/lords stayed green. 49 are held now, each by a clause that goes red under
// it, in three files: this one, sovereign-tries.test.ts (the tries a card shows the search for a legal
// placement) and sovereign-lean.test.ts (F1 with its two edges uneven).
// 4 change nothing a state of the game can show, and no test holds them:
//   the outer edge of F3's sign, "the wall or the rim, whichever is wider": the sign is drawn only while the
//     wall stands on the rim or outside it;
//   a ridge of F5 whose reach is under nought: the way to the wall is never under nought;
//   a bank of F6 of no width, on either side: the gate lies no farther from the arc's middle than half its
//     own width, and by the data's arc and gap a bank is left on each side of it.
// The cards are the Sovereign's own, taken from his lord, and their tells, strikes and ends, and his own
// tending of the wall, are called by hand on him in his ring. The places, the ticks and the hairs are the
// test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { laid, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { byName } from '../../../../src/sim/boss/lords/by-name';
import { TURN, along, bearing, dist, rad, wrap } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { SOVEREIGN_LAND } from '../../../../src/sim/boss/lords/sovereign';
import { enter, events, lordFixture } from './helpers';
import type { LordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The width of the arithmetic, as a share: of the test alone, no measure of the game. */
const HAIR = 2 ** -30;
/** A bearing of the test's own, on no axis of the plan. */
const ASLANT = TURN / 7;

interface Bed { f: LordFixture; c: CardCtx; card: LordCard; heading: string; strikeAt: number; fresh: () => Hazard[]; moments: () => string[] }

/**
 * The Winter Sovereign in his ring with no mark standing (the marks of the tell he came in on are spent, the
 * frame's own way), a card of his by its code, a tick a tell of his fallback's length would strike on, and
 * the marks laid since, spent or not.
 */
function bed(code: string): Bed {
  const f = lordFixture({ land: SOVEREIGN_LAND });
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  for (const h of laid(c)) spend(c, h);
  const old = new Set(f.state.hazards.map((h) => h.id));
  const said = events(f, 'bossBeat').length;
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  return {
    f,
    c,
    card: c.lord.cards[code]!,
    heading: c.lord.section.cardHeading[code]!,
    strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz),
    fresh: () => f.state.hazards.filter((h) => !old.has(h.id)),
    moments: () => events(f, 'bossBeat').slice(said).map((e) => e.moment),
  };
}

const put = (at: Vec, to: Vec): void => { at.x = to.x; at.y = to.y; };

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

/** The disks among a card's fresh marks, as their middles. */
const disks = (b: Bed): Vec[] => b.fresh().flatMap((h) => (h.shape.kind === 'circle' ? [{ x: h.shape.x, y: h.shape.y }] : []));

/** The bearing a beam lies along: from its near end to its far end. */
function lies(h: Hazard): number {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error('the beam is no capsule');
  return bearing({ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 });
}

describe('F1 Boreal Sweep, the ends of its strike', () => {
  it('a strike of one tick alone lays the beam on the far edge', () => {
    const b = bed('F1');
    b.c.own.aim = ASLANT;
    b.card.tell(b.c, b.strikeAt);
    const h = b.fresh()[0]!;
    b.card.strike(b.c, 0, 1);
    expect(Math.abs(wrap(lies(h) - (ASLANT + rad(byName(b.heading, 'right_deg'))))), 'the beam, off the far edge').toBeLessThan(HAIR);
  });

  it('a tick past the last of the strike leaves the beam on the far edge and turns it no further', () => {
    const b = bed('F1');
    b.c.own.aim = ASLANT;
    const of = b.card.tell(b.c, b.strikeAt);
    const h = b.fresh()[0]!;
    b.card.strike(b.c, of - 1, of);
    const last = lies(h);
    expect(Math.abs(wrap(last - (ASLANT + rad(byName(b.heading, 'right_deg'))))), 'the last tick, off the far edge').toBeLessThan(HAIR);
    b.card.strike(b.c, of, of);
    expect(lies(h), 'a tick past the last').toBe(last);
    b.card.strike(b.c, of * 2, of);
    expect(lies(h), 'long past the last').toBe(last);
  });
});

describe('F2 Needles in the Snow, a point on the wall itself', () => {
  it('the rider on the wall to the bit is outside no wall: his own ring is laid', () => {
    const b = bed('F2');
    const ring = b.c.fight.ring!;
    const rider = b.c.state.rider.pos;
    const x = toTheBit(ring.x + ring.r, (v) => dist({ x: v, y: ring.y }, ring) === ring.r);
    expect(x, 'a place on the wall to the bit').not.toBeNull();
    put(rider, { x: x!, y: ring.y });
    b.c.state.rider.steer = { x: 0, y: 0 };
    b.c.own.aim = 0;
    b.card.tell(b.c, b.strikeAt);
    expect(disks(b).filter((p) => p.x === rider.x && p.y === rider.y), 'the ring on the rider').toHaveLength(1);
  });
});

describe('F3 Glacier Draws In, its tell, its strike and its end by hand', () => {
  const rimOf = (b: Bed): number => byName(b.heading, 'rim_L');
  const signs = (b: Bed) => b.c.own.props.filter((p) => p.card === 'F3');

  it('"One shrink only": a wall that stands on the rim to the bit is warned of nothing', () => {
    const b = bed('F3');
    const ring = b.c.fight.ring!;
    ring.r = rimOf(b);
    b.card.tell(b.c, b.strikeAt);
    expect(signs(b), 'the signs of a rim to come').toHaveLength(0);
    expect(ring.next, 'the rim to come').toBeUndefined();
    expect(b.moments(), 'the moments said').toEqual([]);
  });

  it('the sign of the rim to come is laid from the tick of the tell to the strike\'s last tick', () => {
    const b = bed('F3');
    const ring = b.c.fight.ring!;
    expect(ring.r, 'the wall he came in on').toBeGreaterThan(rimOf(b));
    const of = b.card.tell(b.c, b.strikeAt);
    expect(signs(b), 'the signs of a rim to come').toHaveLength(1);
    expect(signs(b)[0]).toMatchObject({ kind: 'rim', from: b.f.state.clock.tick, until: b.strikeAt + of, solid: false });
    expect(ring.next, 'the rim to come').toEqual({ r: rimOf(b), from: b.strikeAt });
    expect(b.moments(), 'the moments said').toEqual(['rimWarned']);
  });

  it('a wall that stands on the warned rim already rises no more: the strike\'s first tick says nothing', () => {
    const b = bed('F3');
    const ring = b.c.fight.ring!;
    b.card.tell(b.c, b.strikeAt);
    ring.r = rimOf(b);
    ring.next!.at = b.f.state.clock.tick;
    b.card.strike(b.c, 0, 1);
    expect(b.moments(), 'the moments said').toEqual(['rimWarned']);
    expect(events(b.f, 'ringChanged'), 'the wall told a second time').toHaveLength(0);
  });

  it('the strike keeps its own sign for as long as his step stands, and touches no sign of another card', () => {
    const b = bed('F3');
    const of = b.card.tell(b.c, b.strikeAt);
    const other = { card: 'another', kind: 'rim' as const, shape: { kind: 'circle' as const, x: 1, y: 2, r: 3 }, from: b.f.state.clock.tick, until: b.strikeAt, solid: false };
    b.c.own.props.push(other);
    const stands = b.strikeAt + of * 3;
    b.c.own.until = stands;
    b.card.strike(b.c, 0, of);
    expect(signs(b)[0]!.until, 'its own sign').toBe(stands);
    expect(b.c.own.props.find((p) => p.card === 'another'), 'the sign of another card').toEqual({ ...other, shape: { kind: 'circle', x: 1, y: 2, r: 3 }, until: b.strikeAt });
  });

  it('"Only the new non-damaging rim remains": the card\'s end leaves the wall on the rim, wherever it stood, and him inside it', () => {
    const b = bed('F3');
    const ring = b.c.fight.ring!;
    b.card.tell(b.c, b.strikeAt);
    expect(ring.r, 'the wall before the end').toBeGreaterThan(rimOf(b));
    // He stands by the old wall, outside the rim to come.
    put(b.c.body.pos, along(ring, ASLANT, ring.r - b.c.body.radius));
    b.card.after!(b.c);
    expect(ring.r, 'the wall after the end').toBe(rimOf(b));
    expect(Math.abs(dist(b.c.body.pos, ring) + b.c.body.radius - rimOf(b)), 'his body, against the new wall from inside').toBeLessThan(HAIR);
    expect(Math.abs(wrap(bearing(ring, b.c.body.pos) - ASLANT)), 'his body, on the bearing it stood on').toBeLessThan(HAIR);
    expect(signs(b), 'the signs of a rim to come').toHaveLength(0);
    expect(ring.next, 'the rim to come').toBeUndefined();
  });
});

describe('the Sovereign\'s own tending of the wall, by hand', () => {
  const rimOf = (b: Bed): number => byName(b.c.lord.section.cardHeading['F3']!, 'rim_L');
  /** The phase F3 opens, from 1, as his section's order names it. */
  const rimPhase = (b: Bed): number => b.c.lord.section.entry.indexOf('F3') + 1;

  it('F3 cut short: in its own phase, under the tell of another card, the wall comes in all the same and is told', () => {
    const b = bed('F4');
    const ring = b.c.fight.ring!;
    const tick = b.f.state.clock.tick;
    expect(ring.r, 'the wall he came in on').toBeGreaterThan(rimOf(b));
    put(b.c.state.rider.pos, ring);
    b.c.own.phase = rimPhase(b);
    b.c.own.card = 'F4';
    b.c.own.step = 'tell';
    b.c.lord.tend!(b.c);
    expect(ring.r, 'the wall').toBe(rimOf(b));
    expect(ring.next, 'the rim to come').toEqual({ r: rimOf(b), from: tick, at: tick });
    expect(b.moments(), 'the moments said').toEqual(['rimRises']);
    expect(events(b.f, 'ringChanged'), 'the wall told').toHaveLength(1);
  });

  it('a warned rim the wall has stood on stands to the end of F3 itself, and is taken off under any other card', () => {
    for (const card of ['F3', 'F4']) {
      const b = bed(card);
      const ring = b.c.fight.ring!;
      const tick = b.f.state.clock.tick;
      ring.r = rimOf(b);
      ring.next = { r: rimOf(b), from: tick, at: tick };
      b.c.own.phase = rimPhase(b);
      b.c.own.card = card;
      b.c.own.step = 'strike';
      b.c.own.from = tick;
      b.c.own.strikeTicks = 2;
      b.c.lord.tend!(b.c);
      if (card === 'F3') expect(ring.next, 'under F3: the rim to come').toEqual({ r: rimOf(b), from: tick, at: tick });
      else expect(ring.next, `under ${card}: the rim to come`).toBeUndefined();
    }
  });

  it('with no wait of F3 to show, his tending leaves the body as another hand set it: not made a target again', () => {
    const b = bed('F4');
    b.c.own.card = 'F4';
    b.c.own.step = 'recovery';
    b.c.own.shielded = false;
    b.c.body.targetable = false;
    b.c.lord.tend!(b.c);
    expect(b.c.body.targetable, 'the body, a target').toBe(false);
    expect(b.c.own.shielded, 'his shield for a card').toBe(false);
  });
});

describe('the Sovereign\'s own tending of the wall, tick by tick, by hand', () => {
  const rimOf = (b: Bed): number => byName(b.c.lord.section.cardHeading['F3']!, 'rim_L');
  /** The phase F3 opens, from 1, by the plan's order as his section reads it. */
  const rimPhase = (b: Bed): number => b.c.lord.section.entry.indexOf('F3') + 1;
  /** He is past F3's phase entry with the wall still wide: another card of his in its tell, the rider on the middle. */
  const cutShort = (b: Bed): void => {
    const ring = b.c.fight.ring!;
    expect(ring.r, 'the wall he came in on').toBeGreaterThan(rimOf(b));
    b.c.own.phase = rimPhase(b);
    b.c.own.card = 'F4';
    b.c.own.step = 'tell';
    put(b.c.state.rider.pos, ring);
  };

  it('in F3\'s own phase, under another card than F3, the wall comes in with no card, and he is kept inside it', () => {
    const b = bed('F4');
    const ring = b.c.fight.ring!;
    cutShort(b);
    put(b.c.body.pos, along(ring, ASLANT, ring.r - b.c.body.radius));
    b.c.lord.tend!(b.c);
    expect(ring.r, 'the wall').toBe(rimOf(b));
    expect(ring.next, 'the rim to come').toEqual({ r: rimOf(b), from: b.f.state.clock.tick, at: b.f.state.clock.tick });
    expect(b.moments(), 'the moments said').toEqual(['rimRises']);
    expect(Math.abs(dist(b.c.body.pos, ring) + b.c.body.radius - rimOf(b)), 'his body, against the new wall from inside').toBeLessThan(HAIR);
  });

  it('a wall that rose on this very tick is not said to rise again, on the tick or after it', () => {
    const b = bed('F4');
    const ring = b.c.fight.ring!;
    cutShort(b);
    // The rider stands by the old wall, so the wall cannot come in to the rim yet.
    put(b.c.state.rider.pos, along(ring, ASLANT, ring.r - b.c.kit.riderBodyR));
    b.c.lord.tend!(b.c);
    expect(ring.r, 'the wall, still outside the rim').toBeGreaterThan(rimOf(b));
    const rose = b.f.state.clock.tick;
    expect(ring.next, 'the rim to come').toEqual({ r: rimOf(b), from: rose });
    b.c.lord.tend!(b.c);
    b.f.state.clock.tick += 1;
    b.c.lord.tend!(b.c);
    expect(b.moments(), 'the moments said').toEqual(['rimRises']);
    expect(ring.next, 'the rim to come').toEqual({ r: rimOf(b), from: rose });
  });

  it('once he is dying the wall comes in no more', () => {
    const b = bed('F4');
    const ring = b.c.fight.ring!;
    cutShort(b);
    b.c.own.step = 'dying';
    const was = ring.r;
    b.c.lord.tend!(b.c);
    expect(ring.r, 'the wall').toBe(was);
    expect(ring.next, 'the rim to come').toBeUndefined();
    expect(b.moments(), 'the moments said').toEqual([]);
  });

  it('while F3 is under way a rim the wall stands on already is left to the card\'s own end', () => {
    const b = bed('F3');
    const ring = b.c.fight.ring!;
    const tick = b.f.state.clock.tick;
    b.c.own.phase = rimPhase(b);
    b.c.own.card = 'F3';
    b.c.own.step = 'strike';
    b.c.own.from = tick;
    b.c.own.strikeTicks = tick + 2;
    ring.r = rimOf(b);
    ring.next = { r: rimOf(b), from: tick, at: tick };
    b.c.lord.tend!(b.c);
    expect(ring.next, 'the rim to come').toEqual({ r: rimOf(b), from: tick, at: tick });
    // And under another card it is taken off.
    b.c.own.card = 'F4';
    b.c.lord.tend!(b.c);
    expect(ring.next, 'the rim to come, under another card').toBeUndefined();
  });

  it('with no wait begun and none ended he does not touch whether his body can be aimed at', () => {
    const b = bed('F4');
    b.c.own.card = 'F4';
    b.c.own.step = 'tell';
    b.c.own.shielded = false;
    b.c.body.targetable = false;
    b.c.lord.tend!(b.c);
    expect(b.c.body.targetable, 'his body, as another hand left it').toBe(false);
  });
});
