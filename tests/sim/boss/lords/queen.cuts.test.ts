// The Gloaming Queen's cards and her copies (game-plan/ENEMIES-lords.md l.550 to l.648;
// src/sim/boss/lords/queen.ts): the lines a probe of cuts of Dec 11, 2026, 3:26 to 4:24 AM MT found held by no
// test it ran. Each cut was laid in the working tree, the files run, the file put back; nothing of src was
// committed. Every cut ran against ten files of tests/sim/boss/lords (queen-cards, queen-fight, queen-front,
// the six files of the late lords together and late.cuts); the cuts those left green ran against this file;
// the cuts this file left green ran against 37 more files of that folder that name land 7 or go through
// every land. The other files of the folder were not run against the cuts, so a test of theirs may hold a
// line too. No fault of the module was found: the tests hold what is. These hold:
//  1. G1: "Within NUM L" (l.564) at exactly that distance;
//  2. her copies' ticks: the tick a copy says it goes, and her own tend, which moves that tick in a recovery
//     and takes off every copy but those of the card under way;
//  3. what a tell says of copies: nothing where none stands, and only its own card's;
//  4. G5: the left of the screen where both sides are as far from the rider (the file's PICK), and the turn
//     of the growing angle first where two turns are as near (the file's own order);
//  5. G6: the copy on the other side of the line where the first is no legal floor (l.619); a copy never said
//     goes unsaid on her first hit;
//  6. G7: "If stationary use the gate line" (l.630) with her aim off that line; a step off both of the
//     screen's axes, each copy on its own side of it; the keys of a tell longer than her own count of keys;
//     "shorten to nearest legal stop" where the wall is the nearest;
//  7. G8: "the NUM-degree seam counts only from NUM L from the rosette outward" (l.641), asked of the card's
//     own rule about the ring and at the two named radii themselves; the rider on the rosette; the turn of
//     the growing angle first; "the second to the other side next" (the file's own order).
// MEASURED: 279 cuts; the ten files left 65 green; this file alone turns 45 of those red; of the 20 it
// leaves, the 37 more files turned 2 red (l.557, the beat of each sector). Left unheld, 18, and why: l.45 and l.516
// (its `>`) are a place exactly on an edge that no reckoning of an angle or of a wall lands on; l.80 is her
// face exactly up or down the screen, a cosine of exactly nothing, which no turn of hers gives; l.83 sorts props that
// already stand in the order of their numbers; l.162 refuses a card of the data with no tell, and the data
// has none; l.209 and l.402 lay the same two copies at the same two places, the lower number on the other
// (no line names which); l.256, l.536 (its sign) and l.568 turn an angle by half a turn the other way round,
// the same angle; l.295's and l.538's bounds drop the half-turn or add turns already tried, and a nearer
// turn always fits first; l.460 holds a body in the ring that the step's own reckoning has already stopped
// at the wall; l.524's `||` differs only if one axis of the two were kept without the other, and they are
// written together; l.628's `if` differs only for a prop that is no copy, and she has none (STATED, by
// reading). Six of the 45 (l.93, l.94, l.111 twice, l.129, l.292) ran against the 37 files too, before this
// file was written, and stayed green there.
// What a test expects is the plan's own line (plan-lords.ts) or a setting; where the plan is silent it holds
// the reading queen.ts names in its own comments or, where the head above says "the file's own order", the
// order its code tries things in, and says so. The shares of a turn, of a length and of a time named below
// are the test's own places: no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../../src/sim/contract/index';
import type { Hazard, Shape, Vec } from '../../../../src/sim/contract/index';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import type { LordProp } from '../../../../src/sim/boss/lords/seam';
import { NEAR, at, enter, events, hazards, hit, inside, kit, lordFixture, radians, rideTo, toPhase } from './helpers';
import type { LordFixture } from './helpers';
import { take, takeWords } from './plan-lords';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000"). These tests ride the lord's fixture to a phase and ask a card by hand, as
 * archon-edges.test.ts does under the same limit. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const G1 = 'G1. Thorn Courtesy, The Gloaming Queen';
