// The Dawn Archon's cards (game-plan/ENEMIES-lords.md l.662 to l.748): the places archon-cards.test.ts leaves
// untried. Found by changing src/sim/boss/lords/archon.ts a sign at a time (work/reports/land-8.md, PIECE 8):
// that file asks the fixed axes a little off every tie and never on one, lets the rider stand on the near
// side of an axis where the room to answer is short, never lets the ring's wall be what stops R1's step, and
// keeps the game's own ride speed, at which R6's handover is the plan's and never the longer side-step. Here:
//   1. R1: the step the wall stops, by a second reckoning of the test's own, and the way the step goes;
//   2. R2: a place exactly the named distance from the middle;
//   3. the fixed axes at their ties (R6): two axes exactly as near the rider's bearing;
//   4. R6 and R8 at a tell that leaves no ride: the pair is never laid over the rider, on either end of the axis;
//   5. R6 with a slower ride, by the test's hand: the handover is the side-step and the read margin;
//   6. R7: the hinges at their ties, the rider exactly on a hinge, the cardinals at their ties;
//   7. R8: the rider exactly on the hollow's edge.
//
// What a test expects is the plan's own line (plan-lords.ts) or a setting; where the plan is silent it holds
// the reading archon.ts names in its own comments, and says so. The helpers are the ways of
// archon-cards.test.ts, kept here so that file stays as it is. The shares of a turn, of a length and of a speed
// named below are the test's own places: no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Shape, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { laid } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { along, dist, gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { NEAR, at, enter, events, hazards, inside, kit, lordFixture, radians, rideTo, toPhase, view } from './helpers';
import type { LordFixture } from './helpers';
import { take, takeWords } from './plan-lords';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000"). These tests ride the lord's fixture to a phase and ask a card by hand, as
 * archon-cards.test.ts does under the same limit. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const R1 = 'R1. Justiciar Point, The Dawn Archon';
const R2 = 'R2. Divide the Terrace, The Dawn Archon';
const R6 = 'R6. First Light, The Dawn Archon';
const R7 = 'R7. Hinge Line, The Dawn Archon';
const R8 = 'R8. A Terrace Apart, The Dawn Archon';
const LAND = 8;
const TURN = 2 * Math.PI;
const QUARTER = Math.PI / 2;
const HALF = Math.PI;
/** A turn off an axis that is nearer to it than to any other: of the test. */
const OFF_AXIS = QUARTER / 9;
/** Words of the plan's prose for a count: words of English. */
const COUNTS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
/** The phases as the plan writes them. */
const ROMAN = ['', 'I', 'II', 'III'];
/** The spokes and rings of the places a card is asked at by hand: of the test. */
const SPOKES = 36;
const RINGS = 12;

const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const gate = (f: LordFixture): number => view(f).gate;
const on = (f: LordFixture, angle: number, r: number): Vec => at(ringOf(f), angle, r);
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
/** The difference of two angles, from 0 to half a turn. */
const turnBetween = (a: number, b: number): number => Math.abs(((((a - b) % TURN) + 3 * HALF) % TURN) - HALF);
/** His marks that are no preview. */
const filled = (f: LordFixture): Hazard[] => hazards(f).filter((h) => h.mark?.preview !== true);
/** True when a point is in any standing mark of his that is no preview. */
const marked = (f: LordFixture, p: Vec): boolean => filled(f).some((h) => inside(h.shape, p));
/** The places asked: on every spoke, off every tie between two axes, from the first ring out to the wall. */
function places(f: LordFixture): Vec[] {
  const list: Vec[] = [];
  const most = ringOf(f).r - kit(f).riderBodyR;
  for (let i = 0; i < SPOKES; i++) for (let j = 1; j <= RINGS; j++) list.push(on(f, gate(f) + TURN / SPOKES / 3 + (i * TURN) / SPOKES, (most * j) / RINGS));
  return list;
}
/** How far it is from a point inside a circle to that circle along a direction: the test's own reckoning. */
function toCircle(mid: Vec, r: number, p: Vec, dir: number): number {
  const dx = p.x - mid.x;
  const dy = p.y - mid.y;
  const b = dx * Math.cos(dir) + dy * Math.sin(dir);
  return -b + Math.sqrt(b * b - (dx * dx + dy * dy - r * r));
}

