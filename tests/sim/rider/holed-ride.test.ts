// THE FIRST HOLED HAZARD RIDES: THE RIDER'S PART ON THE REAL LOOP (the lead's word of Dec 7, 2026, 3:37 AM MT:
// "The holed hazards ride tests: YES ... tests alone unless a test shows a fault").
// The plan: game-plan/boss-cards/LA7-gloaming-glade.md l.53, the Quake's band is "left unfilled behind" the
// stone "in a strip `boggart.lee_width_L`" wide; l.54, "the band passes on both sides of the stone and the
// strip behind it stays safe".
// What stands already: the rider's rule on a made state (tests/sim/rider/holed.test.ts: his hit, his slow, his
// way out); the contract's flip on the bed, a knight who rides ALONG the strip for a few calls
// (tests/sim/integration/hazard-holed-ride.test.ts). No module lays a shape with a hole yet (the Boggart's
// band is the boss builder's), so the band here is laid by THE HAND of this file, said whole:
//  - the real loop with every real module, the bed's start and first seed (the first level's open field);
//  - he steers one step (the start's safety ends with his first steer, kit/addenda/042) and the band is laid on
//    the next call by the contract's maker, with no cast: a pool about his place, wider than any ride of the
//    file, with the strip cut through it along x, boggart.lee_width_L wide;
//  - his health is filled before every call, so that a ride is not ended by the hits it counts.
// Clause by clause, on every tick of each ride:
//  (a) THE STILL KNIGHT in the strip: he stands wholly in the strip for the band's whole life and is not hit
//      by it once; under the same band with the hole filled, on the same ride, he is hit, again and again;
//  (b) THE STILL KNIGHT under the band beside the strip: the hole spares no place outside it;
//  (c) he rides ACROSS the strip: a hit of the band lands on a tick only where he does not lie wholly in the
//      strip on that tick, and on every tick where he does not and his safety has run out a hit lands; he is
//      hit before the strip, not once in it (on ticks his safety has run out too), and again past it;
//  (d) O199 on the same rides: every hit of the band names the place it came from, the contract's hitPlace
//      of the shape at his place on that tick (the hole moves no place), and no place strays;
//  (e) a slow patch with the same hole: riding across, his speed is the share of his own speed while his
//      ground pivot is under the patch, and his own speed while it is in the strip.
// EVERY RIDE IS RIDDEN AT EVERY ROW of the data's list field_zoom_start_choices, the ride giving the row
// (row O3207 of the keeper's list, found by floor reader 5 on Dec 11, 2026). (e) reads "his own speed" off
// a twin ride with no patch, and the twin is that measure only while no body of the field is at him in
// either ride: the two ride at two speeds, so they stand at two places, and a body the land sends meets
// one and not the other (the crowd rule, BALANCE-feel.md l.249: each small body his circle overlaps takes a
// share of his speed). Where the land's bodies come hangs on the view; at the closest row one reaches the
// twin on the ride's last ticks. So (e) holds the equality on every tick on which, in both rides, no body's
// circle is within one tick's ride of his own, before the step and after it; on the other ticks he is never
// faster than the patch's share of his whole speed. (MEASURED Dec 12, 2026: at every row but the closest no
// tick of the ride is such a one, and the clause is there what it was.)
// No number of the game is typed: every length is a setting or a sum of settings, every tick is read off the
// ride, and each ride's premise (where he was) is asked of the contract's own rule (bodyInBox).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, addHazard, bodyInBox, buildData, fieldZoomChoices, hitPlace, riderHitPosStrays, shapeBox, shapeHoled, stepSeconds, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, HoledShape, InputBody, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, start } from '../integration/bed';
import { ROOT } from './helpers';
import { RIDE_LIMIT_MS, TEST_LIMIT_MS } from './ride-limit';

