// The Gloaming Queen's eight cards, one test a card and more where a card has more to say, each from its
// warning to its strike and its recovery (game-plan/ENEMIES-lords.md l.562 to l.648). What a test expects is
// the plan's own line (plan-lords.ts) or a setting; the shapes are read the way step 10 reads them (inside,
// of the boss's tests). Where the plan's line is silent the test holds the PICK that queen.ts names.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { addHazard, wholeOf } from '../../../../src/sim/contract/index';
import type { Hazard, HazardShape, Shape, Vec } from '../../../../src/sim/contract/index';
import { inShape } from '../../../../src/sim/boss/lords/geometry';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { curveOf } from '../../../../src/sim/boss/lords/late';
import { NEAR, at, enter, events, hazards, hit, inside, kit, lordBody, lordFixture, own, radians, rideTo, tick, toGate, toPhase, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { lasts, rawOf, toTell } from './lord-suite';
import { NUM, ROOT, take, takeWords } from './plan-lords';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 706 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SECTION = 'Gloaming Glade: The Gloaming Queen';
const G1 = 'G1. Thorn Courtesy, The Gloaming Queen';
const G2 = 'G2. Mirror Court, The Gloaming Queen';
const G3 = 'G3. Bad Ground for Dancing, The Gloaming Queen';
const G4 = 'G4. Loose the Pale Hunt, The Gloaming Queen';
const G5 = 'G5. Kindly Lie, The Gloaming Queen';
const G6 = 'G6. Thorn Through Glass, The Gloaming Queen';
const G7 = 'G7. Silver Footfall, The Gloaming Queen';
const G8 = 'G8. Last Court, The Gloaming Queen';
const LAND = 7;
const EAST = 0;
const SOUTH = Math.PI / 2;
const WEST = Math.PI;
const QUARTER = Math.PI / 2;
/** A small turn beside an edge: of the test, no number of the game. */
const BESIDE = radians(1);
/** Words of the plan's prose for a count and for a place in a row: words of English, no numbers of the game. */
const COUNTS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
const PLACES = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

const queen = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
/** A point of the ring by its bearing and its radius from the ring's middle. */
const on = (f: LordFixture, angle: number, r: number): Vec => at(ringOf(f), angle, r);
/** True when a point is in any standing mark of hers. */
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => inside(h.shape, p));
/** True when a point is in a mark of hers that hurts now. */
const hurts = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => h.phase === 'live' && inside(h.shape, p));
const part = (f: LordFixture, name: string): Hazard | undefined => hazards(f).find((h) => h.own['part'] === name);
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
/** The ticks of a tell: with the first pass's hold in the first loop of Phase I (l.33). */
const tellTicks = (f: LordFixture, tellS: number): number =>
  f.ctx.ticks(tellS + (own(f).phase === 1 && own(f).loop === 0 ? kit(f).firstLoopExtraS : 0));
/** The hits the rider took from one card. */
const hitsOf = (f: LordFixture, attack: string) => events(f, 'riderHit').filter((e) => e.attack === attack);
/** The marks of one card that stand. */
const marksOf = (f: LordFixture, attack: string): Hazard[] => hazards(f).filter((h) => h.attack === attack);
/** The middles of her copies that stand. */
const copies = (f: LordFixture): Vec[] =>
  view(f).props.filter((p) => p.kind === 'copy').map((p) => {
    const s = p.shape as { x: number; y: number };
    expect(p.solid).toBe(false);
    return { x: s.x, y: s.y };
  });
const near = (list: Vec[], p: Vec): boolean => list.some((q) => away(q, p) < NEAR);
/** The fineness of a search for room and of a turn of a pair: of the test, no number of the game. */
const GRID = 96;
const TURN_STEPS = 32;
/** A mark turned about the ring's middle. */
function turned(f: LordFixture, shape: HazardShape, by: number): Shape {
  const ring = ringOf(f);
  // Its hole filled (CONTRACT 3C, wholeOf): this lord lays no shape with a hole, and the mark turned is a sector.
  const s = wholeOf(shape) as Shape & { kind: 'sector' };
  const p = at(ring, Math.atan2(s.y - ring.y, s.x - ring.x) + by, away(s, ring));
  return { ...s, x: p.x, y: p.y, dir: s.dir + by };
}
/** True when some place inside the wall is boss_safe_gap_L / 2 clear of every one of the shapes (l.30), by a fine grid. */
function room(f: LordFixture, shapes: HazardShape[]): boolean {
  // PICK (CONTRACT 3C, wholeOf): a hole is read as no room, which is wrong toward danger only; no lord lays one.
  const wholes = shapes.map(wholeOf);
  const ring = ringOf(f);
  const k = kit(f);
  for (let i = 0; i <= GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const p = at(ring, (2 * Math.PI * j) / GRID, ((ring.r - k.wayOutClearL / 2) * i) / GRID);
      if (wholes.every((s) => !inShape(s, p, k.safeGapL / 2))) return true;
    }
  }
  return false;
}
/**
 * A mark kept from an earlier card, by the test's hand (no card of this lord keeps one into this slot): the
 * frame counts it with the card's own at the lock (l.33).
 */
