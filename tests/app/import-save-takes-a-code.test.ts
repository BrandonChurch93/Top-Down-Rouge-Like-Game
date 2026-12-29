// IMPORT SAVE TAKES A CODE (the app's builder's row of Dec 10, 2026, 6:28 PM MT, "no button looks live and does
// nothing"; floor reader 6's walk: the `paste_box` of import_save is drawn live and core.act answers nothing).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He copied his save code on one device (Settings, `Export save
// code`) and opens Settings, `Import save code` on another. The box says `Paste your save code here.` He taps
// it, pastes, types: no letter comes into the box, CONTINUE stays dim, and CANCEL is the one way on. His save
// cannot be brought in.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.69, Import save code: "Opens paste box, validates strict unpadded
// base64url canonical round-trip, CRC32C, `account_schema_version`, and keys and catalogue IDs in that order
// (LR85), then shows Import preview (version, land/clear counts, gold, mounts, weapons, explicit replacement
// warning) before Confirm or Cancel (Exact Rules H8)". game-plan/SCREENS-menus.md l.547: "`CONTINUE`, dimmed
// while the box is empty". game-plan/LEAD-RULINGS.md LR404: "The paste box holds a long code on up to four
// lines".
//
// WHY, by reading (the tree of d6a0b45a; the same four files read on main caf5e0f3). The binder is whole:
// src/ui/binders/import_save.ts `typed` ("The typing itself is the app's"), `press` (CONTINUE asks the deed
// `preview_code`, IMPORT the deed `confirm_import`). The save is whole: src/app/save/saves.ts `previewCode`,
// `confirmImport`. Between them nothing stands: no line of src calls `typed`, `previewCode` or `confirmImport`;
// src/app/roads.ts holds the view with an empty box and no door of the core changes it; src/app/core.ts knows
// neither deed; src/app/game.ts hears no paste and no typed letter.
//
// WHAT IS HELD HERE, under Node, with no page: the core's side. The screen opens with an empty box and a dim
// CONTINUE, and the save reads the code it wrote (both stand today). Words handed to the box stand in the
// road's view and light CONTINUE; CONTINUE on a good code shows the preview and changes nothing; IMPORT brings
// the profile and goes to the Title; CANCEL from the preview changes nothing; a broken code is refused with
// its line and the profile stands (all red today).
// NOT HELD HERE: the page's own taker of a paste and of typed letters (src/app/game.ts: a built page alone
// shows it); the box's look with a long code (tests/ui/binders/import_save.test.ts holds it); the order of the
// save's checks (tests/app/save holds it).
//
// A PICK, MARKED: the name of the door by which the page hands the core the box's words is no line of the plan
// and is the app's builder's to give. This file reads it loosely by ONE name, `DOOR`, after the binder's own
// `typed` and the core's `heard` (a key heard by Remap keys), so that it is red by its expects and not by its
// types. UNDO: change the one name.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { BOX_CONTROL, CANCEL, CONTINUE, IMPORT, TITLE, importMoment, screens, typed } from '../../src/ui/binders/import_save';
import type { ImportView } from '../../src/ui/binders/import_save';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

/** The limit of a test of this file: it reads carried files and presses a few controls. */
const TEST_MS = READS_FILES_MS;
/** More gold than a fresh profile holds, asked of the save: the save keeps what its rules let a purse hold. Not a number of the game. */
const ASKED = Number.MAX_SAFE_INTEGER;
const WINDOW = 'wide';
const GEAR = 'settings';
const IMPORT_ROW = 'menu.settings.import';
/** The door's name: the PICK of this file's head. */
const DOOR = 'paste';
type Typed = (words: string) => unknown;

const settled = (saves: Saves): Promise<unknown> => saves.retry();
const control = (core: Core, id: string) => composed(core).controls.find((c) => c.id === id);
const view = (core: Core): ImportView => core.view() as ImportView;

/** The code of a profile with a full purse, written by the save itself, and the purse it holds: what tells the brought profile from the one that stood. */
async function richCode(): Promise<{ code: string; rich: number }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const fresh = saves.account().gold;
  await saves.changeAccount((draft) => { Object.assign(draft, { gold: ASKED }); });
  await settled(saves);
  const rich = saves.account().gold;
  expect(rich).toBeGreaterThan(fresh);
  return { code: saves.exportCode(), rich };
}

/** A fresh page that saves, its Settings opened from the Title and Import save code pressed. */
async function atImport(): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves });
  expect(core.screen().id).toBe(TITLE);
  core.act(GEAR);
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (control(core, IMPORT_ROW) !== undefined) break;
    core.act(tab);
  }
  expect(control(core, IMPORT_ROW)?.enabled, 'Import save code stands live in the Settings of the Title').toBe(true);
  core.act(IMPORT_ROW);
  expect(core.screen().id).toBe(screens[0]);
  return { saves, core };
}

