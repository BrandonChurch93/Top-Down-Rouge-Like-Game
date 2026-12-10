// OWED (O355, its first half): THE IMPORT DOES NOT GO THROUGH THE SAVE. The row of the keeper's list
// (work/OWED.md, O355): "Export and Import do not go through the save; the remapped keys are not saved". Taken by
// the keeper's word of Dec 10, 2026, 6:42 AM MT, with the yes of the screens app builder of 6:43 AM; its reach is
// his ruling of 6:54 AM: "the red stops at the save's own answer: with a code in the box by the binder's own
// `typed` (src/ui/binders/import_save.ts), a press of preview_code reaches saves.previewCode with that code and a
// press of confirm_import reaches saves.confirmImport (a Saves that records its calls); how a pasted code comes
// to the box (the page's door) is NOT asserted".
//
// THE PLAN: game-plan/SCREENS-menus.md l.547 (Import Save, two steps: `CONTINUE` asks the save to read the code,
// `IMPORT` on the preview replaces the profile); game-plan/GAME-PLAN-exact-rules.md l.133 (H8: the code is read,
// checked and previewed before anything is replaced; a Confirm replaces the account).
//
// WHAT STANDS, READ on 3f875a44 before this file was written: the binder asks rightly (`press`: the deeds
// `preview_code` and `confirm_import`, each with the code of the box); the core hands a deed that is none of its
// own to the account's change (src/app/core.ts, `done`), which knows neither, so the press is refused; by search,
// `saves.previewCode` and `saves.confirmImport` are called by no file of src outside src/app/save. The Export
// half of the row is held on main (tests/app/no-dead-control.test.ts, tests/app/trouble.test.ts).
//
// NOT DONE, and NOT ASSERTED here (the app builder's ruling): the page's door by which a pasted code comes to
// the box. PICK (his ruling of 6:54 AM; game-plan/SCREENS-menus.md l.547): the box is filled here by the road's
// own view standing in, the binder's `typed` laid over the view the road first gives; the preview's view the same
// way, with the facts of the binder's own fixture (src/ui/binders/fixtures/account.ts, Save B) where the save's
// answer is not yet laid by the core.
//
// NOT HELD here: what the preview shows of the save's answer; a refused code and its line; the Title the
// Import ends on and the profile replaced (the save's own, tests/app/save/saves.test.ts); the page in a browser.
//
// No number of the game is typed: the code is the save's own export of another store's account.
import '../ui/fit/limit-loop';
import { afterEach, describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ROADS, SETTINGS_OPENS } from '../../src/app/roads';
import type { Where } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { saveBCode } from '../../src/ui/binders/fixtures/account';
import { CONTINUE, IMPORT, typed } from '../../src/ui/binders/import_save';
import type { ImportView } from '../../src/ui/binders/import_save';
import { READS_FILES_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, windowOf } from './helpers';

/** The time one case may take, in ms: it reads carried layouts and rides no loop (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const IMPORT_SAVE_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const IMPORT_SAVE = 'import_save';
/** The row of the Settings that opens Import Save (src/app/roads.ts, `SETTINGS_OPENS`). */
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === IMPORT_SAVE)![0];
const ROAD = ROADS[IMPORT_SAVE]!;

/** A page on a store: the save opened, and the app's core over it. */
async function page(window: string): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves }) };
}
/** The code of an account of another store, as its save exports it (exact-rules l.133, H8). */
async function codeOfAnother(): Promise<string> {
  const other = createSaves({ door: memoryDoor(new Map<string, string>()) });
  await other.open();
  return other.exportCode();
}
/**
 * PICK (the app builder's ruling of 6:54 AM): the box holds a code by the binder's own `typed`, laid over the
 * view the road first gives; with `previewed`, the view is the preview's, its facts the binder's fixture. The
 * page's door for a pasted code is not there and is not asserted.
 */
function boxHolds(code: string, previewed: boolean): void {
  const first = ROAD.view.bind(ROAD);
  vi.spyOn(ROAD, 'view').mockImplementation((account, was, where) => {
    if (was !== undefined && was !== null) return was;
    const filled = typed(first(account, undefined, where) as ImportView, code);
    return previewed ? { ...filled, facts: saveBCode() } : filled;
  });
}
/** From the Title to Import Save: the gear, the group that holds the row, the row. */
function toImport(core: Core, at: string): void {
  expect(core.screen().id, at).toBe('title');
  expect(core.act(SETTINGS), `${at}: the gear`).toBe('screen');
  const row = (): boolean => composed(core).controls.some((c) => c.id === ROW && c.enabled);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (row()) break; core.act(tab); }
  expect(row(), `${at}: a group of the Settings shows the row ${ROW} live`).toBe(true);
  expect(core.act(ROW), `${at}: the row ${ROW}`).toBe('screen');
  expect(core.screen().id, at).toBe(IMPORT_SAVE);
}
/** Where the screen stands, as the binder's press is told it: from the Title's Settings, over no paused run, the moments unread by the press. */
const where = (core: Core): Where => ({ family: core.layout().family, moments: [], paused: false, bindings: core.bindings() });
const live = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);

afterEach(() => { vi.restoreAllMocks(); });

describe('O355: the Import goes through the save (SCREENS-menus.md l.547; exact-rules l.133, H8)', () => {
  for (const window of WINDOWS) {
    it(`${window}: CONTINUE with a code in the box asks the save to read that code`, async () => {
      const { saves, core } = await page(window);
      const code = await codeOfAnother();
      expect(saves.previewCode(code).ok, `${window}: the save reads the code of another store's account`).toBe(true);
      const asked = vi.spyOn(saves, 'previewCode');
      boxHolds(code, false);
      toImport(core, window);
      expect((core.view() as ImportView).pasted, `${window}: the box holds the code`).toBe(code);
      expect(live(core, CONTINUE), `${window}: CONTINUE is lit with a code in the box`).toBe(true);
      // The binder asks rightly: the deed of the press names the code.
      expect(ROAD.press(core.view(), CONTINUE, where(core)), `${window}: the binder's deed`).toMatchObject({ kind: 'deed', deed: { type: 'preview_code', code } });
      const taken = core.act(CONTINUE);
      expect(asked.mock.calls, `${window}: the press of CONTINUE (taken as "${taken}") reaches saves.previewCode with the code`).toEqual([[code]]);
    }, IMPORT_SAVE_MS);

    it(`${window}: IMPORT on the preview asks the save to replace the profile with that code`, async () => {
      const { saves, core } = await page(window);
      const code = await codeOfAnother();
      const asked = vi.spyOn(saves, 'confirmImport');
      boxHolds(code, true);
      toImport(core, window);
      expect((core.view() as ImportView).pasted, `${window}: the preview is of the code`).toBe(code);
      expect(live(core, IMPORT), `${window}: IMPORT is lit on the preview`).toBe(true);
      expect(ROAD.press(core.view(), IMPORT, where(core)), `${window}: the binder's deed`).toMatchObject({ kind: 'deed', deed: { type: 'confirm_import', code } });
      const taken = core.act(IMPORT);
      expect(asked.mock.calls, `${window}: the press of IMPORT (taken as "${taken}") reaches saves.confirmImport with the code`).toEqual([[code]]);
    }, IMPORT_SAVE_MS);
  }
});
