// OWED O2722, THE DEEDS' PROGRESS AND THEIR GRANTS AT THE SETTLEMENT: A RED, by floor reader 4 (the keeper's
// word of Dec 10, 2026, 10:28 AM MT; the lead's standing rule of 7:54 AM MT the same day; the scaffold builder's
// yes of 10:37 AM MT: "THE DEEDS' PROGRESS AND GRANTS (G5 l.101): NOT in hand, NOT built. YES: write the failing
// test alone"). The row's other open thing that wants no new key, the fresh of a mount won, is the scaffold
// builder's own and built by his word (tests/app/mount-fresh.test.ts, his): nothing of it is held here.
// src/app/settle.ts says it in its head on main 57b00891 (l.12 to l.13: "NOT DONE here ... the tallies (the
// Bestiary's counts, the records, the deeds)"), and no line of src/app writes `records.achievements` at a
// ride's end.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.101 (G5): "Record actual kills, Bestiary, Longest survived,
// triggered deed progress and completed achievement grants ... on every terminal route"; "Reaching a goal that
// says Win still requires Clear; choosing Fall, End the run, Restart or Abandon cannot grant it"; "Award
// achievements from committed events only, grant once". The count test of each deed is its row's own in the
// achievements' table (src/data/tables.json, "Count test"):
//   Slayer of Hosts: "Lifetime true rider kills under G4 through the terminal tick. Boss helpers, scripted clears
//     and escapes do not add.";
//   Keeper of the Bestiary: "Count different Bestiary body IDs with a true kill under G4.";
//   Dawnbringer: "Count different campaign level IDs with a Clear receipt.";
//   Unscathed: "At least one Clear receipt with zero hits taken in that run".
// THE GRANT IS NEW: LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it (src/app/save/account.ts, `fresh`):
// "a thing is NEW from the moment it is revealed, won or granted until it has stood whole in view once in its
// own place".
//
// WHAT THIS FILE PINS NOT, each the builder's own to pick: where the tally is made (the settlement's `also` or
// elsewhere); whether a count is kept past its target (the Store reads the lesser of the two: src/ui/binders/
// store.ts, `deedDone`); which id carries NEW at a grant, the reward's or the deed's (the account takes either:
// account.ts l.398, the PICK there); that a grant writes `unlocks` (the Store reads a deed's thing as owned from
// the count alone: store.ts, `stateOf`).
// NOT WRITTEN HERE, each owed by the same clause: the five other deeds (All Six Ablaze, Bound in Union, Forge
// Master, Rider of Every Beast, Unbroken Oath: each wants a ride this file does not make); Restart and Abandon
// as routes that grant no Clear; the count shown on Results "on change".
//
// The store is the save's own door of memory, as in tests/app/tallies-settled.test.ts (O354) and
// tests/app/mount-road.test.ts, whose ways of riding are taken: a ride of real modules to its first true kill,
// ended from Pause by End the run; a whole first level on a quiet field to its Clear. No number of the game is
// typed here.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { killKind } from '../../src/sim/contract/state';
import { firstRideStart } from '../../src/sim/index';
import type { Modules } from '../../src/sim/index';
import { ITEMS, deedTarget, stateOf, viewOf as storeOf } from '../../src/ui/binders/store';
import { RIDE } from '../../src/ui/binders/title';
import { handLimit, quietField, SEED, windowOf } from './helpers';

/** The deeds held here, by the plan's own ids (src/data/tables.json, the achievements' table). */
const SLAYER = 'achievement_slayer_of_hosts';
const KEEPER = 'achievement_keeper_of_the_bestiary';
const DAWN = 'achievement_dawnbringer';
const UNSCATHED = 'achievement_unscathed';
/** The presses that end a ride from its Pause: Pause, Leave, End the run, its confirm (tests/app/end-run-main.test.ts). */
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** The time one ride of a whole level may take, in ms: a test's patience, not a number of the game (tests/app/mount-road.test.ts). */
const RIDE_MS = 180_000;

