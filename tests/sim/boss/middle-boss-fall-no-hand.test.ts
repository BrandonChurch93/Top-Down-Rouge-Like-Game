// ROW O3029 (the keeper's, by the lead's bb64, his pm244 (8), a working pick): NO HAND OPENS DURING THE FALL OF
// A MIDDLE BOSS; a level earned in it opens its hand on the step the fall ends.
//
// THE PLAN (READ on main caf5e0f3):
//   - game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a shockwave
//     of dust, then the body falls and fades in 1.0 s." The data names the two times `boss_death_hitstop_s` and
//     `boss_death_fall_s` (src/data/settings.json; kit/REQUESTS.md R21).
//   - game-plan/GAME-PLAN-exact-rules.md l.21 (B1): "Apply XP when collected. When it crosses thresholds ...
//     queue each earned hand in order." It names no time for the hand: the ruling above gives it.
// THE FALL, as the bosses' builder counts it (his mail of Dec 11, 2026, 1:21 AM MT): from the kill's own tick
// for `ticks(boss_death_hitstop_s + boss_death_fall_s)` ticks; "the hand opens on the tick kill + that". The
// contract's builder holds the loop's side on doubles (tests/sim/loop/boss-falling.test.ts, his; the word
// `falling` of the boss's module) and the bosses' builder the word itself on his fixture
// (tests/sim/boss/middle-boss-fall.test.ts, his): neither is asked again here.
//
// HELD HERE, of every kill of a boss that is not its level's last, in stored rides played anew on the real loop
// with every real module, by the ticks the rules stamp on what they tell (a step under an open hand or chest
// moves no tick, so steps and ticks part; the fall is counted in ticks):
//   OWED 1  no hand opens on a tick of the fall: none from the kill's tick up to, and not on, the tick it ends;
//   OWED 2  where a level is earned on a tick of the fall, a hand opens on the tick the fall ends.
// A hand that waits behind a chest opens with no live tick between (src/sim/loop/sim.ts, `openRewards`: "a
// touched chest first, then the oldest queued hand"), so the order the contract's builder gives the end of the
// fall (the chest first, then the hands; his 4f5f7e2a, STATED by the lead, not read here) leaves the hand on the
// tick the fall ends.
// THE CHEST (the lead's bb66 of Dec 11, 2026, 1:24 AM MT, the same working pick; laid here by the bosses'
// builder with the cure, by floor reader 8's yes of 2:11 AM MT): "a chest touched inside the fall of a middle
// boss does not open inside it. It is queued and opens on the step the fall ends, before any queued hand."
//   THE CHEST'S CLAUSE  no chest opens on a tick of the fall; a chest that waits touched on a tick of the fall
//                       opens on the tick the fall ends.
// A kill whose fall ends under a chest that opens on THAT tick (a `chestOpened` on kill + FALL exactly, no
// wider) is left by clause 2 to the chest's clause, and each ride SAYS how many kills clause 2 judged and how
// many it left. WHY: the stored inputs of replays/la1-5-all-seed-0.json give the chest's prompts for a chest
// opened 8 ticks after the kill, as the file's play had it; under the cure the chest opens on tick 15156, the
// first prompt comes too early for it, the chest never closes and the ride stands on tick 15156 to its last
// step with two hands queued behind it (MEASURED by the bosses' builder, Dec 11, 2026). So THE HAND BEHIND THE
// CHEST IS NOT HELD by this file on that ride, until the ride is recorded anew; the measure of it is the
// bosses' builder's probe that gives the prompts late (his hand-in of O3029).
// A kill whose fall does not end inside the ride is not judged by OWED 2. The last boss of a level is not
// judged (exact-rules F4: no hand is queued from Clear on), nor a lord, nor a Runner that escapes (no kill).
// MEASURED on main caf5e0f3, Dec 11, 2026: both red on each of the four rides (five kills of a middle boss: the
// Giant Boar Raider twice, the Powder-Badger, the Battlement Gargoyle, the Lantern Courtier): the fight's
// payment is credited on the kill's own tick (row O2979, tests/sim/boss/middle-boss-payment-flies.test.ts), one
// level or two are earned and the first hand opens on that same tick, and none opens on the tick the fall ends.
// The chest's clause adds no place to the skips list: it is a plain `it` under the same describe.skipIf.
// PICK: the riders' four rides of replays/ that kill a middle boss, of the fifteen stored ones the bosses'
// builder names (levels 1 and 5 of Land 1 and level 5 of Land 7; with every card and with none; the ride whose
// boss's chest opens inside the fall): a whole ride a file, the eleven of judged/ add minutes and no other
// clause. To undo: the list RIDES and the two rows of tests/tools/skips.list.ts.
// THE CURE is the bosses' builder's (src/sim/boss/index.ts) with the loop's one line by the contract's builder,
// and A MOVER: every stored ride with a killed middle boss.
// CURED on agent/boss_builder-o2979 (Dec 11, 2026): the two `it.fails` below were turned into plain `it` by the
// bosses' builder with the cure (the word `falling` of src/sim/boss/index.ts, the switch FALL_HOLDS_HANDS, over
// the loop's line of the contract's builder), and their two rows left tests/tools/skips.list.ts; the groups'
// skipIf row stays.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { ReplayFile } from '../../../src/sim/contract/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import { data, inputsByTick } from '../integration/bed';
import { ofThisDataSet, stored } from './word-watch';

