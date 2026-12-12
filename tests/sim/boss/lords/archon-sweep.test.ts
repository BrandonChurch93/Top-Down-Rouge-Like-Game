// THE DAWN ARCHON'S CARDS AT THEIR EDGES, SECOND LOT (the lead's ld9: "in a scratch copy change one rule line at
// a time, see whether a test goes red, and write tests for the changes that stood"). Each clause here holds one
// line of src/sim/boss/lords/archon.ts that stood changed with the whole folder green.
//
// The fight is the stub rider's of LA8.10 (helpers.ts, lordFixture); a card is asked by hand in a phase, as
// archon-edges.test.ts asks it. A clause named "by hand" holds a state the game may never reach: the line is
// held all the same, since the card's own words name the guard. No number of the game is typed: each is read
// from the plan's own line (plan-lords.ts) or from the data's kit.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BoxShape, Hazard, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { followedBy } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { along, dist, gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { NEAR, at, enter, events, hazards, inside, kit, lordFixture, rideTo, toPhase, view } from './helpers';
import type { LordFixture } from './helpers';
import { take, takeWords } from './plan-lords';

/**
 * The search for a legal placement (late.ts, firstLegal) with the test's hand on it: the real search unless a
 * clause pins the try it names. A pin holds which of a card's layouts is laid, so that a clause can stand the
 * rider where that layout's own guard is the one that speaks.
 */
const tries = vi.hoisted(() => ({ pin: undefined as number | undefined }));
vi.mock('../../../../src/sim/boss/lords/late', async (orig) => {
  const real = await orig<typeof import('../../../../src/sim/boss/lords/late')>();
  return {
    ...real,
    firstLegal: (...args: Parameters<typeof real.firstLegal>): number => tries.pin ?? real.firstLegal(...args),
  };
});

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). A limit of the
 * clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const R1 = 'R1. Justiciar Point, The Dawn Archon';
const R4 = 'R4. Marble Sentence, The Dawn Archon';
const R7 = 'R7. Hinge Line, The Dawn Archon';
const R8 = 'R8. A Terrace Apart, The Dawn Archon';
const LAND = 8;
const QUARTER = Math.PI / 2;
/**
 * A turn far under any a player can see and far over the rounding of an angle's last digit: of the test. Two
 * ways that differ by it are as near as each other.
 */
const HAIR = NEAR ** 4;
/** The phases as the plan writes them. */
const ROMAN = ['', 'I', 'II', 'III'];

const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const gate = (f: LordFixture): number => view(f).gate;
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
const steps = (f: LordFixture): number => events(f, 'bossBeat').filter((e) => e.moment === 'lordSteps').length;

/** A card asked by hand in a phase of the stub rider's fight, as archon-edges.test.ts has it (hand). */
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
      rideTo(f, p);
      c.own.aim = aim ?? bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}

beforeEach(() => {
  tries.pin = undefined;
});

describe('R1 Justiciar Point: the step that is none', () => {
  const [, , tellS] = take(R1, 'Tell', '^NUM L wide Bolt line to NUM L, NUM s\\.');
  /** How far inside the wall his body stands and how deep the rider's body lies in his, as shares: of the test. */
  const DEEP_SHARE = 2;

  it('with the rider\'s body inside his own at the lock he takes no step, forward or back: he stands where he stood through the strike and says no step ("never crosses it", l.664; the step is from nothing up)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const card = c.lord.cards['R1']!;
    const start = { x: ring.x, y: ring.y };
    c.body.pos = { ...start };
    c.body.prev = { ...start };
    const aim = gate(f) + QUARTER / 2;
    // The rider's middle nearer his than the two bodies' radii together: the room between them is under nothing.
    const rider = at(start, aim, (c.body.radius + c.kit.riderBodyR) / DEEP_SHARE);
    expect(away(rider, start) - (c.body.radius + c.kit.riderBodyR)).toBeLessThan(-NEAR);
    const of = ask(card, rider, f.ctx.ticks(tellS!), aim);
    const before = steps(f);
    for (let t = 0; t < of; t++) {
      card.strike(c, t, of);
      expect(away(c.body.pos, start), `tick ${t}`).toBeLessThan(NEAR);
    }
    expect(steps(f) - before).toBe(0);
  });

  it('by hand, a body that stands beyond the wall\'s inner line at the strike is set back on it in the strike\'s first tick, as every run of a lord\'s body is held in the ring', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const card = c.lord.cards['R1']!;
    const inner = ring.r - c.body.radius;
    const way = gate(f) + QUARTER / 2;
    // Beyond the inner line by half his own radius, his aim straight out: no step is left him.
    const start = at(ring, way, inner + c.body.radius / 2);
    c.body.pos = { ...start };
    c.body.prev = { ...start };
    const rider = at(ring, way, inner + c.body.radius + c.body.radius + c.kit.riderBodyR + c.kit.riderBodyR);
    const of = ask(card, rider, f.ctx.ticks(tellS!), way);
    expect(dist(c.body.pos, ring)).toBeGreaterThan(inner + NEAR);
    card.strike(c, 0, of);
    expect(away(c.body.pos, at(ring, way, inner))).toBeLessThan(NEAR);
  });
});

