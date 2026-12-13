/**
 * A sweep of the bosses' builder's own rules, lot 4: the Freeze, the held clocks, the pace, the walk, the way
 * round a solid and the hold in the ring (src/sim/boss/index.ts: frozen, holdClocks, paceOf, walk, wayRound,
 * holdInRing). The lead's bb57 of Dec 10, 2026, 10:08 PM MT: one rule line changed at a time in a scratch
 * copy, a test written for each change that stood green.
 *
 * SEVEN CHANGES STOOD GREEN under the files of these rules and under a wider list, and each is red under a
 * test of this file:
 *   1. frozen: the entry is held by a Freeze                      (the entry keeps its time)
 *   2. holdClocks: an opening's end moves though the boss is shut (a shut boss's opening's end stands)
 *   3. wayRound: the feelers are not cut to the walk left         (a solid behind the knight turns nobody)
 *   4. wayRound: the farthest hit is taken                        (the solid felt first)
 *   5. wayRound: with the middle on the way, the other side       (the side it entered by)
 *   6. walk: it turns at the wall again and again                 (the corner of a solid and the wall)
 *   7. walk: it is not put back out of a solid                    (the same test)
 *
 * WHAT THE PLAN AND THE RULINGS SAY:
 *   - game-plan/LEAD-RULINGS.md l.93 (LR67): a Freeze holds a giant or a boss "only while it walks, rests or
 *     recovers". The PICK of frozen: the entry walk of LR108 is not held; its keys keep their time.
 *   - src/sim/contract/types.ts, BossFight: "True while the boss is open ..., and the tick the opening ends."
 *   - game-plan/BALANCE-feel.md l.331: "lightweight local avoidance (tangent slide plus two forward feeler rays
 *     at `1.2 L` ahead, steering toward the clearer side)"; ENEMIES-behaviours.md l.25: a ground body "walks
 *     straight if clear, and otherwise keeps the nearer free side of a solid object until the goal opens. If
 *     both sides are equally clear, keep the side picked on arrival"; BALANCE-feel.md l.326 (LR71): a solid
 *     stops a boss's body.
 *   - The PICK of wayRound (the lead's order of Dec 3, 2026, 1:15 AM MT): the feelers run "no longer than the
 *     walk left"; the way is "along the edge of the solid felt first"; "with its middle on the way itself,
 *     the side the boss entered by"; "Where the ring's wall shuts the kept side the boss turns to the other
 *     side, once for that solid".
 *
 * SAID PLAINLY: every scene here is laid by the test's hand on the boss's fixture, in a rest the test holds
 * open so that the walk alone is seen. The solid of the corner's test is the test's own, longer than the ring
 * is wide: the lock leaves no such solid across a ring in play. It holds the readings, not a ride.
 *
 * Every width is read by name from the data. The grains and the made solid are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the
 * game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The fights of the fixture's level that the frame itself plays: a giant's and the Breaker's. */
const FIGHTS = [0, 1];
/** The width under which two lengths of the test are one: the arithmetic's, no width of the game. */
const GRAIN_L = 1 / (1 << 20);
/** How many times the test lets a boss walk the ring's width: a limit of the test. */
const WIDTHS = 6;
/** The parts the test cuts a length in: a count of the test. */
const PARTS = 4;
/** How long the test watches a short walk, in seconds: a limit of the test. */
const WALK_S = 1;
/** The parts of a small solid's radius of which one lies inside the body's way: a count of the test. */
const SLIVERS = 8;

const FEELER = proseNumber('ground_enemy_feeler_ahead_L');

const ringOf = (f: BossFixture): { x: number; y: number; r: number } => f.state.boss!.ring!;
const kindOf = (f: BossFixture): string => own(f).kind;

/**
 * A fight in a rest in which the boss walks at the knight, held open by the test: the rest's end is put off
 * by a tick on every tick of the test (`hold`), so no attack begins and the walk alone is seen.
 */
function resting(fight: number): { f: BossFixture; b: Enemy; hold: () => void } {
  const f = bossFixture();
  const b = enter(f, fight);
  for (let i = 0; i < f.ctx.ticks(f.data.number('level_length_s')); i++) {
    if (own(f).phase === 'rest' && own(f).gives === undefined && !f.state.boss!.open) break;
    tick(f);
  }
  expect(own(f).phase).toBe('rest');
  expect(own(f).gives).toBeUndefined();
  const hold = (): void => {
    own(f).until += 1;
  };
  return { f, b, hold };
}

