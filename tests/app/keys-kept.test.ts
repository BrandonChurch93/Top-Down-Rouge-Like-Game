// OWED O355, THE KEYS REMAPPED ARE SAVED: a key the player sets on a row of Remap keys is the account's, as
// every other setting of the account is: written at once, read by the page opened again, gone with Delete
// Save, brought by an import. Each clause its own test, red before its line.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.55 (`key_bindings`, default `defaults`, unit `map`, "Rebinds
// remappable keyboard actions ..., with Reset to defaults", "Account save"); l.303 ("with primary and
// secondary key slots and a `RESET TO DEFAULTS` button"); l.309 (the controller's list, a working pick: "the
// same actions less the four Move rows, one slot each"); l.22 (what is the account's travels in the code);
// game-plan/GAME-PLAN-exact-rules.md l.129 (H6: a page that reads only changes nothing of the profile).
//
// PICKS held here (the plan names the setting and its unit, not the form of the map):
//  - a row of the keyboard is kept under its action's name, its slots in their order, an empty slot as the
//    empty word (the save's rule takes words alone);
//  - a row of the controller, while that list stays, is kept beside them under the device's word, a full
//    stop and the action's name, by the labels the app keeps its buttons by (src/app/inputs/gamepad.ts);
//  - both lists at their own keys are the word of the default;
//  - of a map this build did not write (a code of another build): a row it does not know is not read, and a
//    word that is no key of this build is an empty slot.
//
// No key is typed: the rows and their keys are the readers' own (ownKeys, ownButtons), the key set a letter
// no row bears.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ownButtons } from '../../src/app/inputs/gamepad';
import { ownKeys } from '../../src/app/inputs/keyboard';
import { keysIn, keysOut, keysRule } from '../../src/app/keys-kept';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves, SettingValue } from '../../src/app/save/index';
import { deleteMoment, GO_ON, STEPS } from '../../src/ui/binders/delete_save';
import { CONTINUE, IMPORT, importMoment } from '../../src/ui/binders/import_save';
import { CONTROL, DEVICES, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys } from '../../src/ui/binders/remap_keys';
import { choiceValue, settingRows } from '../../src/ui/settings-rows';
import { makeCore, quietField, SEED, windowOf } from './helpers';
import { browser } from './stand-ins';

const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
const NAME = keysRule().name;
const DEFAULT = keysRule().initial;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(map: Map<string, string> = new Map(), saves?: Saves): Promise<Page> {
  const own = saves ?? createSaves({ door: memoryDoor(map) });
  if (saves === undefined) await own.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves: own, modules: quietField });
  return { saves: own, core, map };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** A letter no row of a list bears: the key a player sets here. Found, not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  if (free === undefined) throw new Error('every letter is on a row of the list');
  return free;
}
/** The first row of the keyboard with an empty second slot, and a letter for its first. */
const KEY_ROW = Object.entries(ownKeys()).find(([, caps]) => caps.length > 1 && caps[1] === null)![0];
const LETTER = freeLetter(ownKeys());
/** Two rows of the controller that each bear a button: the first is given the second's, and the two change places (l.307). */
const [PAD_ROW, PAD_OTHER] = Object.entries(ownButtons()).filter(([, caps]) => caps[0] !== null && caps[0] !== undefined).map(([action]) => action) as [string, string];

/** From the Title to Remap keys, by the Settings' Controls group and its row. */
function toRemap(core: Core): void {
  expect(core.act(SETTINGS), 'the Settings open').toBe('screen');
  expect(core.act(CONTROLS), 'the Controls tab').toBe('screen');
  expect(core.act(ROW), 'the row REMAP KEYS').toBe('screen');
  expect(core.screen().id).toBe(REMAP);
}
/** A key set on a slot as a player sets it: the slot's press, then the key heard. */
function set(core: Core, action: string, slot: number, key: string): void {
  expect(core.act(slotControl(action, slot)), `the slot ${slot} of ${action} listens`).toBe('screen');
  expect(core.heard(key), `${key} is heard`).toBe('screen');
}
/** The keyboard's letter set on its row. */
function setLetter(core: Core): void {
  toRemap(core);
  set(core, KEY_ROW, 0, LETTER);
  expect(core.bindings().keyboard?.[KEY_ROW]?.[0]).toBe(LETTER);
}
/** The controller's two rows changed, on its tab. */
function setButton(core: Core): string {
  const other = ownButtons()[PAD_OTHER]![0]!;
  core.setAttached({ controller: true });
  expect(core.act(CONTROL.tab[CONTROLLER]), 'the controller\'s tab').toBe('screen');
  set(core, PAD_ROW, 0, core.bindings().controller?.[PAD_OTHER]?.[0] ?? padWord(core, other));
  return other;
}
/** The word a button bears in the family of caps that stands, read from the list the page shows. */
const padWord = (core: Core, label: string): string => {
  const view = core.view() as { keys: { controller?: Keys } };
  return view.keys.controller?.[PAD_OTHER]?.[0] ?? label;
};

