// A FOE'S SPARK AND THE BURST OF ITS DEATH ARE LISTED UNDER THE KNIGHT ON THE REAL LOOP, AND A FIRST RIDE MEETS
// BOTH INSIDE ITS FIRST TEN MINUTES: A MEASURE AND NO LOOK (row O2677 of work/OWED.md, the scene's builder's,
// marked a fault of the first ten minutes by its finder, the effects' painter: "the hit's spark and the death
// burst of a foe that stood BEHIND the knight are drawn IN FRONT of him (kinds spark and burst, listed over
// him ...)"; the lead's ruling, as the finder gives it: "the spark and the death burst of a foe take the place
// in the order of the body they are of, by its place on the ground"; taken by the look sample's keeper as his
// own pick of the list, the id told to the list's keeper on Dec 10, 2026, 8:48 PM MT).
//
// WHAT WAS THERE BEFORE THIS FILE: the cure and its tests, the scene's builder's
// (tests/scenes/level/spark-with-body.test.ts, burst-under-knight.test.ts), each on a scene MADE BY HAND. Not
// held anywhere I found: that the sparks and the bursts of a ride of the real loop are listed so. This file
// says that.
// THE RIDE, THE RIDER THAT LIVES AND THE TEN MINUTES: new-save-ride.ts beside this file, with their PICKs: the
// plan's rider of no upgrades, not kept alive, on the start of a first Ride of a new save; ten minutes are the
// first level's own length in the data, on the world's tick. ONE RIDE, on the bed's second seed (my PICK: the
// ride on which the rider is dealt the Thunder Bell early, the weapon of the ride its finder measured on).
// Held, one clause a test:
//   the rider is the plan's own and the save a new one, and he lives to the ten minutes, the knight in every
//     list;
//   the sparks: inside the ten minutes a spark is listed, and one of a hit up the screen from him (the row's
//     "a foe that stood behind the knight"); every spark of the ride is listed UNDER him (before him);
//   the bursts of a foe's death: the same, of every burst that is no keg's (kegs.ts, isKegLook) and says no
//     mutation line (model.ts, isSplash: a line's splash lies on the floor and was not moved);
//   THE RED CONTROL: a second model of the scene, ticked with the same steps under the list's old word
//     (kinds.ts, SPARKS_LIE.onTop: the order of main before the cure), lists sparks and such bursts OVER him,
//     and of those up the screen from him: so the clauses above are held by the word and not by a list that
//     puts every mark first.
// PRINTED AND NOT JUDGED: the counts under each word, by kind; the bursts that are a keg's or a line's.
// NOT HELD: the order of a spark against the body it struck and against the other bodies (the owner's tests
// hold it on the made scene; the list's item says no body); anything painted; a page; a window of the game
// (the view is the fixture's square); a place between two ticks other than the tick itself; any other seed.
// No number of the game is typed: the kinds and the words are the scene's own names, the seed is the bed's,
// and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { SPARKS_LIE, isKnight } from '../../../src/scenes/level/kinds';
import type { SparksLie } from '../../../src/scenes/level/kinds';
import { isKegLook } from '../../../src/scenes/level/kegs';
import { SceneModel } from '../../../src/scenes/level/model';
import { READ_MS, RIDE_MS, SEEDS, START, TEN_MINUTES, clockOf, planRiderStart, rideTenMinutes } from './new-save-ride';
import type { NewSaveRide } from './new-save-ride';

/** The row of the list measured here. */
const ROW = 'O2677';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The place a picture is asked at: the tick itself. */
const AT_THE_TICK = 0;
/** The seed of the ride: the bed's second. */
const SEED = SEEDS[ONE]!;

/** What the lists of a ride held of one sort of mark. */
interface Seen { under: number; over: number; upScreenUnder: number; upScreenOver: number; first: number | null }
const nothing = (): Seen => ({ under: NONE, over: NONE, upScreenUnder: NONE, upScreenOver: NONE, first: null });
/** The sorts of mark read: a spark; a burst of a foe's death; a burst that is a keg's; a burst that says a line. */
type Sort = 'spark' | 'burst' | 'kegBurst' | 'lineBurst';
type Counts = Record<Sort, Seen>;
const counts = (): Counts => ({ spark: nothing(), burst: nothing(), kegBurst: nothing(), lineBurst: nothing() });

interface Met {
  ride: NewSaveRide;
  ticks: number;
  noKnight: number;
  /** Under the word the scene rides with, and under the old word (the red control). */
  now: Counts;
  old: Counts;
  word: SparksLie;
}