/**
 * A card asked by hand in a phase of the stub rider's fight: the marks before it taken away, the rider put at a
 * place, the card's tell laid with `ticks` to its strike; his locked aim is the way from his body to the rider
 * unless the test names one. THE TEST'S HAND, as archon-cards.test.ts has it (byHand).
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
      rideTo(f, p);
      c.own.aim = aim ?? bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}
/** The one mark a card laid, and that it is the one. */
function one(f: LordFixture): Hazard {
  const marks = hazards(f);
  expect(marks).toHaveLength(1);
  return marks[0]!;
}

describe('R1 Justiciar Point at the wall', () => {
  const [stepL] = take(R1, 'When', 'The body steps up to NUM L inside that lane');
  const [, , tellS] = take(R1, 'Tell', '^NUM L wide Bolt line to NUM L, NUM s\\.');
  const [strikeS] = take(R1, 'Strike', '^NUM s, Heavy\\. .*only the moving head \\(NUM L deep');
  /** How far inside the wall his body stands, as a share of his named step, and how far off the way straight out he aims: of the test. */
  const INSIDE_SHARE = 8;
  const SLANT = (QUARTER * 8) / 9;

  it('where the ring\'s wall is nearer along his aim than his named step and than the rider\'s body, the wall is what stops the step ("if the rim permits", l.664): he steps to it along his aim and no farther, and says his step once', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const card = c.lord.cards['R1']!;
    // His body a little inside the wall on the gate's side, his aim slanted along the wall, the rider at the
    // wall on that aim: a place the fight can come to (both stand inside the ring).
    const inner = ring.r - c.body.radius;
    const start = on(f, gate(f), inner - stepL! / INSIDE_SHARE);
    c.body.pos = { ...start };
    c.body.prev = { ...start };
    const aim = gate(f) + SLANT;
    const rider = at(start, aim, toCircle(ring, ring.r - c.kit.riderBodyR, start, aim));
    // The test's own reckoning of each thing that can stop him.
    const toWall = toCircle(ring, inner, start, aim);
    const toRider = away(rider, start) - (c.body.radius + c.kit.riderBodyR);
    // The case is the wall's: it is the least of the three, and it is a step.
    expect(toWall).toBeGreaterThan(NEAR);
    expect(toWall).toBeLessThan(toRider - NEAR);
    expect(toWall).toBeLessThan(stepL! - NEAR);
    // His aim has a part along each of the floor's two lines, so that a step turned about either is seen.
    expect(Math.abs(Math.cos(aim))).toBeGreaterThan(NEAR);
    expect(Math.abs(Math.sin(aim))).toBeGreaterThan(NEAR);

    const of = ask(card, rider, f.ctx.ticks(tellS!));
    expect(of).toBe(f.ctx.ticks(strikeS!));
    expect(c.own.aim).toBeCloseTo(aim);
    const said = () => events(f, 'bossBeat').filter((e) => e.moment === 'lordSteps').length;
    const before = said();
    for (let t = 0; t < of; t++) {
      card.strike(c, t, of);
      // At an even pace along his aim (the reading archon.ts names at l.664).
      expect(away(c.body.pos, at(start, aim, (toWall * (t + 1)) / of))).toBeLessThan(NEAR);
      expect(dist(c.body.pos, ring)).toBeLessThanOrEqual(inner + NEAR);
    }
    expect(away(c.body.pos, at(start, aim, toWall))).toBeLessThan(NEAR);
    expect(away(c.body.pos, start)).toBeLessThan(stepL! - NEAR);
    expect(said() - before).toBe(1);
  });
});

describe('R2 Divide the Terrace on the line', () => {
  const [, countsFrom] = take(R2, 'When', 'rotate the full cross NUM degrees around the same center.* only from NUM L from the centre outward');

  it('a place exactly the named distance from the middle counts ("only from 2.1 L from the centre outward", l.675: from it, outward)', () => {
    const { f, c } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const card = c.lord.cards['R2']!;
    for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const p = { x: ring.x + ux * countsFrom!, y: ring.y + uy * countsFrom! };
      // The place is on the line itself, to the last bit, by the source's own measure of a distance.
      expect(dist(p, ring)).toBe(countsFrom);
      expect(card.refuge!(c, p)).toBe(true);
    }
  });
});