/**
 * The boss and the knight laid at places, the solids of the field given, on a rest held open. `way` is the
 * side of the boss the knight stands on as the rest is met, across the field: the scenes are laid along
 * that way, so the knight is never carried round the boss's face (the Ogre of land 1 opens to a knight who
 * gets round it: Wrong Foot, breaker-la1.ts). `turned` lays the scene the other way about.
 */
function scene(fight: number, lay: (f: BossFixture, b: Enemy, way: number) => { boss: Vec; knight: Vec; solids: Solid[] }, turned = false): { f: BossFixture; b: Enemy; hold: () => void; way: number } {
  const met = resting(fight);
  const toward = Math.sign(met.f.state.rider.pos.x - met.b.pos.x);
  expect(Math.abs(toward)).toBe(1);
  const got = { ...met, way: turned ? 0 - toward : toward };
  const laid = lay(got.f, got.b, got.way);
  got.f.state.field.solids = laid.solids;
  got.b.pos = { ...laid.boss };
  got.b.prev = { ...laid.boss };
  rideTo(got.f, laid.knight);
  rideTo(got.f, laid.knight);
  return got;
}

/** One held tick of the walk: the place before and after. */
function step(s: { f: BossFixture; b: Enemy; hold: () => void }): { from: Vec; to: Vec } {
  const from = { ...s.b.pos };
  s.hold();
  tick(s.f);
  expect(own(s.f).phase).toBe('rest');
  return { from, to: { ...s.b.pos } };
}

describe('a Freeze laid in the entry of a giant or a Breaker holds no tick of it (LR67; the PICK of frozen)', () => {
  for (const fight of FIGHTS) {
    it(`fight ${fight}: the entry ends on the tick it was laid to end, frozen or not; the same Freeze in the rest after it holds the rest`, () => {
      const plain = bossFixture();
      enter(plain, fight);
      const ends = own(plain).until;
      let free = 0;
      while (own(plain).phase === 'entry') {
        tick(plain);
        free += 1;
        expect(free).toBeLessThanOrEqual(ends);
      }
      const f = bossFixture();
      const b = enter(f, fight);
      expect(own(f).phase).toBe('entry');
      expect(own(f).until).toBe(ends);
      const now = f.state.clock.tick;
      // A Freeze that lies whole inside the entry: half of its ticks.
      const hold = Math.floor((ends - now) / 2);
      expect(hold).toBeGreaterThan(0);
      b.stunUntil = now + hold;
      let iced = 0;
      while (own(f).phase === 'entry') {
        tick(f);
        iced += 1;
        expect(iced).toBeLessThanOrEqual(ends);
      }
      console.log(`lot 4, the entry (${kindOf(f)}): ${free} ticks unfrozen, ${iced} with a Freeze of ${hold} ticks in it`);
      expect(iced).toBe(free);
      // THE RED CONTROL: the same lever holds a rest (freeze.test.ts holds the whole of it).
      const r = resting(fight);
      const until = own(r.f).until;
      r.b.stunUntil = r.f.state.clock.tick + hold + 1;
      tick(r.f);
      expect(own(r.f).until).toBe(until + 1);
    });
  }
});

describe('a Freeze on a boss that stands shut moves no opening\'s end (the contract: "the tick the opening ends")', () => {
  for (const fight of FIGHTS) {
    it(`fight ${fight}: through the held ticks of a rest in which it is shut, openUntil stands; the rest's own end moves a tick a tick`, () => {
      const r = resting(fight);
      const bossFight = r.f.state.boss!;
      expect(bossFight.open).toBe(false);
      const ended = bossFight.openUntil;
      const until = own(r.f).until;
      const hold = Math.max(1, Math.floor((until - r.f.state.clock.tick) / 2));
      r.b.stunUntil = r.f.state.clock.tick + hold + 1;
      for (let i = 0; i < hold; i++) {
        tick(r.f);
        expect(bossFight.open).toBe(false);
        expect(bossFight.openUntil).toBe(ended);
      }
      expect(own(r.f).until).toBe(until + hold);
    });
  }
});

