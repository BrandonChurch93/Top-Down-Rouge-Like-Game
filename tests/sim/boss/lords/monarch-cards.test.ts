// The Ashen Monarch's seven cards, one test a card and more where a card has more to say, each from its
// warning to its strike and its recovery (game-plan/ENEMIES-lords.md l.473 to l.548). What a test expects is
// the plan's own line (plan-lords.ts) or a setting; the shapes are read the way step 10 reads them (inside,
// of the boss's tests). Where the plan's line is silent the test holds the PICK that monarch.ts names.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, wholeOf } from '../../../../src/sim/contract/index';
import type { Hazard, HazardShape, Shape, Vec } from '../../../../src/sim/contract/index';
import { inShape } from '../../../../src/sim/boss/lords/geometry';
import { NEAR, at, enter, events, hazards, inside, kit, lordBody, lordFixture, own, radians, rideTo, tick, ticks, toPhase, until, untilStep } from './helpers';
import type { LordFixture } from './helpers';
import { lasts, rawOf, toTell } from './lord-suite';
import { take } from './plan-lords';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 40 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const A1 = 'A1. Furnace Lance, The Ashen Monarch';
const A2 = 'A2. Iron Thurible, The Ashen Monarch';
const A3 = 'A3. Bellows Close, The Ashen Monarch';
const A4 = 'A4. Rake the Furnace, The Ashen Monarch';
const A5 = 'A5. Ember Litany, The Ashen Monarch';
const A6 = 'A6. Hung Chain, The Ashen Monarch';
const A7 = 'A7. Last Draught, The Ashen Monarch';
const LAND = 6;
const EAST = 0;
const SOUTH = Math.PI / 2;
const WEST = Math.PI;
const NORTH = -Math.PI / 2;
const QUARTER = Math.PI / 2;
/** A small turn beside an edge: of the test, no number of the game. */
const BESIDE = radians(1);
/** The bearings a ring is tried on: of the test, no number of the game. */
const ROUND = [EAST, SOUTH / 2, SOUTH, WEST, NORTH, NORTH / 3];

const monarch = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
/** A point of the ring by its bearing and its radius from the ring's middle. */
const on = (f: LordFixture, angle: number, r: number): Vec => at(ringOf(f), angle, r);
/** True when a point is in any standing mark of his. */
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => inside(h.shape, p));
/** True when a point is in a mark of his that hurts now. */
const hurts = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => h.phase === 'live' && inside(h.shape, p));
const part = (f: LordFixture, name: string): Hazard | undefined => hazards(f).find((h) => h.own['part'] === name);
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The ticks of a tell: with the first pass's hold in the first loop of Phase I (l.33). */
const tellTicks = (f: LordFixture, tellS: number): number =>
  f.ctx.ticks(tellS + (own(f).phase === 1 && own(f).loop === 0 ? kit(f).firstLoopExtraS : 0));
/** The hits the rider took from one card. */
const hitsOf = (f: LordFixture, attack: string) => events(f, 'riderHit').filter((e) => e.attack === attack);
/** Run a card of the real rider's fight to its recovery, the rider put where `place` says on every tick. */
function struckBy(f: LordFixture, card: string, place: () => Vec | null): void {
  until(f, () => {
    const p = place();
    if (p) rideTo(f, p);
    return own(f).step === 'recovery' && own(f).card === card;
  }, `${card}'s recovery`);
}
/** The middles of the standing rings of a radius. */
function centres(f: LordFixture, r: number): Vec[] {
  return hazards(f).map((h) => {
    const s = h.shape as Shape & { kind: 'circle' };
    expect(s).toMatchObject({ kind: 'circle', r });
    return { x: s.x, y: s.y };
  });
}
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

