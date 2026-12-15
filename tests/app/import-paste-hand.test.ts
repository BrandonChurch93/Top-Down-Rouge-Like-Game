// THE PAGE HANDS THE BOX OF IMPORT SAVE ITS WORDS: A PASTE ON THE PAGE, AND THE BOX'S OWN PRESS (the lead's row
// of Dec 10, 2026, 7:00 PM MT, on floor reader 7's finding: "Settings, Import save code takes no code: the box
// opens, nothing can enter, CONTINUE never lights"; the app's builder's word of 7:01 PM MT: "a listener of a
// paste on the page that hands the words to `core.paste` while Import save code stands, and the box's own
// press").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He copied his save code on another device and opens Settings,
// `Import save code`. He presses Ctrl+V, or taps the box that says `Paste your save code here.`: nothing comes
// into the box, CONTINUE stays dim, and his save cannot be brought in.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.69, Import save code: "Opens paste box, validates ... then shows
// Import preview ... before Confirm or Cancel (Exact Rules H8)". game-plan/SCREENS-menus.md l.547: "a paste
// box"; "`CONTINUE`, dimmed while the box is empty".
//
// WHERE THE HALVES LIE. The core's door is the scaffold builder's and whole (`Core.paste`, src/app/code-in.ts;
// tests/app/import-through-save.test.ts and tests/app/import-save-takes-a-code.test.ts hold it). The page's
// half is two hands (src/app/code-hand.ts), which src/app/game.ts lays on the browser's own paste and on every
// press of a control. HELD HERE, under Node, over a real core and a real save, with a made clipboard:
// - a paste while Import Save stands lays its words in the box and lights CONTINUE, and the save then reads the
//   code; a paste on any other screen is not taken and changes nothing; a paste that bears no words leaves the
//   box as it was;
// - a press of the box asks the clipboard for its words, once, and lays them the same way; a press of any other
//   control, and a press of anything on another screen, asks the clipboard nothing;
// - a browser that refuses the reading, a browser with no clipboard, one whose clipboard cannot be read, and a
//   clipboard that holds no words leave the box as it was, and nothing is thrown;
// - while the preview stands the box takes no words (the core's own rule: what IMPORT brings is what was shown),
//   and a press of the box asks the clipboard nothing;
// - Ctrl+V and the Mac's Command+V are left to the browser while the box takes words (a key the page takes for
//   itself brings no paste), and are the page's own keys everywhere else;
// - a finger on the box is answered at its lift while the box takes words (`asksAtLift`; why, at the function).
// NOT HELD HERE, and NOT MEASURED by this file: that the built page hears the browser's paste and the press
// (src/app/game.ts; tests/app/import-paste-page-check.mjs asks it of the built page). Typed letters: not built
// (a fork the app's builder carries to the lead).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { asksAtLift, boxPressed, boxTakes, PASTE_KEY, pasteHeard, pasteKeys, PLAIN_WORDS } from '../../src/app/code-hand';
import type { ClipReader } from '../../src/app/code-hand';
import { CODE_SCREEN } from '../../src/app/code-in';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { BOX_CONTROL, CANCEL, CONTINUE, importMoment, typed } from '../../src/ui/binders/import_save';
import type { ImportView } from '../../src/ui/binders/import_save';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and presses a few controls. */
const TEST_MS = READS_FILES_MS;
/** More gold than a fresh profile holds, asked of the save: the save keeps what its rules let a purse hold. Not a number of the game. */
const ASKED = Number.MAX_SAFE_INTEGER;
const WINDOW = WINDOW_NAMES[0]!;
const GEAR = 'settings';
const IMPORT_ROW = 'menu.settings.import';
/** What a paste may bear about a code: a space and the ends of lines (a code copied out of a letter). */
const ABOUT = ' \n';

const settled = (saves: Saves): Promise<unknown> => saves.retry();
const control = (core: Core, id: string) => composed(core).controls.find((c) => c.id === id);
const view = (core: Core): ImportView => core.view() as ImportView;

/** The code of a profile with a full purse, written by the save itself, and the purse it holds. */
async function richCode(): Promise<{ code: string; rich: number }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => { Object.assign(draft, { gold: ASKED }); });
  await settled(saves);
  return { code: saves.exportCode(), rich: saves.account().gold };
}
/** A fresh page that saves, its Settings opened from the Title with the group that holds Import save code. */
async function atSettings(): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves });
  core.act(GEAR);
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (control(core, IMPORT_ROW) !== undefined) break;
    core.act(tab);
  }
  expect(control(core, IMPORT_ROW)?.enabled, 'Import save code stands live').toBe(true);
  return { saves, core };
}
/** The same page with Import save code pressed: the box stands, empty. */
async function atImport(): Promise<{ saves: Saves; core: Core }> {
  const at = await atSettings();
  at.core.act(IMPORT_ROW);
  expect(at.core.screen().id).toBe(CODE_SCREEN);
  expect(view(at.core).pasted).toBe('');
  return at;
}
/** A paste as the browser's event bears it: words of the plain kind, and none of any other. */
const pasteOf = (words: string) => ({ getData: (kind: string): string => (kind === PLAIN_WORDS ? words : '') });
/** A made clipboard that counts its readings. */
function clipOf(answer: () => Promise<string>): ClipReader & { asked: number } {
  const clip = { asked: 0, readText: (): Promise<string> => { clip.asked += 1; return answer(); } };
  return clip;
}
/** The box as it stands: the screen, its moment, the words in the box, and whether CONTINUE takes a press. */
const stands = (core: Core): unknown => ({ screen: core.screen(), view: core.view(), lit: control(core, CONTINUE)?.enabled });