const TWO = 1 + 1;
const HURT = settingNumber('rider_hurt_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** The rows a ride may start its field's view at (the data's list field_zoom_start_choices), every one. */
const ROWS: readonly number[] = fieldZoomChoices(buildData());
/** The strip's width as the plan has it (LA7-gloaming-glade.md l.53), and its half. */
const LEE = settingNumber('boggart.lee_width_L');
const HALF = LEE / TWO;
/** His safety after a hit, in ticks: the least time between two hits of a band that stays. */
const SAFE = ticksOf(settingNumber('safety_after_hit_s'));
/** The ticks to his whole speed and to a stop from it. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The share of his speed a slow patch of the plan leaves (ENEMIES-behaviours.md, BriarSpeedShare). */
const SHARE = settingNumber('BriarSpeedShare');
/** The band's life for a knight who stands: long enough for a band that stays to hit him more than once. */
const STAND = SAFE + SAFE + SAFE;
/** The name of this file's band, as its hits tell it. */
const BAND = 'holed-ride';
/** No tilt, and a whole tilt: his steer at rest, to the right (along the strip) and down (across it). */
const REST: Vec = { x: 0, y: 0 };
const ALONG: Vec = { x: STEER_GRID, y: 0 };
const ACROSS: Vec = { x: 0, y: STEER_GRID };

type Hit = Extract<SimEvent, { type: 'riderHit' }>;

/** One tick of a ride as the clauses read it. */
interface Tick {
  tick: number;
  /** His place at the end of the tick and at its start. */
  pos: Vec;
  prev: Vec;
  vel: Vec;
  /** His safety as it stood before the call. */
  safeUntil: number;
  /** The hits of this file's band that landed on the tick, and every hit that landed on it. */
  band: Hit[];
  hits: Hit[];
  /** The least gap of his body's circle to the circle of a body of the field, before the call and after it; Infinity with none. */
  gap: number;
}

interface Ride {
  ticks: Tick[];
  /** The band as it was laid; null on a ride with none. */
  shape: HazardShape | null;
  hole: HoledShape['hole'] | null;
  /** How far he rides in a tick at his whole speed, and that speed. */
  stride: number;
  whole: number;
}

/**
 * A ride of the real loop, its field's view begun at `row` of the list (RunStart.fieldZoomStart). `shapeAt`
 * makes the band from his place on the call after his first steer (null: no band); `over` is laid over the
 * maker's fields (a slow patch); `steerAt` gives his steer for each call after the band is laid, and the
 * ride ends when it gives none.
 */
function ride(row: number, shapeAt: ((at: Vec, reach: number) => HazardShape) | null, steerAt: (n: number, state: State) => Vec | null, over: Partial<Hazard> = {}): Ride {
  const sim = createSim({ ...start, firstRun: false, fieldZoomStart: row }, BED_SEEDS[0], 'computer', buildModules());
  const state = sim.state;
  const whole = state.build.derived.mountSpeed;
  const stride = whole * stepSeconds();
  /** The least gap of his body's circle to a body's of the field, as the state stands. */
  const gapNow = (): number => {
    let least = Infinity;
    for (const e of state.enemies) {
      if (e.gone) continue;
      const dx = e.pos.x - state.rider.pos.x;
      const dy = e.pos.y - state.rider.pos.y;
      least = Math.min(least, Math.sqrt(dx * dx + dy * dy) - e.radius - BODY);
    }
    return least;
  };
  const steer = (s: Vec): InputBody[] => [{ type: 'steer', x: s.x, y: s.y }];
  // His first steer, one step along the strip's line; then he is at rest until the band's first call.
  sim.step(steer(ALONG));
  let shape: HazardShape | null = null;
  const ticks: Tick[] = [];
  for (let n = 0; state.run.end === null; n++) {
    const s = steerAt(n, state);
    if (s === null) break;
    state.rider.hp = state.rider.maxHp;
    if (n === 0 && shapeAt !== null) {
      // Wider than any ride of this file: the knight's whole speed for the longest of them, twice over.
      shape = shapeAt({ x: state.rider.pos.x, y: state.rider.pos.y }, stride * (ACCEL + STOP + STAND + STAND) * TWO + LEE * TWO);
      addHazard(state, { ownerId: -1, owner: 'enemies', attack: BAND, class: 'Hit', phase: 'live', shape, liveAt: state.clock.tick, endAt: Number.MAX_SAFE_INTEGER, once: false, own: {}, ...over });
    }
    const safeUntil = state.rider.safetyUntil;
    const gapBefore = gapNow();
    const events = sim.step(steer(s)).events;
    const hits = events.filter((e): e is Hit => e.type === 'riderHit');
    const r = state.rider;
    ticks.push({ tick: state.clock.tick, pos: { x: r.pos.x, y: r.pos.y }, prev: { x: r.prev.x, y: r.prev.y }, vel: { x: r.vel.x, y: r.vel.y }, safeUntil, band: hits.filter((h) => h.attack === BAND), hits, gap: Math.min(gapBefore, gapNow()) });
  }
  return { ticks, shape, hole: shape !== null && shape.kind === 'holed' ? shape.hole : null, stride, whole };
}

/** The pool about a place, and the same pool with the strip cut through it along x, its middle line `aside` below the place. */
const pool = (at: Vec, reach: number): AnyShape => ({ kind: 'circle', x: at.x, y: at.y, r: reach });
const holed = (aside: number) => (at: Vec, reach: number): HazardShape => shapeHoled(pool(at, reach), shapeBox(at.x - reach * TWO, at.y + aside, at.x + reach * TWO, at.y + aside, HALF));
/** How far beside him the strip's middle line lies where he begins under the band: the strip's near edge a hurt circle and a half away. */
const ASIDE = HALF + HURT + HURT + HURT;
/** He stands: one steer at rest for the band's life. */
const stands = (n: number): Vec | null => (n < STAND ? REST : null);
/** True where his hurt circle lies wholly in the strip at a place (the contract's rule). */
const inStrip = (r: Ride, at: Vec, radius = HURT): boolean => r.hole !== null && bodyInBox(r.hole, at.x, at.y, radius);

/**
 * He rides across: he stands under the band until it has hit him and his safety has run out again, then
 * steers down, across the strip, and on past it until he has ridden the strip's width again.
 */
function across(): (n: number, state: State) => Vec | null {
  let from: number | null = null;
  return (n, state) => {
    if (n <= SAFE) return REST;
    from ??= state.rider.pos.y;
    return state.rider.pos.y - from < ASIDE + HALF + LEE ? ACROSS : null;
  };
}

/** O199 on a ride: every hit of the band names hitPlace of the shape at his place on that tick, and no place strays. */
function placesHold(r: Ride): number {
  let n = 0;
  for (const t of r.ticks) {
    for (const h of t.hits) expect(riderHitPosStrays(h)).toBe(false);
    for (const h of t.band) {
      expect(h.pos, `tick ${t.tick}`).toEqual(hitPlace(r.shape!, t.pos.x, t.pos.y));
      n += 1;
    }
  }
  return n;
}

describe('the plan\'s lines', () => {
  it('the strip is the plan\'s: its width and that it stays safe are read from the card', () => {
    const card = readFileSync(join(ROOT, 'game-plan', 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');
    expect(card).toContain('left unfilled behind it, in a strip `boggart.lee_width_L`');
    expect(card).toContain('the band passes on both sides of the stone and the strip behind it stays safe');
    // The premise of every ride: his hurt circle is narrower than the strip, and he begins the ride across clear of it.
    expect(HURT + HURT).toBeLessThan(LEE);
    expect(ASIDE - HALF).toBeGreaterThan(HURT);
  }, TEST_LIMIT_MS);
});

for (const row of ROWS) {
  describe(`a band with a hole on the real loop, a start of ${row}: the rider's hit (LA7-gloaming-glade.md l.54)`, () => {
    it('(a) THE STILL KNIGHT in the strip is not hit by the band once in its whole life; under the same band with the hole filled he is hit again and again; (d) each of those hits names its place', () => {
      const spared = ride(row, holed(0), stands);
      const filled = ride(row, (at, reach) => wholeOf(holed(0)(at, reach)), stands);
      for (const r of [spared, filled]) expect(r.ticks.length).toBe(STAND);
      // He stood: his place is one place, and it lies wholly in the strip on every tick.
      for (const t of spared.ticks) {
        expect([t.pos, t.tick]).toEqual([spared.ticks[0]!.pos, t.tick]);
        expect(inStrip(spared, t.pos), `tick ${t.tick}`).toBe(true);
        expect(t.band, `tick ${t.tick}`).toEqual([]);
      }
      // The same ride with the hole filled: the same place on every tick, and a hit on every tick his safety has run out.
      let landed = 0;
      for (const [i, t] of filled.ticks.entries()) {
        expect(t.pos).toEqual(spared.ticks[i]!.pos);
        if (t.tick >= t.safeUntil) expect(t.hits.length, `tick ${t.tick}`).toBeGreaterThan(0);
        landed += t.band.length;
      }
      expect(landed).toBeGreaterThan(1);
      expect(placesHold(filled)).toBe(landed);
    }, RIDE_LIMIT_MS);

    it('(b) THE STILL KNIGHT under the band beside the strip is hit: the hole spares no place outside it; (d) each hit names the whole shape\'s place', () => {
      const beside = ride(row, holed(ASIDE), stands);
      let landed = 0;
      for (const t of beside.ticks) {
        expect(t.pos).toEqual(beside.ticks[0]!.pos);
        expect(inStrip(beside, t.pos), `tick ${t.tick}`).toBe(false);
        if (t.tick >= t.safeUntil) expect(t.hits.length, `tick ${t.tick}`).toBeGreaterThan(0);
        landed += t.band.length;
      }
      expect(landed).toBeGreaterThan(1);
      expect(placesHold(beside)).toBe(landed);
    }, RIDE_LIMIT_MS);

    it('(c) riding across the strip: a hit of the band lands only on a tick he does not lie wholly in the strip, and on every such tick with his safety run out a hit lands; hit before the strip, not once in it, hit again past it; (d) each hit names its place', () => {
      const r = ride(row, holed(ASIDE), across());
      const hole = r.hole!;
      let before = 0;
      let inside = 0;
      let bare = 0;
      let past = 0;
      for (const t of r.ticks) {
        const within = inStrip(r, t.pos);
        // The hole is asked where he is on this tick.
        if (t.band.length > 0) expect(within, `tick ${t.tick}`).toBe(false);
        if (!within && t.tick >= t.safeUntil) expect(t.hits.length, `tick ${t.tick}`).toBeGreaterThan(0);
        if (within) inside += 1;
        if (within && t.tick >= t.safeUntil) bare += 1;
        else if (t.pos.y < hole.y) before += t.band.length;
        else past += t.band.length;
      }
      // He crossed it: he was wholly in it for longer than his safety lasts at his whole speed, or for every tick the crossing has.
      expect(inside).toBeGreaterThanOrEqual(Math.min(SAFE, Math.floor((LEE - HURT - HURT) / r.stride)));
      expect(inside).toBeGreaterThan(0);
      // The hole spared him there, not his safety: on some of those ticks his safety had run out.
      expect(bare).toBeGreaterThan(0);
      expect(before).toBeGreaterThan(0);
      expect(past).toBeGreaterThan(0);
      expect(placesHold(r)).toBe(before + past);
    }, RIDE_LIMIT_MS);
  });

  describe(`a slow patch with a hole on the real loop, a start of ${row}: the rider's speed`, () => {
    it('(e) riding across, his speed is the patch\'s share of his own speed while his ground pivot is under the patch, and his own speed while it is in the strip', () => {
      const slow: Partial<Hazard> = { effect: 'slow', share: SHARE };
      const patch = ride(row, holed(ASIDE), across(), slow);
      // The same steers on the same loop with no patch: his own speed, tick by tick (his speed is counted in ticks, not in ground).
      const steers = patch.ticks.length;
      const own = ride(row, null, (n) => (n >= steers ? null : n <= SAFE ? REST : ACROSS));
      expect(own.ticks.length).toBe(steers);
      let slowed = 0;
      let free = 0;
      let met = 0;
      for (const [i, t] of patch.ticks.entries()) {
        // A slow patch hurts no one.
        expect(t.band).toEqual([]);
        const mine = own.ticks[i]!.vel;
        // His step is taken with the share of the place the tick began at: his ground pivot, a body of no radius.
        const inHole = inStrip(patch, t.prev, 0);
        const share = inHole ? 1 : SHARE;
        // A body of the field within one tick's ride of his circle, in this ride or in the twin: the twin is
        // no measure of his own speed on this tick. He is never faster than the patch leaves his whole speed.
        if (Math.min(t.gap, own.ticks[i]!.gap) <= patch.stride) {
          met += 1;
          expect(Math.sqrt(t.vel.x * t.vel.x + t.vel.y * t.vel.y), `tick ${t.tick}, a body at him`).toBeLessThanOrEqual(patch.whole * share);
          continue;
        }
        expect([t.vel.x, t.vel.y, t.tick]).toEqual([mine.x * share, mine.y * share, t.tick]);
        if (mine.y === 0) continue;
        if (inHole) free += 1;
        else slowed += 1;
      }
      expect(SHARE).toBeLessThan(1);
      expect(slowed).toBeGreaterThan(0);
      expect(free).toBeGreaterThan(0);
      // The twin measured more of the ride than the bodies took from it.
      expect(met).toBeLessThan(patch.ticks.length - met);
    }, RIDE_LIMIT_MS);
  });
}