describe('A1 Furnace Lance', () => {
  const [far, coneDeg, coneR] = take(A1, 'When', 'set the end to NUM L or the first rim stop\\. Mark a NUM-degree rear cone at the predicted stop, radius NUM L');
  const [tellS] = take(A1, 'Tell', '^Charge lane and endpoint rear Cone, NUM s\\.');
  const [strikeS, , wide, depth, paceL, paceS] = take(A1, 'Strike', '^Up to NUM s, Heavy once\\. At NUM s front knee drives the NUM L wide lance front \\(NUM L deep, .*\\) at NUM L per NUM s');
  const [sparksS] = take(A1, 'Strike', 'its rear spark fan goes live within the marked cone for NUM s');
  const [recoveryS] = take(A1, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a lane from his front foot and a fan behind his stop; he runs the lane behind his lance\'s front, and at his stop the lane is spent and the fan alone hurts', () => {
    const f = monarch();
    const body = enter(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'A1', slot: 0, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const start = { ...body.pos };
    const foot = at(start, aim, body.hurtRadius);
    const stop = at(start, aim, far!);
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Furnace Lance', owner: 'boss', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    const lane = part(f, 'lane')!.shape;
    const sparks = part(f, 'sparks')!.shape;
    expect(inside(lane, at(foot, aim, far! - NEAR))).toBe(true);
    expect(inside(lane, at(foot, aim, far! + NEAR))).toBe(false);
    expect(inside(lane, at(foot, aim, -NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(inside(lane, at(at(foot, aim, far! / 2), aim + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
      expect(inside(lane, at(at(foot, aim, far! / 2), aim + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
    }
    // The fan points straight back along the lane from the middle of his body at the stop.
    const back = aim + Math.PI;
    const half = radians(coneDeg!) / 2;
    expect(inside(sparks, at(stop, back, coneR! - NEAR))).toBe(true);
    expect(inside(sparks, at(stop, back, coneR! + NEAR))).toBe(false);
    expect(inside(sparks, at(stop, aim, NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(inside(sparks, at(stop, back + side * (half - BESIDE), coneR! - NEAR))).toBe(true);
      expect(inside(sparks, at(stop, back + side * (half + BESIDE), coneR! / 2))).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'A1' });
    const run = f.ctx.ticks((far! * paceS!) / paceL!);
    const of = run + f.ctx.ticks(sparksS!);
    // "Up to 0.82 s": the whole lane and the sparks after it.
    expect(of).toBe(f.ctx.ticks(strikeS!));
    expect(depth).toBe(kit(f).headDepthL);
    const inFan = at(stop, back + half - BESIDE, coneR! - NEAR);
    const inLane = at(foot, aim, wide!);
    expect(inside(sparks, inLane)).toBe(false);
    for (let t = 0; t < of; t++) {
      if (t < run) {
        const lead = (far! * (t + 1)) / run;
        expect(hazards(f)).toHaveLength(2);
        expect(part(f, 'sparks')!.phase).toBe('tell');
        expect(hurts(f, at(foot, aim, lead - NEAR))).toBe(true);
        expect(hurts(f, at(foot, aim, lead + NEAR))).toBe(false);
        expect(hurts(f, at(foot, aim, lead - depth! - NEAR))).toBe(false);
        // His body runs behind the front: his front foot is at the front's edge.
        expect(away(body.pos, at(start, aim, lead))).toBeLessThan(NEAR);
      } else {
        expect(hazards(f)).toHaveLength(1);
        expect(part(f, 'sparks')!.phase).toBe('live');
        expect(hurts(f, inFan)).toBe(true);
        expect(hurts(f, inLane)).toBe(false);
        expect(away(body.pos, stop)).toBeLessThan(NEAR);
      }
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A1' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('a lane the wall stops: only its travel is shortened, his body stops inside the wall, and the fan stands behind that stop', () => {
    const f = monarch();
    const body = enter(f);
    const ring = ringOf(f);
    // The rider waits by the south wall, on the line from the lord through the ring's middle.
    const rider = on(f, SOUTH, ring.r - 1);
    until(f, () => { rideTo(f, rider); return own(f).loop === 1 && own(f).step === 'tell' && own(f).card === 'A1'; }, 'the second A1');
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const start = { ...body.pos };
    const travel = ring.y + ring.r - body.radius - start.y;
    expect(travel).toBeGreaterThan(0);
    expect(travel).toBeLessThan(far!);
    const foot = at(start, aim, body.hurtRadius);
    const lane = part(f, 'lane')!.shape;
    expect(inside(lane, at(foot, aim, travel - NEAR))).toBe(true);
    expect(inside(lane, at(foot, aim, travel + NEAR))).toBe(false);
    const stop = at(start, aim, travel);
    expect(inside(part(f, 'sparks')!.shape, at(stop, aim + Math.PI, coneR! - NEAR))).toBe(true);
    lasts(f);
    // "at 5 L per 0.60 s; shorten only its travel at the rim": less time in proportion, the sparks' time whole.
    expect(lasts(f)).toBe(f.ctx.ticks((travel * paceS!) / paceL!) + f.ctx.ticks(sparksS!));
    expect(away(body.pos, stop)).toBeLessThan(NEAR);
    expect(away(body.pos, ring)).toBeLessThanOrEqual(ring.r - body.radius + NEAR);
  });

  it('hurts the rider once, as a Heavy hit of a lord: the lance in its lane', () => {
    const f = monarch(true);
    enter(f);
    untilStep(f, 'recovery', 'A1');
    const hits = hitsOf(f, 'Furnace Lance');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: lordBody(f).id });
  });

  it('the rider who crossed the lane and waits behind the stop is hurt by the sparks, and not before the stop', () => {
    const f = monarch(true);
    const body = enter(f);
    const aim = own(f).aim;
    const stop = at(body.pos, aim, far!);
    // In the fan, beside the lane by more than the circle he is hurt in.
    const wait = at(stop, aim + Math.PI + radians(coneDeg!) / 2 - BESIDE, coneR! - NEAR);
    expect(Math.abs(wait.x - stop.x)).toBeGreaterThan(wide! / 2 + f.data.number('rider_hurt_radius_L'));
    rideTo(f, wait);
    untilStep(f, 'strike', 'A1');
    ticks(f, f.ctx.ticks((far! * paceS!) / paceL!) - 1);
    expect(hitsOf(f, 'Furnace Lance')).toHaveLength(0);
    untilStep(f, 'recovery', 'A1');
    const hits = hitsOf(f, 'Furnace Lance');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
  });
});

describe('A2 Iron Thurible', () => {
  const [within] = take(A2, 'When', '^Within NUM L, once per slot');
  const [full, reach, tellS] = take(A2, 'Tell', '^NUM-degree Cone out to NUM L, NUM s\\.');
  const [strikeS, ball] = take(A2, 'Strike', '^NUM s, Heavy\\. A NUM L diameter hit area');
  const [recoveryS] = take(A2, 'Recovery', '^NUM s\\.');
  /** The rider a little to the east of the lord, in reach of the censer. */
  const beside = (f: LordFixture): Vec => at(lordBody(f).pos, EAST, within! - 1);

  it('from its warning to its strike: a fan from his front foot with its middle on the rider; a wedge of it as wide at the rim as the ball crosses it from his left edge to his right', () => {
    const f = monarch();
    const body = enter(f);
    toTell(f, 'A2', () => rideTo(f, beside(f)));
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(EAST);
    const foot = at(body.pos, aim, body.hurtRadius);
    const half = radians(full!) / 2;
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Iron Thurible', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    expect(marked(f, at(foot, aim, reach! - NEAR))).toBe(true);
    expect(marked(f, at(foot, aim, reach! + NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(marked(f, at(foot, aim + side * (half - BESIDE), reach! - NEAR))).toBe(true);
      expect(marked(f, at(foot, aim + side * (half + BESIDE), reach! / 2))).toBe(false);
    }
    // "Behind the lance arm is an opening" (l.492).
    expect(marked(f, at(body.pos, aim, -body.hurtRadius))).toBe(false);
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    const wedge = ball! / reach!;
    for (let t = 0; t < of; t++) {
      const dir = aim - half + wedge / 2 + ((2 * half - wedge) * t) / (of - 1);
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, at(foot, dir, reach! - NEAR))).toBe(true);
      expect(hurts(f, at(foot, dir, reach! + NEAR))).toBe(false);
      for (const side of [-1, 1]) {
        expect(hurts(f, at(foot, dir + side * (wedge / 2 - BESIDE / 2), reach! / 2))).toBe(true);
        expect(hurts(f, at(foot, dir + side * (wedge / 2 + BESIDE / 2), reach! / 2))).toBe(false);
      }
      // It enters at the near edge and ends at the far one, inside the fan's borders.
      if (t === 0) expect(hurts(f, at(foot, aim - half + BESIDE / 2, reach! / 2))).toBe(true);
      if (t === of - 1) expect(hurts(f, at(foot, aim + half - BESIDE / 2, reach! / 2))).toBe(true);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A2' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('is not begun on a rider out of its reach: the slot gives the swing in reach or the fallback', () => {
    const f = monarch();
    const body = enter(f);
    const far = on(f, NORTH, ringOf(f).r - 1);
    until(f, () => { rideTo(f, far); return own(f).slot === 1 && own(f).step === 'tell'; }, 'the tell of the second slot');
    if (own(f).card === 'A2') expect(away(f.state.rider.pos, body.pos)).toBeLessThanOrEqual(within! + NEAR);
    else expect(own(f)).toMatchObject({ card: 'A4', fallback: true });
  });

  it('hurts the rider once, as a Heavy hit of a lord', () => {
    const f = monarch(true);
    enter(f);
    struckBy(f, 'A2', () => beside(f));
    const hits = hitsOf(f, 'Iron Thurible');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: lordBody(f).id });
  });
});

describe('A3 Bellows Close', () => {
  const [tellS, outerFrom, outerTo, innerFrom, innerTo] = take(A3, 'Tell', '^Two inward-moving Shockwave rings, NUM s\\. The first is an outer dashed stripe, with a preview from radius NUM L to NUM L\\. The second is striped twice, from NUM L to NUM L');
  const [strikeS, front, , , , outerOff, , innerOn, , innerOff] = take(A3, 'Strike', '^NUM s, Heavy\\. Each moving front is NUM L wide\\. S1, NUM to NUM s: .* S2, NUM to NUM s: .* S3, NUM to NUM s: .* S4, NUM to NUM s');
  const [plain, open] = take(A3, 'Recovery', '^NUM s plain, NUM s open');
  const belt = (f: LordFixture): Vec => on(f, SOUTH, (innerFrom! + outerTo!) / 2);
  const toA3 = (f: LordFixture, rider: () => Vec): void => {
    toPhase(f, 2);
    toTell(f, 'A3', () => rideTo(f, rider()));
  };

  it('from its warning to its strike: two rings about the arena\'s middle round a clear belt; the outer front closes, a harmless gap, the inner front closes; open at the end of the loop', () => {
    const f = monarch();
    enter(f);
    toA3(f, () => belt(f));
    expect(own(f)).toMatchObject({ phase: 2, slot: 3, fallback: false });
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Bellows Close', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    for (const a of ROUND) {
      for (const [r, is] of [[outerFrom! + NEAR, false], [outerFrom! - NEAR, true], [outerTo! + NEAR, true], [outerTo! - NEAR, false], [innerFrom! + NEAR, false], [innerFrom! - NEAR, true], [innerTo! + NEAR, true], [innerTo! - NEAR, false], [0, false]] as const) {
        expect(marked(f, on(f, a, r))).toBe(is);
      }
    }
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const of = f.ctx.ticks(strikeS!);
    expect(f.ctx.ticks(innerOff!)).toBe(of);
    const off = f.ctx.ticks(outerOff!);
    const onAt = f.ctx.ticks(innerOn!);
    for (let t = 0; t < of; t++) {
      for (const a of ROUND) {
        if (t < off) {
          const lead = outerFrom! - ((outerFrom! - outerTo!) * (t + 1)) / off;
          expect(hurts(f, on(f, a, lead + NEAR))).toBe(true);
          expect(hurts(f, on(f, a, lead - NEAR))).toBe(false);
          expect(hurts(f, on(f, a, Math.min(outerFrom!, lead + front!) + NEAR))).toBe(false);
          expect(hurts(f, on(f, a, innerFrom! - NEAR))).toBe(false);
        } else if (t < onAt) {
          // "wrist draws back in the harmless gap" (l.500).
          expect(hazards(f).some((h) => h.phase === 'live')).toBe(false);
        } else {
          const lead = innerFrom! - ((innerFrom! - innerTo!) * (t - onAt + 1)) / (of - onAt);
          expect(hurts(f, on(f, a, lead + NEAR))).toBe(true);
          expect(hurts(f, on(f, a, lead - NEAR))).toBe(false);
          expect(hurts(f, on(f, a, Math.min(innerFrom!, lead + front!) + NEAR))).toBe(false);
        }
        // "Neither front reaches the clear middle band" (l.500), nor the middle, nor the rim's belt.
        expect(hurts(f, on(f, a, (innerFrom! + outerTo!) / 2))).toBe(false);
        expect(hurts(f, on(f, a, innerTo! / 2))).toBe(false);
        expect(hurts(f, on(f, a, outerFrom! + NEAR))).toBe(false);
      }
      expect(hazards(f)).toHaveLength(t < off ? 2 : 1);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A3' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(open).toBeGreaterThan(plain!);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
  });

  it('hurts the rider once, as a Heavy hit of a lord, though he stands in the outer ring and then in the inner', () => {
    const f = monarch(true);
    enter(f);
    const outer = on(f, SOUTH, (outerFrom! + outerTo!) / 2);
    const inner = on(f, SOUTH, (innerFrom! + innerTo!) / 2);
    toA3(f, () => belt(f));
    let strikeFrom = -1;
    struckBy(f, 'A3', () => {
      if (own(f).step !== 'strike') return outer;
      if (strikeFrom < 0) strikeFrom = own(f).from;
      return f.state.clock.tick - strikeFrom < f.ctx.ticks(outerOff!) ? outer : inner;
    });
    const hits = hitsOf(f, 'Bellows Close');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: lordBody(f).id });
  });

  it('the rider who settles in the unfilled belt is not hurt', () => {
    const f = monarch(true);
    enter(f);
    toA3(f, () => belt(f));
    struckBy(f, 'A3', () => belt(f));
    expect(hitsOf(f, 'Bellows Close')).toHaveLength(0);
  });
});

describe('A4 Rake the Furnace', () => {
  const [long, wide] = take(A4, 'When', 'Lock a NUM L long by NUM L gash');
  const [tellS] = take(A4, 'Tell', '^NUM s\\.');
  const [strikeS, , depth] = take(A4, 'Strike', '^NUM s, Hit\\. The ball contacts at NUM s and drags a NUM L deep active head');
  const [plain, open] = take(A4, 'Recovery', '^NUM s plain, NUM s open');
  /** The rider two steps east of the lord: in reach of A2, out of A1's lane and fan. */
  const beside = (f: LordFixture): Vec => at(lordBody(f).pos, EAST, 2);

  it('from its warning to its strike: a gash centred on the still rider, square to the line from the lord to him; a head is dragged down it; open in the last slot of the loop', () => {
    const f = monarch();
    enter(f);
    toTell(f, 'A4', () => rideTo(f, beside(f)));
    expect(own(f)).toMatchObject({ phase: 1, slot: 2, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(EAST);
    const rider = { ...f.state.rider.pos };
    const dir = aim + QUARTER;
    const from = at(rider, dir, -long! / 2);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Rake the Furnace', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    for (const side of [-1, 1]) {
      expect(marked(f, at(rider, dir, side * (long! / 2 - NEAR)))).toBe(true);
      expect(marked(f, at(rider, dir, side * (long! / 2 + NEAR)))).toBe(false);
      // "Cross the short side" (l.514).
      expect(marked(f, at(rider, aim, side * (wide! / 2 - NEAR)))).toBe(true);
      expect(marked(f, at(rider, aim, side * (wide! / 2 + NEAR)))).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const lead = (long! * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(1);
      expect(hurts(f, at(from, dir, lead - NEAR))).toBe(true);
      expect(hurts(f, at(from, dir, lead + NEAR))).toBe(false);
      expect(hurts(f, at(from, dir, lead - depth! - NEAR))).toBe(false);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A4' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(open).toBeGreaterThan(plain!);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
  });

  it('a steering rider: the gash lies along the line he steers and the head is dragged the way he rides; the wall clips it', () => {
    const f = monarch();
    enter(f);
    const ring = ringOf(f);
    // He rides east, half the gash's half from the east wall.
    const rider = on(f, EAST, ring.r - long! / 4);
    f.state.rider.steer = { x: 1, y: 0 };
    toTell(f, 'A4', () => rideTo(f, rider));
    expect(hazards(f)).toHaveLength(1);
    expect(marked(f, at(rider, WEST, long! / 2 - NEAR))).toBe(true);
    expect(marked(f, at(rider, WEST, long! / 2 + NEAR))).toBe(false);
    expect(marked(f, at(rider, EAST, long! / 4 - NEAR))).toBe(true);
    expect(marked(f, at(rider, EAST, long! / 4 + NEAR))).toBe(false);
    for (const side of [-1, 1]) expect(marked(f, at(rider, SOUTH, side * (wide! / 2 + NEAR)))).toBe(false);
    untilStep(f, 'strike', 'A4');
    // The head starts at the gash's west end.
    expect(hurts(f, at(rider, WEST, long! / 2 - NEAR))).toBe(true);
    expect(hurts(f, rider)).toBe(false);
  });

  it('plain where its slot is not the last of the loop', () => {
    const f = monarch();
    enter(f);
    toPhase(f, 2);
    toTell(f, 'A4', () => undefined);
    expect(own(f)).toMatchObject({ phase: 2, slot: 1, fallback: false });
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    untilStep(f, 'recovery', 'A4');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plain!));
  });

  it('hurts the rider once, as a Hit of a lord', () => {
    const f = monarch(true);
    enter(f);
    struckBy(f, 'A4', () => beside(f));
    const hits = hitsOf(f, 'Rake the Furnace');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Hit', from: lordBody(f).id });
  });
});

describe('A5 Ember Litany', () => {
  const [r, step, side] = take(A5, 'When', 'First group is two radius NUM L rings, one on the locked rider and one NUM L along their travel line\\. Second group is two matching rings NUM L at right angles');
  const [tellS] = take(A5, 'Tell', '^Four Landing rings in two groups, NUM s\\.');
  const [strikeS, , firstOff, secondOn, end] = take(A5, 'Strike', '^NUM s, Crushing once\\. At NUM s the lance flashes overhand; first embers touch and stay live to NUM s; .* at NUM s to drop the second embers\\. At NUM s');
  const [recoveryS, holdS] = take(A5, 'Recovery', '^NUM s\\. .* If followed by A4 the dotted ring stays live until NUM s after strike end');
  const embers = (f: LordFixture): Hazard[] => hazards(f).filter((h) => h.attack === 'Ember Litany');

  it('from its warning to its strike: four rings, on the still rider, along the gate line and to either side; the first pair hurts, a gap, the second pair hurts', () => {
    const f = monarch();
    enter(f);
    toPhase(f, 3);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'A5', phase: 3, slot: 0, fallback: false });
    expect(side).toBe(step);
    const rider = { ...f.state.rider.pos };
    const marks = hazards(f);
    expect(marks).toHaveLength(4);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Ember Litany', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    }
    const list = centres(f, r!);
    // The gate is north of the ring's middle, where he stands.
    const along = at(rider, NORTH, step!);
    const sides = [at(rider, WEST, side!), at(rider, EAST, side!)];
    for (const p of [rider, along, ...sides]) expect(near(list, p)).toBe(true);
    // "Turn diagonally off the cross of marked rings" (l.525).
    expect(marked(f, at(rider, SOUTH + QUARTER / 2, step!))).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const of = f.ctx.ticks(strikeS!);
    expect(f.ctx.ticks(end!)).toBe(of);
    for (let t = 0; t < of; t++) {
      const first = t < f.ctx.ticks(firstOff!);
      const second = t >= f.ctx.ticks(secondOn!);
      for (const p of [rider, along]) expect(hurts(f, p)).toBe(first);
      for (const p of sides) expect(hurts(f, p)).toBe(second);
      expect(hazards(f)).toHaveLength(first ? 4 : 2);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A5' });
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('followed by A4: the first legal ring of the second group alone stays live for the hold after the strike, into the tell of A4; then it is gone', () => {
    const f = monarch();
    enter(f);
    toPhase(f, 3);
    const rider = { ...f.state.rider.pos };
    const dotted = at(rider, WEST, side!);
    untilStep(f, 'recovery', 'A5');
    // The strike ended on the tick the recovery began.
    const gone = own(f).from + f.ctx.ticks(holdS!);
    let followed = 0;
    while (f.state.clock.tick < gone) {
      expect(embers(f)).toHaveLength(1);
      expect(embers(f)[0]!.phase).toBe('live');
      expect(hurts(f, dotted)).toBe(true);
      expect(hurts(f, at(rider, EAST, side!))).toBe(false);
      if (own(f).step === 'tell') {
        // The named follow-up starts while it stands (l.33), with a gash of its own, and is no fallback.
        expect(own(f)).toMatchObject({ card: 'A4', slot: 1, fallback: false });
        expect(hazards(f).filter((h) => h.attack === 'Rake the Furnace')).toHaveLength(1);
        followed += 1;
      }
      tick(f);
    }
    expect(followed).toBeGreaterThan(0);
    expect(embers(f)).toHaveLength(0);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'A4' });
  });

  it('in the hold the dotted ring still hurts once, as the same Crushing hit, and ends with it', () => {
    const f = monarch(true);
    enter(f);
    toPhase(f, 3);
    const rider = { ...f.state.rider.pos };
    // He turns diagonally off the cross before the embers fall, and rides into the dotted ring in the recovery.
    rideTo(f, at(rider, SOUTH - QUARTER / 2, step!));
    untilStep(f, 'recovery', 'A5');
    expect(hitsOf(f, 'Ember Litany')).toHaveLength(0);
    rideTo(f, at(rider, WEST, side!));
    tick(f);
    tick(f);
    const hits = hitsOf(f, 'Ember Litany');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: lordBody(f).id });
    expect(embers(f)).toHaveLength(0);
  });

  it('a steering rider by the wall: the rings follow the line he steers, a point outside the wall is dropped, and the ring that lingers is the first that is left of the second group', () => {
    const f = monarch();
    enter(f);
    const ring = ringOf(f);
    // He rides west along the south wall: the side point to the south lies beyond it.
    const rider = on(f, SOUTH, ring.r - 1);
    rideTo(f, rider);
    f.state.rider.steer = { x: -1, y: 0 };
    toPhase(f, 3);
    const list = centres(f, r!);
    expect(list).toHaveLength(3);
    for (const p of [rider, at(rider, WEST, step!), at(rider, NORTH, side!)]) expect(near(list, p)).toBe(true);
    expect(near(list, at(rider, SOUTH, side!))).toBe(false);
    untilStep(f, 'recovery', 'A5');
    expect(centres(f, r!)).toHaveLength(1);
    expect(near(centres(f, r!), at(rider, NORTH, side!))).toBe(true);
  });

  it('hurts the rider once, as a Crushing hit of a lord', () => {
    const f = monarch(true);
    enter(f);
    toPhase(f, 3);
    untilStep(f, 'recovery', 'A5');
    const hits = hitsOf(f, 'Ember Litany');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: lordBody(f).id });
  });

  it('a rider the first embers hurt meets no dotted ring after the card: the one hit of the cast outlives its strike, through the hold and into the tell of A4 (l.34, l.520)', () => {
    const f = monarch(true);
    enter(f);
    toPhase(f, 3);
    const rider = { ...f.state.rider.pos };
    untilStep(f, 'recovery', 'A5');
    expect(hitsOf(f, 'Ember Litany')).toHaveLength(1);
    // Where the dotted ring would stand through the hold: he rides onto it, and nothing of the card is there.
    const gone = own(f).from + f.ctx.ticks(holdS!);
    rideTo(f, at(rider, WEST, side!));
    let followed = 0;
    while (f.state.clock.tick < gone) {
      expect(embers(f)).toHaveLength(0);
      if (own(f).step === 'tell' && own(f).card === 'A4') followed += 1;
      tick(f);
    }
    expect(followed).toBeGreaterThan(0);
    expect(hitsOf(f, 'Ember Litany')).toHaveLength(1);
  });
});

describe('A6 Hung Chain', () => {
  const [diskR, full, reach] = take(A6, 'When', 'Put a radius NUM L disk at the rider and a NUM-degree cone to NUM L');
  const [tellS] = take(A6, 'Tell', '^One Landing ring and one reverse Cone, NUM s\\.');
  const [strikeS, , diskOff, sweepOn, wedgeDeg, arc, rimL, end] = take(A6, 'Strike', '^NUM s, Heavy once\\. At NUM s his lead wrist .* At NUM s the censer rebounds, .* At NUM s he swings the lance from the hip and its leading head, a NUM degree wedge \\(NUM L of arc at the NUM L rim, .*\\), enters the marked fan\\. At NUM s');
  const [recoveryS] = take(A6, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a disk on the rider and a fan behind the lord; the disk hurts and clears, a gap, then a wedge crosses the fan to its far edge', () => {
    const f = monarch();
    const body = enter(f);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'A6', phase: 2, slot: 0, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const rider = { ...f.state.rider.pos };
    const back = aim + Math.PI;
    const half = radians(full!) / 2;
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Hung Chain', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    expect(part(f, 'disk')!.shape).toMatchObject({ kind: 'circle', x: rider.x, y: rider.y, r: diskR });
    const sweep = part(f, 'sweep')!.shape;
    expect(inside(sweep, at(body.pos, back, reach! - NEAR))).toBe(true);
    expect(inside(sweep, at(body.pos, back, reach! + NEAR))).toBe(false);
    expect(inside(sweep, at(body.pos, aim, NEAR))).toBe(false);
    for (const s of [-1, 1]) {
      expect(inside(sweep, at(body.pos, back + s * (half - BESIDE), reach! - NEAR))).toBe(true);
      expect(inside(sweep, at(body.pos, back + s * (half + BESIDE), reach! / 2))).toBe(false);
    }
    // "Keep a reachable side route clear of both" (l.530): his two sides.
    for (const s of [-1, 1]) expect(marked(f, at(body.pos, aim + s * QUARTER, reach! / 2))).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const of = f.ctx.ticks(strikeS!);
    expect(f.ctx.ticks(end!)).toBe(of);
    expect(rimL).toBe(reach);
    // "a 13 degree wedge (0.7 L of arc at the 3.1 L rim, from lord_moving_head_depth_L)".
    expect(arc).toBe(kit(f).headDepthL);
    const wedge = radians(wedgeDeg!);
    expect(wedge * reach!).toBeCloseTo(arc!, 1);
    const off = f.ctx.ticks(diskOff!);
    const onAt = f.ctx.ticks(sweepOn!);
    for (let t = 0; t < of; t++) {
      expect(hurts(f, rider)).toBe(t < off);
      expect(hazards(f)).toHaveLength(t < off ? 2 : 1);
      if (t < onAt) {
        expect(part(f, 'sweep')!.phase).toBe('tell');
      } else {
        const dir = back - half + wedge / 2 + ((2 * half - wedge) * (t - onAt)) / (of - 1 - onAt);
        expect(hurts(f, at(body.pos, dir, reach! - NEAR))).toBe(true);
        expect(hurts(f, at(body.pos, dir, reach! + NEAR))).toBe(false);
        for (const s of [-1, 1]) {
          expect(hurts(f, at(body.pos, dir + s * (wedge / 2 - BESIDE / 2), reach! / 2))).toBe(true);
          expect(hurts(f, at(body.pos, dir + s * (wedge / 2 + BESIDE / 2), reach! / 2))).toBe(false);
        }
        if (t === onAt) expect(hurts(f, at(body.pos, back - half + BESIDE / 2, reach! / 2))).toBe(true);
        if (t === of - 1) expect(hurts(f, at(body.pos, back + half - BESIDE / 2, reach! / 2))).toBe(true);
      }
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A6' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('hurts the rider once, as a Heavy hit of a lord, though he stands in the disk and then in the fan', () => {
    const f = monarch(true);
    const body = enter(f);
    toPhase(f, 2);
    const rider = { ...f.state.rider.pos };
    let strikeFrom = -1;
    struckBy(f, 'A6', () => {
      if (own(f).step !== 'strike') return rider;
      if (strikeFrom < 0) strikeFrom = own(f).from;
      return f.state.clock.tick - strikeFrom < f.ctx.ticks(diskOff!) ? rider : at(body.pos, own(f).aim + Math.PI, reach! / 2);
    });
    const hits = hitsOf(f, 'Hung Chain');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', from: body.id });
  });

  it('the rider who waits behind the lord is hurt by the lance and not by the censer', () => {
    const f = monarch(true);
    const body = enter(f);
    toPhase(f, 2);
    const wait = at(body.pos, own(f).aim + Math.PI, reach! / 2);
    rideTo(f, wait);
    untilStep(f, 'strike', 'A6');
    ticks(f, f.ctx.ticks(sweepOn!) - 1);
    expect(hitsOf(f, 'Hung Chain')).toHaveLength(0);
    untilStep(f, 'recovery', 'A6');
    expect(hitsOf(f, 'Hung Chain')).toHaveLength(1);
  });
});

describe('A7 Last Draught', () => {
  const [apart, rim, mouth, throat, hub] = take(A7, 'When', 'outward axes separated by NUM degrees around arena center\\. Each starts at the NUM L rim, NUM L across, and tapers to NUM L across at radius NUM L');
  const [tellS] = take(A7, 'Tell', '^Two tapered Stampede funnels, NUM s\\.');
  const [strikeS, , depth, paceL, paceS, firstOff, secondOn, end] = take(A7, 'Strike', '^NUM s, Crushing once\\. At NUM s the chest jerks and the left shoulder folds; first NUM L deep front runs inward at NUM L per NUM s, narrowing with the funnel\\. At NUM s left shoulder sags and its stop vents harmlessly\\. At NUM s right shoulder follows .* At NUM s both knees');
  const [plain, open] = take(A7, 'Recovery', '^NUM s plain, NUM s open');
  /** Half the width of a funnel at a radius from the arena's middle. */
  const halfAt = (radius: number): number => throat! / 2 + ((mouth! - throat!) / 2) * ((radius - hub!) / (rim! - hub!));
  /** A point of a funnel by its axis, its radius along the axis and its place across it. */
  const inFunnel = (f: LordFixture, axis: number, radius: number, across: number): Vec => at(on(f, axis, radius), axis + QUARTER, across);
  const toA7 = (f: LordFixture, rider: () => Vec): void => {
    toPhase(f, 3);
    toTell(f, 'A7', () => rideTo(f, rider()));
  };

  it('from its warning to its strike: two tapered funnels from the rim to the hub, the first on the rider\'s bearing; a front runs down the first, a gap, a front runs down the second; the hub and the bend never fill; open as his signature', () => {
    const f = monarch();
    enter(f);
    const rider = (): Vec => on(f, EAST, (rim! + hub!) / 2);
    toA7(f, rider);
    expect(own(f)).toMatchObject({ phase: 3, slot: 3, fallback: false });
    expect(rim).toBe(ringOf(f).r);
    const first = EAST;
    const second = EAST + radians(apart!);
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Last Draught', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    }
    expect(part(f, 'first')!.own['axis']).toBeCloseTo(first);
    expect(part(f, 'second')!.own['axis']).toBeCloseTo(second);
    for (const [name, axis] of [['first', first], ['second', second]] as const) {
      const s = part(f, name)!.shape;
      expect(inside(s, on(f, axis, rim! - NEAR))).toBe(true);
      expect(inside(s, on(f, axis, hub! + NEAR))).toBe(true);
      expect(inside(s, on(f, axis, hub! - NEAR))).toBe(false);
      // "2.4 L across" at the rim, "0.9 L across at radius 2.8 L", straight between.
      for (const radius of [hub! + NEAR, (rim! + hub!) / 2, rim! - mouth! / 2]) {
        for (const side of [-1, 1]) {
          expect(inside(s, inFunnel(f, axis, radius, side * (halfAt(radius) - NEAR)))).toBe(true);
          expect(inside(s, inFunnel(f, axis, radius, side * (halfAt(radius) + NEAR)))).toBe(false);
        }
      }
    }
    // The dry hub and the bend between the two mouths, and the far side of the ring.
    expect(marked(f, ringOf(f))).toBe(false);
    expect(marked(f, on(f, first, hub! - NEAR))).toBe(false);
    expect(marked(f, on(f, first + radians(apart!) / 2, (rim! + hub!) / 2))).toBe(false);
    expect(marked(f, on(f, first - radians(apart!) / 2, (rim! + hub!) / 2))).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const of = f.ctx.ticks(strikeS!);
    expect(f.ctx.ticks(end!)).toBe(of);
    expect(paceL).toBeCloseTo(rim! - hub!);
    const off = f.ctx.ticks(firstOff!);
    const onAt = f.ctx.ticks(secondOn!);
    // "at the same fixed pace": each front has the same ticks for the same way.
    expect(off).toBe(f.ctx.ticks(paceS!));
    expect(of - onAt).toBe(off);
    for (let t = 0; t < of; t++) {
      const running = t < off ? first : t >= onAt ? second : null;
      if (running === null) {
        expect(hazards(f).some((h) => h.phase === 'live')).toBe(false);
      } else {
        const lead = rim! - (paceL! * ((t < off ? t : t - onAt) + 1)) / off;
        expect(hurts(f, on(f, running, lead + NEAR))).toBe(true);
        expect(hurts(f, on(f, running, lead - NEAR))).toBe(false);
        if (lead + depth! < rim!) expect(hurts(f, on(f, running, lead + depth! + NEAR))).toBe(false);
        // "narrowing with the funnel".
        expect(hurts(f, inFunnel(f, running, lead + NEAR, halfAt(lead + NEAR) - NEAR))).toBe(true);
        expect(hurts(f, inFunnel(f, running, lead + NEAR, halfAt(lead + NEAR) + NEAR))).toBe(false);
        // The other funnel does not hurt meanwhile.
        expect(hurts(f, on(f, running === first ? second : first, lead + NEAR))).toBe(false);
      }
      expect(hurts(f, ringOf(f))).toBe(false);
      expect(hazards(f)).toHaveLength(t < off ? 2 : 1);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'A7' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(open).toBeGreaterThan(plain!);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
  });

  it('hurts the rider once, as a Crushing hit of a lord, though he stands in the first funnel and then in the second', () => {
    const f = monarch(true);
    enter(f);
    const stand = (axis: number): Vec => on(f, axis, (rim! + hub!) / 2);
    toA7(f, () => stand(EAST));
    let strikeFrom = -1;
    struckBy(f, 'A7', () => {
      if (own(f).step !== 'strike') return stand(EAST);
      if (strikeFrom < 0) strikeFrom = own(f).from;
      return f.state.clock.tick - strikeFrom < f.ctx.ticks(firstOff!) ? stand(EAST) : stand(EAST + radians(apart!));
    });
    const hits = hitsOf(f, 'Last Draught');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: lordBody(f).id });
  });

  it('a pair that leaves no room on the rider\'s bearing is turned as one pair to the nearest turn that does', () => {
    const f = monarch();
    enter(f);
    toPhase(f, 3);
    const ring = ringOf(f);
    // The rider stands across the ring from the lord, so that the lord's body is no part of the question.
    const body = lordBody(f);
    const bearing = Math.atan2(body.pos.y - ring.y, body.pos.x - ring.x) + Math.PI;
    const spot = on(f, bearing, (rim! + hub!) / 2);
    until(f, () => { rideTo(f, spot); return own(f).step === 'rest' && own(f).slot === 2; }, 'the rest before A7');
    // By the test's hand a kept mark fills the ring but one wedge on the rider's bearing, too narrow for a
    // place beside a funnel that lies on it.
    const wedge = radians(apart!) / 3;
    const kept = keepMark(f, { kind: 'sector', x: ring.x, y: ring.y, rInner: 0, rOuter: ring.r, dir: bearing + Math.PI, halfAngle: Math.PI - wedge / 2 });
    untilStep(f, 'tell', 'A7');
    expect(own(f)).toMatchObject({ card: 'A7', fallback: false });
    const first = part(f, 'first')!;
    const second = part(f, 'second')!;
    const pairs = pairsOf(bearing, radians(apart!));
    const picked = pairs.findIndex((pair) => turnBetween(pair[0], first.own['axis'] as number) < BESIDE / 2 && turnBetween(pair[1], second.own['axis'] as number) < BESIDE / 2);
    // Not the pair on the rider's bearing, nor its mirror: a turned pair, still 125 degrees apart.
    expect(picked).toBeGreaterThan(1);
    expect(room(f, [kept, first.shape, second.shape])).toBe(true);
    // No pair before it in the order left room.
    for (const pair of pairs.slice(0, picked)) {
      const shapes = [turned(f, first.shape, pair[0] - (first.own['axis'] as number)), turned(f, second.shape, pair[1] - (second.own['axis'] as number))];
      expect(room(f, [kept, ...shapes])).toBe(false);
    }
  });

  it('the rider who rides the bend between the mouths into the dry hub is not hurt', () => {
    const f = monarch(true);
    enter(f);
    const bend = on(f, EAST + radians(apart!) / 2, (rim! + hub!) / 2);
    toA7(f, () => on(f, EAST, (rim! + hub!) / 2));
    let strikeFrom = -1;
    struckBy(f, 'A7', () => {
      if (own(f).step !== 'strike') return bend;
      if (strikeFrom < 0) strikeFrom = own(f).from;
      return f.state.clock.tick - strikeFrom < f.ctx.ticks(firstOff!) ? bend : { ...ringOf(f) };
    });
    expect(hitsOf(f, 'Last Draught')).toHaveLength(0);
  });
});