interface Page { saves: Saves; core: Core }
async function page(modules?: () => Modules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves, ...(modules === undefined ? {} : { modules }) }) };
}
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const deeds = (saves: Saves): Record<string, number> => saves.account().records.achievements;
const countOf = (saves: Saves, deed: string): number => deeds(saves)[deed] ?? 0;
/** The thing of the Store a deed opens, by the Store's own reading of the data. */
const rewardOf = (deed: string) => ITEMS.find((item) => item.lock.kind === 'deed' && item.lock.deed === deed);
/** What the Store says of a deed's thing on the account as it stands: locked by the deed, or owned. */
const storeSays = (saves: Saves, deed: string) => stateOf(storeOf(saves.account()), rewardOf(deed)!);
/** How often the grant of a deed is NEW in the account: the reward's id and the deed's, counted together. */
const freshOf = (saves: Saves, deed: string): number => saves.account().fresh.filter((id) => id === deed || id === rewardOf(deed)?.id).length;

/** What a ride told of its true kills: all of them, and those of a body the Bestiary records, by body. */
interface Told { kills: number; slain: Record<string, number> }
/**
 * A first ride of the real modules from the Title, stepped to its first true kill of a body of the Bestiary,
 * with every true kill heard to the ride's last step (G4: "through the terminal tick"). `before` is done on the
 * account while the ride stands. Ended from Pause by End the run: Main stands and the settlement is in the store.
 */
async function killingRide(before: (at: Page) => Promise<void> = async () => {}): Promise<Page & Told> {
  const at = await page();
  const entries = knownIds().bestiary;
  const told: Told = { kills: 0, slain: {} };
  at.core.onStep = (_state, events) => {
    for (const event of events) {
      if (event.type !== 'enemyKilled' || killKind(event) !== 'kill') continue;
      told.kills += 1;
      if (entries.has(event.body)) told.slain[event.body] = (told.slain[event.body] ?? 0) + 1;
    }
  };
  expect(at.core.act(RIDE)).toBe('screen');
  for (let n = 0; Object.keys(told.slain).length === 0 && at.core.state()!.run.end === null && n < handLimit(); n += 1) at.core.step();
  expect(Object.keys(told.slain).length, 'the rules told a true kill of a body of the Bestiary').toBeGreaterThan(0);
  // No boss's fight began: every true kill heard is a kill of the rider's lifetime (G4: "Boss helper deaths count for ... raw run kills, not lifetime kills").
  expect(at.core.state()!.stats.bossStartTicks).toEqual([]);
  await before(at);
  for (const id of END) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
  expect(at.core.screen().id).toBe('main_menu');
  await settled(at.saves);
  expect(Object.keys(at.saves.account().receipts), 'the ride is settled, once').toHaveLength(1);
  return { ...at, ...told };
}

/** A whole first level on a quiet field to its Clear, from an empty store. The settlement is in the store. */
async function clearedPage(): Promise<Page> {
  const at = await page(quietField);
  expect(at.core.act(RIDE)).toBe('screen');
  const level = at.core.data.level(firstRideStart().level);
  const limit = level.lengthS * at.core.data.stepHz * 2;
  for (let n = 0; at.core.state()!.run.end === null && n < limit; n += 1) if (!at.core.step()) break;
  expect(at.core.state()!.run.end?.route).toBe(CLEAR);
  await settled(at.saves);
  return at;
}

