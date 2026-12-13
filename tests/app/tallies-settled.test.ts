// OWED O354, THE TALLIES OF A RIDE SETTLED: A RED, by floor reader 4 (the lead's standing rule of Dec 10, 2026,
// 6:28 AM MT; the screens app builder's yes of 6:47 AM MT; the scaffold builder's word of 6:50 AM MT: "TALLIES:
// NO test and NO code yet ... A red of yours on the tallies in a NEW file under tests/app is welcome").
// src/app/settle.ts says it in its head (l.12: "NOT DONE here ... the tallies (the Bestiary's counts, the
// records, the deeds)"), and no line of src/app writes `records.longest` or `records.bestiary`: a ride ridden
// leaves no Longest survived on the map and no slain count in the Codex.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.99 (G4: "Enemy types recorded in the Bestiary add one slain
// count per true kill"; "Longest survived keeps the greater of the saved best and this run's wave-clock
// time"); l.101 (G5: "Record actual kills, Bestiary, Longest survived, triggered deed progress and completed
// achievement grants, and already revealed weapons on every terminal route"); l.224 (J18, Fall against End the
// run: "Both record the wave time, true kills and earned non-clear deed progress"); l.127 (H5: "Commit the
// receipt, wallet, tallies, result, unlocks and active-run removal together").
//
// WHAT THIS FILE PINS NOT, each the builder's own to pick: the unit of `records.longest` (a ride is compared
// with a ride, never with a number); the spelling of its key beyond what the save accepts (src/app/save/
// account.ts: a level the data names); where the tally is made (the settlement's `also` or elsewhere).
// NOT WRITTEN HERE, each owed by the same clauses: the Runner's escape record (G4), the lord's best of a lost
// fight (l.105, G7), the deeds' progress and their grants (G5), the Cleared that stands in Longest survived's
// place after the first clear (G4, the map's own).
//
// The store is the save's own door of memory, as in tests/app/doors-earned.test.ts: what a second save reads
// from it is what a page loaded again would read. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { killKind } from '../../src/sim/contract/state';
import type { Modules } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';

/** The presses that end a ride from its Pause: Pause, Leave, End the run, its confirm (tests/app/end-run-main.test.ts). */
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** The lengths of this file's rides, in seconds of steps: a test's own, not numbers of the game. */
const SHORT_S = 1;
const LONG_S = 3;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(modules?: () => Modules, map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves, ...(modules === undefined ? {} : { modules }) }) };
}
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** The first ride from the Title on a quiet field, stepped for so many seconds; the wave clock it reached. */
function ride(core: Core, seconds: number): number {
  expect(core.act(RIDE)).toBe('screen');
  for (let n = 0; n < seconds * core.data.stepHz; n += 1) core.step();
  const wave = core.state()!.clock.wave;
  expect(wave, 'the wave clock ran').toBeGreaterThan(0);
  expect(core.state()!.run.end, 'the ride stands').toBeNull();
  return wave;
}
/** The ride ended from its Pause by End the run: Main stands, and the settlement is in the store. */
async function endToMain(at: Page): Promise<void> {
  for (const id of END) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
  expect(at.core.screen().id).toBe('main_menu');
  await settled(at.saves);
}
const longest = (saves: Saves): Record<string, number> => saves.account().records.longest;
/** The one Longest survived the account holds: its level and its amount. */
function theOne(saves: Saves): { level: string; amount: number } {
  const held = Object.entries(longest(saves));
  expect(held.map(([level]) => level), 'Longest survived is held for the ride\'s level and no other').toHaveLength(1);
  return { level: held[0]![0], amount: held[0]![1] };
}
/** What a quiet ride of so many seconds, ended by End the run on a store of its own, leaves as Longest survived. */
async function recordOf(seconds: number): Promise<{ level: string; amount: number }> {
  const at = await page(quietField);
  ride(at.core, seconds);
  await endToMain(at);
  return theOne(at.saves);
}

