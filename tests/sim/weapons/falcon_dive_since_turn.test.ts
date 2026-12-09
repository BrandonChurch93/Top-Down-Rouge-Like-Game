// HOW FAR A FALCON HAS FLOWN ON ITS DIVE (src/sim/contract/types.ts, WeaponShape.sinceTurn: "the length of the
// straight way from the place it last turned (the place it was released, where it has never turned) to its
// place on this tick ... Written on every tick the shape is listed, by the weapon that lays it"; the word's
// third writer: src/sim/weapons/storm_falcons.ts, `flock`: the Storm Falcons, the Storm Eagles, The Wild Hunt).
//
// THE FAULT A PLAYER MEETS: a dive is a circle at the falcon's place, a shot in flight while it flies
// (BALANCE-weapons.md l.137, "flies to the target"); it says nothing of where it left its circle, so the
// trace the scene draws behind it is as long on the first tick of the flight as on the last.
//
// WHAT A TURN IS FOR A DIVE (the lead's pick for the glaive of Dec 7, 2026, 8:42 AM MT, read on the dive: "the
// small bends ... toward a riding knight are NOT turns"; the dive flies toward its foe's place of each tick):
// a dive has no turn. Its release is the place it leaves its circle round the knight: its perch on the tick
// the flight begins.
//
// THE RULE HELD HERE, on the three flocks:
//   (1) a dive says the word on every tick it is a shot in flight, a length of nought or more; while it
//       rises (a tell) and while its strike is open it says none; the contract's guard names no fault;
//   (2) at a still foe the word is the straight way from the perch it left to its place on this tick: one
//       step on the first tick of the flight (it has flown its first step when it is listed in flight);
//   (3) at a foe that runs across the knight's way the bends of the dive are no turns: the word stays the
//       straight way from the perch it left, and grows on every tick; the greatest angle between the dive's
//       way on a tick and that straight line is PRINTED (no bound is held);
//   (4) the word never grows by more than the dive's step from one tick to the next.
// The knight stands on these beds, so the perch a dive leaves is the place it stood on the last tick of its
// rise. Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { sinceTurnStrays, stepSeconds } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Tick, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { bound, forward, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The flocks: the Storm Falcons, the Storm Eagles (their evolved form) and The Wild Hunt (the fusion that keeps the falcons). */
const FLOCKS: [DataId, Form][] = [['storm_falcons', 'base'], ['storm_falcons', 'evolved'], ['the_wild_hunt', 'fusion']];
/** The word (types.ts, WeaponShape). */
const WORD = 'sinceTurn';
/** The degrees of a half turn: a unit, for the angle that is printed. */
const HALF_TURN_DEG = 180;

/** A dive as the flock keeps it (storm_falcons.ts, Dive): what a test reads of it. */
interface Dive { falcon: number; x: number; y: number; target: number; flyAt: Tick; until: Tick; step: number; born: Tick }

/** The dives a flock keeps after a tick: the Falcons' in the slot's own, The Wild Hunt's in its flock's timers (dive_tell.test.ts). */
function divesOf(fx: WeaponFixture): Dive[] {
  const own = fx.slot.own;
  const held = (own['flock'] ?? own) as Record<string, unknown>;
  return ((held['dives'] ?? []) as Dive[]).map((d) => ({ ...d }));
}
const keyOf = (d: Dive): string => `${d.falcon}@${d.born}`;
/** The dive's own shapes of a tick: the circles of the dive's start at the falcon's place, no show of one step. */
const own = (fx: WeaponFixture, d: Dive): WeaponShape[] => fx.state.shapes.filter((s) => s.shape.kind === 'circle' && s.show !== true && s.from === d.born && s.shape.x === d.x && s.shape.y === d.y);

/** One dive on one tick: the dive after the step, where it stood before it, its own shapes, and its leg: rising, flying or striking. */
interface Seen { tick: Tick; key: string; d: Dive; before: Dive | undefined; shapes: WeaponShape[]; leg: 'rise' | 'flight' | 'strike' }

