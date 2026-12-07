// THE WAY OF A BOUNCE (round T52; src/sim/contract/events.ts, the sentence beside weaponFired: `way`, "the
// way the weapon's thing goes AFTER the beat, in radians as a sector's `dir` ..., from -PI to PI. Its MAKER
// writes it on a beat that turns a thing, where `pos` alone tells a reader no way: the Rune Stones' beat
// 'bounce' ..., the stone's NEW way. Absent: no way is told, and a reader makes none up"; the lead's yes of
// Dec 6, 2026, 7:41 AM MT, by the contract builder's mail of 7:44 AM MT; game-plan/SOUND.md l.313, "A stone
// hits a foe and turns to the next, or turns at the edge of the 10 L box round the knight (and returns on a
// lone target)").
//
// THE FAULT A PLAYER MEETS: the ring the effects' painter lays where a stone bounced lies with no way, so it
// cannot lean the way the stone leaves by: the event told the place alone.
//
// THE RULE HELD HERE, on the Rune Stones at their first row and their evolved one:
//   (1) a stone that turns at an edge tells its NEW way: the way it came by, turned about on that edge's
//       axis, and the way the stone holds after the step;
//   (2) a stone that hits a foe and turns to the next tells the way to that foe from the place of the beat;
//   (3) a return on a lone target tells no way: the stone flies nowhere after it (PICK, rune_stones.ts);
//   (4) no beat but `bounce` tells a way, and a way told is a number from -PI to PI;
//   (5) no other weapon and no fusion tells a way;
//   (6) a stone that stands on the next foe's very middle when it turns keeps its way, and that kept way is
//       the one told (T53; the lead's word of Dec 6, 2026, 8:40 AM MT on the pick: "write the one test that
//       lays the second").
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { PI, atan2 } from '../../../src/core/math';
import { fusions, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { bound, checkRows, forward, fusionRow, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const STONES = 'rune_stones';
/** The beat that turns a stone (SOUND.md l.313). */
const TURN = 'bounce';
/** The word the event holds its way under (events.ts). */
const WORD = 'way';

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** A stone as the weapon keeps it (rune_stones.ts, Stone): its place, its way, its name, and `back` under 0 while it flies. */
interface Flying { x: number; y: number; dx: number; dy: number; n: number; back: number }
const stones = (fx: WeaponFixture): Flying[] => ((fx.slot.own['stones'] ?? []) as unknown as Flying[]).map((s) => ({ ...s }));
const flies = (s: Flying): boolean => s.back < 0;
const wayOf = (s: { dx: number; dy: number }): number => atan2(s.dy, s.dx);

/** One beat of a step: the event, the stone that stands flying at its place after the step, and that stone before the step. */
interface Told { fired: Fired; after: Flying | undefined; before: Flying | undefined }

/** Step 7 alone for one tick: every weaponFired of it, the stones read before and after. */
function step(fx: WeaponFixture): Told[] {
  const was = stones(fx);
  fx.ctx.takeEvents();
  weapons.fire(fx.state, fx.ctx);
  const fired = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired');
  const now = stones(fx);
  fx.state.clock.tick += 1;
  return fired.map((e) => {
    const after = now.find((s) => flies(s) && s.x === e.pos.x && s.y === e.pos.y);
    return { fired: e, after, before: after === undefined ? undefined : was.find((s) => s.n === after.n) };
  });
}

/** The steps from the first throw through a stone's whole life (w_runestones_life_s), under the level's bound. */
function ride(fx: WeaponFixture): Told[] {
  const turn = bound(fx);
  const told: Told[] = [];
  while (fx.slot.own['named'] === undefined && turn()) told.push(...step(fx));
  for (let i = fx.ctx.ticks(settingNumber('w_runestones_life_s')); i > 0; i--) told.push(...step(fx));
  return told;
}

const bounces = (told: Told[]): Told[] => told.filter((t) => t.fired.beat === TURN);
const rows = (): CheckRow[] => [checkRows(STONES)[0]!, checkRows(STONES).at(-1)!];
const half = (n: number): number => n / [n, n].length;
const reach = settingNumber('w_runestones_bounce_reach_L');
const body = settingNumber('rider_body_radius_L');
const radius = settingNumber('w_runestones_radius_L');

describe('the Rune Stones tell the way a stone leaves a bounce by', () => {
  for (const r of rows()) {
    it(`${r.label}: (1) a stone that turns at an edge tells its NEW way: the way it came by, turned about on that edge's axis`, () => {
      // No foe on the field: every turn is a turn at an edge.
      const fx = weaponFixture(STONES, r.rank, r.form);
      const turns = bounces(ride(fx));
      expect(turns.length, 'a stone turned at an edge in its life').toBeGreaterThan(0);
      for (const t of turns) {
        const at = `the bounce at tick ${t.fired.tick}, (${t.fired.pos.x}, ${t.fired.pos.y})`;
        expect(t.after, `${at}: the stone stands flying at the beat's place`).toBeDefined();
        expect(t.before, `${at}: the stone flew before the step`).toBeDefined();
        const came = t.before!;
        expect(WORD in t.fired, `${at}: the event tells a way`).toBe(true);
        // The way the stone holds after the step, by the one atan2 of the core.
        expect(t.fired.way, `${at}: the way the stone holds after the step`).toBe(wayOf(t.after!));
        // The NEW way and not the old: the way it came by with one axis, or both at a corner, turned about.
        expect(t.fired.way, `${at}: not the way it came by`).not.toBe(wayOf(came));
        expect([wayOf({ dx: -came.dx, dy: came.dy }), wayOf({ dx: came.dx, dy: -came.dy }), wayOf({ dx: -came.dx, dy: -came.dy })], `${at}: the way it came by, turned about on an edge's axis`).toContain(t.fired.way);
      }
    });

    it(`${r.label}: (2) a stone that hits a foe and turns to the next tells the way to that foe from the place of the beat`, () => {
      const fx = weaponFixture(STONES, r.rank, r.form);
      const facing = forward(fx).x;
      // A foe on the way forward; a second off that way, clear of a stone that flies at the first and within a
      // bounce's reach of it.
      const near = still(fx, half(reach) * facing, 0);
      const next = still(fx, half(reach) * facing, half(reach));
      expect(half(reach)).toBeGreaterThan(body + body + radius);
      const told = ride(fx);
      const first = bounces(told)[0];
      expect(first, 'a stone bounced').toBeDefined();
      // The test's own teeth: the first hit of the ride is on the near foe, and the first bounce is at that hit.
      expect(fx.hits[0]!.enemyId).toBe(near.id);
      expect(first!.fired.tick).toBe(fx.hits[0]!.tick);
      expect(first!.after, 'the stone stands flying at the beat\'s place').toBeDefined();
      expect(WORD in first!.fired, 'the event tells a way').toBe(true);
      expect(first!.fired.way).toBe(wayOf(first!.after!));
      // The way to the next foe from the place of the beat (vitest's own closeness: the weapon makes the way
      // of a step of length 1, the test of the whole stretch).
      expect(first!.fired.way).toBeCloseTo(atan2(next.pos.y - first!.fired.pos.y, next.pos.x - first!.fired.pos.x));
      expect(first!.fired.way).not.toBe(wayOf(first!.before!));
    });

    it(`${r.label}: (3) a return on a lone target tells no way: the stone flies nowhere after it`, () => {
      const fx = weaponFixture(STONES, r.rank, r.form);
      const lone: Enemy = still(fx, half(reach) * forward(fx).x, 0);
      const returns = bounces(ride(fx)).filter((t) => t.fired.pos.x === lone.pos.x && t.fired.pos.y === lone.pos.y);
      expect(returns.length, 'a stone returned on the lone foe').toBeGreaterThan(0);
      for (const t of returns) {
        expect(t.after, 'no stone flies at the place of a return').toBeUndefined();
        expect(WORD in t.fired, `the return at tick ${t.fired.tick} holds no key of a way`).toBe(false);
      }
    });

    it(`${r.label}: (4) no beat but \`bounce\` tells a way, and a way told is a number from -PI to PI`, () => {
      const fx = weaponFixture(STONES, r.rank, r.form);
      const facing = forward(fx).x;
      still(fx, half(reach) * facing, 0);
      still(fx, half(reach) * facing, half(reach));
      const told = ride(fx);
      const ways = told.filter((t) => WORD in t.fired);
      expect(ways.length, 'a way was told').toBeGreaterThan(0);
      expect(told.filter((t) => t.fired.beat !== TURN).length, 'a beat that is no bounce was said').toBeGreaterThan(0);
      for (const t of ways) {
        expect(t.fired.beat, `tick ${t.fired.tick}: a way is told on a bounce alone`).toBe(TURN);
        expect(typeof t.fired.way).toBe('number');
        expect(t.fired.way!).toBeGreaterThanOrEqual(-PI);
        expect(t.fired.way!).toBeLessThanOrEqual(PI);
      }
    });

    it(`${r.label}: (6) a stone that stands on the next foe's very middle when it turns keeps its way, and that kept way is the one told`, () => {
      // A ride with no foe tells where the first stone of a throw stands after its first step, and by what way.
      const bare = weaponFixture(STONES, r.rank, r.form);
      const turn = bound(bare);
      while (bare.slot.own['named'] === undefined && turn()) step(bare);
      const thrown = stones(bare)[0]!;
      const fx = weaponFixture(STONES, r.rank, r.form);
      const from = fx.state.rider.pos;
      expect(from).toEqual(bare.state.rider.pos);
      // A foe in the middle of that first step, and the next foe on the very place the stone stands after it:
      // the stone hits the nearer one first and turns to the other, which lies no way off.
      const near = still(fx, half(thrown.x - from.x), half(thrown.y - from.y));
      const next = still(fx, thrown.x - from.x, thrown.y - from.y);
      next.pos.x = thrown.x;
      next.pos.y = thrown.y;
      const told = ride(fx);
      const first = bounces(told)[0];
      expect(first, 'a stone bounced').toBeDefined();
      // The test's own teeth: the first hit is on the near foe, the first bounce is at that hit, on the next foe's very middle.
      expect(fx.hits[0]!.enemyId).toBe(near.id);
      expect(first!.fired.tick).toBe(fx.hits[0]!.tick);
      expect(first!.fired.pos).toEqual({ x: next.pos.x, y: next.pos.y });
      expect(first!.after, 'the stone stands flying at the beat\'s place').toBeDefined();
      // The way told is the way the stone came by, and the way it holds after the step: it turned no way.
      expect(WORD in first!.fired, 'the event tells a way').toBe(true);
      expect(first!.fired.way).toBe(wayOf(thrown));
      expect(first!.fired.way).toBe(wayOf(first!.after!));
    });
  }
});

describe('no other weapon tells a way', () => {
  /** Every other weapon at its first rank and its evolved row, and every fusion that has a file (shape_show.test.ts, CARRIED). */
  const CARRIED: { id: string; row: CheckRow }[] = [
    ...Object.keys(weaponRows).filter((id) => id !== STONES).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
    ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined).map((id) => ({ id, row: fusionRow(id) })),
  ];
  /** A span every weapon starts an attack in, and a snare's whole armed life (contract3.test.ts, `span`). */
  const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));

  it.each(CARRIED.map((c) => [`${c.id}, ${c.row.label}`, c] as const))('%s: (5) no weaponFired of it holds a way', (_name, c) => {
    const fx = weaponFixture(c.id, c.row.rank, c.row.form);
    const facing = forward(fx).x;
    still(fx, body * facing, 0);
    still(fx, half(reach) * facing, 0);
    still(fx, 0, body + body);
    const told: Told[] = [];
    for (let i = span(fx); i > 0; i--) told.push(...step(fx));
    expect(told.length, 'the weapon said a beat').toBeGreaterThan(0);
    expect(told.filter((t) => WORD in t.fired).map((t) => `${t.fired.beat} at tick ${t.fired.tick}`)).toEqual([]);
  });
});
