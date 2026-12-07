// HOW FAR A GLAIVE HAS FLOWN SINCE ITS TURN (round T55's word, its second writer: src/sim/contract/types.ts, the
// bullet of `sinceTurn` over WeaponShape: "the length of the straight way from the place it last turned (the
// place it was released, where it has never turned) to its place on this tick ... Written on every tick the
// shape is listed, by the weapon that lays it; never under nought"; game-plan/BALANCE-weapons.md l.527, the
// glaive flies out its throw and back; src/sim/weapons/rime_glaive.ts, the back leg homes on the knight's place
// of each tick).
//
// THE FAULT A PLAYER MEETS: for the ticks after a glaive turns back, the trace the scene draws behind it lies
// along the way home, on ground the glaive has not yet crossed (src/contracts/world.ts, `arc` on a flown circle).
//
// THE LEAD'S PICK OF WHAT A TURN IS FOR A GLAIVE (Dec 7, 2026, 8:42 AM MT; the plan names no trace): "the turn
// is the far end alone, where the back leg begins, and a face where the glaive turns back if the file has one;
// the small bends of the back leg toward a riding knight are NOT turns. So on the out leg the word is the
// straight length from the release to its place on this tick, and on the back leg the straight length from the
// place of the turn to its place on this tick ... each glaive of Winters Crescent and of Quiver says its own."
//
// THE RULE HELD HERE, on the Rime Glaive at its first row and its evolved one, with Quiver and without:
//   (1) every glaive in flight says the word on every tick it is listed, a length of nought or more, and the
//       contract's guard (sinceTurnStrays) names no fault;
//   (2) on its way out a glaive says the straight way from the knight's place at the throw to its place on this
//       tick: one step on the tick it is thrown (it has flown its first step when it is listed);
//   (3) on its way back it says the straight way from its far end (the place its throw ran out) to its place:
//       on the tick of the turn the piece it has flown since the far end, under one step (PICK, rime_glaive.ts);
//   (4) the knight riding across the glaive's way: the bends of the way back are no turns, the word stays the
//       straight way from the far end; and the greatest angle between the glaive's way on a tick and that
//       straight line is PRINTED (the lead's ask (4) of 8:42 AM MT: he rules on it, no bound is held here);
//   (5) a glaive a map's wall turns back says the straight way from the place its middle met the face;
//   (6) the word never grows by more than the glaive's step from one tick to the next.
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { sinceTurnStrays, stepSeconds } from '../../../src/sim/contract/index';
import type { Vec, WeaponShape } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { bound, checkRows, forward, rowSetting, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { GATE, fixtureOn, inside, stand, stillAt, walledLevels, walls } from './wall_bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'rime_glaive';
/** The word (types.ts, WeaponShape). */
const WORD = 'sinceTurn';
/** The degrees of a half turn: a unit, for the angle that is printed. */
const HALF_TURN_DEG = 180;

/** A glaive as the weapon keeps it (rime_glaive.ts, Glaive): its place, its way, what is left of its way out, its leg, its step, its name. */
interface Flying { x: number; y: number; dx: number; dy: number; left: number; back: boolean; step: number; n: number }
const glaives = (fx: WeaponFixture): Flying[] => ((fx.slot.own['glaives'] ?? []) as unknown as Flying[]).map((g) => ({ ...g }));
const flown = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID && s.flight === true);

/** One glaive on one tick: where it stood before the step (absent on the tick it is thrown), where it stands after, its shape, the knight's place. */
interface Seen { tick: number; n: number; before: Flying | undefined; after: Flying; shape: WeaponShape | undefined; knight: Vec }

/** Step 7 alone for one tick: every glaive that flies after it. `each` runs before the fire. */
function step(fx: WeaponFixture, each?: (fx: WeaponFixture) => void): Seen[] {
  each?.(fx);
  const was = glaives(fx);
  const knight = { ...fx.state.rider.pos };
  const tick = fx.state.clock.tick;
  weapons.fire(fx.state, fx.ctx);
  const shapes = flown(fx);
  fx.state.clock.tick += 1;
  return glaives(fx).map((after) => ({
    tick, n: after.n, before: was.find((g) => g.n === after.n), after, knight,
    shape: shapes.find((s) => s.shape.kind === 'circle' && s.shape.x === after.x && s.shape.y === after.y),
  }));
}

