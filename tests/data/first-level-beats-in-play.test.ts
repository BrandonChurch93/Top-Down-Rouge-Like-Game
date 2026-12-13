// THE FIRST LEVEL'S BEATS, MEASURED IN PLAY against the data's own views and settings.
//
// What a player meets in the first five minutes of the game is laid by the plan as times and counts, and the
// data hands each to the rules as a view or a setting. The owners' tests hold each rule in its own module.
// This test asks the whole game, from the start the game itself gives a new player, whether the beats come
// where the data says:
//   the elites of the level (`elite_times_s`, game-plan/BALANCE.md l.927; the view `eliteTimesS`): each one
//     due before the level's first fight arrives on the tick of its time, and no other does;
//   the quarter marks (`quarter_bonus_marks`; the view `quarterBonusMarksS`): each one before the first fight
//     is reached on the tick of its time;
//   the first chest (`first_chest_rank_count`, game-plan/BALANCE.md l.1055: "The first chest opened in the
//     player's first run ever gives this many items instead of its roll"): it holds that count, and no chest
//     is dropped before the first elite has come (game-plan/GAME-PLAN-systems.md l.286: "that chest comes at
//     about two minutes if the elite is killed");
//   the events (`ev_<kind>_first_s`, `ev_min_gap_s`, `ev_boss_clear_s`, game-plan/BALANCE.md l.323 to l.330:
//     "No two events within 20 s of each other", "No event in the 20 s before a boss warning"): an event of a
//     kind does not start before that kind's first time, no two start nearer than the gap, none starts
//     inside the clear time before the warning;
//   the first fight (`boss_times_s`, by the level's own list of the data, `data.level(id).fights`): its
//     warning is sent on the tick of its time and names its card;
//   the first card: it is opened before the first elite comes (game-plan/GAME-PLAN-systems.md l.580: "The
//     first card comes at about 11 seconds ... the first chest ... at about two minutes").
//
// THE BED: the game's own first start (`firstRideStart`), kept alive (CONTRACT 3, RunStart.keptAlive: a test
// rider's start, so that the ride goes on), the real modules. The knight stands and his starting weapon
// cuts what comes to him; he gives no steer but one: while a chest lies closed on the ground he rides
// straight at it (tests/data/step-to-chest.ts; row O969: a chase ends at touch, so a felled elite's chest
// lies a body's radius off a knight who stands, and the clause of the first chest needs it opened). Where
// a hand or a chest opens he answers as the test bed's rider does (tests/sim/integration/bed.ts,
// EveryTickRider), since an overlay left open stops the world. The ride ends on the tick the first fight's
// warning is sent.
//
// NOT held here: the plan's target for the first card, "8 to 17 s" (prose of game-plan/BALANCE.md l.59, of
// which the data has no view; a knight who stands met it at 7.8 s to 9.0 s on seeds 1 to 3, a scratch ride
// of Dec 7, 2026): the time is printed, not asked. A knight who steers. Anything after the warning. The
// gold runner: none runs on the first five levels of a land (kit/addenda/004, rule 4). The seeds are the
// test's own, no number of the game. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { eliteTimesS, quarterBonusMarksS, settingNumber, settings } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import type { RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';
import { standOrStepToChest } from './step-to-chest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seeds ridden: the test's own, no number of the game. */
const SEEDS = [1, 2] as const;

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
const of = <T extends SimEvent['type']>(events: readonly SimEvent[], type: T): Of<T>[] => events.filter((e): e is Of<T> => e.type === type);

const S = settings as unknown as Record<string, { value: unknown } | undefined>;