function keepMark(f: LordFixture, shape: Shape): Shape {
  const tick = f.state.clock.tick;
  const until = tick + f.ctx.ticks(kit(f).approachS) * GRID;
  const h = addHazard(f.state, { ownerId: lordBody(f).id, owner: 'boss', attack: 'kept by the test', class: 'Hit', phase: 'live', shape, liveAt: tick, endAt: until, once: true, raw: 0, own: { card: 'test' } });
  own(f).held.push({ id: h.id, card: 'test', until });
  return shape;
}
/** The pairs a card tries in its order: on the rider's bearing, the second to the other side, then the pair turned by 32nds, the nearer turn first. */
function pairsOf(first: number, apart: number): [number, number][] {
  const pairs: [number, number][] = [[first, first + apart], [first, first - apart]];
  for (let i = 1; i <= TURN_STEPS / 2; i++) {
    for (const s of [1, -1]) pairs.push([first + (s * 2 * Math.PI * i) / TURN_STEPS, first + (s * 2 * Math.PI * i) / TURN_STEPS + apart]);
  }
  return pairs;
}
/** The difference of two angles, from 0 to half a turn. */
const turnBetween = (a: number, b: number): number => Math.abs(((((a - b) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
/** How far it is from a point to the ring's wall along a direction. */
function toRim(f: LordFixture, p: Vec, dir: number): number {
  const ring = ringOf(f);
  const dx = p.x - ring.x;
  const dy = p.y - ring.y;
  const b = dx * Math.cos(dir) + dy * Math.sin(dir);
  return -b + Math.sqrt(b * b - (dx * dx + dy * dy - ring.r * ring.r));
}
/** Run a card of the real rider's fight to its recovery, the rider put where `place` says on every tick. */
function struckBy(f: LordFixture, card: string, place: () => Vec | null): void {
  until(f, () => {
    const p = place();
    if (p) rideTo(f, p);
    return own(f).step === 'recovery' && own(f).card === card;
  }, `${card}'s recovery`);
}
/** The real rider is kept alive by the test's hand, so that a later card's one hit can be counted. */
function whole(f: LordFixture): void {
  f.state.rider.hp = f.state.rider.maxHp;
}
/** Put her body at a place by the test's hand. */
function stand(f: LordFixture, p: Vec): void {
  const body = lordBody(f);
  body.pos = { ...p };
  body.prev = { ...p };
}

describe('G1 Thorn Courtesy', () => {
  const [within] = take(G1, 'When', '^Within NUM L on its slot');
  const [tellS, fanDeg] = take(G1, 'Tell', '^Cone, NUM s\\. A fine crescent passes through the NUM-degree fan');
  const [strikeS, depth, reach] = take(G1, 'Strike', '^NUM s, Hit\\. Wand flicks a moving NUM L deep leading edge of thorns to NUM L within that fan');
  const [recoveryS] = take(G1, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: she walks into its range; a fan from her front foot on the rider; an edge of thorns runs out through it and the ground behind the edge is spent', () => {
    const f = queen();
    const body = enter(f);
    expect(own(f)).toMatchObject({ step: 'approach', slot: 0 });
    untilStep(f, 'tell', 'G1');
    expect(own(f)).toMatchObject({ slot: 0, fallback: false });
    expect(away(f.state.rider.pos, body.pos)).toBeLessThanOrEqual(within! + NEAR);
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const foot = at(body.pos, aim, body.hurtRadius);
    const half = radians(fanDeg!) / 2;
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Thorn Courtesy', owner: 'boss', ownerId: body.id });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    const fan = marks[0]!.shape;
    expect(inside(fan, at(foot, aim, reach! - NEAR))).toBe(true);
    expect(inside(fan, at(foot, aim, reach! + NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(inside(fan, at(foot, aim + side * (half - BESIDE), reach! - NEAR))).toBe(true);
      expect(inside(fan, at(foot, aim + side * (half + BESIDE), reach! / 2))).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'G1' });
    const of = f.ctx.ticks(strikeS!);
    const stood = { ...body.pos };
    for (let t = 0; t < of; t++) {
      const lead = (reach! * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, at(foot, aim, lead - NEAR))).toBe(true);
      expect(hurts(f, at(foot, aim, lead + NEAR))).toBe(false);
      for (const side of [-1, 1]) expect(hurts(f, at(foot, aim + side * (half - BESIDE), lead - NEAR))).toBe(true);
      // "Spent ground disappears behind the edge."
      if (lead - depth! > NEAR) expect(hurts(f, at(foot, aim, lead - depth! - NEAR))).toBe(false);
      tick(f);
    }
    expect(away(body.pos, stood)).toBe(0);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G1' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('is not begun on a rider out of its reach: after the approach the slot gives the plain fallback, G3, with a plain recovery', () => {
    const f = queen();
    enter(f);
    const far = on(f, SOUTH, ringOf(f).r - 1);
    until(f, () => { rideTo(f, far); return own(f).step === 'tell'; }, 'the tell of the first slot');
    expect(own(f)).toMatchObject({ card: 'G3', slot: 0, fallback: true });
    untilStep(f, 'recovery', 'G3');
    expect(f.state.boss!.open).toBe(false);
    const [plain] = take(G3, 'Recovery', '^NUM s plain');
    expect(lasts(f)).toBe(f.ctx.ticks(plain!));
  });

  it('hurts the rider once, as a Hit of a lord', () => {
    const f = queen(true);
    const body = enter(f);
    untilStep(f, 'recovery', 'G1');
    const hits = hitsOf(f, 'Thorn Courtesy');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Hit', from: body.id });
  });
});

describe('G2 Mirror Court', () => {
  const [beside, copyR] = take(G2, 'When', 'Place one translucent copy NUM degrees to each side of the line from arena center to the Queen, at radius NUM L');
  const [wide, tellS] = take(G2, 'Tell', '^True NUM L wide Bolt line from the queen to the rim, NUM s');
  const [paceL, paceS, most] = take(G2, 'Strike', 'runs down the one real line at NUM L per NUM s; strike duration is the marked length divided by that pace \\(up to NUM s\\)');
  const [lingerS] = take(G2, 'Strike', 'stays live until NUM s after the strike ends');
  const [recoveryS] = take(G2, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: one true line from her front foot through the rider to the wall and two copies that are no marks; the ribbon runs down it and what it has trodden stays live; the line lingers, then is gone; the copies fold with the recovery', () => {
    const f = queen();
    const body = enter(f);
    untilStep(f, 'tell', 'G2');
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const ring = ringOf(f);
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(bearingOf(body.pos, f.state.rider.pos));
    const foot = at(body.pos, aim, body.hurtRadius);
    const length = toRim(f, foot, aim);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Mirror Court', ownerId: body.id });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    const line = marks[0]!.shape;
    expect(inside(line, f.state.rider.pos)).toBe(true);
    expect(inside(line, at(foot, aim, length - wide!))).toBe(true);
    for (const side of [-1, 1]) {
      expect(inside(line, at(at(foot, aim, length / 2), aim + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
      expect(inside(line, at(at(foot, aim, length / 2), aim + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
    }
    // The copies: either side of the line from the arena's middle to her, and no mark under them.
    const toHer = bearingOf(ring, body.pos);
    const figures = copies(f);
    expect(figures).toHaveLength(2);
    for (const side of [-1, 1]) {
      const p = at(ring, toHer + side * radians(beside!), copyR!);
      expect(near(figures, p)).toBe(true);
      expect(marked(f, p)).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'G2' });
    const of = Math.max(1, f.ctx.ticks((length * paceS!) / paceL!));
    expect(of).toBeLessThanOrEqual(f.ctx.ticks(most!));
    // The longest line is the ring's own width: "up to 1.34 s".
    expect(f.ctx.ticks((2 * ring.r * paceS!) / paceL!)).toBeLessThanOrEqual(f.ctx.ticks(most!));
    for (let t = 0; t < of; t++) {
      const lead = (length * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, at(foot, aim, lead - NEAR))).toBe(true);
      // "extending the live area only behind the front".
      expect(hurts(f, at(foot, aim, NEAR))).toBe(true);
      if (lead + wide! < length) expect(hurts(f, at(foot, aim, lead + wide!))).toBe(false);
      expect(copies(f)).toHaveLength(2);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G2' });
    // "stays live until 0.45 s after the strike ends".
    const gone = own(f).from + f.ctx.ticks(lingerS!);
    while (f.state.clock.tick < gone) {
      expect(marksOf(f, 'Mirror Court')).toHaveLength(1);
      expect(hurts(f, at(foot, aim, length / 2))).toBe(true);
      expect(own(f).step).toBe('recovery');
      tick(f);
    }
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(copies(f)).toHaveLength(2);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(copies(f)).toHaveLength(0);
  });

  it('when she stands on the arena\'s middle the copies stand either side of the gate axis', () => {
    const f = queen();
    enter(f);
    const ring = ringOf(f);
    until(f, () => own(f).step === 'rest' && own(f).slot === 0, 'the rest after the first slot');
    stand(f, ring);
    rideTo(f, on(f, SOUTH, kit(f).standL));
    untilStep(f, 'tell', 'G2');
    const figures = copies(f);
    expect(figures).toHaveLength(2);
    for (const side of [-1, 1]) expect(near(figures, at(ring, view(f).gate + side * radians(beside!), copyR!))).toBe(true);
  });

  it('hurts the rider once, as a Heavy hit of a lord, though he stands on the line through the strike and the linger', () => {
    const f = queen(true);
    const body = enter(f);
    until(f, () => { whole(f); return own(f).step === 'recovery' && own(f).card === 'G2'; }, 'G2\'s recovery');
    ticksOn(f, f.ctx.ticks(lingerS!));
    const hits = hitsOf(f, 'Mirror Court');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
  });

  it('in the linger the line still hurts once, as the same Heavy hit, and ends with it', () => {
    const f = queen(true);
    enter(f);
    untilStep(f, 'tell', 'G2');
    whole(f);
    const rider = { ...f.state.rider.pos };
    const aim = own(f).aim;
    // He steps off the line before the ribbon runs, and rides back onto it in the recovery.
    rideTo(f, at(rider, aim + QUARTER, wide! * 2));
    untilStep(f, 'recovery', 'G2');
    expect(hitsOf(f, 'Mirror Court')).toHaveLength(0);
    rideTo(f, rider);
    tick(f);
    tick(f);
    const hits = hitsOf(f, 'Mirror Court');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy' });
    expect(marksOf(f, 'Mirror Court')).toHaveLength(0);
  });
});

/** Run so many ticks. */
function ticksOn(f: LordFixture, n: number): void {
  for (let i = 0; i < n; i++) tick(f);
}

describe('G3 Bad Ground for Dancing', () => {
  const [gapDeg] = take(G3, 'When', 'Leave a NUM-degree gap aimed inward toward the arena center');
  const [tellS, r, band] = take(G3, 'Tell', '^Fixed thin Landing ring, NUM s, centre-line radius NUM L and band width NUM L');
  const [strikeS, onS, offS] = take(G3, 'Strike', '^NUM s, Hit\\. Thorn stems and dark bluebells rise at NUM s and stand active inside the ring band to NUM s');
  const [plainS, openS] = take(G3, 'Recovery', '^NUM s plain, NUM s open');
  const half = radians(gapDeg!) / 2;

  it('from its warning to its strike: a thin ring band about the rider with one blank gap toward the arena\'s middle; it hurts between its two named instants; open in the last slot of the loop', () => {
    const f = queen();
    enter(f);
    const p = on(f, EAST, r!);
    toTell(f, 'G3', () => rideTo(f, p));
    expect(own(f)).toMatchObject({ phase: 1, slot: 2, fallback: false });
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Bad Ground for Dancing' });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    // The arena's middle is west of him: the gap looks west.
    expect(marked(f, at(p, WEST, r!))).toBe(false);
    for (const side of [-1, 1]) {
      expect(marked(f, at(p, WEST + side * (half - BESIDE), r!))).toBe(false);
      expect(marked(f, at(p, WEST + side * (half + BESIDE), r!))).toBe(true);
    }
    for (const dir of [EAST, SOUTH, -SOUTH]) {
      expect(marked(f, at(p, dir, r! - band! / 2 + NEAR))).toBe(true);
      expect(marked(f, at(p, dir, r! - band! / 2 - NEAR))).toBe(false);
      expect(marked(f, at(p, dir, r! + band! / 2 - NEAR))).toBe(true);
      expect(marked(f, at(p, dir, r! + band! / 2 + NEAR))).toBe(false);
    }
    // "Stay in the open middle".
    expect(marked(f, p)).toBe(false);
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    const onBand = at(p, EAST, r!);
    for (let t = 0; t < of; t++) {
      const live = t >= f.ctx.ticks(onS!) && t < f.ctx.ticks(offS!);
      expect(hurts(f, onBand)).toBe(live);
      expect(hurts(f, at(p, WEST, r!))).toBe(false);
      expect(hurts(f, p)).toBe(false);
      expect(hazards(f)).toHaveLength(t < f.ctx.ticks(offS!) ? 1 : 0);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G3' });
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('about a rider on the arena\'s middle the gap looks toward the gate', () => {
    const f = queen();
    enter(f);
    untilStep(f, 'tell', 'G3');
    const p = { ...f.state.rider.pos };
    expect(away(p, ringOf(f))).toBe(0);
    const gate = view(f).gate;
    expect(marked(f, at(p, gate, r!))).toBe(false);
    expect(marked(f, at(p, gate + half + BESIDE, r!))).toBe(true);
    expect(marked(f, at(p, gate + Math.PI, r!))).toBe(true);
  });

  it('the rider who stays in the open middle is not hurt; the rider on the band is hurt once, as a Hit of a lord', () => {
    const still = queen(true);
    enter(still);
    until(still, () => { whole(still); return own(still).step === 'recovery' && own(still).card === 'G3'; }, 'G3\'s recovery');
    expect(hitsOf(still, 'Bad Ground for Dancing')).toHaveLength(0);

    const f = queen(true);
    const body = enter(f);
    untilStep(f, 'tell', 'G3');
    whole(f);
    const p = { ...f.state.rider.pos };
    struckBy(f, 'G3', () => (own(f).step === 'strike' ? at(p, view(f).gate + Math.PI, r!) : null));
    const hits = hitsOf(f, 'Bad Ground for Dancing');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Hit', from: body.id });
  });
});

describe('G4 Loose the Pale Hunt', () => {
  const [out] = take(G4, 'When', 'legal opposite points near the stones at radius NUM L');
  const [r, tellS] = take(G4, 'Tell', '^Two neutral spawn marks of radius NUM L .*?, NUM s');
  const [strikeS] = take(G4, 'Strike', '^NUM s, no damage');
  const [recoveryS] = take(G4, 'Recovery', '^NUM s\\.');
  const [restS] = take(SECTION, 'Helpers', 'Post-call rest: NUM s');
  const [cap] = takeWords(SECTION, 'Helpers', '^(\\w+) base Gloam Hounds at most');

  it('once, on the entry of Phase II: two neutral marks opposite each other, clear of the rider; two hounds step out at them, nothing of it hurts, and the rest after it is the post-call rest; the loop never calls again', () => {
    const f = queen(true);
    const body = enter(f);
    toPhase(f, 2);
    whole(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G4', phase: 2, slot: -1, fallback: false });
    const ring = ringOf(f);
    const marks = view(f).marks;
    expect(marks).toHaveLength(COUNTS.indexOf(cap!.toLowerCase()));
    expect(marks).toHaveLength(2);
    expect(hazards(f)).toHaveLength(0);
    for (const m of marks) {
      expect(m).toMatchObject({ kind: 'entry', card: 'G4', r });
      expect(away(m, ring)).toBeCloseTo(out!);
      expect(away(m, f.state.rider.pos)).toBeGreaterThanOrEqual(kit(f).helperClearL + r!);
    }
    // Opposite across the ring's middle, and square to the line from her to the rider: her left first.
    expect(marks[0]!.x + marks[1]!.x).toBeCloseTo(2 * ring.x);
    expect(marks[0]!.y + marks[1]!.y).toBeCloseTo(2 * ring.y);
    expect(bearingOf(ring, marks[0]!)).toBeCloseTo(bearingOf(body.pos, f.state.rider.pos) - QUARTER);
    const before = f.calls.spawned.length;
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    expect(own(f).step).toBe('strike');
    const called = f.calls.spawned.slice(before);
    expect(called.map((s) => s.pos)).toEqual(marks.map((m) => ({ x: m.x, y: m.y })));
    expect(called.every((s) => s.form === 'helper')).toBe(true);
    expect(own(f).helpers).toHaveLength(2);
    for (const h of own(f).helpers) {
      const hound = f.state.enemies.find((e) => e.id === h.id)!;
      expect(hound).toMatchObject({ contact: false, targetable: true, gone: false });
    }
    expect(lasts(f)).toBe(f.ctx.ticks(strikeS!));
    expect(view(f).marks).toHaveLength(0);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).step).toBe('rest');
    expect(lasts(f)).toBe(f.ctx.ticks(restS!));
    expect(hitsOf(f, 'Loose the Pale Hunt')).toHaveLength(0);
    // The loop of Phase II: G6, G1 (or the fallback out of its range), G5, and again; G4 never.
    const seen: string[] = [];
    until(f, () => {
      whole(f);
      if (own(f).step === 'tell' && seen[seen.length - 1] !== `${own(f).loop}/${own(f).slot}/${own(f).card}`) seen.push(`${own(f).loop}/${own(f).slot}/${own(f).card}`);
      return own(f).loop === 1 && own(f).slot === 1;
    }, 'the second slot of the second loop');
    expect(seen.some((s) => s.endsWith('G4'))).toBe(false);
    expect(seen[0]).toBe('0/0/G6');
    expect(seen.some((s) => s === '0/2/G5')).toBe(true);
    expect(seen.some((s) => s === '1/0/G6')).toBe(true);
    expect(f.calls.spawned.length).toBe(before + 2);
  });
});

describe('G5 Kindly Lie', () => {
  const [aside] = take(G5, 'When', 'reflected queen NUM L left or right of the real one');
  const [r, tellS] = take(G5, 'Tell', '^One real NUM L radius Landing ring, NUM s');
  const [strikeS, onS, offS] = take(G5, 'Strike', '^NUM s, Crushing once\\. .* thorns shutter over the disk at NUM s and hold there to NUM s');
  const [plainS, openS] = take(G5, 'Recovery', '^NUM s plain, NUM s open');
  /** To the first tell of G5, the bodiless rider held at a place. */
  function toG5(f: LordFixture, bearing: number): void {
    enter(f);
    toPhase(f, 2);
    const p = on(f, bearing, kit(f).standL);
    toTell(f, 'G5', () => rideTo(f, p));
  }

  it('from its warning to its strike: one disk on the rider and one copy beside her, on the side farther from him, with no mark; the disk hurts between its two named instants; open in the last slot of the loop', () => {
    const f = queen();
    toG5(f, EAST);
    const rider = { ...f.state.rider.pos };
    const body = lordBody(f);
    expect(own(f)).toMatchObject({ phase: 2, slot: 2, fallback: false });
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Kindly Lie', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    expect(marks[0]!.shape).toMatchObject({ kind: 'circle', x: rider.x, y: rider.y, r });
    // He is east of her: the copy stands on her west, the screen's left.
    expect(rider.x).toBeGreaterThan(body.pos.x);
    const figures = copies(f);
    expect(figures).toHaveLength(1);
    expect(away(figures[0]!, at(body.pos, WEST, aside!))).toBeLessThan(NEAR);
    expect(marked(f, figures[0]!)).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const live = t >= f.ctx.ticks(onS!) && t < f.ctx.ticks(offS!);
      expect(hurts(f, rider)).toBe(live);
      expect(hazards(f)).toHaveLength(t < f.ctx.ticks(offS!) ? 1 : 0);
      expect(copies(f)).toHaveLength(1);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G5' });
    expect(f.state.boss!.open).toBe(true);
    expect(copies(f)).toHaveLength(1);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
    expect(copies(f)).toHaveLength(0);
  });

  it('a rider on her west: the copy stands on her east; a copy the wall leaves no floor is turned about her to legal floor', () => {
    const west = queen();
    toG5(west, WEST);
    const body = lordBody(west);
    expect(west.state.rider.pos.x).toBeLessThan(body.pos.x);
    expect(away(copies(west)[0]!, at(body.pos, EAST, aside!))).toBeLessThan(NEAR);

    // By the test's hand she stands by the west wall and the rider east of her: her west is no floor.
    const g = queen();
    enter(g);
    toPhase(g, 2);
    const ring = ringOf(g);
    const edge = on(g, WEST, ring.r - lordBody(g).radius);
    until(g, () => { rideTo(g, ring); return own(g).step === 'rest' && own(g).slot === 1; }, 'the rest before G5');
    stand(g, edge);
    untilStep(g, 'tell', 'G5');
    const figures = copies(g);
    expect(figures).toHaveLength(1);
    expect(away(figures[0]!, edge)).toBeCloseTo(aside!);
    expect(away(figures[0]!, ring)).toBeLessThanOrEqual(ring.r - lordBody(g).radius + NEAR);
    expect(away(figures[0]!, at(edge, WEST, aside!))).toBeGreaterThan(NEAR);
  });

  it('hurts the rider once, as a Crushing hit of a lord', () => {
    const f = queen(true);
    const body = enter(f);
    toPhase(f, 2);
    until(f, () => { whole(f); return own(f).step === 'recovery' && own(f).card === 'G5'; }, 'G5\'s recovery');
    const hits = hitsOf(f, 'Kindly Lie');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: body.id });
  });
});

describe('G6 Thorn Through Glass', () => {
  const [wide, far, aside] = take(G6, 'When', 'lock a NUM L Bolt line up to NUM L toward the rider or rim\\. Form one pale false silhouette at a legal NUM L offset across the line');
  const [tellS] = take(G6, 'Tell', '^One true Bolt line, NUM s');
  const [strikeS, from] = take(G6, 'Strike', '^NUM s, Heavy once from NUM s');
  const [recoveryS] = take(G6, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: one line from her front foot toward the rider and one copy across it with no mark; the whole line hurts for the whole strike; the copy folds with the recovery', () => {
    const f = queen();
    const body = enter(f);
    toPhase(f, 2);
    untilStep(f, 'tell', 'G6');
    expect(own(f)).toMatchObject({ phase: 2, slot: 0, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(bearingOf(body.pos, f.state.rider.pos));
    const foot = at(body.pos, aim, body.hurtRadius);
    const length = Math.min(far!, toRim(f, foot, aim));
    expect(length).toBe(far);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Thorn Through Glass', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    const line = marks[0]!.shape;
    expect(inside(line, at(foot, aim, length - wide!))).toBe(true);
    expect(inside(line, at(foot, aim, length + wide!))).toBe(false);
    for (const side of [-1, 1]) {
      expect(inside(line, at(at(foot, aim, length / 2), aim + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
      expect(inside(line, at(at(foot, aim, length / 2), aim + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
    }
    const figures = copies(f);
    expect(figures).toHaveLength(1);
    expect(away(figures[0]!, at(body.pos, aim + QUARTER, aside!))).toBeLessThan(NEAR);
    expect(marked(f, figures[0]!)).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    expect(from).toBe(0);
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      expect(hazards(f)).toHaveLength(1);
      for (const share of [NEAR, 1 / 2, 1 - NEAR]) expect(hurts(f, at(foot, aim, length * share))).toBe(true);
      expect(copies(f)).toHaveLength(1);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G6' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(copies(f)).toHaveLength(1);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(copies(f)).toHaveLength(0);
  });

  it('the wall cuts the line short; the copy vanishes on her first hit', () => {
    const f = queen();
    const body = enter(f);
    toPhase(f, 2);
    // By the test's hand she stands half way to the south wall and the rider by that wall, straight below her.
    const ring = ringOf(f);
    stand(f, on(f, SOUTH, ring.r / 2));
    const p = on(f, SOUTH, ring.r - kit(f).riderBodyR);
    toTell(f, 'G6', () => rideTo(f, p));
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const foot = at(body.pos, aim, body.hurtRadius);
    const length = toRim(f, foot, aim);
    expect(length).toBeLessThan(far!);
    const line = hazards(f)[0]!.shape;
    expect(inside(line, at(foot, aim, length - wide!))).toBe(true);
    expect(inside(line, at(foot, aim, length + wide!))).toBe(false);
    expect(copies(f)).toHaveLength(1);
    hit(f, 1);
    tick(f);
    expect(copies(f)).toHaveLength(0);
    expect(hazards(f)).toHaveLength(1);
  });

  it('hurts the rider once, as a Heavy hit of a lord', () => {
    const f = queen(true);
    const body = enter(f);
    toPhase(f, 2);
    until(f, () => { whole(f); return own(f).step === 'recovery' && own(f).card === 'G6'; }, 'G6\'s recovery');
    const hits = hitsOf(f, 'Thorn Through Glass');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
  });
});

describe('G7 Silver Footfall', () => {
  // The plan's curve between keys, read a second way: the two handles from the plan's own line (not from the
  // data's names, which queen.ts reads) and the curve walked point by point (not by late.ts's halvings).
  const curveLine = readFileSync(join(ROOT, 'game-plan/ENEMIES-animation.md'), 'utf8')
    .split('\n')
    .find((l) => l.startsWith('- Between keys each moving layer travels with `ease-in-out`'));
  const handles = new RegExp(`\`ease-in-out\`, cubic-bezier\\(${NUM}, ${NUM}, ${NUM}, ${NUM}\\)`).exec(curveLine ?? '');
  if (!handles) throw new Error('game-plan/ENEMIES-animation.md names no curve between the keys of a tell');
  const [x1, y1, x2, y2] = handles.slice(1).map(Number) as [number, number, number, number];
  /** The curve's points from its start to its end, close together (a count of the test's, none of the game). */
  const POINTS = 1 << 12;
  const walked = Array.from({ length: POINTS + 1 }, (_, i) => {
    const u = i / POINTS;
    const v = 1 - u;
    return { t: 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u, share: 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u };
  });
  const ease = (s: number): number => {
    if (s <= 0) return 0;
    if (s >= 1) return 1;
    const i = walked.findIndex((p) => p.t >= s);
    const a = walked[i - 1]!;
    const b = walked[i]!;
    return a.share + ((b.share - a.share) * (s - a.t)) / (b.t - a.t);
  };
  const [far, r, aside] = take(G7, 'When', 'up to NUM L toward the locked rider along a straight visible path; shorten to nearest legal stop\\. Lock a NUM L radius disk at the actual endpoint before moving\\. Two harmless copies track parallel at fixed NUM L left and right offsets');
  const [tellR, tellS] = take(G7, 'Tell', '^One real NUM L Landing ring, NUM s');
  const [strikeS, from, holdS] = take(G7, 'Strike', '^NUM s, Heavy once from NUM s\\. .* If followed by G1 the disk itself remains live until NUM s after strike end');
  const [recoveryS] = take(G7, 'Recovery', '^NUM s\\.');
  const [stepFirst, stepLast] = takeWords(G7, 'Wind-up', 'Ease movement between the (\\w+) and (\\w+) keys');
  const [keyCount] = takeWords(G7, 'Keys', '^(\\w+) wind-up keys');
  const keys = COUNTS.indexOf(keyCount!.toLowerCase());
  // The keys' times are the plan's (game-plan/ENEMIES-animation.md l.46 to l.48, by name from the data): as many
  // keys as the card names or as the tell's length asks, whichever is more; the last at its named share of the
  // tell, the others evenly before it.
  const lordData = queen().data;
  const count = Math.max(keys, lordData.number('tell_keys_min'), Math.ceil(tellS! / lordData.number('tell_key_every_s')));
  const stepFrom = (lordData.number('tell_last_key_share') * PLACES.indexOf(stepFirst!)) / (count - 1);
  const stepTo = (lordData.number('tell_last_key_share') * PLACES.indexOf(stepLast!)) / (count - 1);
  /**
   * To the first tell of Phase III, G7, with the bodiless rider at a place. Gives her place as it stood after
   * the last tick of the break, the tick before the one that began the tell.
   */
  function toG7(f: LordFixture, p: (f: LordFixture) => Vec): Vec {
    enter(f);
    toPhase(f, 2);
    rideTo(f, p(f));
    toGate(f);
    let before: Vec = { ...lordBody(f).pos };
    until(f, () => {
      if (own(f).step !== 'break') return true;
      before = { ...lordBody(f).pos };
      return false;
    }, 'the break ends');
    return before;
  }

  it('from its warning to its strike: a disk locked where her step will end; she goes the path between two keys of the wind-up with a copy to either side; the disk hurts for the whole strike', () => {
    const f = queen();
    // The rider stands far from her: the whole step fits.
    toG7(f, (g) => at(lordBody(g).pos, bearingOf(lordBody(g).pos, ringOf(g)), far! * 2 + r!));
    const body = lordBody(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G7', phase: 3, slot: 0, fallback: false });
    expect(tellR).toBe(r);
    expect(keys).toBeGreaterThan(2);
    // The card's own count is the tell's count: its length asks no more keys than it names.
    expect(count).toBe(keys);
    expect(stepTo).toBeGreaterThan(stepFrom);
    // The later key is not the tell's last: she stands on the disk's middle before the strike.
    expect(stepTo).toBeLessThan(lordData.number('tell_last_key_share'));
    const aim = own(f).aim;
    const start = { ...body.pos };
    const stop = at(start, aim, far!);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Silver Footfall', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    expect(marks[0]!.shape).toMatchObject({ kind: 'circle', r });
    expect(away(marks[0]!.shape as unknown as Vec, stop)).toBeLessThan(NEAR);
    const tell = f.ctx.ticks(tellS!);
    const gone: number[] = [];
    for (let i = 1; i <= tell; i++) {
      // After the i-th tick of the tell: she stands until the earlier key, goes eased to the later one, then stands at the stop.
      const share = ease(Math.max(0, Math.min(1, (i / tell - stepFrom) / (stepTo - stepFrom))));
      const here = at(start, aim, far! * share);
      gone.push(away(body.pos, start));
      expect(own(f).step).toBe('tell');
      expect(away(body.pos, here)).toBeLessThan(NEAR);
      const figures = copies(f);
      expect(figures).toHaveLength(2);
      for (const side of [-1, 1]) expect(near(figures, at(here, aim + side * QUARTER, aside!))).toBe(true);
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, stop)).toBe(false);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'strike', card: 'G7' });
    expect(away(body.pos, stop)).toBeLessThan(NEAR);
    // HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 7): "eased, not an even pace
    // (l.632)". Her steps of one tick each: none goes back; they grow to the middle of the way and shrink
    // from it; the longest is longer than an even pace would make it and the first shorter. (The keys fall
    // between ticks, so the steps going in are not tick for tick the steps coming out.)
    const first = gone.findIndex((d) => d > NEAR);
    const last = gone.findIndex((d) => d > far! - NEAR);
    const paces = gone.slice(first, last + 1).map((d, i) => d - (gone[first + i - 1] ?? 0));
    expect(paces.length).toBeGreaterThan(4);
    const mid = Math.floor(paces.length / 2);
    paces.forEach((p, i) => {
      expect(p).toBeGreaterThan(0);
      if (i > 0 && i <= mid - 1) expect(p).toBeGreaterThan(paces[i - 1]!);
      if (i > mid + 1) expect(p).toBeLessThan(paces[i - 1]!);
    });
    expect(Math.max(...paces)).toBeGreaterThan(far! / paces.length + NEAR);
    expect(paces[0]!).toBeLessThan(far! / paces.length - NEAR);
    expect(from).toBe(0);
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      expect(hurts(f, stop)).toBe(true);
      expect(hurts(f, at(stop, aim, r! - NEAR))).toBe(true);
      expect(hurts(f, at(stop, aim, r! + NEAR))).toBe(false);
      expect(away(body.pos, stop)).toBeLessThan(NEAR);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G7' });
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(copies(f)).toHaveLength(0);
  });

  // HIS RULING (the same mail, point 7): "the disk is locked at the actual endpoint before moving (l.630)".
  it('the disk is locked on the tell\'s first tick at the place her heel will reach and never moves, wherever the rider rides after; a rider who rides into her path does not stop her short of it', () => {
    const f = queen();
    const before = toG7(f, (g) => at(lordBody(g).pos, bearingOf(lordBody(g).pos, ringOf(g)), far! * 2 + r!));
    const body = lordBody(f);
    const aim = own(f).aim;
    const start = { ...body.pos };
    const stop = at(start, aim, far!);
    const disk = () => hazards(f)[0]!.shape as unknown as Vec;
    // Locked before she has moved: after the tell's first tick, the tick that locked the disk, she stands
    // where she stood after the break's last tick (ROW O4129: the line asked her place of its own copy, taken
    // four lines above with no tick between, and was 0 whatever queen.ts did).
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G7' });
    expect(away(body.pos, before)).toBe(0);
    expect(away(disk(), stop)).toBeLessThan(NEAR);
    const locked = { x: disk().x, y: disk().y };
    // The rider rides onto the middle of her path, his body where hers will pass.
    rideTo(f, at(start, aim, far! / 2));
    let most = 0;
    while (own(f).step === 'tell') {
      expect(hazards(f)).toHaveLength(1);
      expect(disk()).toMatchObject(locked);
      expect(own(f).aim).toBe(aim);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'strike', card: 'G7' });
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      expect(disk()).toMatchObject(locked);
      most = Math.max(most, away(body.pos, locked));
      expect(away(body.pos, locked)).toBeLessThan(NEAR);
      tick(f);
    }
    console.log(`G7, a rider put on the middle of her path after the lock: her heel from the disk's middle through the strike, at most ${most.toFixed(6)} L`);
  });

  it('a Rise again in her step: the card ends, the disk goes with it and hurts no one, and she stands where it caught her, short of the place the disk was locked at', () => {
    const f = queen();
    toG7(f, (g) => at(lordBody(g).pos, bearingOf(lordBody(g).pos, ringOf(g)), far! * 2 + r!));
    const body = lordBody(f);
    const start = { ...body.pos };
    const stop = at(start, own(f).aim, far!);
    // Half of her way.
    until(f, () => away(body.pos, start) >= far! / 2, 'half of her step');
    expect(own(f).step).toBe('tell');
    const caught = { ...body.pos };
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    tick(f);
    expect(own(f).step).toBe('rest');
    expect(hazards(f)).toHaveLength(0);
    expect(copies(f)).toHaveLength(0);
    expect(hurts(f, stop)).toBe(false);
    expect(away(body.pos, caught)).toBe(0);
    expect(away(body.pos, stop)).toBeGreaterThan(NEAR);
    until(f, () => {
      if (own(f).step !== 'rest') return true;
      expect(away(body.pos, caught)).toBe(0);
      expect(hazards(f)).toHaveLength(0);
      return false;
    }, 'the rest ends');
  });

  it('followed by G1: the disk stays live for the hold after the strike, into the tell of G1; then it is gone', () => {
    const f = queen();
    toG7(f, (g) => at(lordBody(g).pos, bearingOf(lordBody(g).pos, ringOf(g)), far! + r!));
    const body = lordBody(f);
    untilStep(f, 'strike', 'G7');
    const stop = { ...body.pos };
    untilStep(f, 'recovery', 'G7');
    const gone = own(f).from + f.ctx.ticks(holdS!);
    let followed = 0;
    while (f.state.clock.tick < gone) {
      expect(marksOf(f, 'Silver Footfall')).toHaveLength(1);
      expect(marksOf(f, 'Silver Footfall')[0]!.phase).toBe('live');
      expect(hurts(f, stop)).toBe(true);
      if (own(f).step === 'tell') {
        // The named follow-up starts while the disk stands (l.33), with a fan of its own, and is no fallback.
        expect(own(f)).toMatchObject({ card: 'G1', slot: 1, fallback: false });
        expect(marksOf(f, 'Thorn Courtesy')).toHaveLength(1);
        followed += 1;
      }
      tick(f);
    }
    expect(followed).toBeGreaterThan(0);
    expect(marksOf(f, 'Silver Footfall')).toHaveLength(0);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G1' });
  });

  it('her step is cut short where her body would meet the rider\'s; a rider at her feet leaves her no step, and the copies then stand either side of the gate line', () => {
    const f = queen();
    const gap = far! / 2;
    toG7(f, (g) => at(lordBody(g).pos, bearingOf(lordBody(g).pos, ringOf(g)), lordBody(g).radius + kit(g).riderBodyR + gap));
    const body = lordBody(f);
    const start = { ...body.pos };
    const aim = own(f).aim;
    expect(away(hazards(f)[0]!.shape as unknown as Vec, at(start, aim, gap))).toBeLessThan(NEAR);
    untilStep(f, 'strike', 'G7');
    expect(away(body.pos, at(start, aim, gap))).toBeLessThan(NEAR);
    expect(away(body.pos, f.state.rider.pos)).toBeGreaterThanOrEqual(body.radius + kit(f).riderBodyR - NEAR);

    const g = queen();
    toG7(g, (h) => at(lordBody(h).pos, bearingOf(lordBody(h).pos, ringOf(h)), lordBody(h).radius + kit(h).riderBodyR));
    const still = lordBody(g);
    const stood = { ...still.pos };
    expect(away(hazards(g)[0]!.shape as unknown as Vec, stood)).toBeLessThan(NEAR);
    const figures = copies(g);
    for (const side of [-1, 1]) {
      const p = at(stood, view(g).gate + side * QUARTER, aside!);
      if (away(p, ringOf(g)) <= ringOf(g).r - still.radius) expect(near(figures, p)).toBe(true);
    }
    expect(figures.length).toBeGreaterThan(0);
    untilStep(g, 'strike', 'G7');
    expect(away(still.pos, stood)).toBeLessThan(NEAR);
  });

  it('hurts the rider once, as a Heavy hit of a lord, in the strike or in the hold', () => {
    const f = queen(true);
    const body = enter(f);
    toPhase(f, 3);
    whole(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'G7' });
    const disk = hazards(f)[0]!.shape as unknown as Vec;
    const spot = { x: disk.x, y: disk.y };
    const clear = at(spot, own(f).aim + QUARTER, r! * 3);
    struckBy(f, 'G7', () => { whole(f); return own(f).step === 'tell' ? clear : spot; });
    let hits = hitsOf(f, 'Silver Footfall');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
    expect(marksOf(f, 'Silver Footfall')).toHaveLength(0);

    const g = queen(true);
    enter(g);
    toPhase(g, 3);
    whole(g);
    const mark = hazards(g)[0]!.shape as unknown as Vec;
    const place = { x: mark.x, y: mark.y };
    const off = at(place, own(g).aim + QUARTER, r! * 3);
    struckBy(g, 'G7', () => { whole(g); return off; });
    expect(hitsOf(g, 'Silver Footfall')).toHaveLength(0);
    rideTo(g, place);
    tick(g);
    tick(g);
    hits = hitsOf(g, 'Silver Footfall');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy' });
    expect(marksOf(g, 'Silver Footfall')).toHaveLength(0);
  });
});

describe('G8 Last Court', () => {
  const [fanDeg, reach, apartDeg, refuge, narrowDeg, seamFrom, wideDeg] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L\\. .* the NUM-degree seam counts only from NUM L from the rosette outward, the NUM-degree seam along its whole length');
  const [tellS] = take(G8, 'Tell', '^Two real Cone marks, NUM s');
  const [strikeS, firstOn, depth, toward, firstOff, secondOn, end] = take(G8, 'Strike', '^NUM s, Crushing once\\. At NUM s .* sends a NUM L deep front toward NUM L; at NUM s .* At NUM s she bows from the opposite hip .* At NUM s elbows');
  const [plainS, openS] = take(G8, 'Recovery', '^NUM s plain, NUM s open');
  const half = radians(fanDeg!) / 2;
  const apart = radians(apartDeg!);
  /** To the first tell of G8, the rider held at a place. */
  function toG8(f: LordFixture, p: () => Vec): void {
    enter(f);
    toPhase(f, 3);
    toTell(f, 'G8', () => { if (f.state.rider.maxHp > 0) whole(f); rideTo(f, p()); });
  }

  it('from its warning to its strike: two sectors about the arena\'s middle round a refuge, the first on the rider\'s bearing; a front runs out through the first, a gap, a front runs out through the second; the refuge and the two seams never fill; open as her signature', () => {
    const f = queen();
    const stand_ = (): Vec => on(f, EAST, (refuge! + reach!) / 2);
    toG8(f, stand_);
    expect(own(f)).toMatchObject({ phase: 3, slot: 3, fallback: false });
    // The seams are what the two sectors leave of the turn.
    expect(narrowDeg).toBeCloseTo(apartDeg! - fanDeg!);
    expect(wideDeg).toBeCloseTo(360 - apartDeg! - fanDeg!);
    expect(toward).toBe(reach);
    expect(seamFrom).toBeGreaterThan(refuge!);
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Last Court', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    }
    const first = part(f, 'first')!.shape;
    const second = part(f, 'second')!.shape;
    const axes = [EAST, EAST + apart];
    [first, second].forEach((s, i) => {
      const axis = axes[i]!;
      expect(inside(s, on(f, axis, reach! - NEAR))).toBe(true);
      expect(inside(s, on(f, axis, reach! + NEAR))).toBe(false);
      expect(inside(s, on(f, axis, refuge! + NEAR))).toBe(true);
      expect(inside(s, on(f, axis, refuge! - NEAR))).toBe(false);
      for (const side of [-1, 1]) {
        expect(inside(s, on(f, axis + side * (half - BESIDE), reach! - NEAR))).toBe(true);
        expect(inside(s, on(f, axis + side * (half + BESIDE), reach! - NEAR))).toBe(false);
      }
    });
    // The narrow seam between them, the wide seam on the far side, and the refuge: no mark.
    const narrow = on(f, EAST + apart / 2, reach! - NEAR);
    const wideSeam = on(f, EAST + apart / 2 + Math.PI, reach! - NEAR);
    for (const p of [narrow, wideSeam, { ...ringOf(f) }]) expect(marked(f, p)).toBe(false);
    // One copy in each seam, outside both marks.
    const figures = copies(f);
    expect(figures).toHaveLength(2);
    for (const p of figures) expect(marked(f, p)).toBe(false);
    expect(near(figures, on(f, EAST + apart / 2, reach!))).toBe(true);
    expect(near(figures, on(f, EAST + apart / 2 + Math.PI, reach!))).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const of = f.ctx.ticks(strikeS!);
    expect(f.ctx.ticks(end!)).toBe(of);
    expect(firstOn).toBe(0);
    const off = f.ctx.ticks(firstOff!);
    const on2 = f.ctx.ticks(secondOn!);
    for (let t = 0; t < of; t++) {
      const run = (axis: number, since: number, ticksOf: number): void => {
        const lead = refuge! + ((reach! - refuge!) * (t - since + 1)) / ticksOf;
        expect(hurts(f, on(f, axis, lead - NEAR))).toBe(true);
        expect(hurts(f, on(f, axis, lead + NEAR))).toBe(false);
        if (lead - depth! > refuge! + NEAR) expect(hurts(f, on(f, axis, lead - depth! - NEAR))).toBe(false);
        expect(hurts(f, on(f, axis + half - BESIDE, lead - NEAR))).toBe(true);
      };
      if (t < off) {
        run(axes[0]!, 0, off);
        expect(part(f, 'second')!.phase).toBe('tell');
      } else {
        expect(part(f, 'first')).toBeUndefined();
        if (t < on2) expect(hazards(f).some((h) => h.phase === 'live')).toBe(false);
        // "launches the other front at the same pace".
        else run(axes[1]!, on2, of - on2);
      }
      for (const p of [narrow, wideSeam, { ...ringOf(f) }]) expect(hurts(f, p)).toBe(false);
      tick(f);
    }
    expect(of - on2).toBe(off);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'G8' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
    expect(copies(f)).toHaveLength(0);
  });

  it('a pair that leaves no room on the rider\'s bearing is turned as one pair to the nearest turn that does', () => {
    const f = queen();
    enter(f);
    toPhase(f, 3);
    const ring = ringOf(f);
    // The rider stands across the ring from her, so that her body is no part of the question.
    const body = lordBody(f);
    const bearing = Math.atan2(body.pos.y - ring.y, body.pos.x - ring.x) + Math.PI;
    const spot = on(f, bearing, (refuge! + seamFrom!) / 2);
    until(f, () => { rideTo(f, spot); return own(f).step === 'rest' && own(f).slot === 2; }, 'the rest before G8');
    // By the test's hand two kept marks fill the ring but one wedge on the rider's bearing inside the
    // sectors' reach: no place is left beside a sector that lies on it, and none beyond the sectors.
    const wedge = radians(fanDeg!) / 2;
    const kept = [
      keepMark(f, { kind: 'sector', x: ring.x, y: ring.y, rInner: 0, rOuter: ring.r, dir: bearing + Math.PI, halfAngle: Math.PI - wedge / 2 }),
      keepMark(f, { kind: 'sector', x: ring.x, y: ring.y, rInner: reach! - depth!, rOuter: ring.r, dir: bearing, halfAngle: Math.PI }),
    ];
    untilStep(f, 'tell', 'G8');
    expect(own(f)).toMatchObject({ card: 'G8', fallback: false });
    const first = part(f, 'first')!;
    const second = part(f, 'second')!;
    const pairs = pairsOf(bearing, apart);
    const picked = pairs.findIndex((pair) => turnBetween(pair[0], first.own['axis'] as number) < BESIDE / 2 && turnBetween(pair[1], second.own['axis'] as number) < BESIDE / 2);
    // Not the pair on the rider's bearing, nor its mirror: a turned pair, still 145 degrees apart.
    expect(picked).toBeGreaterThan(1);
    expect(room(f, [...kept, first.shape, second.shape])).toBe(true);
    // No pair before it in the order left room.
    for (const pair of pairs.slice(0, picked)) {
      const shapes = [turned(f, first.shape, pair[0] - (first.own['axis'] as number)), turned(f, second.shape, pair[1] - (second.own['axis'] as number))];
      expect(room(f, [...kept, ...shapes])).toBe(false);
    }
  });

  it('hurts the rider once, as a Crushing hit of a lord, though he stands in the first sector and then in the second', () => {
    const f = queen(true);
    const spot = (axis: number): Vec => on(f, axis, (refuge! + reach!) / 2);
    toG8(f, () => spot(EAST));
    let strikeFrom = -1;
    struckBy(f, 'G8', () => {
      whole(f);
      if (own(f).step !== 'strike') return spot(EAST);
      if (strikeFrom < 0) strikeFrom = own(f).from;
      return f.state.clock.tick - strikeFrom < f.ctx.ticks(firstOff!) ? spot(EAST) : spot(EAST + apart);
    });
    const hits = hitsOf(f, 'Last Court');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: lordBody(f).id });
  });

  it('the rider in the seam between the two sectors, and the rider in the refuge, are not hurt', () => {
    for (const safe of ['seam', 'refuge'] as const) {
      const f = queen(true);
      toG8(f, () => on(f, EAST, (refuge! + reach!) / 2));
      const to = safe === 'seam' ? on(f, EAST + apart / 2, reach! - NEAR) : { ...ringOf(f) };
      struckBy(f, 'G8', () => { whole(f); return to; });
      expect(hitsOf(f, 'Last Court')).toHaveLength(0);
    }
  });
});

// Contract 3 (src/sim/contract/types.ts, B14: BossFight.figures; events.ts, V3: bossBeat): her copies are
// written for the scene as the fight's figures, with the moments of their coming and going.
describe('her copies as the contract\'s figures and their moments (contract 3, B14 and V3)', () => {
  const moments = (f: LordFixture): string[] => events(f, 'bossBeat').map((e) => e.moment);
  const FIGURE_MOMENTS = ['figuresAppear', 'figureVanishes', 'figuresFold'];

  it('on every tick of a fight through her three phases the figures are her copies, each with a number that comes once in the fight, her own body\'s name and the copy\'s place and ticks; a moment is said on each tick one comes or goes, and on no other', () => {
    const f = queen();
    const body = enter(f);
    // A span of the test for each phase: long enough for each loop to come round more than once.
    const span = f.ctx.ticks(f.data.number('lord_level_length_s')) / kit(f).phases / 6;
    const seen = new Set<number>();
    let last = 0;
    let before: number[] = [];
    let said = moments(f).length;
    const came: Record<number, number> = {};
    const faced = new Set<number>();
    for (let phase = 1; phase <= kit(f).phases; phase++) {
      toPhase(f, phase);
      // What a gate or a break moved is not this test's (the next one): the count starts anew.
      before = (f.state.boss!.figures ?? []).map((g) => g.id);
      for (const id of before) { seen.add(id); last = Math.max(last, id); }
      said = moments(f).length;
      for (let t = 0; t < span; t++) {
        // The rider rides round the arena's middle so that the copies stand in many places.
        rideTo(f, on(f, (t * BESIDE) / 2, ringOf(f).r / 2));
        tick(f);
        const figures = f.state.boss!.figures ?? [];
        const props = view(f).props.filter((p) => p.kind === 'copy');
        expect(figures).toHaveLength(props.length);
        if (figures.length === 0) expect(f.state.boss!.figures).toBeUndefined();
        figures.forEach((g, i) => {
          const s = props[i]!.shape as { x: number; y: number };
          expect(g).toMatchObject({ kind: 'copy', body: body.body, x: s.x, y: s.y, since: props[i]!.from, until: props[i]!.until });
          // PICK (queen.ts, showFigures): a copy looks the way she looks.
          expect(g.facing).toBe(Math.cos(own(f).face) < 0 ? -1 : 1);
          faced.add(g.facing);
          if (i > 0) expect(g.id).toBeGreaterThan(figures[i - 1]!.id);
        });
        const now = figures.map((g) => g.id);
        const fresh = now.filter((id) => !before.includes(id));
        const gone = before.filter((id) => !now.includes(id));
        for (const id of fresh) {
          // A number that comes once in the fight, counted up from one.
          expect(seen.has(id)).toBe(false);
          expect(id).toBeGreaterThan(last);
          seen.add(id);
          last = id;
        }
        const told = moments(f).slice(said).filter((m) => FIGURE_MOMENTS.includes(m));
        said = moments(f).length;
        const want: string[] = [];
        if (fresh.length > 0) want.push('figuresAppear');
        if (gone.length > 0) want.push('figuresFold');
        expect(told).toEqual(want);
        if (fresh.length > 0) came[phase] = (came[phase] ?? 0) + 1;
        before = now;
      }
    }
    // Copies came in every phase (G2; G5 and G6; G7 and G8), and the first of the fight was number one.
    for (let phase = 1; phase <= kit(f).phases; phase++) expect(came[phase] ?? 0).toBeGreaterThan(1);
    expect(faced.size).toBe(2);
    expect(seen.has(1)).toBe(true);
    console.log(`the Queen's figures, ${kit(f).phases} phases of ${span} ticks each: ${seen.size} figures in all, the last number ${last}; ticks on which copies came, by phase: ${Object.values(came).join(', ')}`);
  });

  it('G6: the copy that goes on her first hit is said as a figure that vanishes, once, and not as a fold', () => {
    const f = queen();
    enter(f);
    toPhase(f, 2);
    toTell(f, 'G6', () => rideTo(f, ringOf(f)));
    expect(f.state.boss!.figures).toHaveLength(1);
    const said = moments(f).length;
    hit(f, 1);
    tick(f);
    expect(f.state.boss!.figures).toBeUndefined();
    expect(moments(f).slice(said).filter((m) => FIGURE_MOMENTS.includes(m))).toEqual(['figureVanishes']);
    untilStep(f, 'recovery', 'G6');
    expect(moments(f).slice(said).filter((m) => FIGURE_MOMENTS.includes(m))).toEqual(['figureVanishes']);
  });

  it('a gate reached while copies stand: on that very tick they are off the bag, off the figures, and their fold is said, once', () => {
    const f = queen();
    enter(f);
    toTell(f, 'G2', () => rideTo(f, on(f, SOUTH, ringOf(f).r / 2)));
    expect((f.state.boss!.figures ?? []).length).toBeGreaterThan(0);
    const said = moments(f).length;
    toGate(f);
    const gateTick = f.state.clock.tick;
    expect(own(f).step).toBe('break');
    expect(copies(f)).toHaveLength(0);
    expect(f.state.boss!.figures).toBeUndefined();
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'figuresFold').map((e) => e.tick)).toEqual([gateTick]);
    until(f, () => { expect(f.state.boss!.figures).toBeUndefined(); return own(f).step !== 'break'; }, 'the break ends');
    expect(moments(f).slice(said).filter((m) => FIGURE_MOMENTS.includes(m)).slice(0, 1)).toEqual(['figuresFold']);
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'figuresFold')).toHaveLength(1);
  });

  it('a Rise again while copies stand: on that very tick they are off the figures and their fold is said, once', () => {
    const f = queen();
    enter(f);
    toTell(f, 'G2', () => rideTo(f, on(f, SOUTH, ringOf(f).r / 2)));
    expect((f.state.boss!.figures ?? []).length).toBeGreaterThan(0);
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(own(f).step).toBe('rest');
    expect(copies(f)).toHaveLength(0);
    expect(f.state.boss!.figures).toBeUndefined();
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'figuresFold').map((e) => e.tick)).toEqual([f.state.clock.tick]);
  });

  it('a placement with copies that the frame gives to the fallback (a tell cut by the test\'s hand to one tick, which leaves no way out): its copies are never shown, said or folded, and the numbers they took do not come again', () => {
    const f = queen();
    enter(f);
    const place = (): void => rideTo(f, on(f, SOUTH, ringOf(f).r / 2));
    toTell(f, 'G2', place);
    const first = f.state.boss!.figures!.map((g) => g.id);
    expect(first).toEqual([1, 2]);
    // Round the loop to G2's next turn, its tell cut to a tick from here on.
    untilStep(f, 'recovery', 'G2');
    const card = lordOf(f.ctx, LAND).cards['G2']!;
    const tellS = card.tellS;
    card.tellS = 1 / f.ctx.ticks(1);
    try {
      const said = moments(f).length;
      until(f, () => {
        place();
        // No figure but the first two is ever shown.
        for (const g of f.state.boss!.figures ?? []) expect(first).toContain(g.id);
        return own(f).fallback && own(f).step === 'tell';
      }, 'the fallback told in G2\'s slot');
      expect(own(f)).toMatchObject({ card: lordOf(f.ctx, LAND).section.fallback, fallback: true, slot: 1 });
      expect(copies(f)).toHaveLength(0);
      expect(f.state.boss!.figures).toBeUndefined();
      // The first G2's copies folded in its recovery; nothing was said of the second's.
      expect(moments(f).slice(said).filter((m) => FIGURE_MOMENTS.includes(m))).toEqual(['figuresFold']);
      card.tellS = tellS;
      until(f, () => { place(); return (f.state.boss!.figures ?? []).length > 0; }, 'the next copies');
      // The two dropped copies took the numbers three and four.
      expect(f.state.boss!.figures!.map((g) => g.id)[0]).toBe(first.length * 2 + 1);
    } finally {
      card.tellS = tellS;
    }
  });

  it('her death while copies stand: on the tick victory is locked they are off the figures and their fold is said, once, and none comes after', () => {
    const f = queen();
    enter(f);
    toPhase(f, kit(f).phases);
    until(f, () => { rideTo(f, on(f, SOUTH, ringOf(f).r / 2)); return (f.state.boss!.figures ?? []).length > 0; }, 'copies stand in her last phase');
    const folds = () => events(f, 'bossBeat').filter((e) => e.moment === 'figuresFold');
    const before = folds().length;
    hit(f, lordBody(f).hp);
    const died = f.state.clock.tick;
    expect(own(f).step).toBe('dying');
    expect(copies(f)).toHaveLength(0);
    expect(folds().slice(before).map((e) => e.tick)).toEqual([died]);
    expect(f.state.boss!.figures).toBeUndefined();
    until(f, () => { expect(f.state.boss?.figures).toBeUndefined(); return f.state.boss === null || f.state.boss.stage === 'dead'; }, 'the fight ends');
    expect(folds().slice(before)).toHaveLength(1);
    expect(events(f, 'bossBeat').filter((e) => e.tick > died && (e.moment === 'figuresAppear' || e.moment === 'figureVanishes'))).toHaveLength(0);
  });

  it('G7: her own step is said once, on the tick it begins; a Queen with no way to go says none', () => {
    const [far, r] = take(G7, 'When', 'up to NUM L toward the locked rider along a straight visible path; shorten to nearest legal stop\\. Lock a NUM L radius disk');
    const toG7 = (f: LordFixture, p: (f: LordFixture) => Vec): void => {
      enter(f);
      toPhase(f, 2);
      rideTo(f, p(f));
      toGate(f);
      until(f, () => own(f).step !== 'break', 'the break ends');
    };
    const f = queen();
    toG7(f, (g) => at(lordBody(g).pos, bearingOf(lordBody(g).pos, ringOf(g)), far! * 2 + r!));
    const body = lordBody(f);
    const start = { ...body.pos };
    const said = moments(f).length;
    until(f, () => away(body.pos, start) > 0, 'her step begins');
    expect(moments(f).slice(said).filter((m) => m === 'lordSteps')).toHaveLength(1);
    // Said on that very tick: a tick before she had not moved and nothing was said.
    untilStep(f, 'recovery', 'G7');
    expect(moments(f).slice(said).filter((m) => m === 'lordSteps')).toHaveLength(1);

    const g = queen();
    toG7(g, (h) => at(lordBody(h).pos, bearingOf(lordBody(h).pos, ringOf(h)), lordBody(h).radius + kit(h).riderBodyR));
    const none = moments(g).length;
    untilStep(g, 'recovery', 'G7');
    expect(moments(g).slice(none).filter((m) => m === 'lordSteps')).toHaveLength(0);
  });
});

// The plan writes its eases as timing curves by two handles (game-plan/ENEMIES-animation.md l.49). The
// numbers below are numbers of arithmetic, none of the game's: thirds, and handles chosen by the test.
describe('a timing curve by its two handles (late.ts, curveOf)', () => {
  const STEPS = 1000;
  const shares = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

  it('starts at nothing and ends at the whole, and outside the time it stands at its ends', () => {
    const curve = curveOf(1 / 4, 0, 3 / 4, 1);
    expect(curve(0)).toBe(0);
    expect(curve(1)).toBe(1);
    expect(curve(-1)).toBe(0);
    expect(curve(2)).toBe(1);
  });

  it('with its handles on thirds of the time, at rest at both ends, it is the plain cubic that starts and ends at rest', () => {
    const curve = curveOf(1 / 3, 0, 2 / 3, 1);
    for (const s of shares) expect(curve(s)).toBeCloseTo(s * s * (3 - 2 * s), 12);
  });

  it('with both handles on the straight line it is an even pace', () => {
    const curve = curveOf(1 / 5, 1 / 5, 7 / 10, 7 / 10);
    for (const s of shares) expect(curve(s)).toBeCloseTo(s, 12);
  });

  it('a curve whose handles mirror each other is the same run backward; it never goes back; and it is not the cubic of thirds', () => {
    const curve = curveOf(2 / 5, 0, 3 / 5, 1);
    let last = 0;
    let off = 0;
    for (const s of shares) {
      expect(curve(1 - s)).toBeCloseTo(1 - curve(s), 12);
      expect(curve(s)).toBeGreaterThanOrEqual(last);
      last = curve(s);
      off = Math.max(off, Math.abs(curve(s) - s * s * (3 - 2 * s)));
    }
    expect(off).toBeGreaterThan(1 / STEPS);
    // Slow at both ends: behind an even pace early, ahead of it late.
    expect(curve(1 / 4)).toBeLessThan(1 / 4);
    expect(curve(3 / 4)).toBeGreaterThan(3 / 4);
  });

  it('a curve with a handle at the very start (an ease out) is ahead of an even pace all the way', () => {
    const curve = curveOf(0, 0, 3 / 5, 1);
    for (const s of shares.slice(1, -1)) expect(curve(s)).toBeGreaterThan(s);
  });

  it('refuses handles outside the time', () => {
    expect(() => curveOf(-1 / 10, 0, 1 / 2, 1)).toThrow(/outside the time/);
    expect(() => curveOf(1 / 2, 0, 11 / 10, 1)).toThrow(/outside the time/);
  });
});