/** The steps from the first throw until no glaive of that throw flies, each wait under the level's bound. `faults`: the guard's words of every tick. */
function ride(fx: WeaponFixture, each?: (fx: WeaponFixture) => void, faults: string[] = []): Seen[] {
  const turn = bound(fx);
  const seen: Seen[] = [];
  const go = (): void => {
    seen.push(...step(fx, each));
    faults.push(...sinceTurnStrays(fx.state.shapes));
  };
  while (seen.length === 0 && turn()) go();
  const first = new Set(seen.map((s) => s.n));
  while (glaives(fx).some((g) => first.has(g.n)) && turn()) go();
  return seen.filter((s) => first.has(s.n));
}

/** The ride of one glaive, tick by tick, in order. */
const lives = (seen: Seen[]): Seen[][] => [...new Set(seen.map((s) => s.n))].map((n) => seen.filter((s) => s.n === n));
const word = (s: Seen): number => (s.shape as unknown as Record<string, number>)[WORD]!;
const says = (s: Seen): boolean => s.shape !== undefined && WORD in s.shape;
const name = (s: Seen): string => `glaive ${s.n} at tick ${s.tick}, (${s.after.x}, ${s.after.y})`;
/** The step in which the glaive turned back. */
const turns = (s: Seen): boolean => s.before !== undefined && !s.before.back && s.after.back;
/** The straight way between two places, by the core's own hypot. */
const way = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
/** The far end of a glaive no wall stands before: where its throw runs out along the way it flew out by. */
const farEnd = (s: Seen): Vec => ({ x: s.before!.x + s.before!.dx * s.before!.left, y: s.before!.y + s.before!.dy * s.before!.left });
/** How near two lengths of a glaive's sums lie for one: a step shared over the ticks it was seen on (a bound of the arithmetic, no number of the game). */
const fine = (life: Seen[]): number => life[0]!.after.step / life.length;

const rows = (): CheckRow[] => [checkRows(ID)[0]!, checkRows(ID).at(-1)!];
const half = (n: number): number => n / [n, n].length;

/** A still foe ahead of the knight, half the row's throw off: the glaive is thrown at it. */
function oneFoe(fx: WeaponFixture, r: CheckRow): void {
  const off = half(rowSetting('w_glaive_throw_L', r));
  expect(off).toBeLessThan(settingNumber('aim_reach_nearest_L'));
  still(fx, off * forward(fx).x, off * forward(fx).y);
}
/** Quiver's one more glaive (rime_glaive.test.ts, `quiver`) and a second foe to the knight's side, the next nearest. */
function quiverAndTwo(fx: WeaponFixture, r: CheckRow): void {
  fx.state.build.derived.extraCount = 1;
  fx.state.build.derived.more['quiverHitShare'] = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
  oneFoe(fx, r);
  const off = rowSetting('w_glaive_throw_L', r);
  expect(off).toBeLessThan(settingNumber('aim_reach_nearest_L'));
  still(fx, -off * forward(fx).y, off * forward(fx).x);
}
const LAYS = [oneFoe, quiverAndTwo];

/** The knight rides across the glaives' way (to the side of his way forward) at the build's mount speed while a glaive flies; the foes stand. */
function acrossTheWay(fx: WeaponFixture, side: Vec): void {
  if (glaives(fx).length === 0) return;
  const r = fx.state.rider;
  const stride = fx.state.build.derived.mountSpeed * stepSeconds();
  r.prev = { ...r.pos };
  r.pos.x += stride * side.x;
  r.pos.y += stride * side.y;
  fx.state.view.x += stride * side.x;
  fx.state.view.y += stride * side.y;
}

/**
 * The rule of the two legs, asked of one glaive's whole life: `turnAt(s)` is the place of the turn for the step
 * `s` in which it turned back (the test's own sum). Returns how many ticks of each leg were read.
 */
