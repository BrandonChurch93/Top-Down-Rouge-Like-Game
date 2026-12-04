// The shape with a hole, read by the rider (the contract's HazardShape and its one rule, touchesHoled:
// src/sim/contract/shapes.ts). game-plan/boss-cards/LA7-gloaming-glade.md l.53: the Quake's band is "clipped
// at the stone ... and left unfilled behind it, in a strip `boggart.lee_width_L` = 2.1 L wide ... so the
// clear floor the player sees, 1.16 L, lies inside the stone's own outline"; l.54: "the band passes on both
// sides of the stone and the strip behind it stays safe".
// The contract's order of Dec 4, 2026, 1:55 AM MT: "WHO TESTS THE HOLE: YOU, twice: the rider's hit (...: he
// is not hurt in the strip) and the way out (...: the strip is a way). Red first: a holed band with the
// knight in its strip"; the lead's ruling of 1:41 AM MT on l.54: the way out TESTS the hole, "an attack
// denied where the plan leaves a way is a fault".
// No number of the game is typed: the strip is the plan's own width, every other length is a setting or
// reckoned from settings and his mount's speed, and a time is so many steps of the probe.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { bodyInBox, makeFixture, shapeBox, shapeHoled, stepSeconds, ticksOf, touchesHoled, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, Fixture, HazardShape, HoledShape, Vec } from '../../../src/sim/contract/index';
import { holeRide, holeRoom, shapeAway, shapeDeepest, shapeGap, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { rider } from '../../../src/sim/rider/index';
import { diskCounts, probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { slowShare } from '../../../src/sim/rider/words';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const THREE = TWO + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const GAP = settingNumber('EscapeGap');
const CLEAR = settingNumber('way_out_clear_L');
const FROM_DAMAGE = GAP / TWO;
const FROM_SOLID = CLEAR / TWO;
/** The strip's width as the plan has it (LA7-gloaming-glade.md l.53), and its half. */
const LEE = settingNumber('boggart.lee_width_L');
const HALF = LEE / TWO;
const STEP = ticksOf(probeStepS());
const N = probeBearings().length;
/** The width of the arithmetic, as the way out has it; and a hair of the test's own, wide beside the rounding of a turned box. */
const HAIR = Math.sqrt(Number.EPSILON);
const WISP = HURT * HAIR;
/** Turns with whole parts, so no angle is worked: the hole's long side lies along (c, s). */
const TURNS: [number, number][] = [[1, 0], [0, 1], [1, 1], [3, 4], [-2, 1], [1, -3], [-5, -12], [-1, 0]];
/** The radii a body is asked with: none, his hurt circle, his hurt circle with its pad, his body, and the strip's half. */
const RADII = [0, HURT, HURT + PAD, BODY, HALF];

/**
 * A shape with a hole, handed where the contract's field is still an AnyShape (Hazard.shape and
 * LaidShape.shape, until the contract's flip to HazardShape; after it the cast says nothing). Written past
 * the type on purpose: these tests hold what the rider does with the shape, before the flip and after it.
 */
const past = (s: HazardShape): AnyShape => s as AnyShape;

/** A rider at tick 1 on open ground, with the field's stub. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const at = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
const now = (f: Fixture): number => f.state.clock.tick;
/** How far he rides in one step of the probe with nothing on him. */
const strideOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP;
/** A length no ride of a test comes to the end of. */
const longOf = (f: Fixture): number => strideOf(f) * N * TWO;
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** He is put at a place, having ridden there from `from` within the tick (from the place itself: he stands). */
function stand(f: Fixture, to: Vec, from: Vec = to): void {
  f.state.rider.prev.x = from.x;
  f.state.rider.prev.y = from.y;
  f.state.rider.pos.x = to.x;
  f.state.rider.pos.y = to.y;
}
const hitsOf = (f: Fixture): number => {
  f.ctx.takeEvents();
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length;
};
/** A shape that hurts from so many steps on, for one step. */
const laid = (f: Fixture, shape: HazardShape, fromSteps: number): Laid => ({ shape: past(shape), from: now(f) + STEP * fromSteps, to: now(f) + STEP * (fromSteps + 1) });

/**
 * A band that floods his ground: a pool about a place, wider than any ride of a test, with a strip cut
 * through it along x, `half` to each side of the line through the place, running out of the pool at both
 * ends (the Quake's band and the strip behind the stone, LA7 l.53; the band's own form is the boss's).
 */
function flooded(f: Fixture, o: Vec, half = HALF): { whole: AnyShape; holed: HoledShape } {
  const long = longOf(f);
  const whole: AnyShape = { kind: 'circle', x: o.x, y: o.y, r: long };
  return { whole, holed: shapeHoled(whole, shapeBox(o.x - long * TWO, o.y, o.x + long * TWO, o.y, half)) };
}

/** A hole of half length `long` and half width `wide` about a middle, its long side along the turn. */
function turned(mid: Vec, turn: [number, number], long: number, wide: number): BoxShape {
  const size = Math.hypot(turn[0], turn[1]);
  const c = turn[0] / size;
  const s = turn[1] / size;
  return shapeBox(mid.x - long * c, mid.y - long * s, mid.x + long * c, mid.y + long * s, wide);
}
/** The place `along` the box's long side and `across` it, from its middle (across as the contract's bodyInBox counts it). */
function placeIn(b: BoxShape, along: number, across: number): Vec {
  const size = Math.hypot(b.hx, b.hy);
  const c = b.hx / size;
  const s = b.hy / size;
  return { x: b.x + along * c - across * s, y: b.y + along * s + across * c };
}
const MID: Vec = { x: THREE * HURT + HURT / THREE, y: 0 - (TWO + THREE) * HURT - HURT / (TWO + THREE + TWO) };
/** A lattice of places about a middle: over the hole, the whole shape and the ground past both. */
function lattice(mid: Vec): Vec[] {
  const out: Vec[] = [];
  const reach = THREE + THREE;
  for (let i = 0 - reach; i <= reach; i++) for (let j = 0 - reach; j <= reach; j++) out.push({ x: mid.x + (i * HALF) / THREE + HURT / (THREE + TWO), y: mid.y + (j * HALF) / THREE - HURT / (THREE + THREE + 1) });
  return out;
}

describe('the hole as a length: the contract\'s rule, read by the rider\'s own geometry', () => {
  it('holeRoom is the contract\'s bodyInBox as a length: a body of radius r lies wholly inside the box where the room is r or more', () => {
    let inside = 0;
    let outside = 0;
    for (const turn of TURNS) {
      const hole = turned(MID, turn, TWO * HALF, HALF);
      for (const p of lattice(MID)) {
        const room = holeRoom(hole, p.x, p.y);
        for (const r of RADII) {
          if (room > r + WISP) {
            expect(bodyInBox(hole, p.x, p.y, r), `turn ${turn} at (${p.x}, ${p.y}) r ${r}`).toBe(true);
            inside += 1;
          }
          if (room < r - WISP) {
            expect(bodyInBox(hole, p.x, p.y, r), `turn ${turn} at (${p.x}, ${p.y}) r ${r}`).toBe(false);
            outside += 1;
          }
        }
      }
    }
    expect(inside).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(0);
  });
  it('a box of no length has no room for a body with a radius, and none off its one point', () => {
    const point = shapeBox(MID.x, MID.y, MID.x, MID.y, HALF);
    expect(holeRoom(point, MID.x, MID.y)).toBe(0);
    expect(bodyInBox(point, MID.x, MID.y, 0)).toBe(true);
    expect(holeRoom(point, MID.x + HURT, MID.y)).toBeLessThan(0);
    expect(bodyInBox(point, MID.x + HURT, MID.y, 0)).toBe(false);
    expect(holeRide(shapeHoled({ kind: 'circle', x: MID.x, y: MID.y, r: HALF }, point), MID.x, MID.y, HURT)).toBe(Infinity);
  });
  it('shapeTouchesRider of a shape with a hole is the contract\'s touchesHoled over its own test of the whole; shapeGap is that rule as a length; shapeAway reads the same length', () => {
    let touched = 0;
    let spared = 0;
    let clear = 0;
    for (const turn of TURNS) {
      // The whole: a pool; the hole: a strip through its middle that runs out of it at both ends.
      const whole: AnyShape = { kind: 'circle', x: MID.x, y: MID.y, r: THREE * HALF / TWO };
      const holed = shapeHoled(whole, turned(MID, turn, TWO * HALF, HALF));
      for (const p of lattice(MID)) {
        const gap = shapeGap(holed, p.x, p.y);
        expect(shapeAway(holed, p.x, p.y).d).toBe(gap);
        for (const r of RADII) {
          const says = shapeTouchesRider(holed, p, p, r);
          expect(says, `turn ${turn} at (${p.x}, ${p.y}) r ${r}`).toBe(touchesHoled(holed, p.x, p.y, r, (w) => shapeTouchesRider(w, p, p, r)));
          if (gap < r - WISP) expect(says, `turn ${turn} at (${p.x}, ${p.y}) r ${r}`).toBe(true);
          if (gap > r + WISP) expect(says, `turn ${turn} at (${p.x}, ${p.y}) r ${r}`).toBe(false);
          if (says) touched += 1;
          else if (shapeTouchesRider(whole, p, p, r)) spared += 1;
          else clear += 1;
        }
      }
    }
    // Each of the three is met: touched; spared by the hole alone; clear of the whole shape.
    expect(touched).toBeGreaterThan(0);
    expect(spared).toBeGreaterThan(0);
    expect(clear).toBeGreaterThan(0);
  });
  it('in the hole the way out of the shape is the way into the hole: from a place off the strip\'s middle line, its room is the width left to the nearer side and the way leads to the middle line', () => {
    for (const turn of TURNS) {
      const hole = turned(MID, turn, THREE * HALF, HALF);
      const holed = shapeHoled({ kind: 'circle', x: MID.x, y: MID.y, r: TWO * HALF }, hole);
      for (const side of [-1, 1] as const) {
        const off = side * HURT;
        const p = placeIn(hole, 0, off);
        const away = shapeAway(holed, p.x, p.y);
        expect(away.d).toBeCloseTo(HALF - HURT);
        const mid = placeIn(hole, 0, 0);
        expect(p.x + away.nx * HURT).toBeCloseTo(mid.x);
        expect(p.y + away.ny * HURT).toBeCloseTo(mid.y);
        expect(shapeGap(holed, mid.x, mid.y)).toBeCloseTo(HALF);
      }
    }
  });
  it('holeRide is the least ride to a place with that room in the hole: none on the strip\'s middle, the width short from beside it, square past a corner; Infinity where no place has the room, and for a shape with no hole', () => {
    const keep = HURT + PAD;
    for (const turn of TURNS) {
      const hole = turned(MID, turn, THREE * HALF, HALF);
      const whole: AnyShape = { kind: 'circle', x: MID.x, y: MID.y, r: TWO * HALF };
      const holed = shapeHoled(whole, hole);
      const mid = placeIn(hole, 0, 0);
      expect(holeRide(holed, mid.x, mid.y, keep)).toBe(0);
      // From under the whole shape beside the strip: to the line `keep` inside the strip's nearer side.
      const beside = placeIn(hole, 0, HALF + BODY);
      expect(holeRide(holed, beside.x, beside.y, keep)).toBeCloseTo(BODY + keep);
      const landed = placeIn(hole, 0, HALF - keep);
      expect(holeRoom(hole, landed.x, landed.y)).toBeCloseTo(keep);
      // Past a corner of the strip: the two shortfalls, squared and summed.
      const corner = placeIn(hole, THREE * HALF + BODY, HALF + HURT);
      expect(holeRide(holed, corner.x, corner.y, keep)).toBeCloseTo(Math.hypot(BODY + keep, HURT + keep));
      // A body wider than the strip has no place in it; a shape with no hole has no hole to ride into.
      expect(holeRide(holed, mid.x, mid.y, HALF + PAD)).toBe(Infinity);
      expect(holeRide(whole, mid.x, mid.y, keep)).toBe(Infinity);
    }
  });
  it('what a shape IS is read with the hole filled: its thickest is the whole shape\'s', () => {
    const f = bed();
    const { whole, holed } = flooded(f, at(f));
    expect(shapeDeepest(holed)).toBe(shapeDeepest(whole));
    expect(wholeOf(holed)).toBe(whole);
  });
});

describe('the rider\'s hit: he is not hurt in the strip (LA7-gloaming-glade.md l.54)', () => {
  it('in the strip of a band that is live he is not hurt; with the hole filled, at the same place, he is', () => {
    const f = bed();
    const { holed } = flooded(f, at(f));
    hazard(f, past(holed), 'Hit');
    expect(hitsOf(f)).toBe(0);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);

    const g = bed();
    hazard(g, flooded(g, at(g)).whole, 'Hit');
    expect(hitsOf(g)).toBe(1);
  });
  it('the clear floor is narrower than the strip by his hurt circle on each side: a hair inside it he is not hurt, a hair over the strip\'s edge he is, on either side', () => {
    for (const side of [-1, 1] as const) {
      for (const [over, hits] of [[0 - WISP, 0], [WISP, 1]] as const) {
        const f = bed();
        const o = at(f);
        hazard(f, past(flooded(f, o).holed), 'Hit');
        stand(f, { x: o.x, y: o.y + side * (HALF - HURT + over) });
        expect(hitsOf(f), `side ${side}, ${over} over`).toBe(hits);
      }
    }
    // The floor that is seen clear: the strip less his hurt circle and its pad on each side is the way out's own width.
    expect(LEE - TWO * (HURT + PAD)).toBeCloseTo(CLEAR);
  });
  it('under the band beside the strip he is hurt: the hole spares no place outside it', () => {
    const f = bed();
    const o = at(f);
    hazard(f, past(flooded(f, o).holed), 'Hit');
    stand(f, { x: o.x, y: o.y + HALF + BODY });
    expect(hitsOf(f)).toBe(1);
  });
  it('the hole is asked where he is on this tick: one who rode from under the band into the strip is not hurt; one who rode out of the strip under the band is', () => {
    const inTo = bed();
    const o = at(inTo);
    hazard(inTo, past(flooded(inTo, o).holed), 'Hit');
    stand(inTo, o, { x: o.x, y: o.y + HALF + BODY });
    expect(hitsOf(inTo)).toBe(0);

    const outOf = bed();
    const p = at(outOf);
    hazard(outOf, past(flooded(outOf, p).holed), 'Hit');
    stand(outOf, { x: p.x, y: p.y + HALF + BODY }, p);
    expect(hitsOf(outOf)).toBe(1);
  });
  it('a slow patch with a hole slows nothing in its hole, and slows beside it', () => {
    const f = bed();
    const o = at(f);
    const share = settingNumber('BriarSpeedShare');
    hazard(f, past(flooded(f, o).holed), 'Hit', { once: false, effect: 'slow', share });
    expect(slowShare(f.state.hazards, o)).toBe(1);
    expect(slowShare(f.state.hazards, { x: o.x, y: o.y + HALF - WISP })).toBe(1);
    expect(slowShare(f.state.hazards, { x: o.x, y: o.y + HALF + WISP })).toBe(share);
  });
});

describe('the way out: the strip is a way (the lead\'s ruling of Dec 4, 2026, 1:41 AM MT, on LA7-gloaming-glade.md l.54)', () => {
  it('standing in the strip of a band a hand would lay over his whole ground he has a way out as he stands, a clear disk on the strip\'s middle line; with the hole filled there is none', () => {
    for (const off of [0, HURT / TWO, 0 - HURT / TWO]) {
      const f = bed();
      const o = at(f);
      const { whole, holed } = flooded(f, { x: o.x, y: o.y + off });
      // No ride of his leaves the band before it has hurt.
      expect(strideOf(f) * (N + 1) + HURT).toBeLessThan(longOf(f));
      const out = wayOut(f.state, f.ctx, [laid(f, holed, N)])!;
      expect(out, `off ${off}`).not.toBeNull();
      expect(out.still).toBe(true);
      expect(out.at).toBe(now(f));
      expect(out.place.y).toBeCloseTo(o.y + off);
      expect(far(out.place, o)).toBeLessThanOrEqual(FROM_SOLID + HAIR);
      expect(diskCounts(out.place, [holed], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(true);
      expect(wayOut(f.state, f.ctx, [laid(f, whole, N)]), `off ${off}, filled`).toBeNull();
    }
  });
  it('a band that stands (a hazard in its tell) is read as one laid: the strip is a way, and with the hole filled there is none', () => {
    const f = bed();
    const o = at(f);
    const { holed } = flooded(f, o);
    hazard(f, past(holed), 'Hit', { phase: 'tell', liveAt: now(f) + STEP * N, endAt: now(f) + STEP * (N + 1) });
    const out = wayOut(f.state, f.ctx, [])!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(true);
    expect(out.place.y).toBeCloseTo(o.y);

    const g = bed();
    hazard(g, flooded(g, at(g)).whole, 'Hit', { phase: 'tell', liveAt: now(g) + STEP * N, endAt: now(g) + STEP * (N + 1) });
    expect(wayOut(g.state, g.ctx, [])).toBeNull();
  });
  it('from under the band beside the strip he rides into the strip: a way out by riding, its disk in the strip; he is not given up for the band\'s far edge', () => {
    const f = bed();
    const o = at(f);
    const centre = { x: o.x, y: o.y - HALF - BODY };
    const { whole, holed } = flooded(f, centre);
    // He stands under the band, his whole body out of the strip, and the strip is within a few steps' ride.
    expect(shapeTouchesRider(holed, o, o, 0)).toBe(true);
    expect(BODY + FROM_DAMAGE).toBeLessThan(strideOf(f) * N);
    const out = wayOut(f.state, f.ctx, [laid(f, holed, N)])!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(false);
    expect(out.at).toBeGreaterThan(now(f));
    expect(out.at).toBeLessThan(now(f) + STEP * N);
    expect(diskCounts(out.place, [holed], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(true);
    expect(Math.abs(out.place.y - centre.y)).toBeLessThanOrEqual(HAIR);
    expect(wayOut(f.state, f.ctx, [laid(f, whole, N)])).toBeNull();
  });
  it('a strip narrower than EscapeGap is survived and is no way out: his hurt circle with its pad stands clear in it, and no disk counts', () => {
    const f = bed();
    const o = at(f);
    const { holed } = flooded(f, o, HALF - PAD);
    expect(shapeTouchesRider(holed, o, o, HURT + PAD)).toBe(false);
    expect(wayOut(f.state, f.ctx, [laid(f, holed, N)])).toBeNull();
  });
});