describe('the feelers reach no farther than the walk left (the PICK of wayRound)', () => {
  for (const fight of FIGHTS) {
    it(`fight ${fight}: a solid that stands behind the knight, nearer the boss than the feelers' length, turns nobody: the boss walks straight to him`, () => {
      let walked = 0;
      const s = scene(fight, (f, b, way) => {
        const body = f.data.number('rider_body_radius_L');
        const small = f.data.number('prop_small_radius_L');
        const ring = ringOf(f);
        // The walk left is half of what the feelers could reach past his body.
        const room = (FEELER - 2 * body) / 2;
        expect(room).toBeGreaterThan(0);
        const boss = { x: ring.x, y: ring.y };
        const knight = { x: boss.x + way * (b.radius + body + room), y: boss.y };
        // The solid leans on the knight's far side.
        const prop: Solid = { id: 1, class: 'small', shape: solidCircle(knight.x + way * (body + small), knight.y, small) };
        // Its near edge lies inside the feelers' length from where the body's rim is.
        expect(solidGap(prop.shape, boss.x, boss.y, b.radius)).toBeLessThan(FEELER);
        return { boss, knight, solids: [prop] };
      });
      const line = s.b.pos.y;
      for (let i = 0; i < s.f.ctx.ticks(WALK_S); i++) {
        const { from, to } = step(s);
        expect(Math.abs(to.y - line)).toBeLessThanOrEqual(GRAIN_L);
        if ((to.x - from.x) * s.way > GRAIN_L) walked += 1;
      }
      expect(walked).toBeGreaterThan(0);
      const body = s.f.data.number('rider_body_radius_L');
      expect(Math.abs((s.f.state.rider.pos.x - s.b.pos.x) * s.way - s.b.radius - body)).toBeLessThanOrEqual(GRAIN_L);
    });
  }
});

describe('the way is along the edge of the solid felt first (the PICK of wayRound; ENEMIES-behaviours.md l.25)', () => {
  for (const fight of FIGHTS) {
    it(`fight ${fight}: of two solids on its way, the nearer to one side and a farther to the other, the boss turns to the free side of the nearer`, () => {
      for (const side of [1, -1]) {
        let far = 0;
        const s = scene(fight, (f, b, way) => {
          const small = f.data.number('prop_small_radius_L');
          const ring = ringOf(f);
          const boss = { x: ring.x - (way * ring.r) / 2, y: ring.y };
          const knight = { x: ring.x + (way * ring.r) / 2, y: ring.y };
          // Each solid lies a sliver inside the body's way, the one on the one side and the other on the other.
          const sliver = small / SLIVERS;
          const off = b.radius + small - sliver;
          // How far short of a solid's middle the body meets it, and how far short of it the rim's ray does.
          const meets = Math.sqrt((b.radius + small) * (b.radius + small) - off * off);
          const chord = Math.sqrt(small * small - (small - sliver) * (small - sliver));
          const gap = (FEELER - meets) / PARTS;
          expect(gap).toBeGreaterThan(0);
          const near: Solid = { id: 1, class: 'small', shape: solidCircle(boss.x + way * (meets + gap), boss.y - side * off, small) };
          // The farther: a gap farther along than the nearer.
          const other: Solid = { id: 2, class: 'small', shape: solidCircle(near.shape.x + way * gap, boss.y + side * off, small) };
          // Both are felt: the body meets each, and the ray of the body's rim on its side, inside the feelers' length.
          far = (other.shape.x - boss.x) * way - chord;
          expect(far).toBeLessThan(FEELER);
          expect(far).toBeGreaterThan(0);
          expect(solidGap(near.shape, boss.x, boss.y, b.radius)).toBeGreaterThan(0);
          expect(solidGap(other.shape, boss.x, boss.y, b.radius)).toBeGreaterThan(solidGap(near.shape, boss.x, boss.y, b.radius));
          return { boss, knight, solids: [near, other] };
        });
        const { from, to } = step(s);
        console.log(`lot 4, felt first (${kindOf(s.f)}, the nearer on side ${-side}): the first step ${(to.x - from.x).toFixed(4)} along, ${(to.y - from.y).toFixed(4)} across`);
        // The free side of the nearer is the side its middle does not lie on.
        expect((to.y - from.y) * side).toBeGreaterThan(GRAIN_L);
      }
    });
  }
});

