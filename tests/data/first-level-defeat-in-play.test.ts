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
//     "If a charge remains");
//   his health to the hit he falls by (G1, l.93: "An unrevived final lethal hit goes to the death moment and
//     Defeat"; watched and asked by tests/data/knight-asked.ts, which says at its head what is asked of every
//     step): every hit takes what the plan's formula gives, his health moves by nothing but the hits and the
//     heals told, and a knight who falls falls by a hit, on the tick the run's end names, with his health at
//     nothing and not under it; no step of the ride comes after.
//
// THE SAME ON THE FIRST LEVEL OF THE LAND AFTER AND OF THE LAST LAND, where gold is worth more (game-plan/BALANCE.md l.412: "Every
// amount is multiplied by the land's gold factor `1 + 0.25 x (land - 1)` (`land_gold_step`)"; G3: "Apply the
// land and Gold gain multipliers at earning, not again at settlement"; l.412 again: "land 8 pays 2.75 times
// land 1"): the same four tests with each land's factor, and one more on every land: a coin, a pouch or a pile picked up is credited as its setting times
// the land's factor and the rider's Gold gain of that step.
//
// THE BED: the game's own first start (`firstRideStart`), NOT kept alive, the real modules; for another
// land, the same start laid on that land's level of the same number. The last land is the roster's last. He rides a
// circle, the test's own steer and no rider of the game's judging, and his weapons cut what comes to him;
// an overlay is answered as the test bed's rider does (tests/sim/integration/bed.ts, EveryTickRider). Two
// knights a seed: one tilts the stick whole (he comes 7.6 L from his start), one by a single step of the
// steer's grid, the least a steer can say (the game rides him at its least speed; 1.8 L from his start).
// A few seeds, the test's own: one knight at least has gold in hand when he falls, so that the share is
// asked of gold, and one at least of the first land has passed a quarter mark, so that the quarters' part
// is asked with a mark earned. That each knight rode is asked too.
//
// NOT held here, MEASURED on Dec 7, 2026 and printed by the test: when he falls (on seeds 1 to 4 of the
// first land's level: 102 to 177 s at full tilt, 31 to 99 s at the least) and how much he had (0 to 6 gold).
// In the last land no knight at full tilt had picked up gold when he fell, so the credit of a pickup there
// is asked of the slow knights alone. How long a player who steers well lasts is the riders' table's, not
// this test's.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { quarterBonusMarksS, rosters, settingNumber, settings } from '../../src/data/index';
import { STEER_GRID, buildData, firstRideStart, levelId } from '../../src/sim/contract/index';
import type { EndRoute, Gold, RunEnd, RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';
import { KnightWatch, askKnight, knightTold } from './knight-asked';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seeds ridden: the test's own, no number of the game. */
const SEEDS = [1, 2, 3, 4];
/** The seconds of one round of his circle: the test's own, no number of the game. */
const ROUND_S = 6;
/**
 * How far he tilts the stick, on the contract's grid of a steer (src/sim/contract/inputs.ts, STEER_GRID: a
 * steer holds whole numbers to STEER_GRID): the whole of it, and one step of it, the least a steer can say,
 * which the game rides at its least speed (`steer_min_speed_ratio`).
 */
const TILTS = [{ name: 'full tilt', grid: STEER_GRID }, { name: 'the least tilt', grid: 1 }] as const;
/** The contract's word for a run a fall ended (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const FELL: EndRoute = 'death';

/** An event with what gold was multiplied by on its step: the land's factor and the rider's Gold gain. */
interface Stamped { e: SimEvent; by: number }
interface Ride { seed: number; stamped: Stamped[]; events: SimEvent[]; end: RunEnd | null; gold: Gold; wave: number; earned: Record<string, number>; far: number; tilt: string; knight: KnightWatch }

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const data = buildData();
const home = data.level(firstRideStart(data).level);

// The game's first land, the land after it, and the last land of the rosters.
describe.each([home.land, home.land + 1, Math.max(...rosters.map((l) => l.number))])('a defeat on the first level of land %i banks what the plan says, in play', (landNo) => {
  const start = { ...firstRideStart(data), level: levelId({ land: landNo, level: home.level }) } as RunStart;
  const level = data.level(start.level);
  /** The land's gold factor (BALANCE.md l.412). */
  const land = 1 + settingNumber('land_gold_step') * (level.land - 1);

  let kept: Ride[] | null = null;
  function rides(): Ride[] {
    if (kept) return kept;
    kept = TILTS.flatMap((tilt) => SEEDS.map((seed) => {
      const sim = createSim(start, seed, 'computer', buildModules());
      const state = sim.state;
      const answers = new EveryTickRider(seed);
      const stamped: Stamped[] = [];
      // The lines as they stood on the last step before the end: what he earned in play, before the settlement.
      let earned: Record<string, number> = {};
      // The cap: a knight who never falls clears the level, and the steps never outrun its length threefold.
      const cap = ticksOf(level.lengthS) * 3;
      // The farthest he came from where he started, in L: that he rides is asked, not taken on trust.
      const from = { x: state.rider.pos.x, y: state.rider.pos.y };
      let far = 0;
      // The knight's own health, watched step by step (tests/data/knight-asked.ts).
      const knight = new KnightWatch(state);
      for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
        earned = { ...state.gold.lines };
        knight.before();
        const turn = (state.clock.tick / ticksOf(ROUND_S)) * 2 * Math.PI;
        const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: Math.round(Math.cos(turn) * tilt.grid), y: Math.round(Math.sin(turn) * tilt.grid) }]);
        knight.after(report.events);
        far = Math.max(far, Math.hypot(state.rider.pos.x - from.x, state.rider.pos.y - from.y));
        for (const e of report.events) stamped.push({ e, by: land * state.build.derived.goldMult });
      }
      return { seed, stamped, events: stamped.map((x) => x.e), end: state.run.end, gold: state.gold, wave: state.clock.wave, earned, far, tilt: tilt.name, knight };
    }));
    return kept;
  }

  it('starts with no revive bought, and one knight at least falls with gold in hand', () => {
    expect(level.land).toBe(landNo);
    expect(start.purchases.revive).toBe(false);
    expect(start.keptAlive ?? false).toBe(false);
    const all = rides();
    console.log(`first level of land ${level.land} (gold x ${land}), a knight who circles and can fall: ${all.map((r) => `${r.tilt}, seed ${r.seed}: ${r.end?.route} at ${(r.wave / ticksOf(1)).toFixed(1)} s, ${Math.floor(r.gold.collected)} gold collected, ${r.gold.banked} banked, ${r.far.toFixed(1)} L at the farthest from his start`).join('; ')}`);
    // He rides: a knight whose steer the game did not take stands where he started. One L is the test's own measure.
    for (const r of all) expect(r.far, `seed ${r.seed}`).toBeGreaterThan(1);
    const fell = all.filter((r) => r.end?.route === FELL);
    expect(fell.length).toBeGreaterThan(0);
    // The share is asked of gold: a knight whose whole gold the share makes less.
    const share = settingNumber('gold_kept_on_death');
    const less = fell.some((r) => Math.floor(r.gold.collected * share) < Math.floor(r.gold.collected));
    // Asked of the game's first land, where he lives long enough to pick gold up; a later land may fell him bare.
    if (level.land === home.land) expect(less).toBe(true);
  }, RUNS_THE_LOOP_MS);

  it('banks the death share of the gold collected, the quarters reached and defeat_floor', () => {
    const marks = quarterBonusMarksS(level.lengthS).map((s) => ticksOf(s));
    let withMark = 0;
    for (const r of rides().filter((x) => x.end?.route === FELL)) {
      const reached = marks.filter((m) => m <= r.wave).length;
      if (reached > 0) withMark += 1;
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
    // The quarters' part is asked with a mark earned on the game's first land; a later land may fell him before one.
    if (level.land === home.land) expect(withMark).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('keeps the lines earned in play, adds defeat_floor, and pays no line of a clear and no chest left closed', () => {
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

  it('credits a coin, a pouch or a pile picked up as its setting times the land\'s factor and his Gold gain', () => {
    let asked = 0;
    for (const r of rides()) {
      for (const { e, by } of r.stamped) {
        if (e.type !== 'pickupCollected') continue;
        // The pickup's kind is its gold line, by the plan's setting name; a kind with no such number is not asked.
        const raw = S[e.kind]?.value;
        if (typeof raw !== 'number' || r.earned[e.kind] === undefined && r.gold.lines[e.kind] === undefined) continue;
        asked += 1;
        expect(e.amount, `seed ${r.seed} ${e.kind}`).toBeCloseTo(raw * by, 9);
      }
    }
    // Asked of the game's first land; a later land may fell him before he picks anything up.
    if (level.land === home.land) expect(asked).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('moves his health by nothing but the hits and the heals it tells, and fells him by a hit, on the tick the end names, with his health at nothing', () => {
    let fell = 0;
    let hits = 0;
    for (const r of rides()) {
      // The account is asked by tests/data/knight-asked.ts (askKnight); this knight is not kept alive.
      const tally = askKnight(r.knight, false);
      hits += tally.hits;
      expect(tally.hits, `seed ${r.seed}, ${r.tilt}`).toBe(r.events.filter((e) => e.type === 'riderHit').length);
      const last = r.knight.steps[r.knight.steps.length - 1];
      if (r.end?.route !== FELL) {
        // A knight who did not fall stands over nothing to the end.
        expect(tally.least, `seed ${r.seed}, ${r.tilt}`).toBeGreaterThan(0);
        continue;
      }
      fell += 1;
      expect(last, `seed ${r.seed}, ${r.tilt}: no step touched his health`).toBeDefined();
      // He falls on the step that ends the run, by a hit, and stands at nothing: not under it.
      expect(last!.tick, `seed ${r.seed}, ${r.tilt}`).toBe(r.end.tick);
      expect(last!.hpAfter, `seed ${r.seed}, ${r.tilt}`).toBe(0);
      expect(last!.hpBefore, `seed ${r.seed}, ${r.tilt}`).toBeGreaterThan(0);
      expect(last!.told[last!.told.length - 1]?.kind, `seed ${r.seed}, ${r.tilt}: what the last step told last`).toBe('hit');
      // And at nothing on no step before it.
      for (const s of r.knight.steps.slice(0, -1)) expect(s.hpAfter, `seed ${r.seed}, ${r.tilt}, tick ${s.tick}`).toBeGreaterThan(0);
      if (r.seed === SEEDS[0]) console.log(`first level of land ${level.land}, ${r.tilt}, seed ${r.seed}: the knight: ${knightTold(tally)}`);
    }
    expect(fell).toBeGreaterThan(0);
    expect(hits).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('asks no knight to rise who has no charge', () => {
    for (const r of rides()) {
      expect(r.events.filter((e) => e.type === 'revivePrompt' || e.type === 'revived').length, `seed ${r.seed}`).toBe(0);
    }
  }, RUNS_THE_LOOP_MS);
});
