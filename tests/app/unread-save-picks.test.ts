// THE TWO PICKS OF A SAVE THIS BUILD CANNOT READ THAT NO TEST HELD (the keeper's row O3134, his ask of Dec 12,
// 2026, 12:43 AM MT: "name the test of main that holds each, or NONE"). The four picks are the scaffold
// builder's, made with the road of O3100 (work/reports/scaffold_builder.md, the entry of Dec 11, 2026, 7:14 AM
// MT). Two had no test of their own; they are held here as they stand, so that a turn of either is seen.
//
// PICK 1, an older save that no migrator brings to this build has the view of the broken one. The plan names
// two views (game-plan/SCREENS-menus.md l.550: "A save this build cannot read (too new, or broken) opens a full
// view before the Title"), and exact rules l.135, H9, names the two alike: "Invalid or future-version local data
// is not auto-replaced". The save calls such an account `invalid` (tests/app/save/saves.test.ts, "an older
// account with no migrator to this build is invalid, is kept, and is not replaced"), and the table of
// src/app/trouble.ts lays `invalid` on the damaged view (tests/app/unread-save-road.test.ts); no test launched a
// page on such a store. THIS FILE DOES: the page stands on that view, with its words and its three offers, and
// the store is as it was.
//
// PICK 3 (a), after PLAY WITHOUT SAVING the banner's and the Settings' Export hand the account the page plays in
// memory (H9: "playing in memory"; exact rules l.131, H7: the banner's offers are Retry save and Export code),
// not the code of the store, which is the view's own EXPORT CODE at the next launch. The rule was held on a
// storage that refuses (tests/app/trouble.test.ts, "Export code hands the page the code of the account in
// memory"), not on a page that played on from the view. THIS FILE DOES, for both troubles.
//
// The stores are made as tests/app/unread-save-road.test.ts makes them. No number and no word of the game is
// typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { LocalAccount, Saves } from '../../src/app/save/index';
import { NOTICE_DEED, unreadOf } from '../../src/app/trouble';
import { GROUNDS, OFFERS, SAYS, noticeMoment, press as pressNotice, screens as NOTICE_SCREENS } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { STORAGE } from '../../src/ui/binders/title';
import { PLAIN_MOMENT } from '../../src/ui/save-status-row';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The time one case may take, in ms: a short ride and two or three pages; a test's patience, not a number of the game. */
const CASE_MS = RIDES_LOOP_MS;
const TITLE = 'title';
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
/** The Settings' own Export (src/app/core.ts answers it by this id) and the tab of the Save group it stands in. */
const SETTINGS_EXPORT = 'menu.settings.export';
const SAVE_TAB = `menu.settings.${PLAIN_MOMENT}`;
const NOTICE = NOTICE_SCREENS[0];
const GROUND = GROUNDS[0];
/** The two troubles of a save that cannot be read, and what the save says of each at launch. */
const CASES: readonly { trouble: Trouble; local: LocalAccount }[] = [{ trouble: 'newer', local: 'newer' }, { trouble: 'damaged', local: 'invalid' }];
/** The view's second offer, in the plan's order: playing on. */
const playOn = (trouble: Trouble): string => OFFERS[trouble][[RIDE].length]!;
/** The banner's offer that asks the Export, by the deed its press asks. */
const bannerExport = (): string => {
  const found = OFFERS[STORAGE].find((control) => {
    const step = pressNotice({ trouble: STORAGE, ground: GROUND }, control);
    return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.exportCode;
  });
  if (found === undefined) throw new Error('The storage banner holds no offer that asks the Export.');
  return found;
};

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));

/** A store a first page left: its first ride paused, so the account and the ride are written. */
async function leftStore(window: string): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const first = createSaves({ door: memoryDoor(map) });
  await first.open();
  const rider = createCore({ window: windowOf(window), seed: SEED, saves: first });
  rider.act(RIDE);
  for (let n = 0; rider.screen().id !== HUD && n < handLimit(); n++) rider.step();
  rider.step();
  rider.act(PAUSE);
  rider.step();
  await first.retry();
  expect(map.size, 'the first page wrote its save').toBeGreaterThan([].length);
  return map;
}

describe('pick 1: an older save that no migrator brings to this build has the view of the broken one (l.550; H9)', () => {
  for (const window of WINDOWS) {
    it(`${window}: a page of a build one version on, with no migrator, stands on the damaged view; the store is as it was`, async () => {
      const map = await leftStore(window);
      const before = new Map(map);
      const rules = readSaveRules();
      // A build one version on that brings no account of before to its own.
      const saves = createSaves({ door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion + [RIDE].length, accountMigrators: {} } });
      await saves.open();
      expect(saves.local(), 'what the save says of the store at launch').toBe('invalid');
      const trouble = unreadOf(saves.local());
      expect(trouble, 'the trouble the table names for it').toBe('damaged');
      const core = createCore({ window: windowOf(window), seed: SEED, saves });
      expect(core.screen(), 'the view stands before the Title').toEqual({ id: NOTICE, moment: noticeMoment('damaged', GROUND) });
      expect(says(core, SAYS.damaged!), `the view says "${words(SAYS.damaged!)}"`).toBe(true);
      expect(live(core), 'the three offers').toEqual(expect.arrayContaining([...OFFERS.damaged]));
      expect(live(core), 'RIDE is not on the view').not.toContain(RIDE);
      await saves.retry();
      // "Invalid or future-version local data is not auto-replaced" (H9).
      expect(map, 'the store is as it was').toEqual(before);
    }, CASE_MS);
  }
});

describe('pick 3 (a): after PLAY WITHOUT SAVING the banner\'s and the Settings\' Export hand the account in memory (H9; H7)', () => {
  for (const { trouble, local } of CASES) {
    it(`${trouble}: each Export hands the code of the account the page plays, as it stands at the press, and the store is as it was`, async () => {
      const window = WINDOWS[[].length]!;
      const map = await leftStore(window);
      if (trouble === 'damaged') for (const [key, value] of [...map]) map.set(key, value.slice([].length, Math.floor(value.length / [key, value].length)));
      const before = new Map(map);
      const rules = readSaveRules();
      const saves: Saves = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - [RIDE].length } } : { door: memoryDoor(map) });
      await saves.open();
      expect(saves.local()).toBe(local);
      const core = createCore({ window: windowOf(window), seed: SEED, saves });
      const handed: string[] = [];
      core.onExport = (code) => { handed.push(code); };
      expect(core.act(playOn(trouble))).toBe('screen');
      expect(core.screen().id).toBe(TITLE);
      expect(core.banner()).toBe(STORAGE);

      // The banner's Export on the Title.
      const first = saves.exportCode();
      expect(first, 'the code of the account in memory is not the code of what the store holds').not.toBe(saves.readableExport());
      expect(core.act(bannerExport())).toBe('screen');
      expect(handed).toEqual([first]);

      // The account in memory moves; the Settings' Export hands it as it stands now.
      core.setQuickChests(!core.store.quickChests());
      const second = saves.exportCode();
      expect(second, 'the account in memory moved').not.toBe(first);
      expect(core.act(SETTINGS)).toBe('screen');
      expect(core.act(SAVE_TAB), 'the Save group\'s tab').toBe('screen');
      expect(core.act(SETTINGS_EXPORT)).toBe('screen');
      expect(handed).toEqual([first, second]);
      expect(core.act(BACK)).toBe('screen');

      // Each code is one a build of this page reads as an account.
      for (const code of handed) expect(saves.previewCode(code)).toMatchObject({ ok: true });
      await saves.retry();
      expect(map, 'the store is as it was').toEqual(before);
    }, CASE_MS);
  }
});
