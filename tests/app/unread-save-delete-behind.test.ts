// WHAT STANDS BEHIND THE DELETE ON A PAGE WHOSE SAVE THIS BUILD CANNOT READ (the keeper's row O3129: "the Delete
// opened from the view of a save that cannot be read is the one composed Delete, drawn over the Settings: what
// stands behind it there is not seen on a page").
//
// THE PLAN: game-plan/SCREENS-menus.md l.550: "A save this build cannot read (too new, or broken) opens a full
// view before the Title ... `DELETE SAVE` (`button.warn`, which opens the two-step Delete). Playing on puts the
// banner of rule BN on every menu". game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version
// local data is not auto-replaced ... playing in memory"; l.131, H7: "avoid a saved check mark ... Settings says
// what is available". game-plan/GAME-PLAN-settings.md l.67, the Save status row: "Read-only status showing
// storage scope (`Saved on this device`, `Saved in this browser` ..., `Progress cannot be saved` with `Retry
// save`, or `Dusk Knight is open in another tab` read-only notice)".
//
// WHAT THE TREE HOLDS ALREADY (tests/app/unread-save-road.test.ts): on such a page, once the player plays on, the
// Settings' Save group says the storage trouble's words and neither word of a storage scope (src/ui/save-status-row
// .ts, `SCOPE_KEYS`, `STATUS_SAYS`). The Delete is ONE composed screen, and the Settings drawn behind its prompt
// are the layout file's own, whose Save status row says a storage scope.
// ASKED HERE, under Node, in the showcase's windows, for both troubles and both steps of the Delete:
//  (1) on the Delete opened FROM THE VIEW, nothing drawn says that the save is kept (no word of `SCOPE_KEYS`):
//      this page has read no save and writes none;
//  (2) on the Delete opened FROM THE SETTINGS after PLAY WITHOUT SAVING, the same: the Save status row the player
//      pressed DELETE SAVE beside said the storage trouble, and behind the prompt no row says a scope in its place.
// THE CONTROLS say what the test stands on: the Delete is drawn (its title, its two buttons live), and the
// Settings of the page played on say the trouble and no scope.
// NOT HELD HERE, the owner's or the lead's PICK: WHAT stands behind the Delete opened from the view (the view
// itself, the Settings told the trouble, or nothing); every other word and part behind the prompt; the built
// page (NOT MEASURED: the row's own words ask a look at a page). No number and no word of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS, SETTINGS_TAB, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CANCEL, GO_ON, STEPS, TITLES, deleteMoment, screens as DELETE_SCREENS } from '../../src/ui/binders/delete_save';
import type { DeleteStep } from '../../src/ui/binders/delete_save';
import { GROUNDS, OFFERS, noticeMoment, screens as NOTICE_SCREENS } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { STORAGE } from '../../src/ui/binders/title';
import { PLAIN_MOMENT, SCOPE_KEYS, STATUS_MOMENT, STATUS_SAYS } from '../../src/ui/save-status-row';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The time one case may take, in ms: a short ride and a few pages; a test's patience, not a number of the game. */
const CASE_MS = RIDES_LOOP_MS;
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const NOTICE = NOTICE_SCREENS[0];
const GROUND = GROUNDS[0];
const DELETE = DELETE_SCREENS[0];
/** The Settings' own DELETE SAVE, by its control (game-plan/SCREENS-menus.md l.577). */
const SETTINGS_DELETE = 'menu.settings.delete';
/** The two troubles of a save that cannot be read (tests/app/unread-save-road.test.ts, CASES). */
const TROUBLES_UNREAD: readonly Trouble[] = ['newer', 'damaged'];

const said = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const says = (core: Core, key: string): boolean => said(core).includes(words(key));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The words of a storage scope that stand on the screen: each says that the save is kept. */
const scopesSaid = (core: Core): string[] => SCOPE_KEYS.map((key) => words(key)).filter((word) => said(core).includes(word));

