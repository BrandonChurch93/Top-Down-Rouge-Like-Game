// THE RIDERS' RIDE, NOT A PLAYER'S: A NEW SAVE'S FIRST DEFEAT ONCE THE FIRST BOSS HAS FALLEN AND ITS CHEST IS
// OPEN PAYS FOR A RANK (LR58).
// What is measured here is the ride of the rider `none` of bots/, through the rules. What a player gathers by
// the first boss time is not measured (the lead's word of Dec 10, 2026, 11:05 PM MT: "its name saying that it
// measures the riders ride and not a player").
// game-plan/LEAD-RULINGS.md l.84, LR58, "The first defeat buys something": "After a first defeat on land 1
// level 1 at or after the first boss time, the rider can afford a rank that makes the next run stronger:
// `BALANCE.md` prices rank 1 of two or more upgrade kinds under what that defeat pays".
// game-plan/BALANCE.md l.113: "Rank 1 is cheap so that a first defeat at or after the first boss buys
// something: a defeat on land 1 level 1 at 5:00 pays at least 280 in the model". l.742 to l.753, the model's
// table of it ("gold banked by a defeat at that second", "on every run still alive then (so the table holds
// whatever kills the rider)", game-plan/model/balance_model.py l.753 to l.756): at 05:00 the least 280.
// game-plan/SCREENS-run.md l.1358 and game-plan/GAME-PLAN-text.md l.326: the Defeat's line "Your gold can buy
// MIGHT." stands on that defeat and "names a rank or a starter the wallet really covers".
//
// ON MAIN (caf5e0f3) the rules pay a defeat as the plan says (src/sim/field/index.ts, settleRun: the death share
// of the gold gathered, the quarters, the floor), and the prices are the plan's. What is not the model's is the
// gold a ride of the rules has gathered by the first boss time. MEASURED by floor reader 1, Dec 10, 2026, on 100
// rides of this rider (work/reports/floor_reader_1-first-defeat.md on agent/fr1-o2964): of the 90 alive at the
// first boss time a death at that step would bank a median of 89.5 and under the cheapest rank 1 in 70; 55 of the
// 90 had opened no chest by then (bots/out/LA1.1.md: the rider's first chest at 300.4 s against the model's 126 s).
//
// HERE, the rider `none` of bots/ (the plan's no-upgrades rider, on a new save's own start), on the first level
// of the first land, through the real loop and the real modules, as bots/command.ts rides him:
//  - a ride ended by a death once the first boss has fallen and its chest is open: the rules' own report of
//    what is banked stands over rank 1 of two or more kinds of upgrade. THE INSTANT, by the lead's word of Dec 12,
//    2026 (fr1s212, the prober's pick 103): "BALANCE.md l.113 is read as the plans model reads it, a defeat after
//    the first boss has FALLEN and its chest is open, not the step at which the wave clock first stands at the
//    boss time." The model's table takes its row of second 300 (game-plan/model/balance_model.py l.752 to l.764),
//    and inside that second the model fights the boss out, adds its pile (l.530) and opens its chest (l.532)
//    before the row is written (l.607). Until that word this file laid the death at the step the wave clock first
//    stood at the boss time, the boss not yet fought. The instant is read from the step's own events: the first
//    `bossKilled`, the first `chestDropped` of the source `boss`, and the `chestCollected` of that chest.
//    PICK (the lead's word says "its chest is open"; the rules tell a chest opened, `chestOpened`, and then
//    collected, `chestCollected`, which carries its gold): the death is laid once it is collected, since the
//    model's open_chest gives the chest whole in its one second. To undo: the one word in `ride`;
//  - the guards: the start is a new save's, and says that the save was not defeated before
//    (RunStart.defeatedBefore false; row O2980, kit/addenda/060: on such a save's first defeat while the first
//    boss fights or after it the rules bank the larger of the ride's own sum and `first_defeat_least_gold`,
//    src/sim/field/index.ts, settleRun; a start that does not say it is read as not told and is paid as before);
//    and a ride left to itself that dies after the first boss has fallen and its chest is open (the command's
//    hundred and eighth of this rider) does bank more than rank 1 of two kinds, so the measure can be met.
// No number of the game is typed: the boss time, the kinds and their prices are read from the data, the gold
// from the rules' report. The seeds are the model's first for the riders (bots/plan.ts, readModelSeeds).
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { bossTimesS, dataTableIds } from '../../src/data/index';
import { parseLevelId } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { barViewOf } from '../../bots/bar-view';
import { CAP_ROW, startWindow, weaponIdsByName } from '../../bots/command';
import { BUILD_FILE, SYSTEMS_FILE, readCardScore, readModelOutput, readModelSeeds, readRecipes } from '../../bots/plan';
import { playRun } from '../../bots/play';
import type { RunRecord, SimLike } from '../../bots/play';
import { RIDES_WITH, makeMind } from '../../bots/policy';
import { rankPrice, riderStart } from '../../bots/riders';
import { appRule } from './doubles';
import { LEVEL_ID, correctedOutputText, data, level, modelText, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

/** The level's first boss time, in ticks of the wave clock. */
const BOSS_TICK = ticksOf(bossTimesS(parseLevelId(LEVEL_ID).level)[0]!);
/** The price of the first rank of every kind of upgrade, cheapest first. */
const RANK_ONE = dataTableIds('upgrades').map((kind) => rankPrice(kind, 1)).sort((a, b) => a - b);
/** How many kinds' first rank costs less than a pay (LR58: "prices rank 1 of two or more upgrade kinds under what that defeat pays"). */
const kindsUnder = (pay: number): number => RANK_ONE.filter((price) => price < pay).length;
const TWO = 2; // LR58's "two or more", not a number of the game

// The ride, as bots/command.ts (runCommand) makes it for the rider none.
const strip = appRule();
const { viewOfKind } = startWindow(simIndex, { read }, data, strip);
const barView = barViewOf(strip.bar, data, LEVEL_ID, viewOfKind);
const start = riderStart('none', { level: LEVEL_ID, view: barView.start, modelWay: false, data, defeatedBefore: false });
const score = readCardScore(modelText).value;
const recipes = readRecipes(read(SYSTEMS_FILE), read(BUILD_FILE), weaponIdsByName(data)).value;
const aliveAtS = readModelOutput(correctedOutputText, level).opening?.value.alive.map((a) => a.atS) ?? [];
const FIRST_SEED = readModelSeeds(modelText).value.from;
/**
 * The rides held: the command's first, third and fifth of this rider (its second and fourth died before the first
 * boss time, MEASURED Dec 10, 2026 on caf5e0f3 and not ridden again since). On these three the first boss fell and
 * its chest was collected before the defeat (MEASURED Dec 12, 2026, with main 02dfdff0 joined in). PICK: three,
 * so that the file stays inside the riders' limit of a ride's loop.
 */
const SEEDS_AT_BOSS = [0, 2, 4];
/**
 * A ride of this rider that dies of itself after the first boss has fallen and its chest is open. It was the
 * command's twenty-first (seed 20, at 06:19 of the wave clock); on d2bd323a that ride clears the level (MEASURED
 * Dec 13, 2026, 12:28 PM MT), so it was sought anew among the command's first 125 rides of this rider on that
 * tree, with this file's own start (MEASURED Dec 13, 2026, 12:33 to 2:56 PM MT: 12 defeats, 9 before the first
 * boss time; seed 52 dies with the wave clock standing AT the boss time, the boss up, and is not taken; this
 * one dies at 05:45.87 of the wave clock, the first boss fallen and its chest open; seed 113 at 10:00).
 */
const SEED_DIES_LATE = 107;

/** A ride's record, and whether the first boss had fallen and its chest was open (collected) when the ride ended. */
interface Ridden { record: RunRecord; bossChestOpen: boolean }

/**
 * One ride of the rider none on a seed. `fallAfterFirstBoss`: once the first boss has fallen and its chest is
 * open (the step's own events: the first `bossKilled`, the first `chestDropped` of the source `boss`, the
 * `chestCollected` of that chest) the rider's health is laid at nothing with no Revive left (as
 * tests/app/helpers.ts, toDefeat, ends a ride), step by step until the rules end the run and settle it
 * themselves. Nothing else of the state is touched.
 */
function ride(seed: number, fallAfterFirstBoss: boolean): Ridden {
  const run = simIndex.createSim(structuredClone(start), seed, CAP_ROW, simIndex.buildModules(), { data });
  const mind = makeMind({ ...RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: level.lord });
  let fallen = false;
  let chest: number | null = null;
  let open = false;
  const watched: SimLike = {
    get state() { return run.state; },
    step: (inputs) => {
      const out = run.step(inputs);
      for (const event of out.events) {
        if (event.type === 'bossKilled') fallen = true;
        else if (event.type === 'chestDropped' && event.source === 'boss' && chest === null) chest = event.id;
        else if (event.type === 'chestCollected' && event.id === chest) open = true;
      }
      const state = run.state;
      if (fallAfterFirstBoss && fallen && open && state.run.end === null) {
        state.rider.reviveLeft = 0;
        state.rider.hp = 0;
      }
      return out;
    },
    replay: () => run.replay(),
  };
  const record = playRun(watched, mind, { data, aliveAtS, tell: barView.teller() });
  return { record, bossChestOpen: fallen && open };
}

describe('the riders\' ride, not a player\'s: the rider none\'s first defeat of a new save at or after the first boss time pays for a rank (LR58; BALANCE.md l.113, l.742)', () => {
  it('the start ridden is a new save\'s: the first run, no rank, no single purchase, the first level of the first land', () => {
    expect(start.firstRun).toBe(true);
    expect(start.clearedBefore).toBe(false);
    expect(Object.values(start.permanentRanks).reduce((a, n) => a + n, 0)).toBe(0);
    expect(Object.values(start.purchases).some(Boolean)).toBe(false);
    expect(parseLevelId(start.level)).toEqual({ land: data.tables.levels[0]!.number, level: data.tables.levels[0]!.levels[0]!.level });
    expect(RANK_ONE.length).toBeGreaterThanOrEqual(TWO);
  }, PACK_MS);

  it(`seed ${SEED_DIES_LATE}, left to itself: a defeat after the first boss has fallen banks more than rank 1 of two or more kinds costs`, () => {
    const { record } = ride(FIRST_SEED + SEED_DIES_LATE, false);
    expect(record.route).toBe('death');
    expect(record.waveS * data.stepHz).toBeGreaterThanOrEqual(BOSS_TICK);
    expect(kindsUnder(record.goldBanked), `the defeat banks ${record.goldBanked}`).toBeGreaterThanOrEqual(TWO);
  }, LOOP_MS);

  for (const seed of SEEDS_AT_BOSS) {
    it(`seed ${seed}: a death once the first boss has fallen and its chest is open banks more than rank 1 of two or more kinds costs`, () => {
      const { record, bossChestOpen } = ride(FIRST_SEED + seed, true);
      expect(record.route).toBe('death');
      expect(bossChestOpen, `the first boss had fallen and its chest was open before the defeat (the ride ended at ${record.waveS} s of the wave clock)`).toBe(true);
      expect(record.waveS * data.stepHz, 'the defeat stands at or after the first boss time').toBeGreaterThanOrEqual(BOSS_TICK);
      expect(kindsUnder(record.goldBanked), `the defeat banks ${record.goldBanked}; rank 1 of the kinds costs ${RANK_ONE.join(', ')}`).toBeGreaterThanOrEqual(TWO);
    }, LOOP_MS);
  }
});
