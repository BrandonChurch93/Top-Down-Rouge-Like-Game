// ROW O355, A RED TEST ALONE (the lead's wh16 of Dec 10, 2026, 7:54 AM MT; written by the weapons' helper as a
// sorter, no file of src touched): IMPORT DOES NOT GO THROUGH THE SAVE. The Export's half of the row is held
// on main by tests/app/no-dead-control.test.ts ("the Settings' own Export"); this file holds the Import's.
// THE PLAN:
//  - game-plan/SCREENS-menus.md l.547: "Two steps (LR405). The entry view: the box, `Paste your save code
//    here.`, and `CONTINUE`, dimmed while the box is empty. `CONTINUE` checks the code: a bad code stays on the
//    entry view with its line under the box and changes nothing; a good one opens the preview with `CANCEL`
//    and `IMPORT`"; "`This replaces this profile and any saved run. It does not combine them.`";
//  - game-plan/GAME-PLAN-exact-rules.md l.133, H8: "validate every schema key, value and known catalogue ID
//    before showing a preview or enabling Confirm (`LR85`)".
// AS MAIN 57b00891 STANDS: the road opens the screen (src/app/roads.ts l.96, l.113) and the binder's reducer
// asks two deeds, `preview_code` and `confirm_import` (src/ui/binders/import_save.ts l.113, l.115); no file of
// src/app knows either deed, none calls the save's `previewCode` or `confirmImport` (src/app/save/saves.ts
// l.267, l.269), and none hands the box its words (the binder's `typed`, l.104: "The typing itself is the
// app's"). So on the page the box stays empty, CONTINUE stays dim, and nothing is ever imported.
// PICK (mine, marked, undone by its owner in one line): THE SEAM. The page hands the words of the box to the
// core through one door, named here `pasted(words)`; how the page gets them (a paste, a field of the browser)
// is the owner's. Everything else is asked through the doors the core has: `act`, `screen`, the composed page.
// No number of the game is typed: the purse is what the save keeps of a full hand (it holds the wallet to its
// own cap), a sum no new profile holds; the words are the data's; the code is the save's own export.
import { describe, expect, it, vi } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CANCEL, CONTINUE, IMPORT, REFUSALS, screens } from '../../src/ui/binders/import_save';
import { words } from '../../src/ui/words';
import { composed, SEED, windowOf } from './helpers';

/** A test that reads carried files: its own limit (the lead's rule of named limits). */
const READS_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_FILES_MS });

const WINDOW = 'wide';
const SCREEN = screens[0];
const SETTINGS_GEAR = 'settings';
const OPEN_IMPORT = 'menu.settings.import';
/** More than any wallet holds: the save keeps of it what its own cap lets, and that is the purse of the code. */
const RICH = Number.MAX_SAFE_INTEGER;
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));

/** The code of a profile that holds a purse no new profile holds, as the save itself exports it, and that purse. */
async function givenCode(): Promise<{ code: string; purse: number }> {
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  await saves.open();
  const fresh = saves.account().gold;
  await saves.changeAccount((draft) => { Object.assign(draft, { gold: RICH }); });
  await settled(saves);
  const purse = saves.account().gold;
  expect(purse, 'the purse of the code is more than a new profile holds').toBeGreaterThan(fresh);
  return { code: saves.exportCode(), purse };
}

/** A page that saves, on a store of its own with a new profile, standing on Import Save's entry view. */
async function atImport(): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  await saves.open();
  expect(saves.status()).toBe('saved');
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves });
  expect(core.act(SETTINGS_GEAR)).toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (live(core).includes(OPEN_IMPORT)) break; core.act(tab); }
  expect(live(core), 'the group of the Settings that holds Import').toContain(OPEN_IMPORT);
  expect(core.act(OPEN_IMPORT)).toBe('screen');
  expect(core.screen().id).toBe(SCREEN);
  return { saves, core };
}