const G2 = 'G2. Mirror Court, The Gloaming Queen';
const G5 = 'G5. Kindly Lie, The Gloaming Queen';
const G6 = 'G6. Thorn Through Glass, The Gloaming Queen';
const G7 = 'G7. Silver Footfall, The Gloaming Queen';
const G8 = 'G8. Last Court, The Gloaming Queen';
const LAND = 7;
const EAST = 0;
const SOUTH = Math.PI / 2;
const QUARTER = Math.PI / 2;
const HALF = Math.PI;
const TURN = 2 * Math.PI;
/** A small turn beside an edge: of the test, no number of the game. */
const BESIDE = radians(1);
/** The strike of one tick, and the tell of one tick, the test asks: a count of the test. */
const ONE_TICK = ['one tick'].length;
/** One point of her health, taken by the test's hand: a count of the test. */
const ONE_POINT = ['one point of health'].length;
/** The fineness of her search for a legal turn (queen.ts, TURN_STEPS): a fineness of the search, no number of the game. */
const TURN_STEPS = 32;
/** Words of the plan's prose for a count and for a place in a row: words of English, no numbers of the game. */
const COUNTS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
const PLACES = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
/** The moments of her copies (contract 3, V3). */
const FIGURE_MOMENTS = ['figuresAppear', 'figureVanishes', 'figuresFold'];

type Copy = LordProp & { id: number };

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
/** The standing marks of one card of hers, and the one of a part. */
const marksOf = (f: LordFixture, code: string): Hazard[] => hazards(f).filter((h) => h.card === code);
const partOf = (f: LordFixture, code: string, part: string): Hazard => {
  const marks = marksOf(f, code).filter((h) => h.own['part'] === part);
  expect(marks).toHaveLength(['the one of its part'].length);
  return marks[0]!;
};
/** Her copies among the bag's props, and the middle of one. */
const copiesOf = (c: CardCtx): Copy[] => c.own.props.filter((p) => p.kind === 'copy') as Copy[];
const placeOf = (p: LordProp): Vec => {
  const s = p.shape as { x: number; y: number };
  return { x: s.x, y: s.y };
};
/** The moments of her copies said since a count of the fight's moments. */
const moments = (f: LordFixture): string[] => events(f, 'bossBeat').map((e) => e.moment);
const figuresSaid = (f: LordFixture, since: number): string[] => moments(f).slice(since).filter((m) => FIGURE_MOMENTS.includes(m));
/** How far it is from a point inside a circle to that circle along a direction: the test's own reckoning. */
function toCircle(mid: Vec, r: number, p: Vec, dir: number): number {
  const dx = p.x - mid.x;
  const dy = p.y - mid.y;
  const b = dx * Math.cos(dir) + dy * Math.sin(dir);
  return -b + Math.sqrt(b * b - (dx * dx + dy * dy - r * r));
}
/** Put her body at a place by the test's hand. */
function stand(c: CardCtx, p: Vec): void {
  c.body.pos = { ...p };
  c.body.prev = { ...p };
}
/** The same fight seen on a later tick, by the test's hand: its clock alone is another; all else is the fight's own. */
const later = (c: CardCtx, tick: number): CardCtx => ({ ...c, state: { ...c.state, clock: { ...c.state.clock, tick } } });

/**
 * A card asked by hand in a phase of the stub rider's fight: the marks, the kept marks and the copies before
 * it taken away, the rider put at a place and standing still, the card's tell laid with `ticks` to its
 * strike; her locked aim is the way from her body to the rider unless the test names one. THE TEST'S HAND,
 * as archon-edges.test.ts has it. `before` is done after the clearing and before the tell.
 */