describe('with a solid\'s middle on the way itself the boss takes the side it entered by (the PICK of wayRound; l.25 "the side picked on arrival")', () => {
  for (const fight of FIGHTS) {
    it(`fight ${fight}: walking the one way and the other at a solid dead ahead, the first step goes to the same hand of its own`, () => {
      const hands: number[] = [];
      // The Ogre of land 1 is walked the way the knight stands alone (scene); a giant both ways.
      const abouts = own(resting(fight).f).kind === 'giant' ? [false, true] : [false];
      for (const about of abouts) {
        let entered = 0;
        const s = scene(fight, (f, b, way) => {
          const medium = f.data.number('prop_medium_radius_L');
          const ring = ringOf(f);
          entered = own(f).side;
          const boss = { x: ring.x - (way * ring.r) / 2, y: ring.y };
          const knight = { x: ring.x + (way * ring.r) / 2, y: ring.y };
          const gap = FEELER / PARTS;
          const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(boss.x + way * (b.radius + medium + gap), boss.y, medium) };
          return { boss, knight, solids: [prop] };
        }, about);
        expect(Math.abs(entered)).toBe(1);
        const { from, to } = step(s);
        // The side +1 of a way (ux, uy) is (-uy, ux): across, that is `way` up for the side +1.
        const hand = Math.sign((to.y - from.y) * s.way);
        console.log(`lot 4, dead ahead (${kindOf(s.f)}, walking ${s.way}): entered by ${entered}, the first step ${(to.y - from.y).toFixed(4)} across, hand ${hand}`);
        expect(Math.abs(to.y - from.y)).toBeGreaterThan(GRAIN_L);
        expect(hand).toBe(entered);
        hands.push(hand);
      }
      expect(hands.length).toBe(abouts.length);
    });
  }
});

/** A solid of the test's own, straight across the ring from wall to wall and beyond, at a place along. */
function across(f: BossFixture, x: number): Solid {
  const ring = ringOf(f);
  return { id: 1, class: 'long', shape: solidCapsule(x, ring.y, 2 * ring.r + proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), Math.PI / 2) };
}

/**
 * A walk of a held rest along a solid across the ring: the turns of its way across, the least clear ground
 * between its body and the solid, the ticks it stood at the end and the ticks its body was at the ring's wall.
 */
function walkAlong(s: { f: BossFixture; b: Enemy; hold: () => void }, solid: Solid): { turns: number; least: number; stood: number; moved: number; walled: number } {
  const ring = ringOf(s.f);
  const stride = (s.f.data.number('speed_walk') * s.f.data.number('knight_ride_speed_L_s')) / s.f.data.stepHz;
  const limit = Math.ceil((WIDTHS * 2 * ring.r) / stride);
  let turns = 0;
  let last = 0;
  let least = Infinity;
  let stood = 0;
  let moved = 0;
  let walled = 0;
  for (let i = 0; i < limit; i++) {
    const { from, to } = step(s);
    const dy = to.y - from.y;
    if (Math.abs(dy) > GRAIN_L) {
      const way = Math.sign(dy);
      if (last !== 0 && way !== last) turns += 1;
      last = way;
      moved += 1;
      stood = 0;
    } else stood += 1;
    least = Math.min(least, solidGap(solid.shape, to.x, to.y, s.b.radius));
    if (Math.hypot(to.x - ring.x, to.y - ring.y) + s.b.radius >= ring.r - GRAIN_L) walled += 1;
    expect(Math.hypot(to.x - ring.x, to.y - ring.y) + s.b.radius).toBeLessThanOrEqual(ring.r + GRAIN_L);
  }
  return { turns, least, stood, moved, walled };
}

describe('in the corner of a solid and the ring\'s wall the boss turns once for that solid and its body is never put into it (the PICK of wayRound; BALANCE-feel.md l.326, LR71)', () => {
  for (const fight of FIGHTS) {
    it(`fight ${fight}: behind a solid that lies from wall to wall, the knight on the ring's side of it, the boss walks to the one wall, turns once, walks into the other corner and stands there clear of the solid`, () => {
      let solid: Solid | null = null;
      const s = scene(fight, (f, _b, way) => {
        const ring = ringOf(f);
        solid = across(f, ring.x - (way * ring.r) / 2);
        return { boss: { x: ring.x - (way * 3 * ring.r) / PARTS, y: ring.y }, knight: { x: ring.x, y: ring.y }, solids: [solid] };
      });
      const got = walkAlong(s, solid!);
      console.log(`lot 4, the corner (${kindOf(s.f)}): ${got.turns} turns, ${got.moved} ticks moved across, ${got.walled} ticks at the wall, ${got.stood} ticks stood at the end, least clear ${got.least.toExponential(2)}`);
      expect(got.moved).toBeGreaterThan(0);
      expect(got.walled).toBeGreaterThan(0);
      // Once for that solid: the wall of the first corner turns it, the wall of the second does not.
      expect(got.turns).toBe(1);
      expect(got.stood).toBeGreaterThan(0);
      expect(got.least).toBeGreaterThanOrEqual(0 - GRAIN_L);
    });
  }
});