/**
 * The time limit of a test of this file, in the machine's milliseconds: one whole stored ride on the real loop
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's own, at least 240,000 for a test
 * that rides the real loop). No number of the game.
 */
const WHOLE_RIDE_MS = 240_000;
/** The rides of the PICK, by their names under the tree. */
const RIDES = ['replays/la1-1-all-seed-0.json', 'replays/la1-1-none-seed-0.json', 'replays/la1-5-all-seed-0.json', 'replays/la7-5-all-seed-0.json'] as const;
/** The ride of the PICK whose boss's chest is touched inside the fall (the Powder-Badger's). */
const CHEST_RIDE: (typeof RIDES)[number] = 'replays/la1-5-all-seed-0.json';
/** The fall of a boss in ticks, the two times of the data by their names, counted as the bosses' builder counts them. */
const FALL = ticksOf(settingNumber('boss_death_hitstop_s') + settingNumber('boss_death_fall_s'));
/** The numbers a made event of the control carries: counts of the test, no number of the game. */
const MADE = 1;
const AT = 1000;

/** One kill of a boss, and what the ride told from its tick on: the ticks of the hands opened, of the levels earned and of the chests opened, the ticks after whose step a touched chest waited, and the ride's last tick. */
interface Kill { tick: number; card: string; last: boolean; hands: number[]; levels: number[]; chests: number[]; waited: number[]; rodeTo: number }

/** What a kill's fall holds against the ruling, a line a fault; none where it holds none. */
function faultsOf(kill: Kill): { inFall: string[]; atEnd: string[]; chest: string[]; left: boolean } {
  const ends = kill.tick + FALL;
  const inside = (tick: number): boolean => tick >= kill.tick && tick < ends;
  // Left to the chest's clause: a chest opens on the very tick the fall ends, and the hand waits behind it.
  const left = kill.chests.includes(ends);
  const inFall = kill.hands.filter(inside).map((tick) => `${kill.card}, killed on tick ${kill.tick}: a hand opens on tick ${tick}, ${tick - kill.tick} of the fall's ${FALL}`);
  const earned = kill.levels.filter(inside);
  const atEnd = !left && earned.length > 0 && kill.rodeTo >= ends && !kill.hands.includes(ends)
    ? [`${kill.card}, killed on tick ${kill.tick}: ${earned.length} level earned in the fall (tick ${earned.join(', ')}) and no hand opens on tick ${ends}, where the fall ends (hands on ${kill.hands.join(', ') || 'none'})`]
    : [];
  const chest = kill.chests.filter(inside).map((tick) => `${kill.card}, killed on tick ${kill.tick}: a chest opens on tick ${tick}, ${tick - kill.tick} of the fall's ${FALL}`);
  if (kill.waited.some(inside) && kill.rodeTo >= ends && !left) chest.push(`${kill.card}, killed on tick ${kill.tick}: a touched chest waits in the fall and none opens on tick ${ends}, where the fall ends (chests on ${kill.chests.join(', ') || 'none'})`);
  return { inFall, atEnd, chest, left };
}

