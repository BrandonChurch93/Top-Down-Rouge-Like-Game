// B C3 HAZARD: the rider's reading of a hazard's three words (Contract 3, H2 to H5:
// src/sim/contract/types.ts, Hazard; src/sim/rider/words.ts; the lead's mail of Dec 3, 2026, 5:17 AM MT):
// `effect` (what a touch does), `again` (when a hazard that stays may land again) and `group` (one hit for
// a cast). A test a word and more, and one in which a slow patch slows and does not hurt. No expected
// number is typed: the times are the safety's (safety_after_hit_s) and sums of it, the shares are halves,
// and what he would do with no word is ridden or struck beside him.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_EFFECTS, STEER_GRID, hashState, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, Shape } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const HURT = settingNumber('rider_hurt_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
/** A patch wide enough for a few ticks of riding inside it. */
const WIDE = FULL;
const SMALL = Number.EPSILON * FULL * FULL * FULL;
const never = Number.MAX_SAFE_INTEGER;

/** A rider with a pool that the test's hits cannot empty, at tick 1. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + SAFETY * SAFETY * classDamage(f.state, f.ctx, 'Hit');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = 1;
  return f;
}
const over = (f: Fixture, r = HURT): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r });
/** A pool: a hazard that stays. */
const pool = (f: Fixture, more: Partial<Hazard> = {}, shape: Shape = over(f)): Hazard => hazard(f, shape, 'Hit', { once: false, ...more });
/** Step 10 on this tick, and the next tick. Gives true when a hit landed in it. */
function strike(f: Fixture): boolean {
  const before = f.state.stats.hitsTaken;
  rider.takeHits(f.state, f.ctx);
  f.state.clock.tick += 1;
  return f.state.stats.hitsTaken > before;
}
/** The ticks, counted from the first, at which a hit landed in so many ticks of step 10. */
function landings(f: Fixture, ticks: number): number[] {
  const at: number[] = [];
  for (let i = 0; i < ticks; i++) if (strike(f)) at.push(i);
  return at;
}
const words = (f: Fixture): unknown => (f.state.rider.own as { words?: unknown }).words;
/** Put him far off every shape of the test, and back. */
function jump(f: Fixture, x: number): void {
  f.state.rider.pos.x = x;
  f.state.rider.prev.x = x;
}