/** The page's hand: the words of the box given to the core. */
function hand(core: Core, words: string): void {
  const door = (core as unknown as Record<string, unknown>)[DOOR];
  expect(typeof door, `the core has a door \`${DOOR}\` by which the page hands it the words of the paste box`).toBe('function');
  (door as Typed).call(core, words);
}

describe('Import Save takes a code (GAME-PLAN-settings.md l.69; SCREENS-menus.md l.547)', () => {
  it('warns at confirmation that blocked storage makes the replacement temporary and keeps no ride', async () => {
    const { code, rich } = await richCode();
    const saves = createSaves({ door: shutDoor(new Map()).door });
    await saves.open();
    const core = createCore({ window: windowOf('phoneUpright'), seed: SEED, saves });
    core.act(GEAR);
    core.act('menu.settings.group_save');
    core.act(IMPORT_ROW);
    core.paste(code);
    core.act(CONTINUE);
    const preview = composed(core);
    expect(preview.controls.some(c => c.id === IMPORT && c.enabled)).toBe(true);
    const warning = preview.items.find(item => item.kind === 'text' && /temporary/i.test(item.text));
    expect(warning).toMatchObject({ text: expect.stringMatching(/replaces this profile.*no unfinished ride is kept/is) });
    expect(view(core).facts?.gold).toBe(rich);
    expect(saves.account().gold).not.toBe(rich);
  }, TEST_MS);

  it('opens with an empty box and CONTINUE dim, and the save reads the code it wrote', async () => {
    const { code, rich } = await richCode();
    const { saves, core } = await atImport();
    expect(view(core).pasted).toBe('');
    expect(core.screen().moment).toBe(importMoment(typed(view(core), '')));
    expect(control(core, BOX_CONTROL)?.enabled, 'the box is drawn live').toBe(true);
    expect(control(core, CONTINUE)?.enabled, 'CONTINUE is dim while the box is empty').toBe(false);
    expect(saves.previewCode(code).ok).toBe(true);
    expect(saves.account().gold).not.toBe(rich);
  }, TEST_MS);

  it('words handed to the box stand in the view and light CONTINUE', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    hand(core, code);
    expect(view(core).pasted).toBe(code);
    expect(core.screen().moment).toBe(importMoment(typed(view(core), code)));
    expect(control(core, CONTINUE)?.enabled, 'CONTINUE is lit with a code in the box').toBe(true);
    hand(core, '');
    expect(control(core, CONTINUE)?.enabled, 'CONTINUE is dim again once the box is emptied').toBe(false);
  }, TEST_MS);

  it('CONTINUE on a good code shows the preview and changes nothing; IMPORT brings the profile and goes to the Title', async () => {
    const { code, rich } = await richCode();
    const { saves, core } = await atImport();
    hand(core, code);
    expect(core.act(CONTINUE)).not.toBe('none');
    expect(view(core).facts, 'the save read the code: its facts stand in the view').not.toBeNull();
    expect(view(core).facts?.gold).toBe(rich);
    expect(core.screen().id).toBe(screens[0]);
    expect(core.screen().moment).toBe(importMoment(view(core)));
    await settled(saves);
    expect(saves.account().gold, 'the preview replaced nothing').not.toBe(rich);
    expect(core.act(IMPORT)).not.toBe('none');
    await settled(saves);
    expect(core.screen().id).toBe(TITLE);
    expect(saves.account().gold, 'the profile of the code stands').toBe(rich);
  }, TEST_MS);

  it('CANCEL from the preview changes nothing', async () => {
    const { code, rich } = await richCode();
    const { saves, core } = await atImport();
    hand(core, code);
    core.act(CONTINUE);
    expect(view(core).facts).not.toBeNull();
    expect(core.act(CANCEL)).not.toBe('none');
    await settled(saves);
    expect(core.screen().id).toBe(SETTINGS);
    expect(saves.account().gold).not.toBe(rich);
  }, TEST_MS);

  it('a broken code is refused with its line and the profile stands', async () => {
    const { code, rich } = await richCode();
    const { saves, core } = await atImport();
    // The code with its last letter gone: the save's own check refuses it.
    const broken = code.slice(0, -1);
    expect(saves.previewCode(broken).ok).toBe(false);
    hand(core, broken);
    expect(core.act(CONTINUE)).not.toBe('none');
    expect(view(core).facts).toBeNull();
    expect(view(core).refusal, 'the refusal stands in the view').not.toBeNull();
    expect(core.screen().id).toBe(screens[0]);
    expect(core.screen().moment).toBe(importMoment(view(core)));
    await settled(saves);
    expect(saves.account().gold).not.toBe(rich);
    hand(core, code);
    expect(view(core).refusal, 'new words in the box take the old refusal off').toBeNull();
  }, TEST_MS);
});