describe('R4 Marble Sentence: a ring too small for the board, by hand', () => {
  const [side] = take(R4, 'When', '^Any range, Phase II only\\. Lock four adjacent NUM L square slabs');
  const [, , tellS] = take(R1, 'Tell', '^NUM L wide Bolt line to NUM L, NUM s\\.');
  /** The middle of the slabs laid: four squares about one point, so the mean of their middles is that point. */
  const middle = (marks: Hazard[]): Vec => {
    const boxes = marks.map((h) => h.shape as BoxShape);
    return { x: boxes.reduce((s, b) => s + b.x, 0) / boxes.length, y: boxes.reduce((s, b) => s + b.y, 0) / boxes.length };
  };

  // Each layout with the rider on the bearing of one of ITS corners: the gate-aligned board's corners lie half a
  // quarter off the gate line, the turned board's on it.
  for (const [layout, off, name] of [[0, QUARTER / 2, 'the gate-aligned board'], [1, 0, 'the board turned half a quarter']] as const) {
    it(`by hand, ${name} in a ring smaller than a slab: no corner can be kept inside the wall, so the board is pulled all the way in and stands about the ring's middle, at a place that is a place`, () => {
      const { f, c, ask } = hand(ROMAN.indexOf('II'));
      const ring = ringOf(f);
      const card = c.lord.cards['R4']!;
      // A ring of half a slab's side: every corner of the board lies outside it wherever the board stands.
      ring.r = side! / 2;
      expect(ring.r).toBeLessThan(side! - NEAR);
      tries.pin = layout;
      const rider = at(ring, gate(f) + off, ring.r / 2);
      ask(card, rider, f.ctx.ticks(tellS!));
      const mid = middle(hazards(f));
      expect(Number.isFinite(mid.x) && Number.isFinite(mid.y)).toBe(true);
      expect(away(mid, ring)).toBeLessThan(NEAR);
    });
  }
});

