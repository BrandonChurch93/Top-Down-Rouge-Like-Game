// ROW O795, THE CURE'S OWN HALF: a code laid in the box of Import Save after a copy the browser refused can be
// left, read, and copied by hand; and where Import takes no press nothing is laid.
//
// THE PICK (the lead's kp135 (10) of Dec 13, 2026, 11:34 AM MT, "MY PICK, logged, to undo by taking the lay
// out"): "where the browser refuses the copy of an Export, the code is laid in the paste box of Import,
// selected, to be copied by hand; the line Save code copied. is shown only where the copy was made; no new
// word." Floor reader 1's failing test holds the lay itself (tests/app/export-refused-box.test.ts) and names
// what it leaves to the cure: "selected", the way back, an Export pressed from the Pause, the built page.
// THE PLAN: game-plan/GAME-PLAN-settings.md l.68 ("Generates and copies the portable account code"), l.69
// ("Opens paste box"; Import is dimmed over a paused run); game-plan/SCREENS-menus.md l.547 ("a paste box";
// "`CONTINUE`, dimmed while the box is empty").
//
// WHAT IS HELD HERE
// - the way back: CANCEL on the box so opened leaves to the Settings' Save group, Export live, and the line
//   "Save code copied." is said there only after a copy made;
// - the code is laid as a paste lays one: CONTINUE reads it and the preview stands;
// - MY PICK (src/app/core.ts `refused`, its undo there): the code is laid only where the Import row itself
//   opens. Over a paused run a copy refused leaves the Settings as they stood;
// - an answer of the page that finds the player gone from the Settings, and a refusal no Export was pressed
//   for, lay nothing;
// - "SELECTED, TO BE COPIED BY HAND", the page's (src/app/code-hand.ts): the browser's own copy on the page
//   (`copyHeard`) bears the box's words whole while the box holds words, and the key of a copy with Ctrl or the
//   Mac's Command is left to the browser there (`copyKeys`), as the paste's key is;
// - src/app/game.ts lays the two on the browser's `copy` and on its keys, and takes the listener off again
//   (READ in its text: the page itself is not ridden under Node).
// NOT HELD HERE, said plainly:
// - a LOOK of selection: the view of Import Save has no word for it and the kit no form; none is drawn;
// - A FINGER: a page of canvas has no selection a finger can lift, and a phone has no key of a copy; where the
//   browser refuses the copy there, the code stands in the box and this build gives the finger no way to take
//   it. A NAMED GAP, for the lead;
// - a page that reads only (the same line of `refused` as the paused run; not ridden here);
// - the built page in a browser that refuses the clipboard (the page check's).
// No number of the game is typed: the window is the showcase's, the code the save's own.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COPY_KEY, copyHeard, copyKeys, PLAIN_WORDS } from '../../src/app/code-hand';
import { CODE_SCREEN } from '../../src/app/code-in';
import { BACK, createCore, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CANCEL, CONTINUE } from '../../src/ui/binders/import_save';
import type { ImportView } from '../../src/ui/binders/import_save';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps at most. */
const TEST_MS = READS_FILES_MS;
const EXPORT = 'menu.settings.export';
const IMPORT_ROW = 'menu.settings.import';
/** The line the Save group says once the page tells it the code was copied (src/data/text.json). */
const COPIED = words('menu.save.export_done');
/** The page's own text, read as text: it is not loaded under Node. */
const GAME = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');

interface Page { saves: Saves; core: Core; handed: string[] }
const control = (core: Core, id: string) => composed(core).controls.find((c) => c.id === id);
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const view = (core: Core): ImportView => core.view() as ImportView;
/** The Settings' group that holds Export, shown. */
function toSaveGroup(core: Core): void {
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (control(core, EXPORT) !== undefined) break;
    core.act(tab);
  }
  expect(control(core, EXPORT)?.enabled, 'the group that holds Export, live').toBe(true);
}
/** A page that saves; every code handed to the page is kept in `handed`, and the page answers nothing by itself. */
async function page(): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  const handed: string[] = [];
  core.onExport = (code) => { handed.push(code); };
  return { saves, core, handed };
}
/** The same page at the Settings' Save group, opened from the Title. */
async function atSave(): Promise<Page> {
  const at = await page();
  expect(at.core.act(SETTINGS), 'the Settings open').toBe('screen');
  toSaveGroup(at.core);
  return at;
}
/** The same page with a ride begun and paused, the Settings opened from the Pause, the Save group shown. */
async function pausedSave(): Promise<Page> {
  const at = await page();
  at.core.act('menu.title.ride');
  at.core.step();
  at.core.act('pause');
  at.core.step();
  expect(at.core.act(PAUSE_SETTINGS)).toBe('screen');
  toSaveGroup(at.core);
  return at;
}
/** Export pressed and the browser's refusal told: the code that was handed to the page. */
function refusedAt(at: Page): string {
  expect(at.core.act(EXPORT), 'the press of Export').toBe('screen');
  at.core.exported(false);
  return at.handed[at.handed.length - 1]!;
}
/** What a copy on the page bears, as the browser's event does (`ClipboardEvent.clipboardData`): it keeps what was set. */
function bearer(): { setData(kind: string, words: string): void; set: Record<string, string> } {
  const set: Record<string, string> = {};
  return { set, setData: (kind, text) => { set[kind] = text; } };
}
const chord = (code: string, ctrlKey: boolean, metaKey: boolean) => ({ code, ctrlKey, metaKey });

