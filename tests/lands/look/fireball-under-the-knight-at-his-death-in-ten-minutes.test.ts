// A NEW SAVE'S RIDER IS DEALT THE FIREBALL INSIDE HIS FIRST TEN MINUTES, AND WHERE HE FALLS WITH A BLAST OF IT
// ON THE FIELD ITS CIRCLE IS LISTED UNDER HIM AT THE STEP OF HIS DEATH AND THROUGH THE DEATH MOMENT, ON THE REAL
// LOOP: A MEASURE AND NO LOOK (row O1831 of work/OWED.md, the scene's builder's: "a fire's picture (the
// knight's own weapon by its look; Fireball stands in Defeat's list of that ride) lies ACROSS the horse's legs
// ... and stands still with the world through the first eight pictures of the death moment and under Defeat";
// ruled by the lead: the Fireball's picture under the knight, at the death moment. The list's keeper on its
// mark of the first ten minutes: "Whether a new player holds a weapon of fire in those minutes is NOT READ by
// me". Taken by the look sample's keeper as his own pick, the id told to the list's keeper on Dec 10, 2026,
// 8:56 PM MT).
//
// WHAT WAS THERE BEFORE THIS FILE: the owner's test (tests/scenes/level/fireball-under-knight-at-death.test.ts)
// on a scene MADE BY HAND: blasts laid at the knight by the test, the end written by the test. Not held
// anywhere I found: that a first ride is dealt the weapon at all, and that the real loop's own death, with
// the rules' own blast, is listed so. This file says both.
// THE RIDES (my PICKs, inside the measure): the world and the rider of new-save-ride.ts beside this file: the
// start of a first Ride of a new save, the plan's rider of no upgrades, NOT kept alive, on the bed's second
// seed, on which he is dealt the Fireball. A rider who lives does not die: FROM THE N-TH BLAST THE FIREBALL
// TELLS HE STANDS (one steer of nothing, then no steer; he still answers his hands and chests as before), and
// the level fells him (a ride not steered falls: addendum 042). Two rides, N the second and the sixth blast:
// by a probe of mine (STATED) those two deaths fall with a blast on the field, the one a tell in the rules'
// list at the step of his death, the other a live blast the scene still keeps; on other N of the probe he
// fell with no blast listed, and such a death says nothing of the row. After his end the loop is stepped on
// with no input, as the page does, for the death moment and as long again (the data's `death_moment_s`, by
// name): the world's clock stands and the gate's goes on.
// THE SCENE'S MODEL is ticked with every step from the step he stands, and its list read at the tick itself.
// Held, one clause a test, on each ride:
//   the save is a new one and the rider the plan's; he is dealt the Fireball inside the ten minutes (the
//     first level's own length in the data, on the world's tick);
//   he falls inside the ten minutes, by death, and the world's clock stands from then on;
//   at the step of his death the knight is listed and a Fireball's circle is listed, UNDER him;
//   on every step of the death moment and as long again: the knight is listed, and every Fireball's circle
//     the list holds is under him; none over him on any step;
//   THE CONTROL: while he stood alive, a shape of his weapons that is not of the scene's row was listed over
//     him: the list does not put every shape first.
// PRINTED AND NOT JUDGED: when he was dealt it, when he stood, when he fell; the blasts listed at his death and
// for how many steps after it they stayed listed.
// NOT HELD: anything painted (the fire's picture itself, the white shape of the felling hit); Defeat's panel; a
// page; a window of the game (the view is the fixture's square); a place between two ticks; any other seed or
// blast; a rider who falls while he still rides.
// No number of the game is typed: the weapon is the scene's own name of its look, the moment is a setting by
// name, the seed is the bed's, the blasts are counted, and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import { decide } from '../../../bots/policy';
import { FIREBALL_LOOK, isKnight, isShapeUnderTheKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ticksOf } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { firsts } from '../../scenes/level/run';
import { READ_MS, RIDE_MS, SEEDS, START, TEN_MINUTES, clockOf, planRide, planRiderStart } from './new-save-ride';