describe('R6 First Light: the axes at their ties, a tell with no ride, a slower ride', () => {
  const [fullDeg] = take(R6, 'When', 'Four alternating sectors, each NUM degrees from center to rim');
  const [tellS] = take(R6, 'Tell', '^Four Cone marks in two opposite pairs, NUM s before the first blow');
  const [strikeS, , , , firstOff, , , secondOn, , handoverS] = take(R6, 'Strike', '^NUM s minimum, Crushing once\\. S1, NUM to NUM s: .* S2, NUM to NUM s: .* S3, NUM to NUM s: .* S4, NUM to NUM s: .* The NUM s handover is fully harmless');
  const half = radians(fullDeg!) / 2;
  const points = (f: LordFixture, axis: number, r: number): Vec[] => [on(f, axis, r), on(f, axis + HALF, r)];

  it('of two fixed axes exactly as near the rider\'s bearing the one first met from the gate line going clockwise is taken ("a tie goes to the gate line, then clockwise", l.719)', () => {
    // Each tie by the turn of the rider's bearing from the gate, in eighths of a quarter turn, and the turn of
    // the axis that wins it, in halves of a quarter turn: the gate line over either diagonal, the first
    // diagonal over the line across, the line across over the other diagonal.
    const ties: [string, number, number][] = [
      ['the gate line and the first diagonal', 2, 0],
      ['the first diagonal and the line across', 6, 1],
      ['the line across and the other diagonal', 10, 2],
      ['the other diagonal and the gate line', 14, 0],
      ['the gate line and the first diagonal, behind', 18, 0],
      ['the first diagonal and the line across, behind', 22, 1],
      ['the line across and the other diagonal, behind', 26, 2],
      ['the other diagonal and the gate line, behind', 30, 0],
    ];
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R6']!;
    const r = ringOf(f).r / 2;
    for (const [what, eighths, halves] of ties) {
      const p = on(f, gate(f) + (eighths * QUARTER) / 8, r);
      ask(card, p, f.ctx.ticks(tellS!));
      expect(c.own.way, what).not.toBeNull();
      const axis = gate(f) + (halves * QUARTER) / 2;
      for (const q of points(f, axis, r)) expect(marked(f, q), what).toBe(true);
      for (const q of points(f, axis + QUARTER, r)) expect(marked(f, q), what).toBe(false);
      for (const h of filled(f)) expect(Math.min(turnBetween(h.own['axis'] as number, axis), turnBetween(h.own['axis'] as number, axis + HALF)), what).toBeLessThan(NEAR);
    }
  });

  it('at a tell that leaves no ride the first pair is never laid over the rider, at either end of its axis: the room to answer is taken against both sectors of the pair (l.719 "that still passes the room-to-answer check")', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R6']!;
    const none = f.ctx.ticks(kit(f).reachMarginS);
    let fitted = 0;
    let behind = 0;
    for (const p of places(f)) {
      ask(card, p, none);
      if (c.own.way === null) continue;
      fitted += 1;
      expect(marked(f, p), `place ${p.x}, ${p.y}`).toBe(false);
      // The far end of the axis nearest his bearing would hold him: a place where the nearest axis is not taken.
      const first = laid(c).filter((h) => h.own['part'] === 'first').map((h) => h.own['axis'] as number);
      const nearest = Math.min(...[0, 1, 2, 3].map((i) => turnBetween(gate(f) + (i * QUARTER) / 2, bearingOf(ringOf(f), p))).map((d) => Math.min(d, HALF - d)));
      const taken = Math.min(...first.map((a) => turnBetween(a, bearingOf(ringOf(f), p))).map((d) => Math.min(d, HALF - d)));
      if (taken > nearest + NEAR && turnBetween(gate(f), bearingOf(ringOf(f), p)) > QUARTER) behind += 1;
    }
    // The hand reached the case: places behind the gate line where the nearest axis was passed over.
    expect(fitted).toBeGreaterThan(0);
    expect(behind).toBeGreaterThan(0);
  });

  it('with a ride so slow that the longest side-step and the read margin outlast the named handover, the handover is that long and the second sweep waits for it ("take the longer of 2.00 s and the longest legal side-step at starting speed plus the read margin ... If longer than 2.00 s, extend S3, delay S4", l.722)', () => {
    /** How many times slower than the game's the ride is made: of the test. */
    const SLOWER = 2;
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R6']!;
    const ring = ringOf(f);
    // THE TEST'S HAND: the kit's ride speed is the game's own setting, made slower here and nowhere else.
    c.kit = { ...c.kit, rideLs: c.kit.rideLs / SLOWER };
    // The reading archon.ts names (l.722 gives no way to find the side-step): from the centre line of a later
    // sector at the wall, square to the sector's nearer edge, to half the safe gap past that edge. The test's
    // own reckoning of it: the rider's centre at the wall on the centre line, and its distance from the edge's line.
    const atWall = { x: ring.r - c.kit.riderBodyR, y: 0 };
    const edge = { x: Math.cos(half), y: Math.sin(half) };
    const toEdge = Math.abs(atWall.x * edge.y - atWall.y * edge.x);
    const sideS = (toEdge + c.kit.safeGapL / 2) / c.kit.rideLs + c.kit.reachMarginS;
    const longer = f.ctx.ticks(sideS);
    // The case is reached: the side-step outlasts the plan's handover.
    expect(longer).toBeGreaterThan(f.ctx.ticks(handoverS!));
    const first = f.ctx.ticks(firstOff!);
    const second = f.ctx.ticks(strikeS! - secondOn!);
    const tell = f.ctx.ticks(tellS!);
    const now = f.state.clock.tick;
    const of = ask(card, on(f, gate(f) + OFF_AXIS, ring.r / 2), tell);
    expect(c.own.way).not.toBeNull();
    expect(of).toBe(first + longer + second);
    const later = hazards(f).filter((h) => h.own['part'] === 'second');
    expect(later).toHaveLength(2);
    for (const h of later) {
      // Warned from the tick the first pair has struck, and live when the handover ends.
      expect(h.tellAt).toBe(now + tell + first);
      expect(h.liveAt).toBe(now + tell + first + longer);
      expect(h.endAt).toBe(now + tell + of);
    }
  });
});