describe('R7 Hinge Line: the tie by a hair, the rim, the legal cardinal', () => {
  const [wide, long] = take(R7, 'When', 'lock a NUM L wide, NUM L line along the nearest legal cardinal');
  const [tellS] = take(R7, 'Tell', '^NUM s\\.');
  const [, , depth, paceL, paceS] = take(R7, 'Strike', '^Up to NUM s, Hit\\. At NUM s heel breaks the seam; a NUM L deep front runs at NUM L per NUM s');
  const [inlayR] = take(R8, 'When', '^Any range, III\\. From the inlay lock two opposing NUM-degree sectors from radius NUM to NUM L').slice(1);
  /** The gate's own hinge, by the source's reckoning of a point. */
  const gateHinge = (f: LordFixture): Vec => along(ringOf(f), gateAngle(), inlayR!);
  /** The one line laid. */
  const line = (f: LordFixture): Hazard => {
    expect(hazards(f)).toHaveLength(1);
    return hazards(f)[0]!;
  };
  /** True when the line laid runs from a point along a way, a length and no farther. */
  function runs(f: LordFixture, from: Vec, way: number, length: number, what: string): void {
    const h = line(f);
    expect(inside(h.shape, at(from, way, length - NEAR)), what).toBe(true);
    expect(inside(h.shape, at(from, way, length + NEAR)), what).toBe(false);
    expect(inside(h.shape, at(from, way, -NEAR)), what).toBe(false);
  }

  it('two cardinals as near the way to the rider as each other to within a hair are a tie all the same: the gate\'s way, then the first met going clockwise, though the other is the nearer by that hair ("a tie to the gate\'s way, then clockwise", the reading archon.ts names at l.730)', () => {
    // Each tie by the quarter turns from the gate's way of the two cardinals it lies between, the one that wins,
    // and the side the rider leans to by a hair: toward the one that loses.
    const ties: [number, number, 1 | -1][] = [[0, 0, 1], [1, 1, 1], [2, 2, 1], [3, 0, -1]];
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards['R7']!;
    const hinge = gateHinge(f);
    for (const [between, wins, lean] of ties) {
      const p = at(hinge, gate(f) + between * QUARTER + QUARTER / 2 + lean * HAIR, inlayR! / 4);
      ask(card, p, f.ctx.ticks(tellS!));
      expect(c.own.way, `tie ${between}`).not.toBeNull();
      runs(f, hinge, gate(f) + wins * QUARTER, long!, `tie ${between}`);
    }
  });

  it('by hand, in a ring whose wall cuts the line: the line is laid to the wall and no farther, its time is the front\'s pace over that shorter way, and the front ends on the wall in the strike\'s last tick ("Clip at rim", "At a rim stop, end on arrival without slowing", l.730)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const card = c.lord.cards['R7']!;
    // A wall half the line's length beyond the inlay's circle: the gate's hinge has half a line of room outward.
    const room = long! / 2;
    ring.r = inlayR! + room;
    const hinge = gateHinge(f);
    const out = gate(f);
    tries.pin = 0;
    const of = ask(card, at(hinge, out, room / 2), f.ctx.ticks(tellS!));
    expect(Math.abs(away(hinge, { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }))).toBeLessThan(NEAR);
    runs(f, hinge, out, room, 'the line told');
    expect(of).toBe(f.ctx.ticks((room * paceS!) / paceL!));
    expect(of).toBeLessThan(f.ctx.ticks(paceS!));
    for (let t = 0; t < of; t++) card.strike(c, t, of);
    // The front after its last tick: its deep head against the wall, nothing of it beyond.
    const h = line(f);
    expect(depth!).toBeLessThan(room - NEAR);
    expect(inside(h.shape, at(hinge, out, room - NEAR))).toBe(true);
    expect(inside(h.shape, at(hinge, out, room + NEAR))).toBe(false);
    expect(inside(h.shape, at(hinge, out, room - depth! - NEAR))).toBe(false);
  });

  it('by hand, a hinge beyond the wall: the line is cut to nothing, and its strike still takes one tick, in which nothing is laid at a place that is no place', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const card = c.lord.cards['R7']!;
    ring.r = inlayR! / 2;
    const hinge = gateHinge(f);
    const out = gate(f);
    tries.pin = 0;
    const of = ask(card, at(hinge, out, wide!), f.ctx.ticks(tellS!));
    expect(c.own.mem['length']).toBe(0);
    expect(of).toBe(1);
    card.strike(c, 0, of);
    const box = line(f).shape as BoxShape;
    for (const n of [box.x, box.y, box.hx, box.hy, box.w]) expect(Number.isFinite(n)).toBe(true);
  });

  it('at a tell too short to ride out of the nearest cardinal\'s line the line runs along the next cardinal that leaves the rider room, and not over him ("along the nearest legal cardinal", l.730; "Try the card\'s legal placement, then mirror and nearest legal rotation", l.30)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards['R7']!;
    const hinge = gateHinge(f);
    const out = gate(f);
    // Outward of the gate's hinge on the gate line: on the middle of the nearest cardinal's line, and clear of
    // the line across it by the gap a mark must keep and the room a way out takes.
    const p = at(hinge, out, wide! / 2 + kit(f).safeGapL + kit(f).wayOutClearL);
    expect(away(p, hinge)).toBeLessThan(long! - NEAR);
    ask(card, p, f.ctx.ticks(tellS!));
    expect(c.own.way, 'the whole tell').not.toBeNull();
    runs(f, hinge, out, long!, 'the whole tell');
    expect(inside(line(f).shape, p)).toBe(true);
    // A tell of the reach margin alone: no ride at all.
    ask(card, p, f.ctx.ticks(kit(f).reachMarginS));
    expect(c.own.way, 'no ride').not.toBeNull();
    expect(inside(line(f).shape, p)).toBe(false);
    // Of the two cardinals across, as near as each other, the first met going clockwise from the gate's way.
    runs(f, hinge, out + QUARTER, long!, 'no ride');
  });
});

describe('R8 A Terrace Apart with another card than its follow-up after it, by hand', () => {
  const [tellS] = take(R8, 'Tell', '^Two opposed, hollow-centered Cone sectors, NUM s\\.');
  const [followUp] = takeWords(R8, 'Strike', 'The dotted sector stays live for another [0-9.]+ s if followed by (\\w+)');
  /** The slots tried: of the test, more than a loop is long. */
  const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7];

  it('keeps no sector past its strike: the dotted sector lingers for the named follow-up alone ("stays live for another ... if followed by R7", l.741), and with that card after it the one dotted sector is kept', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R8']!;
    const p = at(ringOf(f), gate(f) + QUARTER / 2, ringOf(f).r / 2);
    for (const follows of [false, true]) {
      const slot = SLOTS.find((s) => { c.own.slot = s; return (followedBy(c) === followUp) === follows; });
      expect(slot, `a slot ${follows ? 'the follow-up' : 'another card'} follows`).toBeDefined();
      c.own.slot = slot!;
      const of = ask(card, p, f.ctx.ticks(tellS!));
      expect(hazards(f).filter((h) => h.own['dotted'] === true), 'one dotted sector is laid').toHaveLength(1);
      for (let t = 0; t < of; t++) card.strike(c, t, of);
      expect(c.own.held.length, follows ? 'kept for the follow-up' : 'kept for another card').toBe(follows ? 1 : 0);
    }
  });
});
