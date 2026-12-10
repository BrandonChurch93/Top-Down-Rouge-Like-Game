// THE GOLD RUNNER'S FIRST COMING, MEASURED IN PLAY against the data's own view.
//
// The plan gives the gold runner his times (game-plan/BALANCE.md l.328: "Gold runner (Plunderer or loot
// runner) | 2:15 and 8:00 in 10 minute levels; 3:00, 8:30 and 11:15 in the lord level",
// `ev_gold_runner_times_s`; the view `goldRunnerTimesS`), and kit/addenda/004-the-model-corrected.md, rule
// 4, says where he runs: "It is the land's Plunderer ... from level 6 on. No gold runner runs on levels 1 to
// 5 of those lands". The level is found by the game's own reading of the roster (src/sim/director/
// plan-of-level.ts, goldLessonLevel: the level on which the roster first meets him), not typed. This test
// rides that level of the game's first land to a little past his first time and asks:
//   the game's first level has no gold runner, and the level before his has none; his level has one;
//   his event is said once in the span ridden, with the wave clock on his first time or after it, and no
//     later than that time and `ev_min_gap_s` (l.330: "No two events within 20 s of each other"; the
//     director's pick of that line, src/sim/director/index.ts l.1100: "a due event waits, and starts on the
//     first tick both hold");
//   it is no nearer the event before it than `ev_min_gap_s`;
//   the level's gold runner is sent once in the span, on the tick the event is said.
//
// THE BED: the game's own first start laid on that level, kept alive (CONTRACT 3, RunStart.keptAlive), the
// real modules, a knight who gives no steer, an overlay answered as the test bed's rider does
// (tests/sim/integration/bed.ts, EveryTickRider). One seed, the test's own.
//
// MEASURED on Dec 7, 2026 and printed by the test: he comes with the wave clock on 140.0 s, not on the
// plan's 2:15 (135 s): the plan's own stampede comes at 2:00 (l.325), fifteen seconds before, and the gap is
// twenty. NOT held here, MEASURED by a scratch ride of the whole level (removed): his second coming is at
// 500.0 s, not 8:00 (480 s), where the stampede of 2:00 and every 90 s falls due on the same tick and goes
// first. A knight who stands catches neither (no line `purse`). Whether he escapes after
// `gold_runner_escape_s` is his owner's tests'. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { goldRunnerTimesS, settingNumber } from '../../src/data/index';
import { buildData, firstRideStart, levelId } from '../../src/sim/contract/index';
import type { RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { GOLD_EVENT } from '../../src/sim/director/index';
import { goldLessonLevel, goldRunner } from '../../src/sim/director/plan-of-level';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seed ridden: the test's own, no number of the game. */
const SEED = 1;

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
interface Stamped<E extends SimEvent = SimEvent> { e: E; wave: number }
const of = <T extends SimEvent['type']>(events: readonly Stamped[], type: T): Stamped<Of<T>>[] =>
  events.filter((s): s is Stamped<Of<T>> => s.e.type === type);

describe('the gold runner first comes where the data says, in play', () => {
  const data = buildData();
  const home = data.level(firstRideStart(data).level);
  const lesson = goldLessonLevel(data, home.landCode);
  const seconds = (ticks: number): string => (ticks / ticksOf(1)).toFixed(1);

  it('runs on no level before the one the roster first meets him on, and on that one', () => {
    expect(lesson).not.toBeNull();
    expect(lesson!).toBeGreaterThan(home.level);
    expect(goldRunner(data, home)).toBeNull();
    expect(goldRunner(data, data.level(levelId({ land: home.land, level: lesson! - 1 })))).toBeNull();
    expect(goldRunner(data, data.level(levelId({ land: home.land, level: lesson! })))).not.toBeNull();
  }, RUNS_THE_LOOP_MS);

  it('comes once, with the wave clock on his first time or within ev_min_gap_s after it, no nearer the event before, and is the level\'s gold runner', () => {
    const start = { ...firstRideStart(data), level: levelId({ land: home.land, level: lesson! }), keptAlive: true } as RunStart;
    const level = data.level(start.level);
    const runner = goldRunner(data, level)!;
    const times = goldRunnerTimesS(level.lengthS);
    expect(times.length).toBeGreaterThan(0);
    const first = ticksOf(times[0]!);
    const gap = ticksOf(settingNumber('ev_min_gap_s'));
    // No fight's warning stands before the end of the span ridden: the wave clock is the world's all through.
    expect(Math.min(...level.fights.map((f) => ticksOf(f.atS)))).toBeGreaterThan(first + gap);

    const sim = createSim(start, SEED, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(SEED);
    const events: Stamped[] = [];
    // The span: to his first time and the gap, and one second more; the cap is for the overlays, which move no wave clock.
    const until = first + gap + ticksOf(1);
    for (let steps = 0; state.run.end === null && state.clock.wave < until && steps < until * 3; steps += 1) {
      const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
      for (const e of report.events) events.push({ e, wave: state.clock.wave });
    }
    expect(state.run.end).toBeNull();

    const started = of(events, 'eventStarted');
    const gold = started.filter((s) => s.e.kind === GOLD_EVENT);
    console.log(`level ${level.level}, seed ${SEED}: events to ${seconds(until)} s (wave clock): ${started.map((s) => `${s.e.kind} ${seconds(s.wave)}`).join(', ')}; the plan's first time of the gold runner (${runner.name}) is ${times[0]} s`);
    expect(gold.length).toBe(1);
    const came = gold[0]!;
    expect(came.wave).toBeGreaterThanOrEqual(first);
    expect(came.wave).toBeLessThanOrEqual(first + gap);
    const before = started.filter((s) => s.e.tick < came.e.tick).at(-1);
    if (before) expect(came.e.tick - before.e.tick).toBeGreaterThanOrEqual(gap);
    // Where an event stood inside the gap before his time he waits it out and no longer; where none did he is on time.
    const held = before && first - before.wave < gap ? before.wave + gap : first;
    expect(came.wave).toBe(held);
    // The one gold runner sent in the span is sent on that tick (ordinary bodies of the wave can come beside him).
    const sent = of(events, 'enemySpawned').filter((s) => s.e.body === runner.id);
    expect(sent.map((s) => s.e.tick)).toEqual([came.e.tick]);
  }, RUNS_THE_LOOP_MS);
});