const cap = settingNumber('rank_cap');
const half = (n: number): number => n / [n, n].length;
const way = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

/** A bed with one still body ahead of the knight, at half the reach (dive_tell.test.ts, `one`). */
function one(id: DataId, form: Form): { fx: WeaponFixture; foe: Enemy } {
  const fx = weaponFixture(id, cap, form);
  const far = half(settingNumber('aim_reach_strongest_L'));
  const ahead = forward(fx);
  return { fx, foe: still(fx, ahead.x * far, ahead.y * far) };
}

/** The foe runs across the knight's way at the mount's speed, a step of the bed (dive_tell.test.ts, `runs`). */
function runs(fx: WeaponFixture, foe: Enemy): void {
  const ahead = forward(fx);
  const stride = fx.state.build.derived.mountSpeed * stepSeconds();
  foe.prev = { ...foe.pos };
  foe.pos.x += -ahead.y * stride;
  foe.pos.y += ahead.x * stride;
}

/** The ride from the first dive's start until every dive of that tick has struck, each wait under the level's bound; the lives of those dives. */
function ride(fx: WeaponFixture, each?: () => void, faults: string[] = []): Seen[][] {
  const turn = bound(fx);
  const seen: Seen[] = [];
  const go = (): void => {
    const was = divesOf(fx);
    run(fx, 1, each);
    const tick = fx.state.clock.tick - 1;
    faults.push(...sinceTurnStrays(fx.state.shapes));
    for (const d of divesOf(fx)) seen.push({ tick, key: keyOf(d), d, before: was.find((b) => keyOf(b) === keyOf(d)), shapes: own(fx, d), leg: d.until >= 0 ? 'strike' : tick < d.flyAt ? 'rise' : 'flight' });
  };
  while (seen.length === 0 && turn()) go();
  const first = new Set(seen.map((s) => s.key));
  while (divesOf(fx).some((d) => first.has(keyOf(d)) && d.until < 0) && turn()) go();
  return [...first].map((key) => seen.filter((s) => s.key === key));
}

const word = (s: Seen): number => (s.shapes[0] as unknown as Record<string, number>)[WORD]!;
const name = (s: Seen): string => `the dive ${s.key} at tick ${s.tick}, (${s.d.x}, ${s.d.y})`;
/** How near two lengths of a dive's sums lie for one: a step shared over the ticks it was seen on (a bound of the arithmetic, no number of the game). */
const fine = (life: Seen[]): number => life[0]!.d.step / life.length;
/** The perch a dive left: its place on the last tick of its rise (the knight stands). */
function perch(life: Seen[]): Vec {
  const rise = life.filter((s) => s.leg === 'rise');
  expect(rise.length, `the dive ${life[0]!.key} was seen on its rise`).toBeGreaterThan(0);
  return { x: rise.at(-1)!.d.x, y: rise.at(-1)!.d.y };
}
const flight = (life: Seen[]): Seen[] => life.filter((s) => s.leg === 'flight');