describe('OWED O355, GAME-PLAN-settings.md l.55: a key set on a row is the account\'s', () => {
  it('the bed: one setting of the plan is a map of keys, an account\'s, and a new profile holds the word of its default', async () => {
    expect(keysRule().portable).toBe(true);
    expect(typeof DEFAULT).toBe('string');
    const at = await page();
    expect(at.saves.setting(NAME)).toBe(DEFAULT);
    expect(at.core.bindings().keyboard).toBeUndefined();
    expect(at.core.bindings().controller).toBeUndefined();
    expect(KEY_ROW).not.toBe('');
    expect(PAD_ROW).not.toBe(PAD_OTHER);
  });

  it('a key set on a row of the keyboard is the save\'s at once: the row under its action\'s name, an empty slot as the empty word', async () => {
    const at = await page();
    setLetter(at.core);
    const kept = at.saves.setting(NAME) as Record<string, string[]>;
    expect(kept[KEY_ROW]).toEqual([LETTER, '']);
    // Every row of the list is held, as the app holds it.
    expect(Object.keys(kept).sort()).toEqual(Object.keys(ownKeys()).sort());
  });

  it('the page opened again plays the keys that were set: what it holds of the keyboard is what the first page held', async () => {
    const at = await page();
    setLetter(at.core);
    const held = at.core.bindings().keyboard;
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.core.bindings().keyboard).toEqual(held);
    expect(again.core.bindings().keyboard?.[KEY_ROW]).toEqual([LETTER, null]);
    expect(again.core.bindings().controller).toBeUndefined();
  });

  it('a button set on a row of the controller is the save\'s too, beside the keyboard\'s rows, and the page opened again holds both', async () => {
    const at = await page();
    setLetter(at.core);
    const other = setButton(at.core);
    const kept = at.saves.setting(NAME) as Record<string, string[]>;
    expect(kept[`${CONTROLLER}.${PAD_ROW}`]).toEqual([other]);
    expect(kept[`${CONTROLLER}.${PAD_OTHER}`]).toEqual([ownButtons()[PAD_ROW]![0]]);
    expect(kept[KEY_ROW]).toEqual([LETTER, '']);
    const held = at.core.bindings();
    await settled(at.saves);
    const again = await page(new Map(at.map));
    again.core.setAttached({ controller: true });
    expect(again.core.bindings()).toEqual(held);
  });

  it('another setting changed after does not take the keys from the save', async () => {
    const at = await page();
    setLetter(at.core);
    const kept = at.saves.setting(NAME);
    const row = settingRows().find((r) => r.kind === 'choice')!;
    if (row.kind !== 'choice') throw new Error('no setting has choices');
    at.core.store.setSetting(row.setting, row.choices.map(choiceValue).find((choice) => choice !== at.core.store.setting(row.setting))!);
    expect(at.saves.setting(row.setting), 'a guard of the premise: the other setting stands changed in the save, off a new profile\'s').not.toBe((await page()).saves.setting(row.setting));
    expect(at.saves.setting(NAME)).toEqual(kept);
  });
});

describe('OWED O355, l.303: "a `RESET TO DEFAULTS` button"', () => {
  it('RESET of the one list that was set leaves the save the word of the default', async () => {
    const at = await page();
    setLetter(at.core);
    expect(at.core.act(CONTROL.reset)).toBe('screen');
    expect(at.core.bindings().keyboard).toBeUndefined();
    expect(at.saves.setting(NAME)).toBe(DEFAULT);
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.core.bindings().keyboard).toBeUndefined();
  });

  it('RESET of the keyboard\'s list leaves the controller\'s rows in the save, and no row of the keyboard', async () => {
    const at = await page();
    setLetter(at.core);
    setButton(at.core);
    expect(at.core.act(CONTROL.tab[KEYBOARD])).toBe('screen');
    expect(at.core.act(CONTROL.reset)).toBe('screen');
    const kept = at.saves.setting(NAME) as Record<string, string[]>;
    expect(Object.keys(kept).length).toBeGreaterThan(0);
    expect(Object.keys(kept).every((name) => name.startsWith(`${CONTROLLER}.`))).toBe(true);
  });
});