describe('row O795, the box opened by a copy refused: its way back and its reading', () => {
  it('CANCEL leaves to the Settings\' Save group, Export live, "Save code copied." not said; a copy made then says it', async () => {
    const at = await atSave();
    refusedAt(at);
    expect(at.core.screen().id).toBe(CODE_SCREEN);
    expect(at.core.act(CANCEL), 'the press of CANCEL').toBe('screen');
    expect(at.core.screen().id).toBe(SETTINGS);
    expect(control(at.core, EXPORT)?.enabled, 'Export stands live').toBe(true);
    expect(control(at.core, IMPORT_ROW)?.enabled, 'Import stands live').toBe(true);
    expect(texts(at.core)).not.toContain(COPIED);
    expect(at.core.act(EXPORT)).toBe('screen');
    at.core.exported(true);
    expect(at.core.screen().id).toBe(SETTINGS);
    expect(texts(at.core)).toContain(COPIED);
  }, TEST_MS);

  it('the code is laid as a paste lays one: CONTINUE takes a press, reads it, and the preview stands with no line of a refusal', async () => {
    const at = await atSave();
    const code = refusedAt(at);
    expect(control(at.core, CONTINUE)?.enabled, 'CONTINUE is live over a box that holds words').toBe(true);
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(at.core.screen().id).toBe(CODE_SCREEN);
    expect(view(at.core).pasted).toBe(code);
    expect(view(at.core).refusal).toBeNull();
    expect(view(at.core).facts).not.toBeNull();
  }, TEST_MS);

  it('over a paused run, where Import takes no press, a copy refused leaves the Settings as they stood', async () => {
    const at = await pausedSave();
    expect(control(at.core, IMPORT_ROW)?.enabled, 'Import is dimmed over a paused run').toBe(false);
    const before = at.core.screen();
    refusedAt(at);
    expect(at.handed).toHaveLength(1);
    expect(at.core.screen()).toEqual(before);
    expect(texts(at.core)).not.toContain(COPIED);
  }, TEST_MS);

  it('an answer that finds the player gone from the Settings lays nothing, and a later Export is its own', async () => {
    const at = await atSave();
    expect(at.core.act(EXPORT)).toBe('screen');
    expect(at.core.act(BACK), 'the Settings are left').toBe('screen');
    const stood = at.core.screen();
    expect(stood.id).not.toBe(SETTINGS);
    at.core.exported(false);
    expect(at.core.screen()).toEqual(stood);
    // The code of that Export is held no longer: a refusal told again, with no press between, lays nothing.
    expect(at.core.act(SETTINGS)).toBe('screen');
    toSaveGroup(at.core);
    at.core.exported(false);
    expect(at.core.screen().id).toBe(SETTINGS);
  }, TEST_MS);

  it('a refusal no Export was pressed for lays nothing', async () => {
    const at = await atSave();
    at.core.exported(false);
    expect(at.core.screen().id).toBe(SETTINGS);
    expect(at.handed).toHaveLength(0);
  }, TEST_MS);
});

describe('row O795, "selected, to be copied by hand": the browser\'s own copy bears the box\'s words whole', () => {
  it('a copy on the page while the box holds the code bears the code, as plain words, and no more', async () => {
    const at = await atSave();
    const code = refusedAt(at);
    const data = bearer();
    expect(copyHeard(at.core, data), 'the copy is the page\'s').toBe(true);
    expect(data.set).toEqual({ [PLAIN_WORDS]: code });
  }, TEST_MS);

  it('a copy bears nothing, and stays the browser\'s, over an empty box, on the Settings, and with no bearer', async () => {
    const at = await atSave();
    const onSettings = bearer();
    expect(copyHeard(at.core, onSettings), 'on the Settings').toBe(false);
    expect(at.core.act(IMPORT_ROW)).toBe('screen');
    expect(view(at.core).pasted).toBe('');
    const empty = bearer();
    expect(copyHeard(at.core, empty), 'over an empty box').toBe(false);
    expect({ ...onSettings.set, ...empty.set }).toEqual({});
    expect(at.core.act(CANCEL)).toBe('screen');
    refusedAt(at);
    expect(copyHeard(at.core, null), 'an event with no bearer').toBe(false);
    expect(copyHeard(at.core, undefined), 'an event with no bearer').toBe(false);
  }, TEST_MS);

  it('the key of a copy, with Ctrl or with Command, is left to the browser while the box holds words, and nowhere else', async () => {
    const at = await atSave();
    expect(copyKeys(at.core, chord(COPY_KEY, true, false)), 'on the Settings').toBe(false);
    refusedAt(at);
    expect(copyKeys(at.core, chord(COPY_KEY, true, false)), 'with Ctrl').toBe(true);
    expect(copyKeys(at.core, chord(COPY_KEY, false, true)), 'with Command').toBe(true);
    expect(copyKeys(at.core, chord(COPY_KEY, false, false)), 'the key alone is the page\'s').toBe(false);
    expect(at.core.act(CANCEL)).toBe('screen');
    expect(at.core.act(IMPORT_ROW)).toBe('screen');
    expect(copyKeys(at.core, chord(COPY_KEY, true, false)), 'over an empty box').toBe(false);
  }, TEST_MS);

  it('the page lays the two on the browser\'s copy and on its keys, and takes the listener off again', () => {
    expect(GAME).toContain('if (copyKeys(core, e)) return;');
    expect(GAME).toContain('if (copyHeard(core, e.clipboardData)) e.preventDefault();');
    expect(GAME).toContain("window.addEventListener('copy', onCopy);");
    expect(GAME).toContain("window.removeEventListener('copy', onCopy);");
  });
});
