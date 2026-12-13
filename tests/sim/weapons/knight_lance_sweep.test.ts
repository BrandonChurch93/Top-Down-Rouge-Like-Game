// THE SWEEP OF src/sim/weapons/knight_lance.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; a head over e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests
// alone: no line of src is changed. The file was changed by hand one line at a time (163 changes of l.24 to
// l.148) and each change ridden against the test files that run it; a change every one of them let by is held
// here where an outcome moves by it. tests/sim/weapons-sweep/knight-lance-edges, knight_lance.test,
// knight_lance_clauses, sunderlance_burst, tests/data/lance-couch-in-play and tests/scenes/level/
// lance-lane-kept hold the plan's clauses and are not said again.
//
// WHAT IS HELD, each a reading of knight_lance.ts as built, none of them a number:
//   (1) A COUCH THAT BEGINS ON THE SLOT'S FIRST TICK KEEPS THE HEADING OF THAT TICK (game-plan/
//       BALANCE-weapons.md l.193: "the heading inside 25 deg of the heading when the couch began";
//       knight_lance.ts l.26 to l.31). The tests of the turn limit begin their couches on headings further
//       from the heading nought than the limit; a couch begun nearer to it than the limit, and swung, was
//       read by none.
//   (2) THE BEAT `couched` IS SAID AT THE KNIGHT'S PLACE OF THE TICK IT IS SAID ON (knight_lance.ts l.56).
//   (3) THE BEAT OF AN ATTACK'S START, `fire` OR `couchedThrust`, IS SAID AT THE KNIGHT'S PLACE OF THAT TICK
//       (knight_lance.ts l.62). The tests that read a beat's place read it of a knight who stands.
//
// AND THE PREMISES, said from the data, by which a change of l.79 and one of l.140 move no outcome:
//   (a) at the shortest period a build may have (`cooldown_min_s`) the hit span of the jab and of the couched
//       thrust is each a tick long or more, so no attack's window is empty and l.79 never reads a tick that
//       is both the window's first and outside it.
//   (b) the jab's pierce (`w_lance_jab_pierce`) is above nought, so the word a guard reads at l.140 is true.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test of this file reads
// the view. Every loop is a count of ticks. No number of the game is typed: every time, share and limit is
// read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { animScale, DEG } from '../../../src/sim/weapons/frame';
import { lanceTimes } from '../../../src/sim/weapons/knight_lance';
import { checkRows, ridden, rowSetting, run, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A swing of the heading as a share of the turn limit: one is inside the limit, two of them are past it. The test's own. */
const SWING = 2 / 3;
/** The ticks ridden before a ride changes. The test's own count. */
const LEG = 2;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** The heading of the state's own axes a slot that has kept none reads: no turn at all. No number of the game. */
const NO_TURN = 0;
/** A heading far from every limit of these tests, a share of a half turn. The test's own. */
const ASKEW = 1 / 4;
/** No count: the word for nothing. No number of the game. */
const NOUGHT = 0;

const ID = 'knight_lance';
const rows = checkRows(ID);
/** The couch's turn limit in the unit of a heading (frame.ts, DEG: a change of unit). */
const limit = settingNumber('w_lance_couch_turn_deg') * DEG;
const cooldownOf = (r: CheckRow): number => rowSetting('w_lance_cooldown_s', r);
const couchOf = (r: CheckRow): number => rowSetting('w_lance_couch_s', r);

/** A beat of the Lance: its name, the ticks since the ride began, where it was said, and where the knight was and had been on that tick. */
interface Told { beat: string; at: number; pos: Vec; rider: Vec; before: Vec }

/** One tick of the knight's ride at his riding speed (the build's mount speed) along `heading`, the view with him. */
function rode(fx: WeaponFixture, heading: number): void {
  const r = fx.state.rider;
  const far = fx.state.build.derived.mountSpeed * stepSeconds();
  const way = { x: Math.cos(heading), y: Math.sin(heading) };
  r.prev = { ...r.pos };
  ridden(fx, way.x, way.y);
  r.pos.x += far * way.x;
  r.pos.y += far * way.y;
  fx.state.view.x += far * way.x;
  fx.state.view.y += far * way.y;
}

/** Rides `ticks` ticks from the slot's first, tick `i` (from 0) on the heading `each(i)`: every beat of the Lance. */
function watch(fx: WeaponFixture, ticks: number, each: (i: number) => number): Told[] {
  const told: Told[] = [];
  fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const heading = each(i);
    run(fx, 1, () => rode(fx, heading));
    const r = fx.state.rider;
    for (const e of fx.ctx.takeEvents()) {
      if (e.type === 'weaponFired') told.push({ beat: e.beat, at: i, pos: e.pos, rider: { ...r.pos }, before: { ...r.prev } });
    }
  }
  return told;
}