describe('B C3 HAZARD, `effect`: what a touch does', () => {
  it('a hazard with no effect hurts; with `none` or `slow` the same live shape over him never does, however long he stands in it', () => {
    const plain = bed();
    pool(plain);
    expect(landings(plain, SAFETY + SAFETY).length).toBeGreaterThan(0);
    // Every word of the contract's list (contract 3B), 'solid' among them (a solid to be, the Sand Ridges).
    expect([...HAZARD_EFFECTS]).toEqual(expect.arrayContaining(['none', 'slow', 'solid']));
    for (const effect of HAZARD_EFFECTS) {
      for (const once of [true, false]) {
        const f = bed();
        const hp = f.state.rider.hp;
        const h = hazard(f, over(f), 'Crushing', { once, effect, ...(effect === 'slow' ? { share: 1 / TWO } : {}) });
        expect(landings(f, SAFETY + SAFETY)).toEqual([]);
        expect(f.state.rider.hp).toBe(hp);
        expect(f.state.rider.safetyUntil).toBe(plain.state.rider.safetyUntil - plain.state.rider.safetyUntil);
        expect(h.phase).toBe('live');
        expect(words(f)).toBeUndefined();
      }
    }
  });

  it('a slow patch slows and does not hurt: with his centre in it he rides at its share of his speed, tick for tick, and loses no health', () => {
    const share = 1 / TWO;
    const f = bed();
    const free = bed();
    const hp = f.state.rider.hp;
    hazard(f, over(f, WIDE), 'Hit', { once: false, effect: 'slow', share });
    for (const b of [f, free]) rider.steer(b.state, b.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: b.state.run.gateTick });
    let ridden = 0;
    // While his centre is in it at the start of the step (his own way is the half of the free knight's, so he stays in it).
    for (let i = ticksOf(1) / TWO; i > 0; i--) {
      expect(f.state.rider.pos.x).toBeLessThan(WIDE);
      for (const b of [f, free]) {
        b.state.clock.tick += 1;
        rider.move(b.state, b.ctx);
        rider.takeHits(b.state, b.ctx);
      }
      expect(free.state.rider.vel.x).toBeGreaterThan(0);
      expect(Math.abs(f.state.rider.vel.x - free.state.rider.vel.x * share)).toBeLessThanOrEqual(SMALL);
      expect(Math.abs(f.state.rider.pos.x - f.state.rider.prev.x - (free.state.rider.pos.x - free.state.rider.prev.x) * share)).toBeLessThanOrEqual(SMALL);
      ridden += 1;
    }
    expect(ridden).toBeGreaterThan(0);
    expect(f.state.rider.hp).toBe(hp);
    expect(f.state.stats.hitsTaken).toBe(0);
    expect(Math.abs(f.state.rider.pos.x - free.state.rider.pos.x * share)).toBeLessThanOrEqual(SMALL * ridden);
  });

  it('nothing stays on him: the tick his centre is out of the patch he rides at his own speed, and a patch in its tell slows nothing', () => {
    const share = 1 / TWO;
    const f = bed();
    const free = bed();
    const patch = hazard(f, over(f, WIDE), 'Hit', { once: false, effect: 'slow', share });
    const told = hazard(f, { kind: 'circle', x: WIDE * TWO * TWO, y: 0, r: WIDE }, 'Hit', { once: false, effect: 'slow', share, phase: 'tell' });
    for (const b of [f, free]) rider.steer(b.state, b.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: b.state.run.gateTick });
    const stepOf = (b: Fixture): number => {
      b.state.clock.tick += 1;
      rider.move(b.state, b.ctx);
      return b.state.rider.pos.x - b.state.rider.prev.x;
    };
    // Up to his full speed inside the patch.
    for (let i = ticksOf(settingNumber('rider_accel_s')) + 1; i > 0; i--) {
      stepOf(f);
      stepOf(free);
    }
    const full = stepOf(free);
    expect(Math.abs(stepOf(f) - full * share)).toBeLessThanOrEqual(SMALL);
    // His hurt circle still lies over the patch's edge, his centre a hair out of it: his whole speed.
    jump(f, patch.shape.kind === 'circle' ? patch.shape.r + SMALL : 0);
    expect(Math.abs(stepOf(f) - full)).toBeLessThanOrEqual(SMALL);
    // In the middle of a patch that is not live yet: his whole speed.
    jump(f, told.shape.kind === 'circle' ? told.shape.x : 0);
    expect(Math.abs(stepOf(f) - full)).toBeLessThanOrEqual(SMALL);
    told.phase = 'live';
    expect(Math.abs(stepOf(f) - full * share)).toBeLessThanOrEqual(SMALL);
    told.phase = 'spent';
    expect(Math.abs(stepOf(f) - full)).toBeLessThanOrEqual(SMALL);
  });

  it('no stacking: under two patches he rides at the lesser share and not at their product; a patch with no share, or one outside (0, 1], slows nothing', () => {
    const fullStep = (lay: (f: Fixture) => void): number => {
      const f = bed();
      lay(f);
      rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: f.state.run.gateTick });
      let step = 0;
      for (let i = ticksOf(settingNumber('rider_accel_s')) + 1; i > 0; i--) {
        f.state.clock.tick += 1;
        rider.move(f.state, f.ctx);
        step = f.state.rider.pos.x - f.state.rider.prev.x;
      }
      return step;
    };
    const slow = (f: Fixture, share?: number): Hazard => hazard(f, over(f, WIDE * TWO), 'Hit', { once: false, effect: 'slow', ...(share === undefined ? {} : { share }) });
    const full = fullStep(() => undefined);
    const half = 1 / TWO;
    const quarter = half / TWO;
    expect(Math.abs(fullStep((f) => { slow(f, half); slow(f, quarter); }) - full * quarter)).toBeLessThanOrEqual(SMALL);
    expect(Math.abs(fullStep((f) => { slow(f, quarter); slow(f, half); }) - full * quarter)).toBeLessThanOrEqual(SMALL);
    expect(Math.abs(fullStep((f) => { slow(f, half); slow(f, half); }) - full * half)).toBeLessThanOrEqual(SMALL);
    for (const share of [undefined, 0, -half, 1, 1 + half]) expect(fullStep((f) => { slow(f, share); })).toBe(full);
    // A hazard that hurts, or a mark of `none`, with a share on it slows nothing: the word is `slow`.
    expect(fullStep((f) => { hazard(f, over(f, WIDE * TWO), 'Hit', { once: false, share: half, phase: 'tell' }); })).toBe(full);
    expect(fullStep((f) => { hazard(f, over(f, WIDE * TWO), 'Hit', { once: false, effect: 'none', share: half }); })).toBe(full);
    // A solid to be (contract 3B) slows nothing either.
    expect(fullStep((f) => { hazard(f, over(f, WIDE * TWO), 'Hit', { once: false, effect: 'solid', share: half }); })).toBe(full);
  });
});