for (const [id, form] of FLOCKS) {
  describe(`${id} (${form}): a dive says how far the falcon has flown from its perch`, () => {
    it('(1) a dive says the word on every tick it is a shot in flight, a length of nought or more; rising and striking it says none; the guard names no fault', () => {
      const { fx } = one(id, form);
      const faults: string[] = [];
      const all = ride(fx, undefined, faults);
      expect(all.length, 'dives were seen').toBeGreaterThan(0);
      expect(faults).toEqual([]);
      for (const life of all) {
        expect(flight(life).length, `the dive ${life[0]!.key} was seen in flight`).toBeGreaterThan(1);
        for (const s of life) {
          expect(s.shapes.length, `${name(s)}: its own shape is listed`).toBe(1);
          const shape = s.shapes[0]!;
          expect(shape.flight === true, `${name(s)}: a shot in flight while it flies alone`).toBe(s.leg === 'flight');
          expect(WORD in shape, `${name(s)}, ${s.leg}: the word`).toBe(s.leg === 'flight');
          if (s.leg !== 'flight') continue;
          expect(typeof word(s), name(s)).toBe('number');
          expect(Number.isFinite(word(s)), name(s)).toBe(true);
          expect(word(s), name(s)).toBeGreaterThanOrEqual(0);
        }
      }
    });

    it('(2) at a still foe the word is the straight way from the perch it left: one step on the first tick of the flight', () => {
      const { fx } = one(id, form);
      const all = ride(fx);
      expect(all.length, 'dives were seen').toBeGreaterThan(0);
      for (const life of all) {
        const from = perch(life);
        const flown = flight(life);
        expect(flown.length, `the dive ${life[0]!.key} was seen in flight`).toBeGreaterThan(1);
        for (const s of flown) expect(Math.abs(word(s) - way(s.d, from)), `${name(s)}: the straight way from its perch (${from.x}, ${from.y}), said ${word(s)}`).toBeLessThan(fine(life));
        const first = flown[0]!;
        expect(first.tick, `${name(first)}: the first tick of the flight`).toBe(first.d.flyAt);
        expect(Math.abs(word(first) - first.d.step), `${name(first)}: one step`).toBeLessThan(fine(life));
      }
    });

    it('(3) at a foe that runs across the knight\'s way the bends of the dive are no turns: the word stays the straight way from the perch it left and grows on every tick (the greatest angle is printed)', () => {
      const { fx, foe } = one(id, form);
      const all = ride(fx, () => runs(fx, foe));
      expect(all.length, 'dives were seen').toBeGreaterThan(0);
      let greatest = { deg: 0, tick: -1, key: '' };
      let bends = 0;
      for (const life of all) {
        const from = perch(life);
        const flown = flight(life);
        expect(flown.length, `the dive ${life[0]!.key} was seen in flight`).toBeGreaterThan(1);
        flown.forEach((s, i) => {
          expect(Math.abs(word(s) - way(s.d, from)), `${name(s)}: the straight way from its perch (${from.x}, ${from.y}), said ${word(s)}`).toBeLessThan(fine(life));
          if (i > 0) expect(word(s), `${name(s)}: no bend is a turn, the word grows`).toBeGreaterThan(word(flown[i - 1]!));
          const went = { x: s.d.x - s.before!.x, y: s.d.y - s.before!.y };
          const line = { x: s.d.x - from.x, y: s.d.y - from.y };
          const cos = (went.x * line.x + went.y * line.y) / (hypot(went.x, went.y) * hypot(line.x, line.y));
          const deg = (Math.acos(Math.min(1, Math.max(-1, cos))) * HALF_TURN_DEG) / Math.PI;
          if (deg > 0) bends += 1;
          if (deg > greatest.deg) greatest = { deg, tick: s.tick, key: s.key };
        });
      }
      // The test's own teeth: the dive bent off the straight line from its perch.
      expect(bends, 'ticks on which the dive\'s way left the straight line').toBeGreaterThan(1);
      // PRINTED, not held (the lead's ask of the glaive, read on the dive).
      console.log(`FALCON DIVE, ${id} (${form}), the foe running across at the mount's speed: the greatest angle between a dive's way on a tick and the straight line from its perch to its place is ${greatest.deg} degrees, at tick ${greatest.tick} (dive ${greatest.key}).`);
    });

    it('(4) the word never grows by more than the dive\'s step from one tick to the next', () => {
      const { fx, foe } = one(id, form);
      const all = ride(fx, () => runs(fx, foe));
      let read = 0;
      for (const life of all) {
        const flown = flight(life);
        for (let i = 1; i < flown.length; i++) {
          expect(word(flown[i]!) - word(flown[i - 1]!) - flown[i]!.d.step, name(flown[i]!)).toBeLessThan(fine(life));
          read += 1;
        }
      }
      expect(read, 'steps were read').toBeGreaterThan(0);
    });
  });
}