/** Read one list into the counts. False where no knight is listed. */
function read(model: SceneModel, state: Parameters<SceneModel['list']>[0], into: Counts): boolean {
  const list = model.list(state, AT_THE_TICK);
  const knight = list.findIndex(isKnight);
  if (knight < NONE) return false;
  const height = list[knight]!.y;
  list.forEach((it, i) => {
    if (it.kind !== 'spark' && it.kind !== 'burst') return;
    const sort: Sort = it.kind === 'spark' ? 'spark' : isKegLook(String(it.look)) ? 'kegBurst' : it.state !== undefined ? 'lineBurst' : 'burst';
    const seen = into[sort];
    if (seen.first === null) seen.first = state.clock.tick;
    const up = it.y < height;
    if (i < knight) { seen.under += ONE; if (up) seen.upScreenUnder += ONE; } else { seen.over += ONE; if (up) seen.upScreenOver += ONE; }
  });
  return true;
}

function ride(): Met {
  const model = new SceneModel();
  const before = new SceneModel();
  before.sparksLie = SPARKS_LIE.onTop;
  const met: Met = { ride: null as unknown as NewSaveRide, ticks: NONE, noKnight: NONE, now: counts(), old: counts(), word: model.sparksLie };
  met.ride = rideTenMinutes(SEED, (state, events, worldTick) => {
    if (!worldTick) return;
    model.tick(state, events);
    before.tick(state, events);
    met.ticks += ONE;
    if (!read(model, state, met.now)) met.noKnight += ONE;
    read(before, state, met.old);
  });
  return met;
}

const line = (name: string, s: Seen): string => `  ${name}: listed under him ${s.under} (up the screen from him ${s.upScreenUnder}), over him ${s.over} (up the screen ${s.upScreenOver}); first on the world's tick ${String(s.first)}${s.first === null ? '' : ` (${clockOf(s.first)})`}`;

describe(`a foe's spark and the burst of its death are listed under the knight on the real loop of a new save's first ride (row ${ROW})`, () => {
  let met: Met;
  beforeAll(() => {
    met = ride();
    console.log([
      `A new save's first Ride, seed ${SEED}: left on the world's tick ${met.ride.tick} (${clockOf(met.ride.tick)}), the run's end ${String(met.ride.end)}, the knight's health ${met.ride.hp} of ${met.ride.maxHp}; lists read ${met.ticks}, without a knight ${met.noKnight}.`,
      `UNDER THE SCENE'S OWN WORD "${met.word}":`,
      line('a spark', met.now.spark), line('a burst of a foe\'s death', met.now.burst), line('a keg\'s burst (not of the row)', met.now.kegBurst), line('a line\'s burst (not of the row)', met.now.lineBurst),
      `UNDER THE OLD WORD "${SPARKS_LIE.onTop}" (the red control):`,
      line('a spark', met.old.spark), line('a burst of a foe\'s death', met.old.burst), line('a keg\'s burst', met.old.kegBurst), line('a line\'s burst', met.old.lineBurst),
    ].join('\n'));
  }, RIDE_MS);

  it('the rider is the plan\'s own and the save a new one; he lives to the ten minutes and the knight is in every list', () => {
    expect(planRiderStart()).toEqual(START);
    expect(START.firstRun).toBe(true);
    expect(START.keptAlive).toBeUndefined();
    expect(met.ride.end).toBeNull();
    expect(met.ride.tick).toBe(TEN_MINUTES);
    expect(met.ticks).toBe(TEN_MINUTES);
    expect(met.noKnight).toBe(NONE);
  }, READ_MS);

  it('the scene rides with the word of the cure: a spark and a burst with their body', () => {
    expect(met.word).toBe(SPARKS_LIE.withBody);
  }, READ_MS);

  it('a first ride meets a foe\'s spark inside the ten minutes, and one up the screen from him; every spark is listed under him', () => {
    expect(met.now.spark.first).not.toBeNull();
    expect(met.now.spark.first!).toBeLessThan(TEN_MINUTES);
    expect(met.now.spark.upScreenUnder).toBeGreaterThan(NONE);
    expect(met.now.spark.over).toBe(NONE);
  }, READ_MS);

  it('a first ride meets the burst of a foe\'s death inside the ten minutes, and one up the screen from him; every such burst is listed under him', () => {
    expect(met.now.burst.first).not.toBeNull();
    expect(met.now.burst.first!).toBeLessThan(TEN_MINUTES);
    expect(met.now.burst.upScreenUnder).toBeGreaterThan(NONE);
    expect(met.now.burst.over).toBe(NONE);
  }, READ_MS);

  it('THE RED CONTROL: under the list\'s old word the same ride lists sparks and bursts of foes up the screen from him over him', () => {
    expect(met.old.spark.upScreenOver).toBeGreaterThan(NONE);
    expect(met.old.burst.upScreenOver).toBeGreaterThan(NONE);
    // The same marks, in another place of the list: the two models were ticked with the same steps.
    expect(met.old.spark.under + met.old.spark.over).toBe(met.now.spark.under + met.now.spark.over);
    expect(met.old.burst.under + met.old.burst.over).toBe(met.now.burst.under + met.now.burst.over);
  }, READ_MS);
});