describe('OWED O354, G4 l.99, G5 l.101: Longest survived is recorded when a ride is settled', () => {
  it('a ride ended from Pause by End the run leaves the level\'s Longest survived, more than nothing', async () => {
    const at = await page(quietField);
    expect(longest(at.saves), 'nothing before the first ride').toEqual({});
    ride(at.core, SHORT_S);
    await endToMain(at);
    expect(Object.keys(at.saves.account().receipts), 'the ride is settled, once').toHaveLength(1);
    expect(theOne(at.saves).amount).toBeGreaterThan(0);
  });

  it('J18 l.224: a ride ended by a death leaves it too, and no less than the same ride ended at once', async () => {
    const ended = await recordOf(SHORT_S);
    const at = await page(quietField);
    ride(at.core, SHORT_S);
    toDefeat(at.core);
    expect(at.core.state()!.run.end?.route, 'a death, no Clear').not.toBe('clear');
    await settled(at.saves);
    const fallen = theOne(at.saves);
    expect(fallen.level).toBe(ended.level);
    expect(fallen.amount).toBeGreaterThanOrEqual(ended.amount);
  });

  it('a longer ride leaves more than a shorter one', async () => {
    const short = await recordOf(SHORT_S);
    const long = await recordOf(LONG_S);
    expect(long.level).toBe(short.level);
    expect(long.amount).toBeGreaterThan(short.amount);
  });

  it('"keeps the greater of the saved best and this run\'s": a lesser saved best rises to the ride\'s', async () => {
    const short = await recordOf(SHORT_S);
    const long = await recordOf(LONG_S);
    const at = await page(quietField);
    ride(at.core, LONG_S);
    await at.saves.changeAccount((draft) => { draft.records.longest[short.level] = short.amount; });
    await endToMain(at);
    expect(theOne(at.saves)).toEqual(long);
  });

  it('"keeps the greater of the saved best and this run\'s": a greater saved best stays, and a tie keeps it', async () => {
    const short = await recordOf(SHORT_S);
    const long = await recordOf(LONG_S);
    for (const best of [long, short]) {
      const at = await page(quietField);
      ride(at.core, SHORT_S);
      await at.saves.changeAccount((draft) => { draft.records.longest[best.level] = best.amount; });
      await endToMain(at);
      expect(theOne(at.saves), best === long ? 'a greater saved best' : 'a tie').toEqual(best);
    }
  });

  it('H5 l.127: it is committed with the receipt: a page loaded again on the store reads it', async () => {
    const at = await page(quietField);
    ride(at.core, SHORT_S);
    await endToMain(at);
    const again = createSaves({ door: memoryDoor(at.map) });
    await again.open();
    expect(Object.keys(again.account().receipts)).toHaveLength(1);
    expect(theOne(again).amount).toBeGreaterThan(0);
    expect(longest(again)).toEqual(longest(at.saves));
  });
});

describe('OWED O354, G4 l.99: the Bestiary\'s slain counts are recorded when a ride is settled', () => {
  it('each true kill of a body the Bestiary records is one slain count of its entry, and nothing else is counted', async () => {
    const at = await page();
    const entries = knownIds().bestiary;
    const slain: Record<string, number> = {};
    at.core.onStep = (_state, events) => {
      for (const event of events) {
        if (event.type !== 'enemyKilled' || killKind(event) !== 'kill' || !entries.has(event.body)) continue;
        slain[event.body] = (slain[event.body] ?? 0) + 1;
      }
    };
    expect(at.core.act(RIDE)).toBe('screen');
    for (let n = 0; Object.keys(slain).length === 0 && at.core.state()!.run.end === null && n < handLimit(); n += 1) at.core.step();
    expect(Object.keys(slain).length, 'the rules told a true kill of a body of the Bestiary').toBeGreaterThan(0);
    expect(at.saves.account().records.bestiary, 'nothing is tallied before the ride is settled').toEqual({});
    await endToMain(at);
    expect(at.saves.account().records.bestiary).toEqual(slain);
  });
});