function hand(phase: number): { f: LordFixture; c: CardCtx; ask: (card: LordCard, p: Vec, ticks: number, aim?: number, before?: () => void) => number } {
  const f = lordFixture({ land: LAND });
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  return {
    f,
    c,
    ask(card, p, ticks, aim, before) {
      for (const h of hazards(f)) h.phase = 'spent';
      f.state.hazards.length = 0;
      c.own.hazards = [];
      c.own.held = [];
      c.own.mem = {};
      c.own.props = [];
      f.state.rider.steer = { x: 0, y: 0 };
      rideTo(f, p);
      c.own.card = card.code;
      c.own.step = 'tell';
      c.own.aim = aim ?? bearingOf(body.pos, p);
      before?.();
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}

describe('G1 Thorn Courtesy, by hand (l.564; queen.ts l.129)', () => {
  const [within] = take(G1, 'When', '^Within NUM L on its slot');

  it('"Within NUM L": ready with the rider exactly that far from the middle of her body, not ready a little farther', () => {
    const { f, c } = hand(1);
    const card = c.lord.cards['G1']!;
    // Straight across the screen from her body: the distance is the named length itself, with no rounding.
    rideTo(f, { x: c.body.pos.x + within!, y: c.body.pos.y });
    expect(away(f.state.rider.pos, c.body.pos)).toBe(within);
    expect(card.ready(c)).toBe(true);
    rideTo(f, { x: c.body.pos.x + within! + NEAR, y: c.body.pos.y });
    expect(card.ready(c)).toBe(false);
  });
});

describe('her copies\' ticks and her own tend, by hand (l.579 "the two copies fold"; queen.ts l.111, l.626 to l.628)', () => {
  const [recoveryS] = take(G2, 'Recovery', '^NUM s\\.');

  it('a copy says from its first tick the tick its card\'s plain recovery ends; her tend leaves that word alone in the tell and moves it to the recovery\'s own end when the recovery is under way', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['G2']!;
    const ticks = f.ctx.ticks(card.tellS);
    const of = ask(card, on(f, SOUTH, ringOf(f).r / 4), ticks);
    const strikeAt = f.state.clock.tick + ticks;
    const folds = strikeAt + of + f.ctx.ticks(recoveryS!);
    expect(copiesOf(c)).toHaveLength(['one to each side'].length * 2);
    for (const p of copiesOf(c)) expect(p).toMatchObject({ card: 'G2', from: f.state.clock.tick, until: folds, solid: false });
    c.own.until = strikeAt;
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(['one to each side'].length * 2);
    for (const p of copiesOf(c)) expect(p.until).toBe(folds);
    // A recovery that ends later than the plain one, by the test's hand, as an open one does.
    c.own.step = 'recovery';
    c.own.until = folds + f.ctx.ticks(recoveryS!);
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(['one to each side'].length * 2);
    for (const p of copiesOf(c)) expect(p.until).toBe(c.own.until);
  });

  it('her tend takes off every copy but those of the card under way: the copies of another card, and the copies of her own card when no step of it is under way', () => {
    const { f, c, ask } = hand(1);
    const card = c.lord.cards['G2']!;
    const again = (): void => {
      ask(card, on(f, SOUTH, ringOf(f).r / 4), f.ctx.ticks(card.tellS));
      expect(copiesOf(c).length).toBeGreaterThan(0);
    };
    again();
    c.lord.tend!(c);
    expect(copiesOf(c).length).toBeGreaterThan(0);
    // Another card is under way, by the test's hand: these are not its copies.
    c.own.card = 'G1';
    const said = moments(f).length;
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(0);
    // They were never said (no `told`), so no fold is said of them.
    expect(figuresSaid(f, said)).toEqual([]);
    // Her own card, and no step of it under way.
    again();
    c.own.step = 'rest';
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(0);
  });
});

describe('what a tell with copies says (queen.ts l.93, l.94, copiesTold)', () => {
  const [, , aside] = take(G6, 'When', 'lock a NUM L Bolt line up to NUM L toward the rider or rim\\. Form one pale false silhouette at a legal NUM L offset across the line');

  it('G6 with her back to the wall and the rider on the ring\'s middle: neither side across the line is legal floor, no copy stands, and no figure is said to appear', () => {
    const { f, c, ask } = hand(2);
    const ring = ringOf(f);
    const card = c.lord.cards['G6']!;
    const legal = ring.r - c.body.radius;
    stand(c, on(f, EAST, legal));
    // The case, by the test's own reckoning: a point the named offset square to the line lies past her legal floor.
    expect(Math.hypot(legal, aside!)).toBeGreaterThan(legal + NEAR);
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    expect(marksOf(f, 'G6')).toHaveLength(['the line'].length);
    expect(copiesOf(c)).toHaveLength(0);
    const said = moments(f).length;
    card.told!(c);
    expect(figuresSaid(f, said)).toEqual([]);
  });

  it('a tell says its own card\'s copies and gives them the word of their fold; a copy of another card, left standing by the test\'s hand, is given no word and nothing is said for it', () => {
    const { f, c, ask } = hand(2);
    const ring = ringOf(f);
    const card = c.lord.cards['G6']!;
    stand(c, { x: ring.x, y: ring.y });
    ask(card, on(f, SOUTH, ring.r / 4), f.ctx.ticks(card.tellS));
    expect(copiesOf(c)).toHaveLength(['the one copy'].length);
    let said = moments(f).length;
    card.told!(c);
    expect(figuresSaid(f, said)).toEqual(['figuresAppear']);
    expect(copiesOf(c)[0]!.sinks).toBe('figuresFold');
    // The same copy, its word taken off again and the card under way another's with a `told` of its own.
    delete copiesOf(c)[0]!.sinks;
    c.own.card = 'G5';
    said = moments(f).length;
    c.lord.cards['G5']!.told!(c);
    expect(figuresSaid(f, said)).toEqual([]);
    expect(copiesOf(c)[0]!.sinks).toBeUndefined();
  });
});

describe('G5 Kindly Lie, by hand (l.608; queen.ts l.292, l.296)', () => {
  const [aside] = take(G5, 'When', 'reflected queen NUM L left or right of the real one');

  it('a rider straight below her, or straight above, is as far from her left as from her right: the copy stands on the left of the screen', () => {
    for (const side of [1, -1]) {
      const { f, c, ask } = hand(2);
      const ring = ringOf(f);
      const card = c.lord.cards['G5']!;
      stand(c, { x: ring.x, y: ring.y });
      const rider = { x: c.body.pos.x, y: c.body.pos.y + (side * ring.r) / 2 };
      ask(card, rider, f.ctx.ticks(card.tellS));
      expect(copiesOf(c)).toHaveLength(['the one copy'].length);
      const copy = placeOf(copiesOf(c)[0]!);
      expect(copy.x).toBeCloseTo(c.body.pos.x - aside!);
      expect(copy.y).toBeCloseTo(c.body.pos.y);
    }
  });

  it('"rotate to legal fit": where the turns to either hand are as near as each other and both legal, the copy stands on the turn of the growing angle (the file\'s own order, l.296)', () => {
    const { f, c, ask } = hand(2);
    const ring = ringOf(f);
    const card = c.lord.cards['G5']!;
    const legal = ring.r - c.body.radius;
    // She stands on the line east of the ring's middle, half the copy's offset inside her legal floor; the
    // rider on the middle, west of her: the farther side is the east, and the wall leaves the east no floor.
    stand(c, on(f, EAST, legal - aside! / 2));
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    expect(copiesOf(c)).toHaveLength(['the one copy'].length);
    const copy = placeOf(copiesOf(c)[0]!);
    expect(away(copy, c.body.pos)).toBeCloseTo(aside!);
    expect(away(copy, ring)).toBeLessThanOrEqual(legal);
    const turn = wrapped(bearingOf(c.body.pos, copy) - EAST);
    // A whole count of her steps of a turn, more than none, with the growing angle.
    const steps = turn / (TURN / TURN_STEPS);
    expect(Math.abs(steps - Math.round(steps))).toBeLessThan(NEAR);
    expect(steps).toBeGreaterThan(1 - NEAR);
    // The step before it, to either hand, is no legal floor.
    for (const s of [1, -1]) expect(away(at(c.body.pos, EAST + (s * (Math.round(steps) - 1) * TURN) / TURN_STEPS, aside!), ring)).toBeGreaterThan(legal);
  });
});

describe('G6 Thorn Through Glass, by hand (l.619, l.626; queen.ts l.340, l.632)', () => {
  const [, , aside] = take(G6, 'When', 'lock a NUM L Bolt line up to NUM L toward the rider or rim\\. Form one pale false silhouette at a legal NUM L offset across the line');
  /** A turn of the test off the screen's east: of the test, no number of the game. */
  const OFF = QUARTER / 4;

  it('"at a legal NUM L offset across the line": where the side of the growing angle is past the wall the copy stands on the other side', () => {
    const { f, c, ask } = hand(2);
    const ring = ringOf(f);
    const card = c.lord.cards['G6']!;
    const legal = ring.r - c.body.radius;
    // She stands south of the east line, the rider as far north of it, straight above her: her line runs up
    // the screen, the side of the growing angle is the east, toward the wall, and the other the west.
    stand(c, on(f, OFF, legal - aside! / 2));
    const rider = on(f, -OFF, legal - aside! / 2);
    ask(card, rider, f.ctx.ticks(card.tellS));
    const east = at(c.body.pos, c.own.aim + QUARTER, aside!);
    const west = at(c.body.pos, c.own.aim - QUARTER, aside!);
    // The case, by the test's own reckoning.
    expect(east.x).toBeGreaterThan(c.body.pos.x);
    expect(away(east, ring)).toBeGreaterThan(legal + NEAR);
    expect(away(west, ring)).toBeLessThan(legal - NEAR);
    expect(copiesOf(c)).toHaveLength(['the one copy'].length);
    const copy = placeOf(copiesOf(c)[0]!);
    expect(away(copy, west)).toBeLessThan(NEAR);
  });

  it('a copy that was never said (no `told`) goes on her first hit as it would at any end, and nothing is said of it: no figure vanishes that never appeared', () => {
    const { f, c, ask } = hand(2);
    const ring = ringOf(f);
    const card = c.lord.cards['G6']!;
    stand(c, { x: ring.x, y: ring.y });
    ask(card, on(f, SOUTH, ring.r / 4), f.ctx.ticks(card.tellS));
    expect(copiesOf(c)).toHaveLength(['the one copy'].length);
    expect(copiesOf(c)[0]!.sinks).toBeUndefined();
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(['the one copy'].length);
    const before = c.body.hp;
    hit(f, ONE_POINT);
    expect(c.body.hp).toBeLessThan(before);
    const said = moments(f).length;
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(0);
    expect(figuresSaid(f, said)).toEqual([]);
  });
});

describe('G7 Silver Footfall, by hand (l.630 to l.637; queen.ts l.398, l.413, l.426, l.458, l.464)', () => {
  const [far, r, aside] = take(G7, 'When', 'up to NUM L toward the locked rider along a straight visible path; shorten to nearest legal stop\\. Lock a NUM L radius disk at the actual endpoint before moving\\. Two harmless copies track parallel at fixed NUM L left and right offsets');
  const [stepFirst, stepLast] = takeWords(G7, 'Wind-up', 'Ease movement between the (\\w+) and (\\w+) keys');
  const [keyWord] = takeWords(G7, 'Keys', '^(\\w+) wind-up keys');
  const keyCount = COUNTS.indexOf(keyWord!.toLowerCase());
  const fromKey = PLACES.indexOf(stepFirst!) + 1;
  const toKey = PLACES.indexOf(stepLast!) + 1;

  it('"If stationary use the gate line": a rider at her feet, off the gate line, leaves her no step, and the copies stand either side of the gate line, not of her aim', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G7']!;
    stand(c, { x: ring.x, y: ring.y });
    const aim = gateAngle() + QUARTER;
    // Nearer than their two bodies' reach: her room to step is none.
    ask(card, at(c.body.pos, aim, (c.body.radius + c.kit.riderBodyR) / 2), f.ctx.ticks(card.tellS));
    expect(wrapped(c.own.aim - aim)).toBeCloseTo(0);
    const disk = marksOf(f, 'G7');
    expect(disk).toHaveLength(['the disk'].length);
    expect(inside(disk[0]!.shape, c.body.pos)).toBe(true);
    const copies = copiesOf(c).map(placeOf);
    expect(copies).toHaveLength(['left', 'right'].length);
    for (const side of [-1, 1]) {
      const want = at(c.body.pos, gateAngle() + side * QUARTER, aside!);
      expect(copies.some((p) => away(p, want) < NEAR)).toBe(true);
    }
  });

  it('with her aim off both of the screen\'s axes she goes the whole marked way, across and down, and stands on the disk\'s middle from the later key on; each copy keeps its own side of her path, its number and its offset all the way', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G7']!;
    stand(c, { x: ring.x, y: ring.y });
    const start = { ...c.body.pos };
    const rider = on(f, SOUTH / 2, ring.r / 2);
    const ticks = f.ctx.ticks(card.tellS);
    ask(card, rider, ticks);
    const from = f.state.clock.tick;
    const aim = c.own.aim;
    const travel = Math.min(far!, away(rider, start) - c.body.radius - c.kit.riderBodyR);
    expect(travel).toBeGreaterThan(NEAR);
    const stop = at(start, aim, travel);
    const disk = marksOf(f, 'G7');
    expect(disk).toHaveLength(['the disk'].length);
    expect(disk[0]!.shape).toMatchObject({ kind: 'circle', r });
    expect(away(disk[0]!.shape as unknown as Vec, stop)).toBeLessThan(NEAR);
    const sideOf = (p: Vec, body: Vec): number => Math.sign(Math.sin(bearingOf(body, p) - aim));
    const copies = copiesOf(c).map((p) => ({ id: p.id, side: sideOf(placeOf(p), start) }));
    expect(copies).toHaveLength(['left', 'right'].length);
    expect(copies[0]!.side).toBe(-copies[1]!.side);
    // The tell's last tick: the later key is behind her.
    card.tend!(later(c, from + ticks - 1));
    expect(c.body.pos.x).toBeCloseTo(stop.x);
    expect(c.body.pos.y).toBeCloseTo(stop.y);
    expect(Math.abs(stop.x - start.x)).toBeGreaterThan(NEAR);
    expect(Math.abs(stop.y - start.y)).toBeGreaterThan(NEAR);
    const now = copiesOf(c);
    expect(now).toHaveLength(['left', 'right'].length);
    for (const was of copies) {
      const p = now.find((q) => q.id === was.id)!;
      expect(sideOf(placeOf(p), c.body.pos)).toBe(was.side);
      expect(away(placeOf(p), c.body.pos)).toBeCloseTo(aside!);
      expect(Math.abs(Math.cos(bearingOf(c.body.pos, placeOf(p)) - aim))).toBeLessThan(NEAR);
    }
  });

  it('a tell longer than her own keys count for has as many keys as its length asks (game-plan/ENEMIES-animation.md l.46 to l.48): she stands until the earlier key of her step and is on the disk from the later one', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G7']!;
    const number = f.ctx.data.number;
    stand(c, { x: ring.x, y: ring.y });
    const start = { ...c.body.pos };
    // A tell of the test: twice her own count of keys, less half a key's time, at the pace the data names.
    const ticks = f.ctx.ticks((keyCount + keyCount - 1 / 2) * number('tell_key_every_s'));
    const count = Math.max(keyCount, number('tell_keys_min'), Math.ceil(ticks / f.ctx.data.stepHz / number('tell_key_every_s')));
    expect(count).toBeGreaterThan(keyCount);
    ask(card, on(f, SOUTH / 2, ring.r / 2), ticks);
    const from = f.state.clock.tick;
    const disk = marksOf(f, 'G7')[0]!.shape as unknown as Vec;
    expect(away(disk, start)).toBeGreaterThan(NEAR);
    const keyAt = (key: number): number => (number('tell_last_key_share') * (key - 1)) / (count - 1);
    // The share of the tell told on a tick is (tick - from + 1) / ticks (queen.ts, tend).
    const stillAt = from - 1 + Math.floor(keyAt(fromKey) * ticks);
    const thereAt = from - 1 + Math.ceil(keyAt(toKey) * ticks);
    expect(thereAt).toBeLessThan(from + ticks - 1);
    const said = moments(f).length;
    card.tend!(later(c, stillAt));
    expect(away(c.body.pos, start)).toBeLessThan(NEAR);
    expect(moments(f).slice(said)).not.toContain('lordSteps');
    card.tend!(later(c, thereAt));
    expect(away(c.body.pos, disk)).toBeLessThan(NEAR);
    expect(moments(f).slice(said).filter((m) => m === 'lordSteps')).toHaveLength(['once'].length);
  });

  it('"shorten to nearest legal stop": where the wall would stop her body before the rider\'s body and before the named length, the disk is locked where her body touches the wall', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G7']!;
    const legal = ring.r - c.body.radius;
    // The rider against the wall on the east line; the place her body touches the wall a small turn before
    // it; she stands half the named length back from that place along the line through the two.
    const rider = on(f, EAST, ring.r - c.kit.riderBodyR);
    const touch = on(f, EAST - QUARTER / 9, legal);
    const aim = bearingOf(touch, rider);
    const wall = far! / 2;
    stand(c, at(touch, aim + HALF, wall));
    // The case, by the test's own reckoning: she stands on her legal floor, the wall is that far along her
    // aim, and the rider's body and the named length are both farther.
    expect(away(c.body.pos, ring)).toBeLessThan(legal - NEAR);
    expect(toCircle(ring, legal, c.body.pos, aim)).toBeCloseTo(wall);
    expect(away(c.body.pos, rider) - c.body.radius - c.kit.riderBodyR).toBeGreaterThan(wall + r! / 8);
    expect(far!).toBeGreaterThan(wall + r! / 8);
    ask(card, rider, f.ctx.ticks(card.tellS));
    expect(wrapped(c.own.aim - aim)).toBeCloseTo(0);
    const disk = marksOf(f, 'G7');
    expect(disk).toHaveLength(['the disk'].length);
    expect(away(disk[0]!.shape as unknown as Vec, touch)).toBeLessThan(NEAR);
  });
});

