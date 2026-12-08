// THE GOLD GAIN (`up_gold`) AND ITS CAP (`gold_gain_mult_cap`), MEASURED IN PLAY against the plan's own table
// and formula.
//
// THE PLAN:
//   game-plan/BALANCE.md l.110, the table of the permanent upgrades: "Gold gain (`up_gold`) | +6% | +30% |";
//   game-plan/BALANCE-build.md l.43: "`gold = raw_gold x (1 + land_gold_step x (land - 1)) x (1 + p_gold)` at
//     credit", and its caps: "`xp_mult_cap` = 1.45 x, `gold_gain_mult_cap` = 1.30 x before land. These mirror
//     present upgrade totals.";
//   game-plan/BALANCE.md l.412: "Every amount is multiplied by the land's gold factor `1 + 0.25 x (land - 1)`
//     (`land_gold_step`) ... Gold gain multiplies everything collected in the run."; l.395 and l.1003: a coin
//     is `coin`, "Gold pickups, land 1".
//
// WHY THIS TEST: `gold_gain_mult_cap` was named in no test. The field's own tests set the build's gain by
// hand (tests/sim/field/ground.test.ts, settle.test.ts: `derived.goldMult = 1 + rank * up_gold`), so no test
// asked what the game itself makes of a rank, and none the cap.
//
// THE BED: the whole game (the real modules). The knight is the bots' rider of no upgrades
// (bots/riders.ts riderStart, bots/policy.ts makeMind and decide: he rides for what lies on the ground), kept
// alive (CONTRACT 3, RunStart.keptAlive: a test rider's start), with ranks of `up_gold` laid on his start
// (RunStart.permanentRanks). One seed, the test's own; the first level of the first land and of the last,
// each ridden for the first part of its wave clock (the test's own share of the level's length).
//
// WHAT IS ASKED:
//   of the table: the full rank times `up_gold` is the table's own "Full" cell, and one and that is
//     `gold_gain_mult_cap` ("These mirror present upgrade totals");
//   of the build the game makes, at every rank from none to the full one: the gain is 1 + rank x `up_gold`;
//     and at ranks the table does NOT sell, laid by the test to meet the cap: the gain is the cap, no more;
//   in play, rides of the same seed at no rank, one rank, the full rank and one rank over it:
//     the ride is the same ride, event for event (the gold's amounts and the checkpoints' hashes of the whole
//       state aside), and ends on the same spot: the gain moves the gold and nothing else;
//     every line of the run's gold is the line of the ride at no rank times the gain, and the gold collected
//       is the sum of its lines ("Gold gain multiplies everything collected in the run");
//     at no rank the line of the coins is the coins taken times `coin` times the land's factor;
//     the ride one rank over the full one collects what the full one collects, to the last line: the cap;
//   "before land": in the last land, at the full rank, a coin pays `coin` times the land's factor times the
//     cap, which is over the cap: the cap holds the gain and not the land.
// SAID PLAINLY: the full rank comes to the cap exactly, so no rank the Store sells is cut by it; the cap is
// met here only by a rank the test lays over the table.
//
// NOT asked: the settlement's lines (exact rules G3: tests/data/first-level-end-in-play.test.ts,
// tests/sim/field/settle.test.ts); a chest's gold, a boss's pile, a Runner's spill at a rank (the rides here
// end before the first fight: they meet coins and breakables); `xp_mult_cap` (the cards' own tests).
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../bots/command';
import { BUILD_FILE, MODEL_FILE, SYSTEMS_FILE, readCardScore, readRecipes } from '../../bots/plan';
import { decide, makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { dataTable, dataTableNumber, settingNumber } from '../../src/data/index';
import { buildData, firstRideStart, levelId } from '../../src/sim/contract/index';
import type { LevelId, RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { LINE } from '../../src/sim/field/index';
import { buildModules, createSim } from '../../src/sim/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The test's own seed. */
const SEED = 3;
/** The part of a level's wave clock ridden: the first of this many equal parts. The test's own. */
const PARTS = 4;
/** How many ranks over the table's full one the build is asked at: the test's own. */
const OVER = 3;
const GOLD = 'up_gold';
const CAP = 'gold_gain_mult_cap';
/** The table's header for a kind's worth at the full rank, with the place of the rank. */
const FULL_WORDS = /^Full \(rank (\d+)\)$/;
/** The per cent of the table's cells. */
const PER_CENT = 100;
/** How near two sums of gold stand to be held equal, as a share: products of settings. */
const NEAR = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= NEAR * Math.max(1, Math.abs(a), Math.abs(b));

const data = buildData();
const text = (file: string): string => readFileSync(join(__dirname, '..', '..', file), 'utf8');

describe('the Gold gain is the table\'s at every rank, held by its cap, and moves the gold alone, in play', () => {
  const table = dataTable('upgrades');
  const fullColumn = table.header.find((h) => FULL_WORDS.test(h));
  if (fullColumn === undefined) throw new Error(`${table.file}: the table of the permanent upgrades no longer heads a column "Full (rank <n>)"; it reads "${table.header.join(' | ')}"`);
  const top = Number(FULL_WORDS.exec(fullColumn)![1]);
  const worth = settingNumber(GOLD);
  const cap = settingNumber(CAP);
  const gainAt = (rank: number): number => Math.min(cap, 1 + rank * worth);
  const lands = data.tables.levels.map((l) => l.number);
  const firstLevelOf = (land: number): LevelId => levelId({ land, level: data.tables.levels.find((l) => l.number === land)!.levels[0]!.level });
  const home = firstRideStart(data).level;
  const far = firstLevelOf(lands[lands.length - 1]!);
  const landFactor = (id: LevelId): number => 1 + settingNumber('land_gold_step') * (data.level(id).land - 1);

  function startOf(id: LevelId, rank: number): RunStart {
    const base = riderStart('none', { level: id, view: firstRideStart(data).view, modelWay: false, data });
    return { ...base, permanentRanks: { ...base.permanentRanks, [GOLD]: rank }, keptAlive: true };
  }
  /** The gain the game makes of a rank: the build after the first step. */
  function built(rank: number): number {
    const sim = createSim(structuredClone(startOf(home, rank)), SEED, 'computer', buildModules());
    sim.step([]);
    return sim.state.build.derived.goldMult;
  }

  /** What a ride found. */
  interface Ride { gain: number; lines: Record<string, number>; collected: number; coins: number; told: string[]; spot: string; wave: number; steps: number }
  const kept = new Map<string, Ride>();
  function ride(id: LevelId, rank: number): Ride {
    const key = `${id} ${rank}`;
    const had = kept.get(key);
    if (had) return had;
    const sim = createSim(structuredClone(startOf(id, rank)), SEED, 'computer', buildModules());
    const state = sim.state;
    const mind = makeMind({
      data, seed: SEED, score: readCardScore(text(MODEL_FILE)).value,
      recipes: readRecipes(text(SYSTEMS_FILE), text(BUILD_FILE), weaponIdsByName(data)).value,
      modelWay: false, lord: levelFactsOf(id, data).lord,
    });
    const until = ticksOf(data.level(id).lengthS / PARTS);
    // The cap: an overlay's own steps move no wave clock, so the steps may outrun it, and never threefold.
    const most = until * 3;
    const told: string[] = [];
    let coins = 0;
    let steps = 0;
    while (state.clock.wave < until) {
      if (state.run.end !== null) throw new Error(`${key}: the run ended before ${until} ticks of its wave clock`);
      if (steps >= most) throw new Error(`${key}: ${most} steps and the wave clock stands at ${state.clock.wave}`);
      const report = sim.step(decide(state, mind));
      steps += 1;
      for (const e of report.events as SimEvent[]) {
        // A coin taken is told by the kind the gold's own line is named by (src/sim/field/index.ts, LINE).
        if (e.type === 'pickupCollected' && e.kind === LINE.coin) coins += 1;
        // A checkpoint is a hash of the whole state, the start's ranks and the gold in it: no part of the telling.
        if (e.type === 'checkpoint') continue;
        // The ride's own telling, the gold's amounts aside: a thing taken is told by its kind and its place.
        told.push(e.type === 'pickupCollected' ? `${state.clock.tick} pickupCollected ${e.kind} ${e.pos.x} ${e.pos.y}` : `${state.clock.tick} ${JSON.stringify(e)}`);
      }
    }
    const made: Ride = {
      gain: state.build.derived.goldMult, lines: { ...state.gold.lines }, collected: state.gold.collected, coins, told,
      spot: `${state.rider.pos.x} ${state.rider.pos.y} hp ${state.rider.hp} bodies ${state.enemies.length}`, wave: state.clock.wave, steps,
    };
    kept.set(key, made);
    return made;
  }

  it('the table: the full rank times up_gold is the table\'s own Full cell, and one and that is gold_gain_mult_cap', () => {
    expect(top).toBeGreaterThan(0);
    expect(worth).toBeGreaterThan(0);
    expect(near(top * worth * PER_CENT, dataTableNumber('upgrades', GOLD, fullColumn)), `${top} ranks of ${worth}; the table's "${fullColumn}" says ${dataTableNumber('upgrades', GOLD, fullColumn)}%`).toBe(true);
    // BALANCE-build.md l.43: "These mirror present upgrade totals."
    expect(near(1 + top * worth, cap), `1 + ${top} x ${worth} beside ${CAP} ${cap}`).toBe(true);
  }, RUNS_THE_LOOP_MS);

  it('the build: at every rank to the full one the gain is 1 + rank x up_gold; at ranks over the table it is the cap, no more', () => {
    expect(built(0)).toBe(1);
    for (let rank = 1; rank <= top; rank += 1) {
      expect(near(built(rank), 1 + rank * worth), `rank ${rank}: ${built(rank)}`).toBe(true);
      expect(built(rank), `rank ${rank}`).toBeGreaterThan(built(rank - 1));
    }
    for (let rank = top + 1; rank <= top + OVER; rank += 1) {
      // Without the cap this rank would give more than it.
      expect(1 + rank * worth).toBeGreaterThan(cap + NEAR);
      expect(built(rank), `rank ${rank}, which the table does not sell`).toBe(cap);
    }
  }, RUNS_THE_LOOP_MS);

  it('the ride at no rank takes coins, and its line of coins is the coins times coin times the land\'s factor', () => {
    const none = ride(home, 0);
    expect(none.gain).toBe(1);
    expect(none.coins, `the ride took no coin in ${none.wave} ticks of its wave clock: too short to ask`).toBeGreaterThan(0);
    expect(near(none.lines[LINE.coin] ?? 0, none.coins * settingNumber('coin') * landFactor(home)), `${none.coins} coins; the line holds ${String(none.lines[LINE.coin])}`).toBe(true);
    expect(near(none.collected, Object.values(none.lines).reduce((a, b) => a + b, 0))).toBe(true);
    console.log(`the Gold gain, ${home}, seed ${SEED}, ${none.wave} ticks of the wave clock in ${none.steps} steps: at no rank ${JSON.stringify(none.lines)}, ${none.coins} coins taken`);
  }, RUNS_THE_LOOP_MS);

  for (const rank of [1, top, top + 1]) {
    it(`a ride at rank ${rank}${rank > top ? ' (over the table)' : ''} is the ride at no rank, event for event, and every line of its gold is that ride's times the gain`, () => {
      const none = ride(home, 0);
      const mine = ride(home, rank);
      expect(near(mine.gain, gainAt(rank)), `the gain ${mine.gain}`).toBe(true);
      // The same ride: the same events on the same ticks, the same spot at the end.
      expect(mine.told.length).toBe(none.told.length);
      const differs = mine.told.findIndex((line, i) => line !== none.told[i]);
      expect(differs, differs < 0 ? '' : `the rides part at "${none.told[differs]}" against "${mine.told[differs]}"`).toBe(-1);
      expect(mine.spot).toBe(none.spot);
      expect(mine.steps).toBe(none.steps);
      // The gold alone moves, by the gain, line for line.
      expect(Object.keys(mine.lines).sort()).toEqual(Object.keys(none.lines).sort());
      for (const [line, amount] of Object.entries(none.lines)) {
        expect(amount, line).toBeGreaterThan(0);
        expect(near(mine.lines[line]!, amount * gainAt(rank)), `${line}: ${mine.lines[line]} beside ${amount} at no rank; the gain is ${gainAt(rank)}`).toBe(true);
      }
      expect(near(mine.collected, none.collected * gainAt(rank))).toBe(true);
      expect(mine.collected).toBeGreaterThan(none.collected);
      console.log(`the Gold gain, rank ${rank}: gain ${mine.gain}; ${JSON.stringify(mine.lines)}; collected ${mine.collected}`);
    }, RUNS_THE_LOOP_MS);
  }

  it('the cap in play: the ride one rank over the full one collects what the full one collects, to the last line', () => {
    const full = ride(home, top);
    const over = ride(home, top + 1);
    expect(over.gain).toBe(cap);
    for (const [line, amount] of Object.entries(full.lines)) expect(near(over.lines[line]!, amount), `${line}: ${over.lines[line]} over the table, ${amount} at the full rank`).toBe(true);
    expect(near(over.collected, full.collected)).toBe(true);
  }, RUNS_THE_LOOP_MS);

  it('"before land": in the last land at the full rank a coin pays coin times the land\'s factor times the cap, over the cap', () => {
    expect(data.level(far).land).toBeGreaterThan(data.level(home).land);
    expect(landFactor(far)).toBeGreaterThan(1);
    const none = ride(far, 0);
    const full = ride(far, top);
    expect(none.coins, `the ride of ${far} took no coin: too short to ask`).toBeGreaterThan(0);
    expect(full.coins).toBe(none.coins);
    expect(near(none.lines[LINE.coin]!, none.coins * settingNumber('coin') * landFactor(far))).toBe(true);
    expect(near(full.lines[LINE.coin]!, full.coins * settingNumber('coin') * landFactor(far) * cap), `${full.coins} coins; the line holds ${full.lines[LINE.coin]}`).toBe(true);
    // The coin's pay over its raw size is past the cap: the land's factor is not held by it.
    expect(full.lines[LINE.coin]! / (full.coins * settingNumber('coin'))).toBeGreaterThan(cap);
    for (const [line, amount] of Object.entries(none.lines)) expect(near(full.lines[line]!, amount * cap), line).toBe(true);
    console.log(`the Gold gain, ${far} (the land's factor ${landFactor(far)}): at no rank ${JSON.stringify(none.lines)}; at the full rank ${JSON.stringify(full.lines)}`);
  }, RUNS_THE_LOOP_MS);
});