describe('R7 Hinge Line: its ties and the rider on a hinge', () => {
  const [, long] = take(R7, 'When', 'lock a NUM L wide, NUM L line along the nearest legal cardinal');
  const [tellS] = take(R7, 'Tell', '^NUM s\\.');
  const [inlayR] = take(R8, 'When', '^Any range, III\\. From the inlay lock two opposing NUM-degree sectors from radius NUM to NUM L').slice(1);
  const [axesWord] = takeWords(R6, 'When', 'along one of the (\\w+) fixed arena axes');
  const HINGES = 2 * COUNTS.indexOf(axesWord!.toLowerCase());
  const hingeAt = (f: LordFixture, i: number): Vec => on(f, gate(f) + (i * TURN) / HINGES, inlayR!);
  /** The line laid runs from a hinge along a way, its named length and no farther. */
  function runs(f: LordFixture, hinge: Vec, way: number, what: string): void {
    const h = one(f);
    expect(inside(h.shape, at(hinge, way, long! - NEAR)), what).toBe(true);
    expect(inside(h.shape, at(hinge, way, long! + NEAR)), what).toBe(false);
    expect(inside(h.shape, at(hinge, way, -NEAR)), what).toBe(false);
  }

  it('of hinges exactly as near the rider the first from the gate going clockwise is taken (the reading archon.ts names at l.730): the gate\'s own for a rider on the arena\'s middle, the earlier of two for a rider between them', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards['R7']!;
    // On the middle all eight are as near; the way from the gate's hinge to the rider is the gate line's, inward.
    ask(card, { x: ringOf(f).x, y: ringOf(f).y }, f.ctx.ticks(tellS!));
    expect(c.own.way).not.toBeNull();
    runs(f, hingeAt(f, 0), gate(f) + HALF, 'on the middle');
    for (let i = 0; i < HINGES; i++) {
      // Between hinge i and the next, on the inlay's circle: as near the one as the other, nearer than the rest.
      const p = on(f, gate(f) + ((i + 1 / 2) * TURN) / HINGES, inlayR!);
      expect(Math.abs(away(p, hingeAt(f, i)) - away(p, hingeAt(f, (i + 1) % HINGES)))).toBeLessThan(NEAR * NEAR);
      ask(card, p, f.ctx.ticks(tellS!));
      expect(c.own.way, `between ${i} and the next`).not.toBeNull();
      // The earlier from the gate: between the last and the gate's own that is the gate's.
      const earlier = hingeAt(f, i === HINGES - 1 ? 0 : i);
      expect(away({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, earlier), `between ${i} and the next`).toBeLessThan(NEAR);
    }
  });

  it('for a rider exactly on the hinge the line runs along the cardinal nearest his own locked aim ("his own locked aim when the rider stands on the hinge", the reading archon.ts names at l.730)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards['R7']!;
    // The gate's hinge by the source's own reckoning of a point, so that the rider stands on it to the last bit.
    const hinge = along(ringOf(f), gateAngle(), inlayR!);
    expect(away(hinge, hingeAt(f, 0))).toBeLessThan(NEAR);
    for (const turn of [0, 1, 2, 3]) {
      const cardinal = gate(f) + turn * QUARTER;
      ask(card, hinge, f.ctx.ticks(tellS!), cardinal + OFF_AXIS);
      expect(c.own.way, `turn ${turn}`).not.toBeNull();
      expect(c.own.mem['x'], `turn ${turn}`).toBe(hinge.x);
      expect(c.own.mem['y'], `turn ${turn}`).toBe(hinge.y);
      runs(f, hinge, cardinal, `turn ${turn}`);
    }
  });

  it('of two cardinals exactly as near the way from the hinge to the rider the gate\'s way is taken, then the first met going clockwise ("a tie to the gate\'s way, then clockwise", the reading archon.ts names at l.730)', () => {
    // Each tie by the quarter turns from the gate's way of the two cardinals it lies between, and of the one that wins.
    const ties: [number, number][] = [[0, 0], [1, 1], [2, 2], [3, 0]];
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards['R7']!;
    const hinge = hingeAt(f, 0);
    for (const [between, wins] of ties) {
      // Half a quarter on from the earlier cardinal, and nearer this hinge than any other.
      const p = at(hinge, gate(f) + between * QUARTER + QUARTER / 2, inlayR! / 4);
      ask(card, p, f.ctx.ticks(tellS!));
      expect(c.own.way, `tie ${between}`).not.toBeNull();
      runs(f, hinge, gate(f) + wins * QUARTER, `tie ${between}`);
    }
  });
});