/** The kills of bosses in a ride played anew from its file on the real loop. */
function killsOf(file: ReplayFile): Kill[] {
  refuseReplay(file, data);
  const inputs = inputsByTick(file);
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const kills: Kill[] = [];
  for (let played = 0; played < file.steps; played++) {
    const told = sim.step(inputs.get(played) ?? []).events;
    // A level told on the kill's own step lies before `bossKilled` in the step's order: the kills of a step are taken first.
    for (const e of told) if (e.type === 'bossKilled') kills.push({ tick: e.tick, card: e.card, last: e.last, hands: [], levels: [], chests: [], waited: [], rodeTo: e.tick });
    for (const kill of kills) {
      for (const e of told) {
        if (e.type === 'handOpened' && e.tick >= kill.tick) kill.hands.push(e.tick);
        if (e.type === 'levelEarned' && e.tick >= kill.tick) kill.levels.push(e.tick);
        if (e.type === 'chestOpened' && e.tick >= kill.tick) kill.chests.push(e.tick);
      }
      // A chest touched and not yet opened when the step is over: it waits (the loop opens one at the step's end where nothing holds it).
      if (sim.state.field.touchedChests.length > 0) kill.waited.push(sim.state.clock.tick);
      kill.rodeTo = sim.state.clock.tick;
    }
  }
  return kills;
}

describe('RED CONTROL: the judge of a kill\'s fall', () => {
  const at = (hands: number[], levels: number[], rodeTo = AT + FALL + MADE, chests: number[] = [], waited: number[] = []): Kill => ({ tick: AT, card: 'made', last: false, hands, levels, chests, waited, rodeTo });
  it('a hand on the kill\'s tick or on the fall\'s last tick is a fault of OWED 1; one on the tick the fall ends or before the kill\'s is none', () => {
    expect(faultsOf(at([AT], [])).inFall.length).toBe(1);
    expect(faultsOf(at([AT + FALL - MADE], [])).inFall.length).toBe(1);
    expect(faultsOf(at([AT + FALL], [])).inFall).toEqual([]);
    expect(faultsOf(at([], [])).inFall).toEqual([]);
  });
  it('a level earned in the fall with no hand on the tick it ends is a fault of OWED 2; with that hand it is none; none earned is none; a ride that ends inside the fall is not judged', () => {
    expect(faultsOf(at([AT], [AT])).atEnd.length).toBe(1);
    expect(faultsOf(at([], [AT + MADE])).atEnd.length).toBe(1);
    expect(faultsOf(at([AT + FALL], [AT + MADE])).atEnd).toEqual([]);
    expect(faultsOf(at([], [])).atEnd).toEqual([]);
    expect(faultsOf(at([], [AT + FALL])).atEnd).toEqual([]);
    expect(faultsOf(at([], [AT + MADE], AT + FALL - MADE)).atEnd).toEqual([]);
  });
  it('a kill whose fall ends under a chest opened on that very tick is left by clause 2, and by no chest of another tick', () => {
    expect(faultsOf(at([], [AT + MADE], undefined, [AT + FALL])).left).toBe(true);
    expect(faultsOf(at([], [AT + MADE], undefined, [AT + FALL])).atEnd).toEqual([]);
    expect(faultsOf(at([], [AT + MADE], undefined, [AT + FALL + MADE])).left).toBe(false);
    expect(faultsOf(at([], [AT + MADE], undefined, [AT + FALL + MADE])).atEnd.length).toBe(1);
    expect(faultsOf(at([], [AT + MADE], undefined, [AT + FALL - MADE])).atEnd.length).toBe(1);
  });
  it('a chest opened on the kill\'s tick or on the fall\'s last tick is a fault of the chest\'s clause, and so is a chest that waits in the fall with none opened on the tick it ends; one opened on that tick is none, and no chest at all is none', () => {
    expect(faultsOf(at([], [], undefined, [AT])).chest.length).toBe(1);
    expect(faultsOf(at([], [], undefined, [AT + FALL - MADE])).chest.length).toBe(1);
    expect(faultsOf(at([], [], undefined, [], [AT + MADE])).chest.length).toBe(1);
    expect(faultsOf(at([], [], undefined, [AT + FALL + MADE], [AT + MADE])).chest.length).toBe(1);
    expect(faultsOf(at([], [], undefined, [AT + FALL], [AT + MADE])).chest).toEqual([]);
    expect(faultsOf(at([], [], undefined, [AT + FALL])).chest).toEqual([]);
    expect(faultsOf(at([], [], undefined, [], [AT + FALL])).chest).toEqual([]);
    expect(faultsOf(at([], [], AT + FALL - MADE, [], [AT + MADE])).chest).toEqual([]);
    expect(faultsOf(at([], [])).chest).toEqual([]);
  });
});

