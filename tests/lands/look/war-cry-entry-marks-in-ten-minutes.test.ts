// THE GIANT BOAR RAIDER'S WAR CRY AND ITS ENTRY MARKS ARE MET INSIDE THE FIRST TEN MINUTES OF A NEW SAVE'S
// FIRST RIDE: A MEASURE AND NO LOOK (row O440 of work/OWED.md, one of the two open rows whose place in the
// first ten minutes of level 1 stood UNKNOWN; the keeper's mail of Dec 10, 2026, 8:08 PM MT: "does a new
// save's first ride of Level 1 bring that War Cry inside its first ten minutes, read from the real loop,
// every figure by name from src/data?").
//
// THE ROW'S THING: "the scene lays a boss's entry marks as `warning` items of the look `entry`", first met in
// "the Giant Boar Raider's War Cry" on the first level of the first land.
// THE RIDE, THE RIDER THAT LIVES AND THE TEN MINUTES: new-save-ride.ts beside this file, with their PICKs: the
// plan's rider of no upgrades, not kept alive, on the start of a first Ride of a new save; ten minutes are the
// first level's own length in the data, on the world's tick.
// Held, one clause a test, on each seed:
//   the rider is the plan's own and the save a new one: his start is the fixture's start of a first Ride;
//   the data: the first level sends the giant the row names, as a giant, inside its own length;
//   the rider lives: no end of the run inside the ten minutes;
//   the War Cry is met: inside the ten minutes the fight of that giant tells a call with entry marks (the
//     contract's word BossFight.entryMarks, read with entryMarksOf), on a step of the giant's own wind-up;
//   the scene lays them as the row says: on every tick of the world the word stands, the scene's model lists
//     one `warning` item of the look `entry` a point of the word, first in the tell and then live.
// NOT HELD: the paint (src/world/marks/paint.ts is not run: no picture is made here, so that the mark is
// DRAWN without a throw is not said by this file); a page; a window of the game; a player's own clock over
// his hands; any other seed.
// No number of the game is typed: the level, its fights and its length are the data's; the giant is found in
// the level's own row by the name the row of the list gives it; every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { ENTRY_MARK_LOOK, WARNING_ENTRY } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { entryMarksOf, ticksOf } from '../../../src/sim/index';
import { READ_MS, RIDE_MS, SEEDS, START, TEN_MINUTES, clockOf, level, planRiderStart, rideTenMinutes, when } from './new-save-ride';
import type { NewSaveRide } from './new-save-ride';

/** The row of the list measured here. */
const ROW = 'O440';
/** The giant, by the name the row gives it: found in the level's own row of the data by this word. */
const GIANT = 'Giant Boar Raider';
/** The boss module's word of a giant's call (src/sim/boss/index.ts, AttackName), as the scene reads it (src/scenes/level/model.ts, wallMarks). */
const CALL = 'warcry';
/** The scene's kind of a mark on the ground before a strike (src/scenes/level/kinds.ts, ITEM_KINDS). */
const WARNING = 'warning';
/** The two forms of a mark, in the order a call goes through them. */
const FORMS = ['tell', 'live'] as const;
/** Counts of the test, no number of the game. */
const NONE = 0;

/** What a ride met of the call. */
interface Met {
  ride: NewSaveRide;
  /** The first step the fight told entry marks: the clocks, the fight's card, its call's word, the giant's act, the points. */
  first: { tick: number; gate: number; card: string; call: string; act: string; state: string; points: number; hp: number } | null;
  /** The ticks of the world on which the word stood, and on how many of them the scene listed one mark a point. */
  ticks: number;
  listed: number;
  /** The forms the scene's marks went through, in the order they were first seen, and the looks they bore. */
  forms: string[];
  looks: string[];
  /** The tick the giant's warning began and the tick it fell, where the ride met them. */
  warned: number | null;
  killed: number | null;
}

function ride(seed: number): Met {
  const met: Met = { ride: null as unknown as NewSaveRide, first: null, ticks: NONE, listed: NONE, forms: [], looks: [], warned: null, killed: null };
  let model: SceneModel | null = null;
  met.ride = rideTenMinutes(seed, (state, events, worldTick) => {
    for (const e of events) {
      if (e.type === 'bossWarning' && e.card === GIANT && met.warned === null) met.warned = state.clock.tick;
      if (e.type === 'bossKilled' && e.card === GIANT && met.killed === null) met.killed = state.clock.tick;
    }
    const fight = state.boss;
    const told = entryMarksOf(fight);
    if (fight === null || told === null || fight.card !== GIANT || !worldTick) return;
    if (met.first === null) {
      const body = state.enemies.find((e) => e.id === fight.enemyId);
      met.first = { tick: state.clock.tick, gate: state.run.gateTick, card: fight.card, call: String(fight.own['attack']), act: String(body?.act?.card), state: String(body?.act?.state), points: told.marks.length, hp: state.rider.hp };
      // The scene's model from the call's first tick on: what it lists of a call it reads from the state's own word.
      model = new SceneModel();
    }
    model!.tick(state, events);
    const marks = model!.list(state, NONE).filter((it) => it.kind === WARNING && it.look === ENTRY_MARK_LOOK);
    met.ticks += 1;
    if (marks.length === told.marks.length) met.listed += 1;
    for (const it of marks) {
      if (!met.forms.includes(String(it.form))) met.forms.push(String(it.form));
      if (!met.looks.includes(String(it.look))) met.looks.push(String(it.look));
    }
  });
  return met;
}