/** The row of the list measured here. */
const ROW = 'O1831';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
const TWO = ONE + ONE;
const SIX = TWO + TWO + TWO;
/** The place a picture is asked at: the tick itself. */
const AT_THE_TICK = 0;
/** The seed of the rides: the bed's second. */
const SEED = SEEDS[ONE]!;
/** The catalogue's group of the weapons of the Armoury. */
const ARMOURY = 'Armoury and build IDs';
/** The kind of the Fireball's one shape, its blast (src/sim/weapons/fireball.ts, burst). */
const BLAST = 'circle';
/** The death moment, in steps of the gate, and the steps read on after his end: the moment and as long again. */
const MOMENT = ticksOf(settingNumber('death_moment_s'));
const AFTER = TWO * MOMENT;
/** He stands: one steer of nothing. */
const STAND: InputBody = { type: 'steer', x: NONE, y: NONE };

/** The rides: the blast from which he stands, by its count among the blasts the Fireball told. */
const RIDES: readonly { name: string; nth: number }[] = [
  { name: 'he stands from the second blast the Fireball tells', nth: TWO },
  { name: 'he stands from the sixth blast the Fireball tells', nth: SIX },
];

interface Met {
  /** The world's tick he was first dealt a blast of the Fireball on, the tick he stood from, and the tick of his end; null where the ride met none. */
  dealt: number | null;
  stood: number | null;
  end: { route: string; tick: number } | null;
  /** While he stood alive: lists read, and those on which a shape not of the row lay over him. */
  alive: number;
  otherOver: number;
  /** At the step of his death: was the knight listed; the Fireball's circles under him and over him, by their state. */
  atDeath: { knight: boolean; under: string[]; over: string[] };
  /** After it: steps read, those without a knight, those on which the world's clock moved, those with a Fireball's circle listed; circles under him and over him. */
  after: { steps: number; noKnight: number; worldMoved: number; withBlast: number; under: number; over: number };
}

function ride(nth: number): Met {
  const { sim, mind } = planRide(SEED);
  const state = sim.state;
  const model = new SceneModel();
  const told = new Set<number>();
  const met: Met = { dealt: null, stood: null, end: null, alive: NONE, otherOver: NONE, atDeath: { knight: false, under: [], over: [] }, after: { steps: NONE, noKnight: NONE, worldMoved: NONE, withBlast: NONE, under: NONE, over: NONE } };
  let stands = false;
  /** The Fireball's circles of the list as it stands, under him and over him; null where no knight is listed. */
  const blasts = (): { under: string[]; over: string[]; otherOver: number } | null => {
    const list = firsts(model.list(state, AT_THE_TICK));
    const knight = list.findIndex(isKnight);
    if (knight < NONE) return null;
    const under: string[] = [];
    const over: string[] = [];
    let otherOver = NONE;
    list.forEach((it, i) => {
      if (it.kind !== 'shape') return;
      if (it.look === FIREBALL_LOOK && it.shape === BLAST) (i < knight ? under : over).push(String(it.state));
      else if (!isShapeUnderTheKnight(String(it.look), it.shape) && i > knight) otherOver += ONE;
    });
    return { under, over, otherOver };
  };
  while (state.run.end === null && state.clock.tick < TEN_MINUTES) {
    let inputs = decide(state, mind);
    if (met.stood !== null) {
      // He steers no more; his hands and chests he answers as before.
      inputs = inputs.filter((input) => input.type !== 'steer');
      if (!stands && state.run.overlay === null && !state.run.frozen && !state.run.pause) { inputs = [STAND]; stands = true; }
    }
    const report = sim.step(inputs);
    for (const s of state.shapes) if (s.weapon === FIREBALL_LOOK && s.phase === 'tell') told.add(s.id);
    if (met.dealt === null && told.size > NONE) met.dealt = state.clock.tick;
    if (met.stood === null && told.size >= nth) met.stood = state.clock.tick;
    if (met.stood === null) continue;
    model.tick(state, report.events);
    if (state.run.end !== null) break;
    const seen = blasts();
    met.alive += ONE;
    if (seen !== null && seen.otherOver > NONE) met.otherOver += ONE;
  }
  if (state.run.end === null) return met;
  met.end = { route: state.run.end.route, tick: state.run.end.tick };
  const first = blasts();
  met.atDeath = first === null ? { knight: false, under: [], over: [] } : { knight: true, under: first.under, over: first.over };
  const stoodAt = state.clock.tick;
  for (let k = NONE; k < AFTER; k++) {
    const report = sim.step([]);
    model.tick(state, report.events);
    met.after.steps += ONE;
    if (state.clock.tick !== stoodAt) met.after.worldMoved += ONE;
    const seen = blasts();
    if (seen === null) { met.after.noKnight += ONE; continue; }
    if (seen.under.length + seen.over.length > NONE) met.after.withBlast += ONE;
    met.after.under += seen.under.length;
    met.after.over += seen.over.length;
  }
  return met;
}