for (const RIDE of RIDES) {
  const ride = stored.find((s) => s.name === RIDE);
  let played: Kill[] | null = null;
  const middle = (): Kill[] => (played ??= killsOf(ride!.file)).filter((k) => !k.last);

  describe.skipIf(ride === undefined || !ofThisDataSet(ride.file))(`row O3029 on ${RIDE}, played anew on the real loop`, () => {
    it('RED CONTROL: the ride kills a boss that is not its level\'s last and rides on past the end of its fall, so the clauses below are not held of nothing', () => {
      expect(middle().length).toBeGreaterThan(0);
      for (const kill of middle()) expect(kill.rodeTo, `${kill.card}: the ride goes on past tick ${kill.tick + FALL}`).toBeGreaterThanOrEqual(kill.tick + FALL);
    }, WHOLE_RIDE_MS);

    it('row O3029, cured, 1: no hand opens on a tick of a middle boss\'s fall, from the kill\'s tick up to the tick the fall ends (ENEMIES-bosses.md l.223; the lead\'s bb64)', () => {
      expect(middle().flatMap((kill) => faultsOf(kill).inFall)).toEqual([]);
    }, WHOLE_RIDE_MS);

    it('row O3029, cured, 2: a level earned on a tick of a middle boss\'s fall opens its hand on the tick the fall ends (the lead\'s bb64)', () => {
      const kills = middle();
      const left = kills.filter((kill) => faultsOf(kill).left);
      const judged = kills.filter((kill) => !faultsOf(kill).left && kill.rodeTo >= kill.tick + FALL);
      console.info(`ROW O3029, clause 2, ${RIDE}: ${kills.length} kills of a middle boss, ${judged.length} judged, ${left.length} left to the chest's clause (a chest opens on the tick the fall ends)`);
      // A ride with a middle kill judges one at least, or a chest stands on the end of a fall of it.
      expect(judged.length + left.length).toBeGreaterThan(0);
      expect(kills.flatMap((kill) => faultsOf(kill).atEnd)).toEqual([]);
    }, WHOLE_RIDE_MS);

    it('row O3029, the chest\'s clause: no chest opens on a tick of a middle boss\'s fall, and one that waits touched in it opens on the tick the fall ends (the lead\'s bb66)', () => {
      const waited = middle().filter((kill) => kill.waited.some((tick) => tick >= kill.tick && tick < kill.tick + FALL));
      console.info(`ROW O3029, the chest's clause, ${RIDE}: ${waited.length} of ${middle().length} kills of a middle boss with a chest touched in the fall`);
      // The ride of the PICK whose boss's chest is touched inside the fall holds the clause of something.
      if (RIDE === CHEST_RIDE) expect(waited.length).toBeGreaterThan(0);
      expect(middle().flatMap((kill) => faultsOf(kill).chest)).toEqual([]);
    }, WHOLE_RIDE_MS);
  });
}