describe('G8 Last Court, by hand (l.641; queen.ts l.513 to l.516, l.524, l.536 to l.540)', () => {
  const [fanDeg, reach, apartDeg, refuge, narrowDeg, seamFrom] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L\\. .* the NUM-degree seam counts only from NUM L from the rosette outward, the NUM-degree seam along its whole length');
  const apart = radians(apartDeg!);
  const narrow = radians(narrowDeg!);
  const axisOf = (h: Hazard): number => h.own['axis'] as number;
  /** A mark kept from an earlier card, by the test's hand: the frame counts it with the card's own at the lock (l.33). */
  const keep = (f: LordFixture, c: CardCtx, shape: Shape, ticks: number): void => {
    const tick = f.state.clock.tick;
    const h = addHazard(f.state, { ownerId: c.body.id, owner: 'boss', attack: 'kept by the test', class: 'Hit', phase: 'live', shape, liveAt: tick, endAt: tick + ticks, once: true, raw: 0, own: { card: 'test' } });
    c.own.held.push({ id: h.id, card: 'test', until: tick + ticks });
  };

  it('"the NUM-degree seam counts only from NUM L from the rosette outward": after the lock a place in the narrow seam nearer the rosette than that is no way out, to its two edges and no farther; the refuge, the narrow seam from there outward and the wide seam along its whole length are', () => {
    // The rider's bearings of the test: about the ring, so that the angles are taken past a half-turn either way.
    for (const bearing of [EAST, SOUTH, HALF - QUARTER / 9, -SOUTH - QUARTER / 9, -apart / 2]) {
      const { f, c, ask } = hand(3);
      const ring = ringOf(f);
      const card = c.lord.cards['G8']!;
      const inner = (refuge! + seamFrom!) / 2;
      const outer = (seamFrom! + reach!) / 2;
      // Before any lock the card refuses no place.
      c.own.mem = {};
      expect(card.refuge!(c, on(f, bearing, inner))).toBe(true);
      ask(card, on(f, bearing, inner), f.ctx.ticks(card.tellS));
      const first = partOf(f, 'G8', 'first');
      const second = partOf(f, 'G8', 'second');
      const between = wrapped(axisOf(second) - axisOf(first));
      expect(Math.abs(between)).toBeCloseTo(apart);
      // The two axes close on the narrow seam: the plan's own width of it is what the two fans leave of their turn apart.
      expect(apart - radians(fanDeg!)).toBeCloseTo(narrow);
      const mid = axisOf(first) + between / 2;
      expect(card.refuge!(c, on(f, mid, inner))).toBe(false);
      expect(card.refuge!(c, on(f, mid, refuge! + NEAR))).toBe(false);
      expect(card.refuge!(c, on(f, mid, seamFrom! - NEAR))).toBe(false);
      for (const side of [-1, 1]) {
        expect(card.refuge!(c, on(f, mid + side * (narrow / 2 - BESIDE), inner))).toBe(false);
        // Past the seam's edge the place lies under a fan: the marks say that, not this rule.
        expect(card.refuge!(c, on(f, mid + side * (narrow / 2 + BESIDE), inner))).toBe(true);
      }
      expect(card.refuge!(c, on(f, mid, refuge! / 2))).toBe(true);
      expect(card.refuge!(c, { x: ring.x, y: ring.y })).toBe(true);
      expect(card.refuge!(c, on(f, mid, outer))).toBe(true);
      expect(card.refuge!(c, on(f, mid, seamFrom! + NEAR))).toBe(true);
      expect(card.refuge!(c, on(f, mid + HALF, inner))).toBe(true);
      expect(card.refuge!(c, on(f, mid + HALF, refuge! + NEAR))).toBe(true);
    }
  });

  it('the refuge and the seam\'s named radius themselves: a place exactly the refuge\'s radius from the rosette is refuge, and one exactly the seam\'s named radius from it counts', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G8']!;
    // The rider half the axes' turn before the east line: the narrow seam lies on the east line, where a
    // distance from the rosette is the named length itself, with no rounding.
    ask(card, on(f, -apart / 2, (refuge! + seamFrom!) / 2), f.ctx.ticks(card.tellS));
    const first = partOf(f, 'G8', 'first');
    const second = partOf(f, 'G8', 'second');
    const mid = axisOf(first) + wrapped(axisOf(second) - axisOf(first)) / 2;
    expect(wrapped(mid - EAST)).toBeCloseTo(0);
    const atRefuge = { x: ring.x + refuge!, y: ring.y };
    const atSeam = { x: ring.x + seamFrom!, y: ring.y };
    expect(away(atRefuge, ring)).toBe(refuge);
    expect(away(atSeam, ring)).toBe(seamFrom);
    expect(card.refuge!(c, atRefuge)).toBe(true);
    expect(card.refuge!(c, atSeam)).toBe(true);
    expect(card.refuge!(c, { x: ring.x + (refuge! + seamFrom!) / 2, y: ring.y })).toBe(false);
  });

  it('the rider on the rosette has no bearing: the first sector lies on the way back along her aim, toward her, the second its named turn on', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G8']!;
    stand(c, on(f, SOUTH / 2, ring.r / 2));
    ask(card, { x: ring.x, y: ring.y }, f.ctx.ticks(card.tellS));
    const first = partOf(f, 'G8', 'first');
    const second = partOf(f, 'G8', 'second');
    expect(wrapped(axisOf(first) - (c.own.aim + HALF))).toBeCloseTo(0);
    expect(wrapped(axisOf(first) - bearingOf(ring, c.body.pos))).toBeCloseTo(0);
    expect(wrapped(axisOf(second) - axisOf(first))).toBeCloseTo(apart);
  });

  it('"Rotate to keep a reachable clear seam": a rider out past the seam\'s named radius with one tick to the strike has no ride; the pair is turned off him as one by whole steps of her search, the turn of the growing angle first (the file\'s own order, l.539), and he stands in the wide seam', () => {
    const { f, c, ask } = hand(3);
    const card = c.lord.cards['G8']!;
    const bearing = SOUTH;
    const rider = on(f, bearing, (seamFrom! + reach!) / 2);
    ask(card, rider, ONE_TICK);
    const first = partOf(f, 'G8', 'first');
    const second = partOf(f, 'G8', 'second');
    expect(inside(first.shape, rider)).toBe(false);
    expect(inside(second.shape, rider)).toBe(false);
    expect(wrapped(axisOf(second) - axisOf(first))).toBeCloseTo(apart);
    const steps = wrapped(axisOf(first) - bearing) / (TURN / TURN_STEPS);
    expect(Math.abs(steps - Math.round(steps))).toBeLessThan(NEAR);
    expect(steps).toBeGreaterThan(1 - NEAR);
    expect(steps).toBeLessThan(TURN_STEPS / 4);
  });

  it('"the second to the other side next" (queen.ts l.537): with the refuge and the half of the ring before the rider\'s bearing under kept marks, there are lengths of the tell for which the pair as first laid leaves no way and its mirror does; the mirror is then the pair laid, before any turn of the pair', () => {
    const { f, c, ask } = hand(3);
    const ring = ringOf(f);
    const card = c.lord.cards['G8']!;
    const bearing = SOUTH;
    const rider = on(f, bearing, (refuge! + seamFrom!) / 2);
    const full = f.ctx.ticks(card.tellS);
    /** The pair laid for a tell of so many ticks: as first laid, its mirror, or a turned pair. */
    const laidFor = (ticks: number): 'first' | 'mirror' | 'turned' => {
      ask(card, rider, ticks, undefined, () => {
        // By the test's hand: the refuge, and the whole half of the ring on the side of the falling angle.
        keep(f, c, { kind: 'circle', x: ring.x, y: ring.y, r: refuge! }, full + full);
        keep(f, c, { kind: 'sector', x: ring.x, y: ring.y, rInner: 0, rOuter: ring.r, dir: bearing - QUARTER, halfAngle: QUARTER }, full + full);
      });
      const first = partOf(f, 'G8', 'first');
      const second = partOf(f, 'G8', 'second');
      const turn = wrapped(axisOf(second) - axisOf(first));
      expect(Math.abs(turn)).toBeCloseTo(apart);
      if (Math.abs(wrapped(axisOf(first) - bearing)) > BESIDE) return 'turned';
      return turn > 0 ? 'first' : 'mirror';
    };
    const seen: string[] = [];
    for (let ticks = ONE_TICK; ticks <= full; ticks++) seen.push(laidFor(ticks));
    // With the card's own tell the pair as first laid leaves a way: its narrow seam past the named radius.
    expect(seen[seen.length - 1]).toBe('first');
    expect(seen).toContain('turned');
    expect(seen).toContain('mirror');
    // The mirror comes only after the turned pairs' lengths: a longer ride, and the pair on his bearing again.
    expect(seen.indexOf('mirror')).toBeGreaterThan(seen.lastIndexOf('turned'));
  });
});
