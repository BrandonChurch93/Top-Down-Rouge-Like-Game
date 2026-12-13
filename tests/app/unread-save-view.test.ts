// A SAVE THIS BUILD CANNOT READ OPENS NO VIEW BEFORE THE TITLE: THE PAGE STARTS AS A NEW GAME AND SAYS NOTHING.
//
// THE PLAN: game-plan/SCREENS-menus.md l.550, Storage and tab notices: "A save this build cannot read (too new,
// or broken) opens a full view before the Title: `menu.save.incompatible` for a save from a newer version, or
// `menu.save.unreadable` for a broken one (PROPOSAL of Project Planner, Nov 30, 2026), then three worded buttons:
// `EXPORT CODE` (`menu.save.export_code`; main, in focus), `PLAY WITHOUT SAVING` (second; `menu.save.play_unsaved`)
// (LR509), `DELETE SAVE` (`button.warn`, which opens the two-step Delete). Playing on puts the banner of rule BN
// on every menu". game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset, the export first and in focus; the reset does not wait for an export (LR409)".
//
// WHAT A PLAYER MEETS: the browser holds a save written by a newer build (the page is an older copy from a
// cache), or one that is damaged. The page opens on the first launch's Title with RIDE and the gear, as for a
// player who never rode; the Settings' Save group says the save is kept in this browser. Nothing tells that a
// save is there and was not read, and none of the three offers is on any screen.
//
// WHERE IT COMES FROM, read and not changed here: the save knows it (src/app/save/saves.ts, `local()`: 'newer',
// 'invalid'; "data this build may not read; it is not replaced ... the game plays in memory until reset() or an
// import"), and the view has its binder with its moments and its offers (src/ui/binders/save_notices.ts: the
// troubles `newer` and `damaged`); no line of src/app asks the save for `local()`, so the road never opens the
// view. The cure is not floor reader 7's (src/app/core.ts, the road).
//
// MEASURED before this file (floor reader 7, Dec 11, 2026, under Node, wide and phoneUpright): with a store whose
// account is of a version over the build's, and with one whose record is cut, the page stands on
// title/first_ride with [settings, menu.title.ride] live, Enter begins a first ride, and the Settings' Save
// group reads as on a page that saves.
//
// The view, its moments, its words and its offers are the binder's own names; the two stores are made by the
// save itself (a page of a build one version under the store's; a store whose records are cut short). No number
// and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { OFFERS, SAYS, TITLE, noticeMoment, screens as NOTICE_SCREENS } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { layoutMoments } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

/**
 * The named windows of config/showcase.json (its `windows` also holds a note). Named here and not read from
 * tests/app/pause-page.ts, which main does not hold yet: this file reads no file that main lacks.
 */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The time one case may take, in ms: a short ride and two pages; a test's patience, not a number of the game. */
const CASE_MS = RIDES_LOOP_MS;
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
/** The view of a save that cannot be read, by its binder's folder. */
const NOTICE = NOTICE_SCREENS[0];
/** The two troubles of a save that cannot be read, and what the save says of each at launch (src/app/save/saves.ts, LocalAccount). */
const CASES: readonly { trouble: Trouble; local: string }[] = [{ trouble: 'newer', local: 'newer' }, { trouble: 'damaged', local: 'invalid' }];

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
  expect(map.size, 'the first page wrote its save').toBeGreaterThan(0);
  return map;
}

/** A page opened on a store it cannot read: of a newer version (the page's build reads one version under it), or damaged (every record cut short). */
async function pageOn(window: string, trouble: Trouble | null): Promise<{ saves: Saves; core: Core }> {
  const map = await leftStore(window);
  const rules = readSaveRules();
  if (trouble === 'damaged') for (const [key, value] of [...map]) map.set(key, value.slice(0, Math.floor(value.length / 2)));
  const saves = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - 1 } } : { door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves }) };
}

describe('a save this build cannot read opens its view before the Title (SCREENS-menus.md l.550; exact rules H9)', () => {
  it(`the control, ${WINDOWS[0]}: a save the build reads opens the Title, and no offer of the view is on it`, async () => {
    const { saves, core } = await pageOn(WINDOWS[0]!, null);
    expect(saves.local()).toBe('loaded');
    expect(core.screen().id).toBe(TITLE);
    for (const { trouble } of CASES) for (const offer of OFFERS[trouble]) expect(live(core), offer).not.toContain(offer);
  }, CASE_MS);

  for (const window of WINDOWS) {
    for (const { trouble, local } of CASES) {
      it(`${window}, ${trouble}: the page opens on the view, which says why and holds its three offers, the export in focus`, async () => {
        const { saves, core } = await pageOn(window, trouble);
        // The save knows it: what the test stands on.
        expect(saves.local(), 'what the save says of the store at launch').toBe(local);
        // The window holds the view's file for this trouble: the view can be laid.
        const moment = noticeMoment(trouble, 'title');
        expect(moment, `the binder names a moment for ${trouble}`).not.toBeNull();
        expect(layoutMoments(core.layout().family), `the window holds ${NOTICE}/${moment}`).toContain(`${NOTICE}/${moment}`);
        // THE RED: the page opens on the Title of a first launch, and says nothing.
        expect(core.screen(), 'the view stands before the Title').toEqual({ id: NOTICE, moment });
        expect(says(core, SAYS[trouble]!), `the view says "${words(SAYS[trouble]!)}"`).toBe(true);
        expect(live(core), 'the three offers').toEqual(expect.arrayContaining([...OFFERS[trouble]]));
        // "the export first and in focus" (H9); "`EXPORT CODE` (main, in focus)" (l.550).
        expect(new Focus().on(core.screen(), composed(core).controls), 'the focus the view opens with').toBe(OFFERS[trouble][0]);
        // No ride is begun under it by the Title's RIDE.
        expect(live(core), 'RIDE is not on the view').not.toContain(RIDE);
      }, CASE_MS);
    }
  }
});
