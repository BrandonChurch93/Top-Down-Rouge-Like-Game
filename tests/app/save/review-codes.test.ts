// THE SAVE CODES OF A PLAY REVIEW ARE TAKEN IN BY THE GAME'S OWN IMPORT, AND EACH OPENS WHAT ITS LINE SAYS
// (kit/08-BUILD-ORDER.md l.39: "Each play review block carries ... the save codes that open what that review
// covers: at the least a new save, and a save with everything of that review open. One line for each code says
// what it opens. He takes a code in by the game's own import (game-plan/GAME-PLAN-exact-rules.md, H8)").
// THE THIRD CODE (the keeper's row O3461; the lead's kp100 (f) of Dec 12, 2026, 8:24 PM MT; the keeper's line of
// 8:26 PM MT: "the save of Play review 2 with the Revive bought, a third code beside the two ... 'everything of
// that review open' does NOT hold a bought Revive").
//
// WHAT A PLAYER MEETS, each clause on a page of its own that never held the game: he opens the Settings and
// Import Save, lays the code in the box, presses CONTINUE, reads the preview, presses IMPORT, and stands on the
// Title. Then: which Title it is, what the store holds on a page opened again, which levels Level Select holds
// open, whether Main's two earned doors are open, and whether a ride of the lord's level starts with its Revive.
// WHICH ROAD THIS RIDES (the keeper's word of 8:37 PM MT: rows O355 and O2914, the app builder's, are open):
// the CORE'S road (src/app/core.ts: `act`, `paste`), as tests/app/import-through-save.test.ts rides it. How a
// code comes into the box on a real page (a paste, typing) is the page's and is NOT ASKED here.
// The codes are made by tests/app/save/review-codes.ts; this file prints the three with their lines, for the
// block. No number, name or word of the game is typed here.
import '../../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore, SETTINGS } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { SETTINGS_OPENS } from '../../../src/app/roads';
import { createSaves, lockLine, memoryDoor } from '../../../src/app/save/index';
import type { Account, Saves } from '../../../src/app/save/index';
import { levelId } from '../../../src/sim/contract/data';
import { clearsOf, openLevel } from '../../../src/ui/binders/g2/account';
import { screens as HUD_SCREENS } from '../../../src/ui/binders/hud';
import { CONTINUE, IMPORT, screens as IMPORT_SCREENS, TITLE } from '../../../src/ui/binders/import_save';
import type { ImportView } from '../../../src/ui/binders/import_save';
import { isOpenLevel, viewOf as landViewOf } from '../../../src/ui/binders/land_view';
import { EARNED, screens as MAIN_SCREENS } from '../../../src/ui/binders/main_menu';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../../src/ui/binders/title';
import { isOpen, LANDS, viewOf as mapViewOf } from '../../../src/ui/binders/world_map';
import { words } from '../../../src/ui/words';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from '../helpers';
import { LAND, REVIEW_CODES, reviewCodes } from './review-codes';
import type { ReviewCode, ReviewCodeId } from './review-codes';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4, 2026):
// the limit of a file that begins a ride on the real loop (tests/ui/fit/patience.ts). No number of the game.
vi.setConfig({ testTimeout: RIDES_LOOP_MS });

// THE IDS OF THE SCREENS AND OF THE PRESSES are read from the binders that own them, none typed: the screen of
// each binder is the first of its `screens`; `TITLE` is the Import binder's own word for where IMPORT leads;
// `RIDE` and `TO_MAIN` are the Title's two presses.
const SCREEN = IMPORT_SCREENS[0];
const OPEN_IMPORT = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === SCREEN)![0];
const MAIN = MAIN_SCREENS[0];
const HUD = HUD_SCREENS[0];
const LEVELS = LAND.levels.map((l) => l.level);
const LAST = LEVELS[LEVELS.length - 1]!;
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

let made: Promise<ReviewCode[]> | null = null;
const codes = (): Promise<ReviewCode[]> => (made ??= reviewCodes());
const codeOf = async (id: ReviewCodeId): Promise<string> => (await codes()).find((c) => c.id === id)!.code;

interface Taken { core: Core; saves: Saves; account: Readonly<Account>; facts: NonNullable<ImportView['facts']> }
/** A page of a browser that never held the game takes the code in by the Settings' Import; what it then holds, and its preview. */
async function takenIn(code: string): Promise<Taken> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW_NAMES[0]!), seed: SEED, saves });
  expect(core.act(SETTINGS), 'the Settings open').toBe('screen');
  expect(core.act(OPEN_IMPORT), 'Import Save opens').toBe('screen');
  expect(core.paste(code), 'the code stands in the box').toBe(true);
  expect(core.act(CONTINUE), 'the code is read and its preview opens').toBe('screen');
  const facts = (core.view() as ImportView).facts;
  expect(facts, 'a preview of the code').not.toBeNull();
  expect(core.act(IMPORT), 'IMPORT takes the press').toBe('screen');
  expect(core.screen().id).toBe(TITLE);
  await saves.retry();
  expect(saves.status()).toBe('saved');
  // A page opened again on what the store now holds reads the same profile.
  const again = createSaves({ door: memoryDoor(new Map(map)) });
  await again.open();
  expect(again.account()).toEqual(saves.account());
  return { core, saves, account: saves.account(), facts: facts! };
}
/**
 * The core steps until the field stands. THE BOUND is a count of STEPS held under `RIDES_LOOP_MS`, which is a
 * number of milliseconds taken here as a count, so that no number of this file's own is typed: it is there only
 * so that a ride which reaches no field ends with a line of its own.
 */