describe('a paste on the page lays its words in the box of Import Save (GAME-PLAN-settings.md l.69; SCREENS-menus.md l.547)', () => {
  it('while Import Save stands the words stand in the box and CONTINUE is lit; the save then reads the code', async () => {
    const { code, rich } = await richCode();
    const { saves, core } = await atImport();
    expect(control(core, CONTINUE)?.enabled, 'CONTINUE is dim while the box is empty').toBe(false);
    expect(pasteHeard(core, pasteOf(`${ABOUT}${code}${ABOUT}`)), 'the paste is taken').toBe(true);
    expect(view(core).pasted, 'the code, without what stood about it').toBe(code);
    expect(core.screen().moment).toBe(importMoment(typed(view(core), code)));
    expect(control(core, CONTINUE)?.enabled, 'CONTINUE is lit').toBe(true);
    expect(core.act(CONTINUE)).not.toBe('none');
    expect(view(core).facts?.gold, 'the save read the pasted code').toBe(rich);
    await settled(saves);
    expect(saves.account().gold, 'the preview replaced nothing').not.toBe(rich);
  }, TEST_MS);

  it('a paste on another screen is not taken and changes nothing: the Settings, and the Title', async () => {
    const { code } = await richCode();
    const { core } = await atSettings();
    for (const where of ['the Settings', 'the Title']) {
      expect(core.screen().id === SETTINGS, `${where}: the first turn alone stands on the Settings`).toBe(where === 'the Settings'); // row O4170: the premise of the title
      const before = stands(core);
      expect(pasteHeard(core, pasteOf(code)), where).toBe(false);
      expect(stands(core), where).toEqual(before);
      core.act('back');
    }
  }, TEST_MS);

  it('a paste that bears no words, or no words of the plain kind, leaves the box as it was', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    expect(pasteHeard(core, pasteOf(code))).toBe(true);
    const before = stands(core);
    expect(pasteHeard(core, pasteOf('')), 'no words').toBe(false);
    expect(pasteHeard(core, pasteOf(ABOUT)), 'spaces alone').toBe(false);
    expect(pasteHeard(core, null), 'an event with no bearer').toBe(false);
    expect(pasteHeard(core, undefined), 'an event with no bearer').toBe(false);
    expect(stands(core)).toEqual(before);
  }, TEST_MS);

  it('while the preview stands the box takes no words', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    expect(pasteHeard(core, pasteOf(code))).toBe(true);
    core.act(CONTINUE);
    expect(view(core).facts).not.toBeNull();
    const before = stands(core);
    expect(pasteHeard(core, pasteOf(code.slice(1)))).toBe(false);
    expect(stands(core)).toEqual(before);
    expect(core.act(CANCEL)).not.toBe('none');
  }, TEST_MS);
});