describe('B C3 HAZARD, `again`: when a hazard that stays may land again', () => {
  it('absent, as before: again as soon as his safety is over, for as long as he stands in it', () => {
    const f = bed();
    pool(f);
    expect(landings(f, SAFETY * TWO + 1)).toEqual([0, SAFETY, SAFETY * TWO]);
    expect(words(f)).toBeUndefined();
  });

  it('`overlap`: once an overlap, however long he stands in it; armed again when he has left it', () => {
    const f = bed();
    const h = pool(f, { again: 'overlap' });
    expect(landings(f, SAFETY * TWO + 1)).toEqual([0]);
    expect(words(f)).toBeDefined();
    // He leaves it for a tick, and is back: one hit more, and no second in that overlap.
    jump(f, HURT * TWO * TWO);
    expect(strike(f)).toBe(false);
    expect(words(f)).toBeUndefined();
    jump(f, 0);
    expect(landings(f, SAFETY * TWO + 1)).toEqual([0]);
    // The pool ends under him: he is out of it, and nothing of it is kept.
    h.phase = 'spent';
    expect(strike(f)).toBe(false);
    expect(words(f)).toBeUndefined();
    expect(f.state.stats.hitsTaken).toBe(TWO);
  });

  it('`overlap`: a touch that his safety turned away is no hit of the overlap: the pool lands when the safety is over, once', () => {
    const f = bed();
    pool(f, {}, { kind: 'circle', x: HURT * TWO * TWO * TWO, y: 0, r: HURT });
    const pond = pool(f, { again: 'overlap' });
    // Struck elsewhere first: he rides into the pool within his safety.
    jump(f, HURT * TWO * TWO * TWO);
    expect(strike(f)).toBe(true);
    jump(f, 0);
    const at = landings(f, SAFETY * TWO);
    expect(at).toEqual([SAFETY - 1]);
    expect(pond.phase).toBe('live');
  });

  it('{ every }: at most once in so many ticks, though his safety is over sooner; with no group each hazard has a clock of its own', () => {
    const every = SAFETY * TWO + 1;
    const f = bed();
    pool(f, { again: { every } });
    expect(landings(f, every * TWO + 1)).toEqual([0, every, every * TWO]);
    // Two pools over him, each on its own clock: the second lands when the first's safety is over.
    const two = bed();
    pool(two, { again: { every } });
    pool(two, { again: { every } });
    expect(landings(two, every + 1)).toEqual([0, SAFETY, every]);
  });

  it('{ every } with a group: any number of patches of the cast are one hit on one shared clock (ENEMIES-bosses.md l.158), also from patch to patch', () => {
    const every = SAFETY * TWO + 1;
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const far = HURT * TWO * TWO * TWO;
    pool(f, { again: { every }, group });
    pool(f, { again: { every }, group });
    pool(f, { again: { every }, group }, { kind: 'circle', x: far, y: 0, r: HURT });
    expect(landings(f, SAFETY + 1)).toEqual([0]);
    // Over to the third patch of the cast, after his safety and within the clock: no hit there.
    jump(f, far);
    expect(landings(f, every - SAFETY - 1)).toEqual([]);
    // The clock has run: one hit, of the patch he stands in.
    expect(landings(f, every)).toEqual([0]);
    // A pool of another cast beside it lands on its own clock.
    const other = bed();
    pool(other, { again: { every }, group });
    pool(other, { again: { every }, group: group + 1 });
    expect(landings(other, every + 1)).toEqual([0, SAFETY, every]);
  });

  it('`again` is read only where the hazard stays: on a shot it changes nothing', () => {
    const f = bed();
    const shot = hazard(f, over(f), 'Hit', { again: 'overlap' });
    expect(strike(f)).toBe(true);
    expect(shot.phase).toBe('spent');
    expect(words(f)).toBeUndefined();
  });
});