const of = (told: Told[], ...beats: string[]): Told[] => told.filter((b) => beats.includes(b.beat));

describe('knight_lance.ts, the sweep: the premises, from the data', () => {
  it.each([{ name: 'the jab', couched: false }, { name: 'the couched thrust', couched: true }])('l.79: at the shortest period a build may have the hit span of $name is a tick long or more', ({ couched }) => {
    const times = lanceTimes(couched);
    const scale = animScale(settingNumber('cooldown_min_s'), times.end);
    expect(times.to).toBeGreaterThan(times.from);
    expect((times.to - times.from) * scale).toBeGreaterThanOrEqual(stepSeconds());
  });

  it('l.140: the jab\'s pierce is above nought', () => {
    expect(settingNumber('w_lance_jab_pierce')).toBeGreaterThan(NOUGHT);
  });
});

describe('knight_lance.ts, the sweep: a couch begun on the slot\'s first tick (knight_lance.ts l.26 to l.31)', () => {
  it('the premise: one swing is inside the turn limit, two of them are past it and under a quarter turn', () => {
    expect(limit).toBeGreaterThan(NOUGHT);
    expect(SWING).toBeLessThan(1);
    expect(2 * SWING).toBeGreaterThan(1);
    expect(2 * SWING * limit).toBeLessThan(Math.PI / 2);
  });

  it.each(rows)('$label: ridden from the first tick one swing from the heading nought, then a swing further: the couch stands on the heading it began on, and `couched` comes the couch time after the ride began', (r) => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const couch = fx.ctx.ticks(couchOf(r));
    // The premise: the couch is longer than the first leg, so the swing comes inside it.
    expect(couch).toBeGreaterThan(LEG);
    const told = watch(fx, LEG + couch + SPARE, (i) => NO_TURN + (i < LEG ? SWING : 2 * SWING) * limit);
    expect(of(told, 'couched').map((b) => b.at)[0]).toBe(couch);
  });
});

describe('knight_lance.ts, the sweep: where the beats of a riding knight are said (knight_lance.ts l.56, l.62)', () => {
  const heading = ASKEW * Math.PI;
  /** A straight ride of one cooldown and the test's spare ticks: the first attack, the couch, the second attack. */
  const ride = (r: CheckRow): Told[] => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // The premise: the couch is full by the second attack, so that attack is couched.
    expect(fx.ctx.ticks(couchOf(r))).toBeLessThanOrEqual(fx.ctx.ticks(cooldownOf(r)));
    return watch(fx, fx.ctx.ticks(cooldownOf(r)) + SPARE, () => heading);
  };

  it.each(rows)('$label: `couched` is said where the knight is on that tick, not where he was the tick before', (r) => {
    const said = of(ride(r), 'couched');
    expect(said.length).toBeGreaterThan(NOUGHT);
    for (const b of said) {
      // The premise: he rode on that tick.
      expect(b.rider).not.toEqual(b.before);
      expect(b.pos).toEqual(b.rider);
    }
  });

  it.each(rows)('$label: `fire` of the jab and `couchedThrust` of the thrust are each said where the knight is on that tick, not where he was the tick before', (r) => {
    const told = ride(r);
    expect(of(told, 'fire').length).toBeGreaterThan(NOUGHT);
    expect(of(told, 'couchedThrust').length).toBeGreaterThan(NOUGHT);
    for (const b of of(told, 'fire', 'couchedThrust')) {
      // The premise: he rode on that tick.
      expect(b.rider).not.toEqual(b.before);
      expect(b.pos).toEqual(b.rider);
    }
  });
});