/** PICK: the door through which the page hands the core the words of the box. */
function paste(core: Core, code: string): void {
  const door = (core as Core & { pasted?: (words: string) => void }).pasted;
  expect(typeof door, 'PICK: the core has a door for the words of the box, `pasted(words)`').toBe('function');
  door!.call(core, code);
}

describe('O355: Import Save goes through the save (SCREENS-menus.md l.547; exact rules H8)', () => {
  it('the save itself reads its own code and would bring the purse: the half that stands', async () => {
    const { code, purse } = await givenCode();
    const { saves } = await atImport();
    const read = saves.previewCode(code);
    expect(read.ok).toBe(true);
    expect(saves.account().gold).not.toBe(purse);
  });

  it('"`CONTINUE`, dimmed while the box is empty": the entry view takes no CONTINUE and offers no IMPORT; CANCEL is live', async () => {
    const { core } = await atImport();
    expect(live(core)).not.toContain(CONTINUE);
    expect(live(core)).not.toContain(IMPORT);
    expect(live(core)).toContain(CANCEL);
    expect(core.act(CONTINUE)).toBe('none');
  });

  it('a code in the box lights CONTINUE, and nothing is changed by the pasting', async () => {
    const { code, purse } = await givenCode();
    const { saves, core } = await atImport();
    const before = saves.exportCode();
    paste(core, code);
    expect(core.screen().id).toBe(SCREEN);
    expect(live(core)).toContain(CONTINUE);
    expect(live(core)).not.toContain(IMPORT);
    expect(saves.exportCode()).toBe(before);
  });

  it('"a good one opens the preview with `CANCEL` and `IMPORT`", and the preview changes nothing', async () => {
    const { code, purse } = await givenCode();
    const { saves, core } = await atImport();
    const before = saves.exportCode(), entry = core.screen().moment;
    paste(core, code);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id).toBe(SCREEN);
    expect(core.screen().moment, 'the preview is a moment of its own').not.toBe(entry);
    expect(live(core)).toContain(IMPORT);
    expect(live(core)).toContain(CANCEL);
    expect(saves.exportCode()).toBe(before);
    expect(saves.account().gold).not.toBe(purse);
  });

  it('"This replaces this profile and any saved run": IMPORT brings the code\'s profile into the save and goes to the Title', async () => {
    const { code, purse } = await givenCode();
    const { saves, core } = await atImport();
    paste(core, code);
    core.act(CONTINUE);
    expect(core.act(IMPORT)).toBe('screen');
    await settled(saves);
    expect(core.screen().id).toBe('title');
    expect(saves.account().gold).toBe(purse);
    expect(saves.exportCode()).toBe(code);
    expect(saves.status()).toBe('saved');
  });

  it('CANCEL on the preview leaves the screen and brings nothing', async () => {
    const { code, purse } = await givenCode();
    const { saves, core } = await atImport();
    const before = saves.exportCode();
    paste(core, code);
    core.act(CONTINUE);
    expect(live(core)).toContain(IMPORT);
    expect(core.act(CANCEL)).toBe('screen');
    expect(core.screen().id).not.toBe(SCREEN);
    await settled(saves);
    expect(saves.exportCode()).toBe(before);
  });

  it('"a bad code stays on the entry view with its line under the box and changes nothing"', async () => {
    const { saves, core } = await atImport();
    const before = saves.exportCode(), bad = words(CONTINUE);
    expect(saves.previewCode(bad).ok, 'a word of the game is no code').toBe(false);
    expect(says(core, REFUSALS.invalid), 'no line before the code is checked').toBe(false);
    paste(core, bad);
    expect(says(core, REFUSALS.invalid), 'no line before the code is checked').toBe(false);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id).toBe(SCREEN);
    expect(says(core, REFUSALS.invalid), 'the line of a code that cannot be read').toBe(true);
    expect(live(core)).not.toContain(IMPORT);
    expect(core.act(IMPORT)).toBe('none');
    await settled(saves);
    expect(saves.exportCode()).toBe(before);
  });
});