function holdsTheLegs(life: Seen[], turnAt: (s: Seen) => Vec): { out: number; back: number } {
  const thrown = life[0]!;
  expect(thrown.before, `${name(thrown)}: the first tick it is listed is the tick it is thrown`).toBeUndefined();
  let from: Vec = thrown.knight;
  const read = { out: 0, back: 0 };
  for (const s of life) {
    if (turns(s)) from = turnAt(s);
    expect(says(s), `${name(s)}: its shape says the word`).toBe(true);
    expect(Math.abs(word(s) - way(s.after, from)), `${name(s)}: the straight way from (${from.x}, ${from.y}), said ${word(s)}`).toBeLessThan(fine(life));
    if (s.after.back) read.back += 1;
    else read.out += 1;
  }
  return read;
}

describe('the Rime Glaive says how far each glaive has flown since its turn', () => {
  for (const r of rows()) {
    it(`${r.label}: (1) every glaive in flight says the word on every tick it is listed: a length, nought or more, and the guard names no fault`, () => {
      for (const lay of LAYS) {
        const fx = weaponFixture(ID, r.rank, r.form);
        lay(fx, r);
        const faults: string[] = [];
        const seen = ride(fx, undefined, faults);
        expect(seen.length, 'glaives flew').toBeGreaterThan(0);
        expect(faults).toEqual([]);
        for (const s of seen) {
          expect(s.shape, `${name(s)}: the glaive is listed at its place`).toBeDefined();
          expect(says(s), `${name(s)}: its shape says the word`).toBe(true);
          expect(typeof word(s), name(s)).toBe('number');
          expect(Number.isFinite(word(s)), name(s)).toBe(true);
          expect(word(s), name(s)).toBeGreaterThanOrEqual(0);
        }
      }
    });

    it(`${r.label}: (2) on its way out a glaive says the straight way from the knight's place at the throw: one step on the tick it is thrown`, () => {
      for (const lay of LAYS) {
        const fx = weaponFixture(ID, r.rank, r.form);
        lay(fx, r);
        const all = lives(ride(fx));
        // Each glaive of the row, and Quiver's, says its own.
        expect(all.length, 'the glaives of one throw').toBe(rowSetting('w_glaive_count', r) + fx.state.build.derived.extraCount);
        for (const life of all) {
          const thrown = life[0]!;
          expect(thrown.before, `${name(thrown)}: the first tick it is listed is the tick it is thrown`).toBeUndefined();
          const out = life.filter((s) => !s.after.back);
          expect(out.length, `glaive ${thrown.n} was read on ticks of its way out`).toBeGreaterThan(1);
          for (const s of out) expect(Math.abs(word(s) - way(s.after, thrown.knight)), name(s)).toBeLessThan(fine(life));
          // On the tick it is thrown it has flown its first step, and the word is that step.
          expect(word(thrown), name(thrown)).toBeGreaterThan(0);
          expect(Math.abs(word(thrown) - thrown.after.step), name(thrown)).toBeLessThan(fine(life));
        }
      }
    });

    it(`${r.label}: (3) on its way back a glaive says the straight way from its far end: on the tick of the turn the piece flown since the far end, under one step`, () => {
      for (const lay of LAYS) {
        const fx = weaponFixture(ID, r.rank, r.form);
        lay(fx, r);
        const all = lives(ride(fx));
        expect(all.length, 'glaives flew').toBeGreaterThan(0);
        for (const life of all) {
          const read = holdsTheLegs(life, farEnd);
          expect(read.out, `glaive ${life[0]!.n}: ticks of the way out`).toBeGreaterThan(0);
          expect(read.back, `glaive ${life[0]!.n}: ticks of the way back`).toBeGreaterThan(1);
          const turn = life.find(turns)!;
          // The knight stands: the way back lies on the way out, and the piece since the far end is the step less what was left of the throw.
          expect(word(turn), `${name(turn)}: under one step`).toBeLessThan(turn.after.step);
          expect(Math.abs(word(turn) - (turn.after.step - turn.before!.left)), `${name(turn)}: the piece since the far end`).toBeLessThan(fine(life));
          // The far end is the release and the throw: the word there falls from the throw's length to under a step.
          expect(word(life[life.indexOf(turn) - 1]!), `${name(turn)}: the tick before, the word was the way out`).toBeGreaterThan(word(turn));
        }
      }
    });

    it(`${r.label}: (4) the knight riding across the glaive's way: the bends of the way back are no turns, the word stays the straight way from the far end (the greatest angle is printed)`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      oneFoe(fx, r);
      const side = { x: -forward(fx).y, y: forward(fx).x };
      const all = lives(ride(fx, (f) => acrossTheWay(f, side)));
      expect(all.length, 'glaives flew').toBeGreaterThan(0);
      let greatest = { deg: 0, tick: -1, n: -1 };
      for (const life of all) {
        const read = holdsTheLegs(life, farEnd);
        expect(read.back, `glaive ${life[0]!.n}: ticks of the way back`).toBeGreaterThan(1);
        const turn = life.find(turns)!;
        const far = farEnd(turn);
        const back = life.slice(life.indexOf(turn) + 1);
        // The test's own teeth: the way back bent (the knight rode off the line), tick after tick.
        expect(back.filter((s) => s.before!.dx !== s.after.dx || s.before!.dy !== s.after.dy).length, `glaive ${life[0]!.n}: bends of the way back`).toBeGreaterThan(1);
        // No bend is a turn: after the tick of the turn the word never falls to nought again and grows on every tick.
        back.forEach((s, i) => expect(word(s), name(s)).toBeGreaterThan(word(i === 0 ? turn : back[i - 1]!)));
        for (const s of back) {
          const line = { x: s.after.x - far.x, y: s.after.y - far.y };
          const cos = (line.x * s.after.dx + line.y * s.after.dy) / (hypot(line.x, line.y) * hypot(s.after.dx, s.after.dy));
          const deg = (Math.acos(Math.min(1, Math.max(-1, cos))) * HALF_TURN_DEG) / Math.PI;
          if (deg > greatest.deg) greatest = { deg, tick: s.tick, n: s.n };
        }
      }
      expect(greatest.deg, 'the way back left the straight line from the far end').toBeGreaterThan(0);
      // THE LEAD'S ASK (4): printed, not held.
      console.log(`RIME GLAIVE, ${r.label}, the knight riding across at the mount's speed: the greatest angle between a glaive's way on a tick and the straight line from its far end to its place is ${greatest.deg} degrees, at tick ${greatest.tick} (glaive ${greatest.n}).`);
    });

    for (const w of walledLevels()) {
      it(`${r.label}: (5) a glaive a wall of the ${w.shape} (${w.level}) turns back says the straight way from the place its middle met the face`, () => {
        // The case is the one named: the throw is longer than the way to the face (rime_glaive_wall.test.ts).
        expect(rowSetting('w_glaive_throw_L', r)).toBeGreaterThan(GATE);
        const b = fixtureOn(ID, r, w.level).bounds;
        expect(walls(b).length).toBeGreaterThan(0);
        for (const side of walls(b)) {
          const fx = fixtureOn(ID, r, w.level);
          // A gate's width off the wall, facing it, a foe on the face straight before him.
          stand(fx, inside(b, side, GATE), side.way);
          const face = inside(b, side, 0);
          stillAt(fx, face);
          const first = lives(ride(fx))[0]!;
          const turn = first.find(turns)!;
          expect(turn, `${side.name}: the first glaive turned back`).toBeDefined();
          // The wall turned it, not its throw: more of the throw was left than the way to the face.
          expect(turn.before!.left, `${side.name}: ${name(turn)}`).toBeGreaterThan(way(turn.before!, face));
          const read = holdsTheLegs(first, () => face);
          expect(read.back, `${side.name}: ticks of the way back`).toBeGreaterThan(1);
        }
      });
    }

    it(`${r.label}: (6) the word never grows by more than the glaive's step from one tick to the next`, () => {
      for (const lay of LAYS) {
        const fx = weaponFixture(ID, r.rank, r.form);
        lay(fx, r);
        const side = { x: -forward(fx).y, y: forward(fx).x };
        const all = lives(ride(fx, (f) => acrossTheWay(f, side)));
        expect(all.length, 'glaives flew').toBeGreaterThan(0);
        let read = 0;
        for (const life of all) {
          for (let i = 1; i < life.length; i++) {
            const s = life[i]!;
            expect(word(s) - word(life[i - 1]!) - s.after.step, name(s)).toBeLessThan(fine(life));
            read += 1;
          }
        }
        expect(read, 'steps were read').toBeGreaterThan(0);
      }
    });
  }
});