describe(`the Giant Boar Raider's War Cry and its entry marks inside the first ten minutes of a new save's first ride (row ${ROW})`, () => {
  it('the rider is the plan\'s own and the save a new one: the plan\'s rider of no upgrades starts the first level with the very start of a first Ride on a new save, not kept alive', () => {
    expect(planRiderStart()).toEqual(START);
    expect(START.firstRun).toBe(true);
    expect(START.keptAlive).toBeUndefined();
    expect(START.permanentRanks).toEqual({});
  }, READ_MS);

  it('the data: the first level of the first land sends the giant the row names, as a giant, inside its own length', () => {
    const rows = level.fights.filter((f) => f.row.cardName === GIANT);
    expect(rows.length).toBeGreaterThan(NONE);
    const first = rows[NONE]!;
    expect(first.row.giantOf, 'the row is a giant\'s').toBeDefined();
    expect(first.atS).toBeLessThan(level.lengthS);
    console.log(`ROW ${ROW}, THE DATA: ${START.level} is ${clockOf(TEN_MINUTES)} long; its fights: ${level.fights.map((f) => `${f.row.raw} (${f.row.cardName})`).join('; ')}; the ${GIANT} is due at ${clockOf(ticksOf(first.atS))} of the wave clock.`);
  }, READ_MS);

  describe.each(SEEDS.map((seed) => ({ seed })))('the ride of the seed $seed', ({ seed }) => {
    let met: Met;

    beforeAll(() => {
      met = ride(seed);
      const f = met.first;
      console.log(
        `ROW ${ROW}, MEASURED, seed ${seed}: the plan's rider of no upgrades on a new save, not kept alive, rode ${met.ride.steps} steps to ${when(met.ride)}; the run's end by then: ${met.ride.end ?? 'none, he rides on'}; his health ${met.ride.hp} of ${met.ride.maxHp}. ` +
        `The ${GIANT}: warned on the world's tick ${String(met.warned)}, killed on ${String(met.killed)}. ` +
        (f === null
          ? 'NO ENTRY MARKS of that giant were told inside the ten minutes.'
          : `ITS ENTRY MARKS FIRST TOLD on ${when(f)}: ${f.points} points, the fight's call "${f.call}", the giant's act "${f.act}" in the state "${f.state}", the knight's health ${f.hp}. The word stood ${met.ticks} ticks of the world; on ${met.listed} of them the scene's model listed one \`${WARNING}\` item of the look \`${met.looks.join(', ')}\` a point; forms in order: ${met.forms.join(', ')}.`),
      );
    }, RIDE_MS);

    it('the rider lives: no end of the run inside the ten minutes', () => {
      expect(met.ride.end).toBeNull();
      expect(met.ride.tick).toBe(TEN_MINUTES);
      expect(met.ride.hp).toBeGreaterThan(NONE);
    });

    it('the War Cry is met: inside the ten minutes the fight of that giant tells a call with entry marks, on a step of the giant\'s own wind-up', () => {
      expect(met.first, 'no entry marks told').not.toBeNull();
      const f = met.first!;
      expect(f.tick).toBeGreaterThan(NONE);
      expect(f.tick).toBeLessThan(TEN_MINUTES);
      expect(f.card).toBe(GIANT);
      expect(f.call).toBe(CALL);
      expect(f.state).toBe(FORMS[NONE]);
      expect(f.points).toBeGreaterThan(NONE);
      expect(met.warned).not.toBeNull();
      expect(f.tick).toBeGreaterThan(met.warned!);
    });

    it('the scene lays them as the row says: on every tick the word stands its model lists one `warning` item of the look `entry` a point, first in the tell and then live', () => {
      expect(ENTRY_MARK_LOOK).toBe(WARNING_ENTRY);
      expect(met.ticks).toBeGreaterThan(NONE);
      expect(met.listed).toBe(met.ticks);
      expect(met.looks).toEqual([WARNING_ENTRY]);
      expect(met.forms).toEqual([...FORMS]);
    });
  });
});