describe('R8 A Terrace Apart: a tell with no ride, and the hollow\'s edge', () => {
  const [, inner] = take(R8, 'When', 'lock two opposing NUM-degree sectors from radius NUM to NUM L');
  const [tellS] = take(R8, 'Tell', '^Two opposed, hollow-centered Cone sectors, NUM s\\.');
  const dottedWay = (f: LordFixture): number => (hazards(f).find((h) => h.own['dotted'] === true)!.shape as Shape & { kind: 'sector' }).dir;

  it('at a tell that leaves no ride the two sectors are never laid over the rider, at either end of their axis: the room to answer is taken against both', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R8']!;
    const none = f.ctx.ticks(kit(f).reachMarginS);
    let fitted = 0;
    let behind = 0;
    for (const p of places(f)) {
      ask(card, p, none);
      // The card's last check of a placement is the one it took, or the last of the list where none had room.
      if (c.own.way === null) continue;
      fitted += 1;
      expect(hazards(f), `place ${p.x}, ${p.y}`).toHaveLength(2);
      expect(marked(f, p), `place ${p.x}, ${p.y}`).toBe(false);
      const toward = bearingOf(ringOf(f), p);
      const nearest = Math.min(...[0, 1, 2, 3].map((i) => turnBetween(gate(f) + (i * QUARTER) / 2, toward)).map((d) => Math.min(d, HALF - d)));
      const taken = Math.min(...hazards(f).map((h) => turnBetween((h.shape as Shape & { kind: 'sector' }).dir, toward)));
      if (taken > nearest + NEAR && turnBetween(gate(f), toward) > QUARTER) behind += 1;
    }
    expect(fitted).toBeGreaterThan(0);
    expect(behind).toBeGreaterThan(0);
  });

  it('for a rider exactly on the hollow\'s edge the dotted sector is the one on his side ("if the rider stands inside 2.1 L of the centre it is the sector nearer the gate", l.741: on the edge he is not inside it)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R8']!;
    const ring = ringOf(f);
    // Straight behind the gate line, on a line of the floor, so that the place is on the edge to the last bit.
    const back = gate(f) + HALF;
    const u = { x: Math.round(Math.cos(back)), y: Math.round(Math.sin(back)) };
    expect(Math.hypot(u.x - Math.cos(back), u.y - Math.sin(back))).toBeLessThan(NEAR);
    const p = { x: ring.x + u.x * inner!, y: ring.y + u.y * inner! };
    expect(dist(p, ring)).toBe(inner);
    ask(card, p, f.ctx.ticks(tellS!));
    expect(c.own.way).not.toBeNull();
    expect(hazards(f)).toHaveLength(2);
    expect(turnBetween(dottedWay(f), back)).toBeLessThan(NEAR);
    // A hair inside the hollow it is the sector nearer the gate.
    ask(card, { x: ring.x + u.x * (inner! - NEAR), y: ring.y + u.y * (inner! - NEAR) }, f.ctx.ticks(tellS!));
    expect(turnBetween(dottedWay(f), gate(f))).toBeLessThan(NEAR);
  });
});