describe("a press of the box asks the clipboard for its words (the app's builder's pick: a phone has no Ctrl+V)", () => {
  it('the box pressed: the clipboard is read once, its words stand in the box and CONTINUE is lit', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    expect(control(core, BOX_CONTROL)?.enabled, 'the box is drawn live').toBe(true);
    const clip = clipOf(() => Promise.resolve(`${code}${ABOUT}`));
    expect(await boxPressed(core, BOX_CONTROL, clip), 'the words are taken').toBe(true);
    expect(clip.asked).toBe(1);
    expect(view(core).pasted).toBe(code);
    expect(control(core, CONTINUE)?.enabled, 'CONTINUE is lit').toBe(true);
  }, TEST_MS);

  it('a press of any other control of Import Save, and of any control on another screen, asks the clipboard nothing', async () => {
    const { code } = await richCode();
    const clip = clipOf(() => Promise.resolve(code));
    const { core } = await atImport();
    for (const id of composed(core).controls.map((c) => c.id).filter((id) => id !== BOX_CONTROL)) {
      expect(await boxPressed(core, id, clip), id).toBe(false);
    }
    expect(view(core).pasted).toBe('');
    const other = (await atSettings()).core;
    const before = stands(other);
    for (const id of [BOX_CONTROL, ...composed(other).controls.map((c) => c.id)]) expect(await boxPressed(other, id, clip), `the Settings: ${id}`).toBe(false);
    expect(stands(other)).toEqual(before);
    expect(clip.asked, 'the clipboard was never read').toBe([].length);
  }, TEST_MS);

  it('a browser that refuses, a browser with no clipboard, a clipboard that cannot be read or throws, and one with no words leave the box as it was', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    expect(pasteHeard(core, pasteOf(code))).toBe(true);
    const before = stands(core);
    const refuses = clipOf(() => Promise.reject(new Error('the browser refused the reading')));
    expect(await boxPressed(core, BOX_CONTROL, refuses), 'refused').toBe(false);
    expect(refuses.asked).toBe(1);
    expect(await boxPressed(core, BOX_CONTROL, undefined), 'no clipboard').toBe(false);
    expect(await boxPressed(core, BOX_CONTROL, {}), 'a clipboard that cannot be read').toBe(false);
    expect(await boxPressed(core, BOX_CONTROL, { readText: () => { throw new Error('the browser threw at the asking'); } }), 'thrown at the asking').toBe(false);
    expect(await boxPressed(core, BOX_CONTROL, clipOf(() => Promise.resolve(''))), 'no words').toBe(false);
    expect(await boxPressed(core, BOX_CONTROL, clipOf(() => Promise.resolve(ABOUT))), 'spaces alone').toBe(false);
    expect(stands(core)).toEqual(before);
  }, TEST_MS);

  it('the clipboard answers after the player has left Import Save: nothing is laid anywhere', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    let answer: (words: string) => void = () => undefined;
    const clip = clipOf(() => new Promise<string>((done) => { answer = done; }));
    const asked = boxPressed(core, BOX_CONTROL, clip);
    expect(core.act(CANCEL)).not.toBe('none');
    expect(core.screen().id).toBe(SETTINGS);
    const before = stands(core);
    answer(code);
    expect(await asked).toBe(false);
    expect(stands(core)).toEqual(before);
  }, TEST_MS);

  it('while the preview stands a press of the box asks the clipboard nothing', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    expect(pasteHeard(core, pasteOf(code))).toBe(true);
    core.act(CONTINUE);
    expect(view(core).facts).not.toBeNull();
    const before = stands(core);
    const clip = clipOf(() => Promise.resolve(code));
    expect(await boxPressed(core, BOX_CONTROL, clip)).toBe(false);
    expect(clip.asked, 'the clipboard was never read').toBe([].length);
    expect(stands(core)).toEqual(before);
  }, TEST_MS);
});

describe('what the page asks before it takes a key or a finger for itself', () => {
  /** A key as the browser tells it. */
  const key = (code: string, ctrlKey: boolean, metaKey: boolean) => ({ code, ctrlKey, metaKey });
  const OTHER_KEY = 'KeyC';

  it('the box takes words on Import Save until the preview stands, and nowhere else', async () => {
    const { code } = await richCode();
    expect(boxTakes((await atSettings()).core), 'the Settings').toBe(false);
    const { core } = await atImport();
    expect(boxTakes(core), 'the empty box').toBe(true);
    pasteHeard(core, pasteOf(code));
    expect(boxTakes(core), 'a code in the box').toBe(true);
    core.act(CONTINUE);
    expect(boxTakes(core), 'the preview').toBe(false);
    core.act(CANCEL);
    expect(boxTakes(core), 'the Settings again').toBe(false);
  }, TEST_MS);

  it('Ctrl+V and Command+V are the browser\'s while the box takes words; V alone, another key, and both chords elsewhere are the page\'s', async () => {
    const { core } = await atImport();
    expect(pasteKeys(core, key(PASTE_KEY, true, false)), 'Ctrl+V').toBe(true);
    expect(pasteKeys(core, key(PASTE_KEY, false, true)), 'Command+V').toBe(true);
    expect(pasteKeys(core, key(PASTE_KEY, false, false)), 'V alone').toBe(false);
    expect(pasteKeys(core, key(OTHER_KEY, true, false)), 'Ctrl with another key').toBe(false);
    const other = (await atSettings()).core;
    expect(pasteKeys(other, key(PASTE_KEY, true, false)), 'Ctrl+V on the Settings').toBe(false);
    expect(pasteKeys(other, key(PASTE_KEY, false, true)), 'Command+V on the Settings').toBe(false);
  }, TEST_MS);

  it('a finger on the box is answered at its lift while the box takes words; every other control, and the box elsewhere, as it was', async () => {
    const { code } = await richCode();
    const { core } = await atImport();
    expect(asksAtLift(core, BOX_CONTROL)).toBe(true);
    for (const id of composed(core).controls.map((c) => c.id).filter((id) => id !== BOX_CONTROL)) expect(asksAtLift(core, id), id).toBe(false);
    pasteHeard(core, pasteOf(code));
    core.act(CONTINUE);
    expect(asksAtLift(core, BOX_CONTROL), 'the preview').toBe(false);
    expect(asksAtLift((await atSettings()).core, BOX_CONTROL), 'the Settings').toBe(false);
  }, TEST_MS);
});