describe('OWED O355: the keys go and come with the profile', () => {
  it('Delete Save: the keys are a new profile\'s, on this page at once and on the page opened again', async () => {
    const at = await page();
    setLetter(at.core);
    await settled(at.saves);
    expect((await page(new Map(at.map))).core.bindings().keyboard?.[KEY_ROW]?.[0], 'a guard of the premise: before the steps the door holds the key').toBe(LETTER);
    at.core.openLive('delete_save', deleteMoment(STEPS[0]));
    for (const step of STEPS) expect(at.core.act(GO_ON[step]), GO_ON[step]).toBe('screen');
    expect(at.core.bindings().keyboard).toBeUndefined();
    expect(at.saves.setting(NAME)).toBe(DEFAULT);
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.core.bindings().keyboard, 'the keys on the page opened again').toBeUndefined();
    expect(again.saves.setting(NAME), 'the kept word of the keys on the page opened again').toBe(DEFAULT);
  });

  it('Delete Save on a page with no save: the keys it held go with its profile', () => {
    const core = makeCore('wide');
    setLetter(core);
    core.openLive('delete_save', deleteMoment(STEPS[0]));
    for (const step of STEPS) expect(core.act(GO_ON[step]), GO_ON[step]).toBe('screen');
    expect(core.bindings().keyboard).toBeUndefined();
  });

  it('l.22: the keys travel in the code: a profile imported brings its keys, at once', async () => {
    const from = await page();
    setLetter(from.core);
    const held = from.core.bindings().keyboard;
    const code = from.saves.exportCode();
    const at = await page();
    at.core.openLive('import_save', importMoment({ pasted: '', refusal: null, facts: null }));
    expect(at.core.paste(code)).toBe(true);
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(at.core.bindings().keyboard, 'not before IMPORT').toBeUndefined();
    expect(at.core.act(IMPORT)).toBe('screen');
    expect(at.core.bindings().keyboard).toEqual(held);
  });

  it('H6: a page that reads only writes no key', async () => {
    const map = new Map<string, string>();
    const web = browser();
    const writer = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await writer.open();
    const saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await saves.open();
    const at = await page(map, saves);
    expect(saves.status()).toBe('elsewhere');
    setLetter(at.core);
    expect(saves.setting(NAME)).toBe(DEFAULT);
    expect(writer.setting(NAME)).toBe(DEFAULT);
  });
});

describe('OWED O355: the map and the bindings, each way', () => {
  it('no list set is the word of the default, and the word of the default is no list set', () => {
    expect(keysOut({})).toBe(DEFAULT);
    expect(keysIn(DEFAULT)).toEqual({});
    // The family of the controller's caps is a setting of its own, and no key.
    expect(keysOut({ prompts: 'any' })).toBe(DEFAULT);
  });

  it('the keys out and in again are the keys', () => {
    const keyboard: Keys = { ...ownKeys(), [KEY_ROW]: [LETTER, null] };
    const controller: Keys = { ...ownButtons(), [PAD_ROW]: ownButtons()[PAD_OTHER]!, [PAD_OTHER]: ownButtons()[PAD_ROW]! };
    for (const bindings of [{ keyboard }, { controller }, { keyboard, controller }]) {
      const kept = keysOut(bindings);
      expect(keysRule().allows(kept), 'the save takes it').toBe(true);
      expect(keysIn(kept)).toEqual(bindings);
    }
  });

  it('of a map this build did not write: a row it does not know is not read, a word that is no key is an empty slot, a lone word is a row\'s first slot, and a row not named keeps its own keys', () => {
    const own = ownKeys();
    const rows = Object.keys(own);
    const [first, second] = rows as [string, string];
    const kept: SettingValue = { [first]: 'no key of any keyboard', [second]: LETTER, 'a row of no list': [LETTER], [`${CONTROLLER}.a row of no list`]: [LETTER] };
    expect(keysRule().allows(kept)).toBe(true);
    const read = keysIn(kept);
    expect(read.controller).toBeUndefined();
    expect(Object.keys(read.keyboard ?? {}).sort()).toEqual([...rows].sort());
    expect(read.keyboard?.[first]).toEqual(own[first]!.map(() => null));
    expect(read.keyboard?.[second]).toEqual(own[second]!.map((_, slot) => (slot === 0 ? LETTER : null)));
    for (const row of rows.slice(2)) expect(read.keyboard?.[row], row).toEqual(own[row]);
    // A value that is no map (a save of a build to come) is no list set.
    expect(keysIn(true)).toEqual({});
  });
});