describe('the first level\'s beats come where the data says, in play', () => {
  const data = buildData();
  const start = { ...firstRideStart(data), keptAlive: true } as RunStart;
  const level = data.level(start.level);
  const [firstFight] = level.fights;
  const tickOfS = (s: number): number => ticksOf(s);

  /** One ride a seed, kept: every event up to the tick the first fight's warning is sent. */
  const rides = new Map<number, SimEvent[]>();
  function ride(seed: number): SimEvent[] {
    const kept = rides.get(seed);
    if (kept) return kept;
    if (!firstFight) throw new Error('The level the game starts in names no fight');
    const sim = createSim(start, seed, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(seed);
    const events: SimEvent[] = [];
    // The cap: an overlay's own steps move no clock, so the steps may outrun the ticks, and never threefold.
    const cap = tickOfS(firstFight.atS) * 3;
    let warned = false;
    for (let steps = 0; state.run.end === null && !warned && steps < cap; steps += 1) {
      const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [standOrStepToChest(state)]);
      for (const e of report.events) {
        events.push(e);
        if (e.type === 'bossWarning') warned = true;
      }
    }
    rides.set(seed, events);
    return events;
  }

  it('finds a first fight, an elite before it and a quarter mark before it in the level the game starts in', () => {
    expect(firstFight).toBeDefined();
    expect(eliteTimesS(level.level).filter((s) => s < firstFight!.atS).length).toBeGreaterThan(0);
    expect(quarterBonusMarksS(level.lengthS).filter((s) => s < firstFight!.atS).length).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const seed of SEEDS) {
    it(`seed ${seed}: the first fight's warning is sent on the tick of its time and names its card`, () => {
      const warnings = of(ride(seed), 'bossWarning');
      expect(warnings.length).toBe(1);
      const [warning] = warnings;
      expect(warning!.tick).toBe(tickOfS(firstFight!.atS));
      expect(warning!.card).toBe(firstFight!.card);
      expect(warning!.fight).toBe(level.fights.indexOf(firstFight!));
    }, RUNS_THE_LOOP_MS);

    it(`seed ${seed}: each elite due before the first fight arrives on the tick of its time, and no other`, () => {
      const due = eliteTimesS(level.level).filter((s) => s < firstFight!.atS);
      expect(of(ride(seed), 'eliteArrived').map((e) => e.tick)).toEqual(due.map(tickOfS));
    }, RUNS_THE_LOOP_MS);

    it(`seed ${seed}: each quarter mark before the first fight is reached on the tick of its time`, () => {
      const due = quarterBonusMarksS(level.lengthS).filter((s) => s < firstFight!.atS);
      const reached = of(ride(seed), 'quarterReached').filter((e) => e.tick < tickOfS(firstFight!.atS));
      expect(reached.map((e) => e.tick)).toEqual(due.map(tickOfS));
    }, RUNS_THE_LOOP_MS);

    it(`seed ${seed}: the first card is opened before the first elite, and the first chest after him holds first_chest_rank_count`, () => {
      const events = ride(seed);
      const [elite] = of(events, 'eliteArrived');
      const [hand] = of(events, 'handOpened');
      const [dropped] = of(events, 'chestDropped');
      const [opened] = of(events, 'chestOpened');
      expect(elite).toBeDefined();
      expect(hand).toBeDefined();
      expect(dropped).toBeDefined();
      expect(opened).toBeDefined();
      const s = (tick: number): string => (tick / tickOfS(1)).toFixed(1);
      console.log(`first level, seed ${seed}: the first card at ${s(hand!.tick)} s, the first elite at ${s(elite!.tick)} s, the first chest dropped at ${s(dropped!.tick)} s and opened at ${s(opened!.tick)} s with ${opened!.count}`);
      expect(hand!.tick).toBeLessThan(elite!.tick);
      expect(dropped!.tick).toBeGreaterThan(elite!.tick);
      expect(opened!.id).toBe(dropped!.id);
      expect(opened!.count).toBe(settingNumber('first_chest_rank_count'));
    }, RUNS_THE_LOOP_MS);

    it(`seed ${seed}: no event starts before its kind's first time, nearer another than ev_min_gap_s, or inside ev_boss_clear_s before the warning`, () => {
      const events = ride(seed);
      const started = of(events, 'eventStarted');
      const [warning] = of(events, 'bossWarning');
      expect(warning).toBeDefined();
      const before = started.filter((e) => e.tick < warning!.tick);
      let asked = 0;
      const firstOf = new Map<string, number>();
      for (const e of before) if (!firstOf.has(e.kind)) firstOf.set(e.kind, e.tick);
      for (const [kind, tick] of firstOf) {
        // The kind's own first time, by the setting named after it; a kind the plan gives no such time is not asked.
        const first = S[`ev_${kind}_first_s`]?.value;
        if (typeof first !== 'number') continue;
        asked += 1;
        expect(tick, kind).toBeGreaterThanOrEqual(tickOfS(first));
      }
      console.log(`first level, seed ${seed}: events before the warning: ${before.map((e) => `${e.kind} at ${(e.tick / tickOfS(1)).toFixed(1)} s`).join(', ')}`);
      expect(asked).toBeGreaterThan(0);
      const gap = tickOfS(settingNumber('ev_min_gap_s'));
      for (let i = 1; i < before.length; i += 1) expect(before[i]!.tick - before[i - 1]!.tick, `${before[i - 1]!.kind} then ${before[i]!.kind}`).toBeGreaterThanOrEqual(gap);
      const clear = tickOfS(settingNumber('ev_boss_clear_s'));
      for (const e of before) expect(warning!.tick - e.tick, e.kind).toBeGreaterThanOrEqual(clear);
    }, RUNS_THE_LOOP_MS);
  }
});