describe('OWED O2722, G5 l.101: the deeds\' progress is recorded when a ride is settled, on a route that is no Clear', () => {
  it('the data names the four deeds, each with a target, and the Store sells a thing each opens', () => {
    for (const deed of [SLAYER, KEEPER, DAWN, UNSCATHED]) {
      expect(knownIds().deeds.has(deed), deed).toBe(true);
      expect(deedTarget(deed), `${deed}: its target`).toBeGreaterThan(0);
      expect(rewardOf(deed), `${deed}: the thing it opens`).toBeDefined();
    }
  });

  it('Slayer of Hosts: the lifetime kills rise by the ride\'s true kills, from nothing and from a count held', async () => {
    const first = await killingRide();
    expect(first.kills).toBeGreaterThan(0);
    expect(countOf(first.saves, SLAYER), 'from nothing: the ride\'s true kills').toBe(first.kills);
    const second = await killingRide(async (at) => { await at.saves.changeAccount((draft) => { draft.records.achievements[SLAYER] = first.kills; }); });
    expect(countOf(second.saves, SLAYER), 'from a count held: the count and the ride\'s true kills').toBe(first.kills + second.kills);
  });

  it('Keeper of the Bestiary: the different bodies slain are counted, and a body slain before adds nothing', async () => {
    const first = await killingRide();
    const bodies = Object.keys(first.slain);
    expect(countOf(first.saves, KEEPER), 'from nothing: the different bodies of the Bestiary the ride slew').toBe(bodies.length);
    const second = await killingRide(async (at) => {
      await at.saves.changeAccount((draft) => { draft.records.bestiary = { ...first.slain }; draft.records.achievements[KEEPER] = bodies.length; });
    });
    expect(countOf(second.saves, KEEPER), 'the bodies slain before and the new ones, each once').toBe(new Set([...bodies, ...Object.keys(second.slain)]).size);
  });

  it('"choosing Fall, End the run ... cannot grant it": a ride ended by End the run adds nothing to a deed of a Clear', async () => {
    const at = await killingRide();
    expect(countOf(at.saves, DAWN)).toBe(0);
    expect(countOf(at.saves, UNSCATHED)).toBe(0);
    for (const deed of [DAWN, UNSCATHED]) expect(storeSays(at.saves, deed), deed).toBe('deed');
  });
});

describe('OWED O2722, G5 l.101: a deed completed is granted at the settlement, once', () => {
  it('Slayer of Hosts one kill short of its target: the ride\'s kills complete it, the Store reads its thing as owned, and the grant is NEW once', async () => {
    const target = deedTarget(SLAYER)!;
    const at = await killingRide(async (at) => {
      await at.saves.changeAccount((draft) => { draft.records.achievements[SLAYER] = target - 1; });
      expect(storeSays(at.saves, SLAYER), 'before the ride is settled').toBe('deed');
      expect(freshOf(at.saves, SLAYER)).toBe(0);
    });
    expect(countOf(at.saves, SLAYER)).toBeGreaterThanOrEqual(target);
    expect(storeSays(at.saves, SLAYER), 'after the ride is settled').toBe('owned');
    expect(freshOf(at.saves, SLAYER), 'the grant is NEW (LR430 (1): "revealed, won or granted"), once').toBe(1);
  });

  it('"grant once": a deed completed before, its NEW seen, is not granted again by a later ride', async () => {
    const target = deedTarget(SLAYER)!;
    const at = await killingRide(async (at) => { await at.saves.changeAccount((draft) => { draft.records.achievements[SLAYER] = target; draft.fresh = []; }); });
    expect(countOf(at.saves, SLAYER)).toBeGreaterThanOrEqual(target);
    expect(storeSays(at.saves, SLAYER)).toBe('owned');
    expect(freshOf(at.saves, SLAYER), 'nothing is NEW a second time').toBe(0);
  });
});

describe('OWED O2722, G5 l.101: the deeds of a Clear, on a whole first level cleared on a quiet field', () => {
  let at: Page;
  beforeAll(async () => { at = await clearedPage(); }, RIDE_MS);

  it('Dawnbringer: the level cleared is one level with a Clear receipt', () => {
    const cleared = new Set(Object.values(at.saves.account().receipts).filter((r) => r.route === CLEAR).map((r) => r.level));
    expect(cleared.size, 'the ride left one Clear receipt').toBe(1);
    expect(countOf(at.saves, DAWN)).toBe(cleared.size);
  });

  it('Unscathed: a Clear with no hit taken completes it: the Store reads its thing as owned, and the grant is NEW once', () => {
    expect(at.core.state()!.stats.hitsTaken, 'no hit was taken on the quiet field').toBe(0);
    expect(countOf(at.saves, UNSCATHED)).toBeGreaterThanOrEqual(deedTarget(UNSCATHED)!);
    expect(storeSays(at.saves, UNSCATHED)).toBe('owned');
    expect(freshOf(at.saves, UNSCATHED)).toBe(1);
  });
});
