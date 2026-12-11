// ROW O2979 (the keeper's, by the lead's pm234 (8); the giants painter's find gp186): ON LEVEL 1'S STORED RIDE
// THE LEVEL UP HAND OPENS ON THE STEP THE GIANT BOAR RAIDER DIES, AND COVERS HIS FALL.
//
// MEASURED by the giants painter on main caf5e0f3 (his mail of Dec 10, 2026, 11:26 PM MT): on
// replays/la1-1-all-seed-0.json the rules say, on the one step of the kill and in this order, enemyHit, enemyHit,
// xpGained, levelEarned, chestDropped, enemyKilled, bossKilled, ringFell, handOpened; the clock then stands
// under the hand until the pick, and only after it does the Giant reel, kneel, fall and fade.
//
// THE PLAN (READ on main caf5e0f3):
//   - game-plan/BALANCE.md l.365: "So the fight pays once, when the ring breaks into gems"; l.369, a middle boss:
//     "1.5 x the experience the rider needs for his next level, paid as one shower of gems that all fly to him";
//     l.373: "the payment is fixed when the boss dies".
//   - game-plan/GAME-PLAN-exact-rules.md l.21 (B1): "Apply XP when collected. When it crosses thresholds ...
//     queue each earned hand in order."
//   - game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a shockwave
//     of dust, then the body falls and fades in 1.0 s."
//   - game-plan/LEAD-RULINGS.md l.86 (LR60): "A hand opens when a gem is taken".
// So by the plan the payment is FIXED at the death and COLLECTED as gems that fly: on the step of the kill
// nothing of it is collected yet, and no hand is owed by it on that step.
// THE CODE (READ, src/sim/boss/index.ts l.4286 to l.4288, `die`): the payment is credited by `gainXp(..., 'boss')`
// on the kill's own tick, under the one comment "The fight pays once (BALANCE.md l.363 to l.373)"; it names no
// pick and no ruling (the boss builder's word of Dec 10, 2026, 11:30 PM MT: "I know of none"). A Runner that
// escapes is paid as the plan says (l.4177 to l.4179: gems laid on the ring).
//
// HELD HERE, of every kill of a boss that is not its level's last, in the row's own stored ride played anew on
// the real loop: on the step of the kill (1) nothing is credited by the fight itself, and (2) no hand opens
// unless experience of another source was collected on that same step. HOW the shower flies, how long it
// flies and whether the fall is over before a gem lands is NOT held: the plan gives no time for it (UNKNOWN).
// The last boss of a level is not judged (exact-rules F4: no hand is queued from Clear on).
// PICK: the one ride the row names and no other stored ride (a whole ride a file; the others add minutes and
// no other clause). To undo: this file and its row of tests/tools/skips.list.ts.
// THE CURE is the boss builder's (src/sim/boss/index.ts) and A MOVER: every stored ride with a killed boss.
// CURED on agent/boss_builder-o2979 (Dec 11, 2026): the `it.fails` below was turned into a plain `it` by the
// bosses' builder with the cure, and its row left tests/tools/skips.list.ts; the group's skipIf row stays.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { ReplayFile, SimEvent } from '../../../src/sim/contract/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import { data, inputsByTick } from '../integration/bed';
import { ofThisDataSet, stored } from './word-watch';

/**
 * The time limit of a test of this file, in the machine's milliseconds: one whole stored ride on the real loop
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's own, at least 240,000 for a test
 * that rides the real loop). No number of the game.
 */
const WHOLE_RIDE_MS = 240_000;
/** The row's ride, by its name under the tree. */
const RIDE = 'replays/la1-1-all-seed-0.json';
/** The name the boss gives the cards for its own payment (src/sim/boss/index.ts, `die`: `gainXp(..., 'boss')`). */
const BY_THE_FIGHT = 'boss';

/** The number a made event of the control carries where the contract asks one: a count of the test, no number of the game. */
const MADE = 1;

/** One kill of a boss, and what the rules said on its step. */
interface Kill { step: number; card: string; last: boolean; told: readonly SimEvent[] }

/** What a kill's step holds against the plan, a line a fault; none where it holds none. */
function faultsOf(kill: Kill): string[] {
  const faults: string[] = [];
  const gained = kill.told.filter((e): e is Extract<SimEvent, { type: 'xpGained' }> => e.type === 'xpGained');
  const byFight = gained.filter((e) => e.source === BY_THE_FIGHT);
  const others = gained.length - byFight.length;
  const hands = kill.told.filter((e) => e.type === 'handOpened').length;
  if (byFight.length > 0) faults.push(`step ${kill.step} (${kill.card}): the fight's payment is credited on the step of the kill (${byFight.length} of source '${BY_THE_FIGHT}'), not collected as gems that fly`);
  if (hands > 0 && others === 0) faults.push(`step ${kill.step} (${kill.card}): ${hands} hand opened on the step of the kill, and no experience of another source was collected on it`);
  return faults;
}

/** The kills of bosses in a ride played anew from its file on the real loop, each with its step's events. */
function killsOf(file: ReplayFile): Kill[] {
  refuseReplay(file, data);
  const inputs = inputsByTick(file);
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const kills: Kill[] = [];
  for (let played = 0; played < file.steps; played++) {
    const told = sim.step(inputs.get(played) ?? []).events;
    for (const e of told) if (e.type === 'bossKilled') kills.push({ step: played, card: e.card, last: e.last, told });
  }
  return kills;
}

const ride = stored.find((s) => s.name === RIDE);
let played: Kill[] | null = null;
const kills = (): Kill[] => (played ??= killsOf(ride!.file));

describe('RED CONTROL: the judge of a kill\'s step', () => {
  const at = (told: SimEvent[]): Kill => ({ step: 0, card: 'made', last: false, told });
  const paid: SimEvent = { type: 'xpGained', amount: MADE, source: BY_THE_FIGHT, tick: MADE };
  const gem: SimEvent = { type: 'xpGained', amount: MADE, source: 'gem', tick: MADE };
  const hand: SimEvent = { type: 'handOpened', handNo: MADE, cards: [], tick: MADE };
  it('a made step that credits the fight\'s payment is a fault, and so is a hand on it; a hand by a gem taken on that step is none; an empty step is none', () => {
    expect(faultsOf(at([paid])).length).toBe(1);
    expect(faultsOf(at([paid, hand])).length).toBe(2);
    expect(faultsOf(at([hand])).length).toBe(1);
    expect(faultsOf(at([gem, hand]))).toEqual([]);
    expect(faultsOf(at([]))).toEqual([]);
  });
});

describe.skipIf(ride === undefined || !ofThisDataSet(ride.file))(`row O2979 on ${RIDE}, played anew on the real loop`, () => {
  it('RED CONTROL: the ride kills a boss that is not its level\'s last, so the clause below is not held of nothing', () => {
    expect(kills().filter((k) => !k.last).length).toBeGreaterThan(0);
  }, WHOLE_RIDE_MS);

  it('row O2979, cured (the bosses\' builder\'s `die`, SHOWER_FLIES): on the step a middle boss is killed nothing of the fight\'s payment is credited (it is paid as a shower of gems that fly to him, BALANCE.md l.369; experience is applied when collected, exact-rules B1) and no hand opens over his fall', () => {
    expect(kills().filter((k) => !k.last).flatMap(faultsOf)).toEqual([]);
  }, WHOLE_RIDE_MS);
});
