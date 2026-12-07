// HOW FAR A STONE HAS FLOWN SINCE ITS TURN (round T55's word, its first writer: src/sim/contract/types.ts, the
// bullet of `sinceTurn` over WeaponShape: "on a shape that says `flight` alone, how far it has flown since its
// way last turned, in L: the length of the straight way from the place it last turned (the place it was
// released, where it has never turned) to its place on this tick. Nought on a tick it stands on its turn or
// its release. ... Written on every tick the shape is listed, by the weapon that lays it; never under nought";
// src/sim/contract/README.md, "Who: the weapons' builder writes it (`src/sim/weapons/rune_stones.ts` first)";
// game-plan/BALANCE-weapons.md l.703, "then bounce off foes and off the edges of a fixed 10.0 x 10.0 L box").
//
// THE FAULT A PLAYER MEETS: for the ticks after a stone turns, the trace the scene draws behind it lies along
// the new way, on ground the stone never crossed. The scene hands the word on (src/contracts/world.ts, `arc`
// on a flown circle) and reads none today, since no weapon writes it.
//
// THE RULE HELD HERE, on the Rune Stones at their first row and their evolved one:
//   (1) every stone in flight says the word on every tick it is listed, a length of nought or more, and the
//       contract's guard (sinceTurnStrays) names no fault;
//   (2) a stone that has never turned says the straight way from the knight's place at the throw to its
//       place on this tick: one step on the tick it is thrown (it has flown its first step when it is listed);
//   (3) a stone that hits a foe and turns to the next says nought on the tick of the turn (it stands on its
//       turn), and from then the straight way from that place;
//   (4) a stone that turns at an edge says, on the tick of the turn, the piece it has flown since the edge
//       (under one step: the place one such piece back along its NEW way is where its old way met the edge),
//       and from then the straight way from that place (PICK, rune_stones.ts);
//   (5) a stone the window's edge has set on itself has flown no straight way to the place it is set on: it
//       says nought on that tick, as on a turn (PICK, rune_stones.ts);
//   (6) the word never grows by more than the stone's step from one tick to the next.
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { sinceTurnStrays } from '../../../src/sim/contract/index';
import type { Vec, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { bound, checkRows, forward, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const STONES = 'rune_stones';
/** The word (types.ts, WeaponShape). */
const WORD = 'sinceTurn';
/** The beat that turns a stone (game-plan/SOUND.md l.313). */
const TURN = 'bounce';

/** A stone as the weapon keeps it (rune_stones.ts, Stone): its place, its way, its step, its name, and `back` under 0 while it flies. */
interface Flying { x: number; y: number; dx: number; dy: number; step: number; n: number; back: number }
const stones = (fx: WeaponFixture): Flying[] => ((fx.slot.own['stones'] ?? []) as unknown as Flying[]).filter((s) => s.back < 0).map((s) => ({ ...s }));
const flown = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === STONES && s.flight === true);

/** One stone on one tick: where it stood before the step (absent on the tick it is thrown), where it stands after, its shape, the knight's place, and whether a bounce was said at its place. */
interface Seen { tick: number; n: number; before: Flying | undefined; after: Flying; shape: WeaponShape | undefined; knight: Vec; bounced: boolean }

/** Step 7 alone for one tick: every stone that flies after it. `each` runs before the fire. */
function step(fx: WeaponFixture, each?: (fx: WeaponFixture) => void): Seen[] {
  each?.(fx);
  const was = stones(fx);
  const knight = { ...fx.state.rider.pos };
  const tick = fx.state.clock.tick;
  fx.ctx.takeEvents();
  weapons.fire(fx.state, fx.ctx);
  const beats = fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired' && e.beat === TURN) as unknown as { pos: Vec }[];
  const shapes = flown(fx);
  fx.state.clock.tick += 1;
  return stones(fx).map((after) => ({
    tick, n: after.n, before: was.find((s) => s.n === after.n), after, knight,
    shape: shapes.find((s) => s.shape.kind === 'circle' && s.shape.x === after.x && s.shape.y === after.y),
    bounced: beats.some((b) => b.pos.x === after.x && b.pos.y === after.y),
  }));
}

/** The steps from the first throw through a stone's whole life (w_runestones_life_s), under the level's bound. */
function ride(fx: WeaponFixture, each?: (fx: WeaponFixture) => void): Seen[] {
  const turn = bound(fx);
  const seen: Seen[] = [];
  while (fx.slot.own['named'] === undefined && turn()) seen.push(...step(fx, each));
  for (let i = fx.ctx.ticks(settingNumber('w_runestones_life_s')); i > 0; i--) seen.push(...step(fx, each));
  return seen;
}

/** The ride of one stone, tick by tick, in order. */
const lives = (seen: Seen[]): Seen[][] => [...new Set(seen.map((s) => s.n))].map((n) => seen.filter((s) => s.n === n));
const word = (s: Seen): number => (s.shape as unknown as Record<string, number>)[WORD]!;
const says = (s: Seen): boolean => s.shape !== undefined && WORD in s.shape;
const name = (s: Seen): string => `stone ${s.n} at tick ${s.tick}, (${s.after.x}, ${s.after.y})`;
/** The stone's way turned in this step. */
const turned = (s: Seen): boolean => s.before !== undefined && (s.before.dx !== s.after.dx || s.before.dy !== s.after.dy);
/** One axis of its way turned about, the other kept: a turn at one edge (an edge's turn says the beat as a foe's does, SOUND.md l.313). */
const atOneEdge = (s: Seen): boolean => s.before !== undefined && turned(s)
  && ((s.before.dx === -s.after.dx && s.before.dy === s.after.dy) || (s.before.dx === s.after.dx && s.before.dy === -s.after.dy));
/** The straight way between two places, by the core's own hypot. */
const way = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

const rows = (): CheckRow[] => [checkRows(STONES)[0]!, checkRows(STONES).at(-1)!];
const half = (n: number): number => n / [n, n].length;
/** How near two lengths of a stone's sums lie for one: a step shared over the ticks of a stone's life (a bound of the arithmetic, no number of the game). */
const fine = (fx: WeaponFixture, s: Flying): number => s.step / fx.ctx.ticks(settingNumber('w_runestones_life_s'));
const reach = settingNumber('w_runestones_bounce_reach_L');
const body = settingNumber('rider_body_radius_L');
const radius = settingNumber('w_runestones_radius_L');

/** Two still foes: one on the way forward, the next off that way within a bounce's reach of it (rune_stones_way.test.ts, (2)). */
function twoFoes(fx: WeaponFixture): void {
  const facing = forward(fx).x;
  still(fx, half(reach) * facing, 0);
  still(fx, half(reach) * facing, half(reach));
  expect(half(reach)).toBeGreaterThan(body + body + radius);
}

describe('the Rune Stones say how far each stone has flown since its turn', () => {
  for (const r of rows()) {
    it(`${r.label}: (1) every stone in flight says the word on every tick it is listed: a length, nought or more, and the guard names no fault`, () => {
      for (const lay of [undefined, twoFoes]) {
        const fx = weaponFixture(STONES, r.rank, r.form);
        lay?.(fx);
        const faults: string[] = [];
        const seen = ride(fx, (f) => faults.push(...sinceTurnStrays(f.state.shapes)));
        faults.push(...sinceTurnStrays(fx.state.shapes));
        expect(seen.length, 'stones flew').toBeGreaterThan(0);
        expect(faults).toEqual([]);
        for (const s of seen) {
          expect(s.shape, `${name(s)}: the stone is listed at its place`).toBeDefined();
          expect(says(s), `${name(s)}: its shape says the word`).toBe(true);
          expect(typeof word(s), name(s)).toBe('number');
          expect(Number.isFinite(word(s)), name(s)).toBe(true);
          expect(word(s), name(s)).toBeGreaterThanOrEqual(0);
        }
      }
    });

    it(`${r.label}: (2) a stone that has never turned says the straight way from the knight's place at the throw: one step on the tick it is thrown`, () => {
      // No foe on the field: a stone flies straight from the hand to its first edge.
      const fx = weaponFixture(STONES, r.rank, r.form);
      const all = lives(ride(fx));
      expect(all.length, 'stones flew').toBeGreaterThan(0);
      for (const life of all) {
        const thrown = life[0]!;
        expect(thrown.before, `${name(thrown)}: the first tick it is listed is the tick it is thrown`).toBeUndefined();
        const hand = thrown.knight;
        // Its ticks before its first turn: all it has, where the ride ends before it turns.
        const first = life.findIndex(turned);
        const straight = first < 0 ? life : life.slice(0, first);
        expect(straight.length, `stone ${thrown.n} is listed on the tick it is thrown`).toBeGreaterThan(0);
        for (const s of straight) expect(word(s), name(s)).toBe(way(s.after, hand));
        // On the tick it is thrown it has flown its first step, and the word is that step.
        expect(word(thrown), name(thrown)).toBeGreaterThan(0);
        expect(Math.abs(word(thrown) - thrown.after.step), name(thrown)).toBeLessThan(fine(fx, thrown.after));
      }
      // The test's own teeth: a stone was read on ticks after its throw, still on its first straight way.
      expect(all.some((life) => life.length > 1 && !turned(life[1]!) && word(life[1]!) > word(life[0]!))).toBe(true);
    });

    it(`${r.label}: (3) a stone that hits a foe and turns to the next says nought on the tick of the turn, and from then the straight way from that place`, () => {
      const fx = weaponFixture(STONES, r.rank, r.form);
      twoFoes(fx);
      const all = lives(ride(fx));
      // A turn at a foe: the stone's way turned on a tick a hit landed, the beat said at its place, and by no edge's axis.
      const hitOn = new Set(fx.hits.map((h) => h.tick));
      const turns = all.flatMap((life) => life.map((s, i) => ({ s, i, life })).filter(({ s }) => s.bounced && turned(s) && hitOn.has(s.tick) && !atOneEdge(s)));
      expect(turns.length, 'a stone hit a foe and turned to the next').toBeGreaterThan(0);
      for (const { s, i, life } of turns) {
        expect(word(s), `${name(s)}: it stands on its turn`).toBe(0);
        const next = life.slice(i + 1);
        const until = next.findIndex((t) => turned(t));
        const leg = until < 0 ? next : next.slice(0, until);
        for (const t of leg) expect(word(t), `${name(t)}: the straight way from the turn of tick ${s.tick}`).toBe(way(t.after, s.after));
      }
      // The test's own teeth: a leg after such a turn was read.
      expect(turns.some(({ s, i, life }) => life[i + 1] !== undefined && !turned(life[i + 1]!) && word(life[i + 1]!) === way(life[i + 1]!.after, s.after))).toBe(true);
    });

    it(`${r.label}: (4) a stone that turns at an edge says the piece flown since the edge, under one step, and from then the straight way from where its old way met the edge`, () => {
      // No foe on the field: every turn is a turn at an edge.
      const fx = weaponFixture(STONES, r.rank, r.form);
      const all = lives(ride(fx));
      const turns = all.flatMap((life) => life.map((s, i) => ({ s, i, life })).filter(({ s }) => atOneEdge(s)));
      expect(turns.length, 'a stone turned at one edge in its life').toBeGreaterThan(0);
      for (const { s, i, life } of turns) {
        const came = s.before!;
        expect(word(s), `${name(s)}: the piece since the edge`).toBeGreaterThan(0);
        expect(word(s), `${name(s)}: under one step`).toBeLessThan(came.step);
        // One such piece back along its NEW way: the place of the turn. It lies on the old way, the rest of the step from where the stone stood.
        const corner = { x: s.after.x - s.after.dx * word(s), y: s.after.y - s.after.dy * word(s) };
        expect(way(corner, { x: came.x + came.dx * (came.step - word(s)), y: came.y + came.dy * (came.step - word(s)) }), `${name(s)}: the turn's place lies on the way it came by`).toBeLessThan(fine(fx, came));
        const next = life.slice(i + 1);
        const until = next.findIndex((t) => turned(t));
        const leg = until < 0 ? next : next.slice(0, until);
        for (const t of leg) expect(Math.abs(word(t) - way(t.after, corner)), `${name(t)}: the straight way from the edge of tick ${s.tick}`).toBeLessThan(fine(fx, came));
      }
      expect(turns.some(({ i, life }) => life[i + 1] !== undefined && !turned(life[i + 1]!))).toBe(true);
    });

    it(`${r.label}: (5) a stone the window's edge has set on itself says nought on that tick, and from then the straight way from the place it was set on`, () => {
      const fx = weaponFixture(STONES, r.rank, r.form);
      // The test's hand: once stones fly, the window is laid one time so that its edge behind the knight lies
      // past his place on his way forward (the knight outridden by his window, as a camera's lead lays it):
      // every stone that has not yet reached that edge is passed by it and set on it, keeping its way.
      let laid: number | undefined;
      const facing = forward(fx).x;
      const all = lives(ride(fx, (f) => {
        const flying = stones(f as WeaponFixture);
        if (laid !== undefined || flying.length === 0) return;
        const v = f.state.view;
        const farthest = flying.map((s) => s.x * facing).reduce((a, b) => Math.max(a, b));
        // The window's edge behind him is laid two of a stone's steps past the farthest stone: one more than its next step takes it.
        v.x = (farthest + flying[0]!.step + flying[0]!.step + half(v.w)) * facing;
        laid = f.state.clock.tick;
      }));
      expect(laid, 'the window was laid').toBeDefined();
      const held = all.flatMap((life) => life.map((s, i) => ({ s, i, life })).filter(({ s }) => s.tick === laid && s.before !== undefined));
      expect(held.length, 'a stone flew on the tick the window was laid').toBeGreaterThan(0);
      for (const { s, i, life } of held) {
        const came = s.before!;
        // The test's own teeth: the stone kept its way and does not stand where its own step would have put it.
        expect(turned(s), `${name(s)}: it kept its way`).toBe(false);
        expect(s.after.x, `${name(s)}: it was set on the edge`).not.toBe(came.x + came.dx * came.step);
        expect(word(s), `${name(s)}: it has flown no straight way to the place it is set on`).toBe(0);
        const next = life.slice(i + 1);
        const until = next.findIndex((t) => turned(t) || t.after.x !== t.before!.x + t.before!.dx * t.before!.step || t.after.y !== t.before!.y + t.before!.dy * t.before!.step);
        const leg = until < 0 ? next : next.slice(0, until);
        for (const t of leg) expect(word(t), `${name(t)}: the straight way from the place of tick ${s.tick}`).toBe(way(t.after, s.after));
      }
    });

    it(`${r.label}: (6) the word never grows by more than the stone's step from one tick to the next`, () => {
      for (const lay of [undefined, twoFoes]) {
        const fx = weaponFixture(STONES, r.rank, r.form);
        lay?.(fx);
        const all = lives(ride(fx));
        expect(all.length, 'stones flew').toBeGreaterThan(0);
        let read = 0;
        for (const life of all) {
          for (let i = 1; i < life.length; i++) {
            const s = life[i]!;
            if (life[i - 1]!.tick + 1 !== s.tick) continue;
            // A straight step adds the step at most; vitest's own closeness for the last bit of the sums.
            expect(word(s) - word(life[i - 1]!) - s.after.step, name(s)).toBeLessThan(fine(fx, s.after));
            read += 1;
          }
        }
        expect(read, 'steps were read').toBeGreaterThan(0);
      }
    });
  }
});
