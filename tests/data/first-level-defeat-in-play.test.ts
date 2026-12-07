// A DEFEAT ON THE FIRST LEVEL, MEASURED IN PLAY against the data's settings.
//
// tests/data/first-level-end-in-play.test.ts rides the first level to a clear with a knight kept alive.
// This test rides it with a knight who can fall, as a new player's can, and asks of the gold a defeat banks
// whether the whole game pays it as the plan says (game-plan/BALANCE.md l.404, "Defeat": "keeps 75% of the
// run's gold (whole gold, rounded down, as the exact rules' G3 says), plus the quarters survived, plus 10",
// `gold_kept_on_death`, `defeat_floor`; game-plan/GAME-PLAN-exact-rules.md l.97, G3, and its table l.110:
// "Death share of collected gold, earned quarters and `defeat_floor`"):
//   the run ends as a death, once, and what the end says it banked is what the run's gold says;
//   the gold banked is the share `gold_kept_on_death` of the gold collected, rounded down to whole gold,
//     and `quarter_bonus` for each quarter mark he reached, and `defeat_floor`, each times what gold is
//     multiplied by on this land (`land_gold_step`);
//   the gold collected is the sum of the lines earned in play; the line `defeat_floor` is its setting; no
//     line of a clear is paid (`clear_bonus`, `first_clear_bonus`), and no chest left closed pays (G3: "A
//     non-Victory exit does not pull in loose gold or unopened chests");
//   he is not asked to rise: the game's first start has bought no revive (G1, l.93: the prompt is shown
//     "If a charge remains").
//
// THE BED: the game's own first start (`firstRideStart`), NOT kept alive, the real modules. He rides a
// circle, the test's own steer and no rider of the game's judging, and his weapons cut what comes to him;
// an overlay is answered as the test bed's rider does (tests/sim/integration/bed.ts, EveryTickRider). A few
// seeds, the test's own: one at least has gold in hand when it falls, so that the share is asked of gold.
//
// NOT held here, MEASURED on Dec 7, 2026 and printed by the test: when he falls (30 to 99 s of the level on
// seeds 1 to 4) and how much he had (0 to 6 gold). No one of these knights reached the first quarter mark,
// so the quarters' part is asked with none earned; tests/sim/field/settle.test.ts asks it of the field alone
// with a mark earned. How long a player who steers well lasts is the riders' table's, not this test's.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { quarterBonusMarksS, settingNumber } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import type { EndRoute, Gold, RunEnd, RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seeds ridden: the test's own, no number of the game. */
const SEEDS = [1, 2, 3, 4];
/** The seconds of one round of his circle: the test's own, no number of the game. */
const ROUND_S = 6;
/** The contract's word for a run a fall ended (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const FELL: EndRoute = 'death';

interface Ride { seed: number; events: SimEvent[]; end: RunEnd | null; gold: Gold; wave: number; earned: Record<string, number> }

describe('a defeat on the first level banks what the plan says, in play', () => {
  const data = buildData();
  const start = firstRideStart(data) as RunStart;
  const level = data.level(start.level);

  let kept: Ride[] | null = null;
  function rides(): Ride[] {
    if (kept) return kept;
    kept = SEEDS.map((seed) => {
      const sim = createSim(start, seed, 'computer', buildModules());
      const state = sim.state;
      const answers = new EveryTickRider(seed);
      const events: SimEvent[] = [];
      // The lines as they stood on the last step before the end: what he earned in play, before the settlement.
      let earned: Record<string, number> = {};
      // The cap: a knight who never falls clears the level, and the steps never outrun its length threefold.
      const cap = ticksOf(level.lengthS) * 3;
      for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
        earned = { ...state.gold.lines };
        const turn = (state.clock.tick / ticksOf(ROUND_S)) * 2 * Math.PI;
        const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: Math.cos(turn), y: Math.sin(turn) }]);
        for (const e of report.events) events.push(e);
      }
      return { seed, events, end: state.run.end, gold: state.gold, wave: state.clock.wave, earned };
    });
    return kept;
  }

  it('starts with no revive bought, and one knight at least falls with gold in hand', () => {
    expect(start.purchases.revive).toBe(false);
    expect(start.keptAlive ?? false).toBe(false);
    const all = rides();
    console.log(`first level, a knight who circles and can fall: ${all.map((r) => `seed ${r.seed}: ${r.end?.route} at ${(r.wave / ticksOf(1)).toFixed(1)} s, ${Math.floor(r.gold.collected)} gold collected, ${r.gold.banked} banked`).join('; ')}`);
    const fell = all.filter((r) => r.end?.route === FELL);
    expect(fell.length).toBeGreaterThan(0);
    // The share is asked of gold: a knight whose whole gold the share makes less.
    const share = settingNumber('gold_kept_on_death');
    expect(fell.some((r) => Math.floor(r.gold.collected * share) < Math.floor(r.gold.collected))).toBe(true);
  }, RUNS_THE_LOOP_MS);

  it('banks the death share of the gold collected, the quarters reached and defeat_floor', () => {
    const land = 1 + settingNumber('land_gold_step') * (level.land - 1);
    const marks = quarterBonusMarksS(level.lengthS).map((s) => ticksOf(s));
    for (const r of rides().filter((x) => x.end?.route === FELL)) {
      const reached = marks.filter((m) => m <= r.wave).length;
      expect(r.gold.quarters, `seed ${r.seed}`).toBe(reached);
      expect(r.events.filter((e) => e.type === 'quarterReached').length, `seed ${r.seed}`).toBe(reached);
      const banked = Math.floor(r.gold.collected * settingNumber('gold_kept_on_death'))
        + Math.floor(reached * settingNumber('quarter_bonus') * land)
        + Math.floor(settingNumber('defeat_floor') * land);
      expect(r.gold.banked, `seed ${r.seed}`).toBe(banked);
      expect(r.end!.bankedGold, `seed ${r.seed}`).toBe(banked);
      const ended = r.events.filter((e): e is Extract<SimEvent, { type: 'runEnded' }> => e.type === 'runEnded');
      expect(ended.length, `seed ${r.seed}`).toBe(1);
      expect(ended[0]!.route, `seed ${r.seed}`).toBe(FELL);
      expect(ended[0]!.bankedGold, `seed ${r.seed}`).toBe(banked);
    }
  }, RUNS_THE_LOOP_MS);

  it('keeps the lines earned in play, adds defeat_floor, and pays no line of a clear and no chest left closed', () => {
    const land = 1 + settingNumber('land_gold_step') * (level.land - 1);
    for (const r of rides().filter((x) => x.end?.route === FELL)) {
      const inPlay = Object.values(r.earned).reduce((a, b) => a + b, 0);
      expect(r.gold.collected, `seed ${r.seed}`).toBeCloseTo(inPlay, 9);
      for (const [line, amount] of Object.entries(r.earned)) expect(r.gold.lines[line], `seed ${r.seed} ${line}`).toBe(amount);
      expect(r.gold.lines['defeat_floor'], `seed ${r.seed}`).toBe(Math.floor(settingNumber('defeat_floor') * land));
      expect(r.gold.lines['clear_bonus'], `seed ${r.seed}`).toBeUndefined();
      expect(r.gold.lines['first_clear_bonus'], `seed ${r.seed}`).toBeUndefined();
      expect(r.gold.lines['chest_gold_at_end'], `seed ${r.seed}`).toBeUndefined();
      expect(r.gold.chestGoldAtEnd, `seed ${r.seed}`).toBe(0);
    }
  }, RUNS_THE_LOOP_MS);

  it('asks no knight to rise who has no charge', () => {
    for (const r of rides()) {
      expect(r.events.filter((e) => e.type === 'revivePrompt' || e.type === 'revived').length, `seed ${r.seed}`).toBe(0);
    }
  }, RUNS_THE_LOOP_MS);
});
