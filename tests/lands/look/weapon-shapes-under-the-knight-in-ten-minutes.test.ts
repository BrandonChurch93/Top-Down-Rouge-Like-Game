// SEVEN WEAPONS' SHAPES THAT WERE DRAWN OVER THE HORSE AND RIDER ARE LISTED UNDER HIM ON THE REAL LOOP, AND A
// FIRST RIDE MEETS THEM INSIDE ITS FIRST TEN MINUTES: A MEASURE AND NO LOOK (rows O2595, O2635, O2636, O2637,
// O2638, O2656 and O2676 of work/OWED.md, the scene's builder's, each marked a fault of the first ten minutes
// by its finder, the effects' painter: "parts pass through each other, and a first ride meets it"; taken by
// the look sample's keeper as his own pick of the list, the ids told to the list's keeper on Dec 10, 2026,
// 8:29 PM MT and, for O2656, 8:48 PM MT).
//
// WHAT WAS THERE BEFORE THIS FILE: the cures and their tests, the scene's builder's
// (tests/scenes/level/curse-thread-under.test.ts, sweep-under.test.ts), each on a scene MADE BY HAND: a shape
// of the pair laid at the knight by the test. Not held anywhere I found: that the rules' own shapes, as a
// ride of the real loop lays them, are listed so; and that a first ride does meet each. This file says both.
// THE RIDES, THE RIDER THAT LIVES AND THE TEN MINUTES: new-save-ride.ts beside this file, with their PICKs: the
// plan's rider of no upgrades, not kept alive; ten minutes are the first level's own length in the data, on
// the world's tick. THE RIDES OF THIS FILE (my PICK, by what a probe of mine met on each, said in the log):
//   two rides of a new save's first Ride, on the bed's second seed and on the seed after it (a seed is no
//     number of the game): on them the rider is dealt the Spiked Flail, the Comet Flail it fuses to, the
//     Thunder Bell, the mount's Storm line, and the Blight Curse;
//   ONE RIDE THAT IS NOT A NEW SAVE'S: the same rider on the same level with the Saint's Ray his starter in
//     the place of the first weapon of the Armoury, on the bed's first seed. On the four seeds my probe rode,
//     the new save's rider was dealt neither the Ray nor the Cathedral of Dawn it fuses to: WHETHER A FIRST
//     RIDE OF A NEW SAVE MEETS THOSE TWO INSIDE TEN MINUTES IS UNKNOWN, and this ride says only how the rules'
//     own beams are listed.
//     THE CATHEDRAL OF DAWN ON THAT RIDE IS PRINTED AND NO LONGER HELD TO BE MET (row O3320 of work/OWED.md,
//     Dec 12, 2026). On the eighth round's cut the food's ruling of row O1949 turned the ride: it meets the
//     Ray and not the Cathedral. Why, read in src/sim/weapons/recipes.ts (readyIn) and bots/policy.ts: a
//     chest lists the evolutions before the fusions and the rider takes the first, so the Cathedral needs
//     the Censer and the Ray both at the cap and one chest more with no evolution ready; on the turned ride
//     the last chest of the ten minutes went to an evolution. A probe of mine on that cut met the Cathedral
//     on none of eight seeds with the Ray his starter and on none of three with the Censer (STATED, held by
//     no test). "Met inside the ten minutes" was a witness of one ride of the main before and no rule of the
//     game. What stays held: WHERE a ride of this file meets the beams, they are listed under him. No check
//     is dropped by it (the lead's term of Dec 12, 2026, 2:25 AM MT): with the fusion GIVEN by a test's own
//     hand, by no luck of a ride, the rules' own beams and tells are held under the knight and over every
//     other body in tests/scenes/level/cathedral-ground.test.ts (its clause "(a), (b) the list": the fusion
//     fired on the weapons' bed, its shapes laid in the scene's own list); that is the scene's list and not
//     the real loop.
// Held, one clause a test:
//   the row: each pair of the seven rows stands in the scene's own row (kinds.ts, SHAPES_UNDER_THE_KNIGHT), each
//     weapon found in the data's catalogue by the id that is its look;
//   on each ride, on every tick of the world, in the scene's own list (model.ts, SceneModel, as the game's
//     page ticks and reads it): the knight is listed; every shape of a pair of the scene's row is listed
//     UNDER him (before him) and over every enemy's body that is no striking part; THE RED CONTROL: a shape
//     of his weapons that is not of the row is listed over him on that ride, so the clause is not held by a
//     list that puts every shape first;
//   the rider lives: no end of the run inside the ten minutes;
//   each pair named for the ride is met inside the ten minutes, and when; a pair PRINTED for a ride is held
//     to be listed under him where the ride meets it, and whether it met it is printed and not held.
// PRINTED AND NOT JUDGED: every look of shape the ride listed, with its counts under and over him.
// NOT HELD: anything painted (the painter lays the Flail's chain from his place to the ball with the one
// item: paint.ts and the page are not read); a page, a window of the game (the view is the fixture's square);
// a place between two ticks other than the tick itself; a picture; an eye; any other seed; the other half of
// row O2656, "his horse reads dark blue under the lightning", which is paint. The Fireball's pair is of the
// same row of the scene and is judged with it where a ride met it, and is of no row of the list measured here.
// No number of the game is typed: the looks are the scene's own names, the weapons are found in the
// catalogue, the seeds are the bed's and the next, and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { catalogue } from '../../../src/data/index';
import { BELL_LOOK, CATHEDRAL_LOOK, COMET_LOOK, CURSE_LOOK, FLAIL_LOOK, RAY_LOOK, SHAPES_UNDER_THE_KNIGHT, isKnight, isShapeUnderTheKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import type { RunStart } from '../../../src/sim/index';
import { firsts } from '../../scenes/level/run';
import { READ_MS, RIDE_MS, SEEDS, START, TEN_MINUTES, clockOf, planRiderStart, rideTenMinutes } from './new-save-ride';
import type { NewSaveRide } from './new-save-ride';

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The place a picture is asked at: the tick itself. */
const AT_THE_TICK = 0;
/** The look of the mount's Storm line (src/sim/weapons/mutation.ts; kinds.ts, the row's last pair). */
const STORM_LOOK = 'mutation_storm';
/** The catalogue's groups of the weapons a run can hold: the Armoury's and its fusions'. */
const ARMOURY = 'Armoury and build IDs';
const FUSIONS = 'Armoury and build IDs (Fusion ID)';

/** A pair of a row of the list: the look, the kind of its shape, the row, and where the weapon's id stands in the data (null: the mount's line, no weapon of the Armoury). */
interface Pair { row: string; look: string; kind: 'capsule' | 'box' | 'circle'; group: string | null; what: string }
const CURSE: Pair = { row: 'O2595', look: CURSE_LOOK, kind: 'capsule', group: ARMOURY, what: 'the Blight Curse\'s thread' };
const RAY: Pair = { row: 'O2635', look: RAY_LOOK, kind: 'box', group: ARMOURY, what: 'the Saint\'s Ray\'s beam' };
const CATHEDRAL: Pair = { row: 'O2636', look: CATHEDRAL_LOOK, kind: 'box', group: FUSIONS, what: 'the Cathedral of Dawn\'s beams' };
const FLAIL: Pair = { row: 'O2637', look: FLAIL_LOOK, kind: 'circle', group: ARMOURY, what: 'the Spiked Flail\'s ball' };
const COMET: Pair = { row: 'O2638', look: COMET_LOOK, kind: 'circle', group: FUSIONS, what: 'the Comet Flail\'s ball' };
const BELL: Pair = { row: 'O2656', look: BELL_LOOK, kind: 'circle', group: ARMOURY, what: 'the Thunder Bell\'s strike' };
const STORM: Pair = { row: 'O2676', look: STORM_LOOK, kind: 'circle', group: null, what: 'the Storm line\'s scan that sparked' };
const PAIRS: readonly Pair[] = [CURSE, RAY, CATHEDRAL, FLAIL, COMET, BELL, STORM];

/** The seeds: the bed's first and second, and the seed after the bed's last. */
const FIRST_SEED = SEEDS[NONE]!;
const SECOND_SEED = SEEDS[ONE]!;
const NEXT_SEED = SEEDS[SEEDS.length - ONE]! + ONE;
/** The start of the ride that is not a new save's: the same start, the Saint's Ray his starter. */
const RAY_START: RunStart = { ...structuredClone(START), loadout: { ...START.loadout, starter: RAY_LOOK as RunStart['loadout']['starter'] } };

/** A ride of this file: its name, its seed, its start, whether it is a new save's first Ride, the pairs it is to meet, and the pairs printed for it (held where met, not held to be met). */
interface Plan { name: string; seed: number; start: RunStart; newSave: boolean; meets: readonly Pair[]; printed: readonly Pair[] }
const RIDES: readonly Plan[] = [
  { name: 'a new save\'s first Ride, the bed\'s second seed', seed: SECOND_SEED, start: START, newSave: true, meets: [FLAIL, COMET, BELL, STORM], printed: [] },
  { name: 'a new save\'s first Ride, the seed after the bed\'s', seed: NEXT_SEED, start: START, newSave: true, meets: [CURSE, BELL, STORM], printed: [] },
  { name: 'NOT a new save\'s: the Saint\'s Ray his starter, the bed\'s first seed', seed: FIRST_SEED, start: RAY_START, newSave: false, meets: [RAY], printed: [CATHEDRAL] },
];

/** What a ride's lists held of one look of shape in one kind and state. */
interface Seen { row: boolean; under: number; over: number; underAnEnemy: number; first: number }
interface Met {
  ride: NewSaveRide;
  /** The ticks of the world a list was read on, and those of them on which no knight was listed. */
  ticks: number;
  noKnight: number;
  /** By `look kind state`. */
  by: Map<string, Seen>;
}

function ride(plan: Plan): Met {
  const met: Met = { ride: null as unknown as NewSaveRide, ticks: NONE, noKnight: NONE, by: new Map() };
  const model = new SceneModel();
  met.ride = rideTenMinutes(plan.seed, (state, events, worldTick) => {
    if (!worldTick) return;
    model.tick(state, events);
    // Every thing's first listing: a weapon's reach listed once more on the ground is no shape of these rows (run.ts, firsts).
    const list = firsts(model.list(state, AT_THE_TICK));
    met.ticks += ONE;
    const knight = list.findIndex(isKnight);
    if (knight < NONE) { met.noKnight += ONE; return; }
    // The last enemy's body that is no striking part: a shape over every enemy is listed after it.
    let lastEnemy = -ONE;
    list.forEach((it, i) => { if (it.kind === 'enemy' && it.windPart !== true) lastEnemy = i; });
    list.forEach((it, i) => {
      if (it.kind !== 'shape') return;
      const key = `${String(it.look)} ${String(it.shape)} ${String(it.state)}`;
      let seen = met.by.get(key);
      if (seen === undefined) {
        seen = { row: isShapeUnderTheKnight(String(it.look), it.shape), under: NONE, over: NONE, underAnEnemy: NONE, first: state.clock.tick };
        met.by.set(key, seen);
      }
      if (i < knight) seen.under += ONE; else seen.over += ONE;
      if (i < lastEnemy) seen.underAnEnemy += ONE;
    });
  }, plan.start);
  return met;
}

/** What a ride's lists held of a pair, its states together. */
function ofPair(met: Met, pair: Pair): Seen | null {
  let all: Seen | null = null;
  for (const [key, seen] of met.by) {
    if (!key.startsWith(`${pair.look} ${pair.kind} `)) continue;
    all = all === null ? { ...seen } : { row: all.row && seen.row, under: all.under + seen.under, over: all.over + seen.over, underAnEnemy: all.underAnEnemy + seen.underAnEnemy, first: Math.min(all.first, seen.first) };
  }
  return all;
}

describe(`seven weapons' shapes are listed under the knight on the real loop, and a first ride meets them (rows ${PAIRS.map((p) => p.row).join(', ')})`, () => {
  it('the rider is the plan\'s own and the save a new one; the one ride that is not a new save\'s differs from it by its starter alone', () => {
    expect(planRiderStart()).toEqual(START);
    expect(START.firstRun).toBe(true);
    expect(START.keptAlive).toBeUndefined();
    expect(RAY_START).toEqual({ ...START, loadout: { ...START.loadout, starter: RAY_LOOK } });
    expect(RAY_START.loadout.starter).not.toBe(START.loadout.starter);
    expect(new Set(RIDES.map((r) => `${r.seed} ${r.start.loadout.starter}`)).size).toBe(RIDES.length);
  }, READ_MS);

  it('the row: each pair of the seven rows stands in the scene\'s own row, once, and each weapon is one of the data\'s catalogue by the id that is its look', () => {
    for (const pair of PAIRS) {
      expect(SHAPES_UNDER_THE_KNIGHT.filter(([look, kind]) => look === pair.look && kind === pair.kind).length, `${pair.row}: ${pair.what}`).toBe(ONE);
      expect(isShapeUnderTheKnight(pair.look, pair.kind), pair.row).toBe(true);
      if (pair.group !== null) expect(catalogue[pair.group]!.order, `${pair.row}: ${pair.look} in "${pair.group}"`).toContain(pair.look);
    }
    // Every pair of the seven is asked of a ride, to be met or printed.
    for (const pair of PAIRS) expect(RIDES.some((r) => r.meets.includes(pair) || r.printed.includes(pair)), pair.row).toBe(true);
  }, READ_MS);

  for (const plan of RIDES) {
    describe(`${plan.name} (seed ${plan.seed})`, () => {
      let met: Met;
      beforeAll(() => {
        met = ride(plan);
        const lines = [...met.by].sort(([a], [b]) => (a < b ? -ONE : ONE)).map(([key, s]) => `  ${key}: ${s.row ? 'OF THE ROW' : 'not of the row'}; listed under him ${s.under}, over him ${s.over}, under an enemy's body ${s.underAnEnemy}; first on the world's tick ${s.first} (${clockOf(s.first)})`);
        console.log([
          `${plan.name}, seed ${plan.seed}, starter ${plan.start.loadout.starter}: left on the world's tick ${met.ride.tick} (${clockOf(met.ride.tick)}), the run's end ${String(met.ride.end)}, the knight's health ${met.ride.hp} of ${met.ride.maxHp}; lists read ${met.ticks}, without a knight ${met.noKnight}.`,
          ...lines,
          ...[...plan.meets, ...plan.printed].map((pair) => {
            const s = ofPair(met, pair);
            return s === null ? `  ROW ${pair.row}, ${pair.what}: NOT MET on this ride.` : `  ROW ${pair.row}, ${pair.what}: MET first on the world's tick ${s.first} (${clockOf(s.first)}); listed under him ${s.under} times, over him ${s.over}, under an enemy's body ${s.underAnEnemy}.`;
          }),
        ].join('\n'));
      }, RIDE_MS);

      it('the rider lives: no end of the run inside the ten minutes, and the knight is in every list', () => {
        expect(met.ride.end).toBeNull();
        expect(met.ride.tick).toBe(TEN_MINUTES);
        expect(met.ticks).toBe(TEN_MINUTES);
        expect(met.noKnight).toBe(NONE);
      }, READ_MS);

      it('every shape of a pair of the scene\'s row is listed under the knight and over every enemy\'s body, on every tick of the ride', () => {
        const ofTheRow = [...met.by].filter(([, s]) => s.row);
        expect(ofTheRow.length).toBeGreaterThan(NONE);
        for (const [key, s] of ofTheRow) {
          expect(s.under, key).toBeGreaterThan(NONE);
          expect(s.over, `${key}: listed over him`).toBe(NONE);
          expect(s.underAnEnemy, `${key}: listed under an enemy's body`).toBe(NONE);
        }
      }, READ_MS);

      it('THE RED CONTROL: a shape of his weapons that is not of the row is listed over him on this ride', () => {
        const over = [...met.by].filter(([, s]) => !s.row && s.over > NONE);
        expect(over.length).toBeGreaterThan(NONE);
      }, READ_MS);

      for (const pair of plan.meets) {
        it(`row ${pair.row}: ${pair.what} is met inside the ten minutes${plan.newSave ? ' of a new save\'s first Ride' : ', on the ride that is not a new save\'s'}, and listed under him every time`, () => {
          const s = ofPair(met, pair);
          expect(s, `${pair.look} ${pair.kind}`).not.toBeNull();
          expect(s!.first).toBeLessThan(TEN_MINUTES);
          expect(s!.row).toBe(true);
          expect(s!.under).toBeGreaterThan(NONE);
          expect(s!.over).toBe(NONE);
        }, READ_MS);
      }

      for (const pair of plan.printed) {
        it(`row ${pair.row}: ${pair.what} are listed under him every time this ride meets them; WHETHER it meets them inside the ten minutes is printed and NOT HELD (row O3320)`, () => {
          const s = ofPair(met, pair);
          // Not met on this ride: nothing of the pair was listed, and nothing is held of it here.
          if (s === null) return;
          expect(s.row).toBe(true);
          expect(s.under).toBeGreaterThan(NONE);
          expect(s.over).toBe(NONE);
        }, READ_MS);
      }
    });
  }
});