/** A store a first page left: its first ride paused, so the account and the ride are written (as tests/app/unread-save-road.test.ts makes one). */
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
  expect(map.size, 'the first page wrote its save').toBeGreaterThan(0);
  return map;
}
/** A save opened on a store: by a build one version under the store's (`newer`), or by this build. */
async function opened(map: Map<string, string>, trouble: Trouble): Promise<Saves> {
  const rules = readSaveRules();
  const saves = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - 1 } } : { door: memoryDoor(map) });
  await saves.open();
  return saves;
}
/** A page opened on a store it cannot read: it stands on the view. */
async function pageOn(window: string, trouble: Trouble): Promise<Core> {
  const map = await leftStore(window);
  if (trouble === 'damaged') for (const [key, value] of [...map]) map.set(key, value.slice(0, Math.floor(value.length / 2)));
  const core = createCore({ window: windowOf(window), seed: SEED, saves: await opened(map, trouble) });
  expect(core.screen(), 'what the test stands on: the view of the trouble').toEqual({ id: NOTICE, moment: noticeMoment(trouble, GROUND) });
  return core;
}
/** That page played on, standing on its Settings' Save group. */
async function onSaveGroup(window: string, trouble: Trouble): Promise<Core> {
  const core = await pageOn(window, trouble);
  expect(core.act(OFFERS[trouble][1]!), 'PLAY WITHOUT SAVING').toBe('screen');
  expect(core.act(SETTINGS), 'the gear').toBe('screen');
  expect(SETTINGS_TAB.test(`menu.settings.${PLAIN_MOMENT}`)).toBe(true);
  expect(core.act(`menu.settings.${PLAIN_MOMENT}`), 'the Save group\'s tab').toBe('screen');
  return core;
}
/** The Delete as it must be drawn at a step, whatever stands behind it: its title said, its two buttons live. */
function isDelete(core: Core, step: DeleteStep): void {
  expect(core.screen()).toEqual({ id: DELETE, moment: deleteMoment(step) });
  expect(says(core, TITLES[step]), `the prompt's title "${words(TITLES[step])}"`).toBe(true);
  expect(live(core)).toEqual(expect.arrayContaining([CANCEL, GO_ON[step]]));
}

describe('behind the Delete on a page whose save this build cannot read, nothing says the save is kept (SCREENS-menus l.550; exact rules H7, H9; settings l.67; row O3129)', () => {
  for (const window of WINDOWS) {
    for (const trouble of TROUBLES_UNREAD) {
      it(`${window}, ${trouble}: THE CONTROL, the page played on: its Settings' Save group says the storage trouble and no storage scope, and DELETE SAVE is live there`, async () => {
        const core = await onSaveGroup(window, trouble);
        expect(core.screen()).toEqual({ id: SETTINGS, moment: STATUS_MOMENT[STORAGE] });
        expect(says(core, STATUS_SAYS[STORAGE])).toBe(true);
        expect(scopesSaid(core)).toEqual([]);
        expect(live(core)).toContain(SETTINGS_DELETE);
      }, CASE_MS);

      it(`${window}, ${trouble}: (1) the Delete opened from the view, at each of its two steps: no word of a storage scope stands on the screen`, async () => {
        const core = await pageOn(window, trouble);
        expect(scopesSaid(core), 'what the test stands on: the view says no scope').toEqual([]);
        expect(core.act(OFFERS[trouble][2]!), 'DELETE SAVE on the view').toBe('screen');
        const found: string[] = [];
        for (const step of STEPS) {
          isDelete(core, step);
          found.push(...scopesSaid(core).map((word) => `step ${step}: "${word}"`));
          if (step !== STEPS[STEPS.length - 1]) expect(core.act(GO_ON[step])).toBe('screen');
        }
        expect(found).toEqual([]);
      }, CASE_MS);

      it(`${window}, ${trouble}: (2) the Delete opened from the Settings of the page played on, at each of its two steps: no word of a storage scope stands on the screen`, async () => {
        const core = await onSaveGroup(window, trouble);
        expect(core.act(SETTINGS_DELETE), 'DELETE SAVE in the Settings').toBe('screen');
        const found: string[] = [];
        for (const step of STEPS) {
          isDelete(core, step);
          found.push(...scopesSaid(core).map((word) => `step ${step}: "${word}"`));
          if (step !== STEPS[STEPS.length - 1]) expect(core.act(GO_ON[step])).toBe('screen');
        }
        expect(found).toEqual([]);
      }, CASE_MS);
    }
  }
});