describe('B C3 HAZARD, `group`: the hazards of one cast share one hit', () => {
  it('three shots of one cast over him: one hit, and the two others are spent with it; with no group they stay live and land after his safety', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const fan = [0, 1, TWO].map(() => hazard(f, over(f), 'Hit', { group }));
    expect(strike(f)).toBe(true);
    expect(fan.map((h) => h.phase)).toEqual(['spent', 'spent', 'spent']);
    expect(landings(f, SAFETY * TWO + 1)).toEqual([]);
    expect(f.state.stats.hitsTaken).toBe(1);

    const loose = bed();
    const three = [0, 1, TWO].map(() => hazard(loose, over(loose), 'Hit'));
    expect(landings(loose, SAFETY * TWO + 1)).toEqual([0, SAFETY, SAFETY * TWO]);
    expect(three.map((h) => h.phase)).toEqual(['spent', 'spent', 'spent']);
  });

  it('a shot of the cast that is elsewhere, or still in its tell, when the hit lands, is spent with it; a mark laid under the number later is spent from its first tick', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const groupUntil = f.state.clock.tick + SAFETY * TWO;
    const hit = hazard(f, over(f), 'Hit', { group, groupUntil });
    const elsewhere = hazard(f, { kind: 'circle', x: HURT * TWO * TWO * TWO, y: 0, r: HURT }, 'Hit', { group, groupUntil });
    const told = hazard(f, over(f), 'Hit', { group, groupUntil, phase: 'tell' });
    const other = hazard(f, { kind: 'circle', x: HURT * TWO * TWO * TWO, y: 0, r: HURT }, 'Hit', { group: group + 1, groupUntil });
    expect(strike(f)).toBe(true);
    expect([hit.phase, elsewhere.phase]).toEqual(['spent', 'spent']);
    expect(other.phase).toBe('live');
    // The told one stands after the hit in the list (the hazards are read in id order): spent on the same tick.
    expect(told.phase).toBe('spent');
    // A mark laid under the same number after the hit landed is spent from its first tick, and never lands.
    const late = hazard(f, over(f), 'Hit', { group, groupUntil, phase: 'tell' });
    strike(f);
    expect(late.phase).toBe('spent');
    expect(f.state.stats.hitsTaken).toBe(1);
  });

  it('the group is spent until `groupUntil` and no longer: a mark of that number at or past that tick is whole and lands', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const groupUntil = f.state.clock.tick + SAFETY * TWO;
    hazard(f, over(f), 'Hit', { group, groupUntil });
    expect(strike(f)).toBe(true);
    while (f.state.clock.tick < groupUntil - 1) expect(strike(f)).toBe(false);
    // The last tick before it: spent.
    const before = hazard(f, over(f), 'Hit', { group, groupUntil });
    expect(strike(f)).toBe(false);
    expect(before.phase).toBe('spent');
    // The tick itself: whole.
    expect(f.state.clock.tick).toBe(groupUntil);
    const after = hazard(f, over(f), 'Hit', { group, groupUntil: never });
    expect(strike(f)).toBe(true);
    expect(after.phase).toBe('spent');
    expect(f.state.stats.hitsTaken).toBe(TWO);
  });

  it('with no `groupUntil` the group is spent until no live hazard carries its number', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const far = { kind: 'circle', x: HURT * TWO * TWO * TWO, y: 0, r: HURT } as const;
    hazard(f, over(f), 'Hit', { group });
    // A pool of the cast, elsewhere, carries the number on.
    const carrier = pool(f, { group }, far);
    expect(strike(f)).toBe(true);
    for (let i = SAFETY; i > 0; i--) strike(f);
    const spent = hazard(f, over(f), 'Hit', { group });
    expect(strike(f)).toBe(false);
    expect(spent.phase).toBe('spent');
    // The pool ends: from the first tick on which no live hazard carries the number it is free, and a shot under it lands.
    carrier.phase = 'spent';
    expect(strike(f)).toBe(false);
    const whole = hazard(f, over(f), 'Hit', { group });
    expect(strike(f)).toBe(true);
    expect(whole.phase).toBe('spent');
    // Nothing of the cast is left: nothing of it is kept.
    strike(f);
    expect(words(f)).toBeUndefined();
  });

  it('a run in which no hazard carries a word keeps no memory: his own part, and the state\'s hash, are as they were', () => {
    const run = (word: boolean): { hash: string | number; own: unknown } => {
      const f = bed();
      const group = 1 + f.state.hazards.length;
      hazard(f, over(f), 'Hit', word ? { group, groupUntil: f.state.clock.tick + SAFETY } : {});
      for (let i = SAFETY * TWO; i > 0; i--) strike(f);
      // The one hazard is spent in both; the clean-up of the enemies takes it out.
      f.state.hazards = [];
      return { hash: hashState(f.state), own: words(f) };
    };
    expect(run(false).own).toBeUndefined();
    expect(run(true).own).toBeUndefined();
    expect(run(true).hash).toBe(run(false).hash);
  });
});