function toField(core: Core): Core {
  for (let step = 0; core.screen().id !== HUD; step += 1) {
    if (step > RIDES_LOOP_MS) throw new Error(`The ride reached no field: the screen is ${core.screen().id}`);
    core.step();
  }
  return core;
}
/** The first ride, begun by RIDE on the first Title. */
function ridden(core: Core): Core {
  expect(core.act(RIDE), 'RIDE takes the press').not.toBe('none');
  return toField(core);
}
/**
 * A ride of the review's last level, the lord's, begun as the Ride screen's own deed begins it (src/app/core.ts
 * `rideAt`: "the same function, the same seed, view, loan and options"). The returning Title holds no RIDE
 * (src/ui/binders/title.ts `press`); the presses from Main to the Loadout are NOT ASKED here.
 */
function riddenLast(core: Core): Core {
  core.rideAt(levelId({ land: LAND.number, level: LAST }));
  return toField(core);
}
/** The profile of a first launch, as the save makes it. */
async function firstLaunch(): Promise<Readonly<Account>> {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  return saves.account();
}

describe('the save codes of Play review 2 (kit/08-BUILD-ORDER.md l.39; row O3461)', () => {
  it('are three, each with one line that says what it opens, and no two are the same', async () => {
    const all = await codes();
    expect(all.map((c) => c.id)).toEqual([...REVIEW_CODES]);
    expect(all.filter((c) => c.opens.trim().length === 0 || c.opens.includes('\n')).map((c) => c.id)).toEqual([]);
    expect(new Set(all.map((c) => c.code)).size).toBe(all.length);
    expect(new Set(all.map((c) => c.opens)).size).toBe(all.length);
    console.log(`THE SAVE CODES OF PLAY REVIEW 2\n${all.map((c) => `${c.opens}\n${c.code}`).join('\n')}`);
  });

  it('the first is a new save: the profile of a first launch, on the first Title, and RIDE rides the first level with no Revive', async () => {
    const { core, account, facts } = await takenIn(await codeOf('new'));
    expect(account).toEqual(await firstLaunch());
    expect(facts.furthest).toEqual({ land: LAND.code, cleared: 0 });
    expect(openLevel(account)).toEqual({ land: LAND.code, level: LEVELS[0] });
    const start = ridden(core).state()!.meta.start;
    expect(start.level).toBe(levelId({ land: LAND.number, level: LEVELS[0]! }));
    expect(start.purchases.revive).toBe(false);
  });

  it('the second opens everything of the review: every level of its land is open in Level Select, the lord\'s too, no land beyond it, and Main is reached with its two earned doors open', async () => {
    const { core, account, facts } = await takenIn(await codeOf('open'));
    expect(facts.furthest).toEqual({ land: LAND.code, cleared: LEVELS.length - 1 });
    expect(clearsOf(account, LAND.code)).toEqual(LEVELS.slice(0, -1));
    expect(openLevel(account)).toEqual({ land: LAND.code, level: LAST });
    const select = landViewOf(account, { land: LAND.code });
    expect(select.land).toBe(LAND.code);
    expect(LEVELS.filter((level) => !isOpenLevel(select, level)), 'levels locked in Level Select').toEqual([]);
    expect(LANDS.filter((land) => isOpen(mapViewOf(account), land.number)).map((land) => land.code), 'the lands open on the World Map').toEqual([LAND.code]);
    // Main is reached from the Title, and neither earned door says its lock line.
    expect(core.act(TO_MAIN), 'MAIN MENU stands on the Title and takes the press').toBe('screen');
    expect(core.screen().id).toBe(MAIN);
    expect(EARNED.filter((door) => texts(core).includes(words(lockLine(door)))), 'doors of Main that say their lock line').toEqual([]);
    // Nothing else is given.
    expect(account.gold).toBe((await firstLaunch()).gold);
    expect(account.purchases).toEqual([]);
    expect(Object.keys(account.receipts)).toEqual([]);
  });

  it('the third is the second with the Revive bought: a ride of the lord\'s level begun from it starts with its Revive, the same ride from the second with none, and nothing else of the two profiles differs', async () => {
    const open = await takenIn(await codeOf('open'));
    const bought = await takenIn(await codeOf('open_revive'));
    expect(bought.account.purchases.length).toBe(open.account.purchases.length + 1);
    expect({ ...bought.account, purchases: open.account.purchases }).toEqual(open.account);
    const [without, withIt] = [riddenLast(open.core).state()!.meta.start, riddenLast(bought.core).state()!.meta.start];
    expect(without.purchases.revive).toBe(false);
    expect(withIt.purchases.revive).toBe(true);
    expect({ ...withIt.purchases, revive: false }).toEqual(without.purchases);
    expect(withIt.level).toBe(levelId({ land: LAND.number, level: LAST }));
    expect(without.level).toBe(withIt.level);
  });
});