describe(`a new save's rider is dealt the Fireball, and its blast is listed under him at his death on the real loop (row ${ROW})`, () => {
  it('the rider is the plan\'s own and the save a new one; the Fireball is a weapon of the Armoury that is not his starter, and its blast is of the scene\'s row', () => {
    expect(planRiderStart()).toEqual(START);
    expect(START.firstRun).toBe(true);
    expect(START.keptAlive).toBeUndefined();
    expect(catalogue[ARMOURY]!.order).toContain(FIREBALL_LOOK);
    expect(START.loadout.starter).not.toBe(FIREBALL_LOOK);
    expect(isShapeUnderTheKnight(FIREBALL_LOOK, BLAST)).toBe(true);
    expect(MOMENT).toBeGreaterThan(NONE);
  }, READ_MS);

  for (const plan of RIDES) {
    describe(`seed ${SEED}: ${plan.name}`, () => {
      let met: Met;
      beforeAll(() => {
        met = ride(plan.nth);
        const at = (tick: number | null): string => (tick === null ? 'NEVER' : `the world's tick ${tick} (${clockOf(tick)})`);
        console.log([
          `Seed ${SEED}, ${plan.name}: dealt the Fireball on ${at(met.dealt)}; he stands from ${at(met.stood)}; his end: ${met.end === null ? 'NONE inside the ten minutes' : `"${met.end.route}" on ${at(met.end.tick)}`}.`,
          `  While he stood alive: ${met.alive} lists read, a shape not of the row over him on ${met.otherOver}.`,
          `  AT THE STEP OF HIS DEATH: the knight ${met.atDeath.knight ? 'listed' : 'NOT listed'}; the Fireball's circles under him [${met.atDeath.under.join(', ')}], over him [${met.atDeath.over.join(', ')}].`,
          `  AFTER IT, ${met.after.steps} steps (the death moment is ${MOMENT}): without a knight ${met.after.noKnight}; the world's clock moved on ${met.after.worldMoved}; a Fireball's circle listed on ${met.after.withBlast}; circles under him ${met.after.under}, over him ${met.after.over}.`,
        ].join('\n'));
      }, RIDE_MS);

      it('a new save\'s rider is dealt the Fireball inside the ten minutes', () => {
        expect(met.dealt).not.toBeNull();
        expect(met.dealt!).toBeLessThan(TEN_MINUTES);
        expect(met.stood).not.toBeNull();
        expect(met.stood!).toBeGreaterThanOrEqual(met.dealt!);
      }, READ_MS);

      it('he falls inside the ten minutes, by death, and the world\'s clock stands from then on', () => {
        expect(met.end).not.toBeNull();
        expect(met.end!.route).toBe('death');
        expect(met.end!.tick).toBeLessThan(TEN_MINUTES);
        expect(met.after.steps).toBe(AFTER);
        expect(met.after.worldMoved).toBe(NONE);
      }, READ_MS);

      it('at the step of his death the knight is listed and a blast of the Fireball is listed, under him', () => {
        expect(met.atDeath.knight).toBe(true);
        expect(met.atDeath.under.length).toBeGreaterThan(NONE);
        expect(met.atDeath.over).toEqual([]);
      }, READ_MS);

      it('through the death moment and as long again the knight is listed, and every blast the list holds is under him', () => {
        expect(met.after.noKnight).toBe(NONE);
        expect(met.after.over).toBe(NONE);
        expect(met.after.withBlast).toBeGreaterThan(NONE);
        expect(met.after.under).toBeGreaterThan(NONE);
      }, READ_MS);

      it('THE CONTROL: while he stood alive a shape of his weapons that is not of the row was listed over him', () => {
        expect(met.alive).toBeGreaterThan(NONE);
        expect(met.otherOver).toBeGreaterThan(NONE);
      }, READ_MS);
    });
  }
});
