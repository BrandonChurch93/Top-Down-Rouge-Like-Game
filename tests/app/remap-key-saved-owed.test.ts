// OWED (O355, its second half): A KEY SET ON A ROW OF REMAP KEYS IS IN NO SAVE. The row of the keeper's list
// (work/OWED.md, O355): "Export and Import do not go through the save; the remapped keys are not saved". Taken by
// the keeper's word of Dec 10, 2026, 6:42 AM MT, with the yes of the screens app builder of 6:43 AM ("YES to O355
// ... tests alone").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.55 (the row Remap keys: the setting `key_bindings`, its default
// `defaults`, its unit `map`, kept in the "Account save"); l.303 ("Remappable keyboard actions (`key_bindings`,
// with primary and secondary key slots and a `RESET TO DEFAULTS` button)"); l.308 ("Every on-screen prompt ...
// updates immediately to show the bound key"); game-plan/GAME-PLAN-exact-rules.md l.121 (H2: a change of the
// account is committed at once).
//
// WHAT STANDS, READ on 3f875a44 before this file was written: the core holds the keys set in its own memory
// (src/app/core.ts, `let bindings`) and says so itself (`done`, "NOT DONE: the keys and the buttons set are in
// no save (O355)"); the save allows the setting a map (src/app/save/setting-rules.ts, the unit `map`) and
// nothing writes one.
//
// WHAT THIS FILE ASKS, on a page that saves (the save's own door of memory, as tests/app/save-wiring.test.ts
// lays its page): a key is set on a slot of the row Pause as a player sets it (tests/app/remap-key-played.test.ts);
// then (1) the save's own word of `key_bindings` is no longer its default; (2) a page opened again on the same
// store holds the key, shows it on the row, and plays it on a ride, the old key no more.
//
// NOT HELD here: the form the save keeps the map in (the builder's); the controller's list; RESET TO DEFAULTS
// returning the save to its default; an Export code that bears the keys.
//
// No number of the game is typed, and no key: the row's keys are the caps the composed list bears, the new key a
// letter no cap of that list bears. What is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code), the names of the controls and the name of the setting as the plan's l.55 spells it.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, memoryDoor, settingRules } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, layoutFile, windowOf } from './helpers';

/** The time one case may take, in ms: its second page rides the real loop (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const REMAP_SAVED_MS = RIDES_LOOP_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
/** The row set and played: Pause, the one action of the list a ride with no hand open takes from a key that does not steer. */
const PLAYED = 'pause';
/** The key the plan holds fixed (game-plan/GAME-PLAN-settings.md l.309), by the keyboard's own name. */
const ESCAPE = 'Escape';
/** The setting of the row Remap keys, as the plan's table spells it (game-plan/GAME-PLAN-settings.md l.55). */
const KEY_BINDINGS = 'key_bindings';

/** A page on a store: the save opened, and the app's core over it with a keyboard attached. */
async function page(map: Map<string, string>, window: string): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setAttached({ keyboard: true });
  return { saves, core };
}
/** Everything asked of the store so far has been answered (tests/app/save-wiring.test.ts, `settled`). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

const view = (core: Core): RemapView => core.view() as RemapView;
/** The ground a key falls on (src/app/game.ts, `ground`), on the screens this file stands on: none of them is a hand. */
function ground(core: Core): KeyGround {
  const id = core.screen().id;
  if (id === REMAP && view(core).listening !== null) return 'listen';
  return core.state() !== null && LIVE_SCREENS.includes(id) ? 'ride' : 'page';
}
/** A fresh press of a key, as the page takes it (src/app/game.ts, `onKeyDown`). */
function key(core: Core, code: string): Taken {
  const intent = keyIntent(code, ground(core), false, core.bindings());
  return intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent);
}
/** The keys the list on the screen bears, row by row: the defaults of the composed file. */
const borne = (core: Core): Keys => keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements);
const codeOf = (cap: string): string => { const code = capCode(cap); if (code === null) throw new Error(`the cap "${cap}" is no key this file knows the name of`); return code; };
/** A letter no cap of a list bears: the key a player sets here. Found, not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  if (free === undefined) throw new Error('every letter is on a cap of the list');
  return free;
}
/** From the Title to Remap keys: the gear, the Controls group, the row. */
function toRemap(core: Core, at: string): void {
  expect(core.screen().id, at).toBe('title');
  expect(core.act(SETTINGS), `${at}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${at}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${at}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, at).toBe(REMAP);
}
/** One step of the loop after a press, and whether the ride stands paused. */
function stepped(core: Core): boolean {
  expect(core.step(), 'the loop steps').toBe(true);
  return core.state()!.run.pause !== null;
}

/** What was set on the first page: the row as the list bore it, the row with the key set, and the two keys by the keyboard's names. */
interface Set { row: readonly (string | null)[]; set: readonly (string | null)[]; oldCode: string; newCode: string; at: string }
/** On a page: Pause's key is set on its slot as a player sets it, and the page holds it (held on 3f875a44 by tests/app/remap-key-played.test.ts). */
function setKey(core: Core, window: string): Set {
  toRemap(core, `${window}, the first page`);
  const own = borne(core);
  const row = own[PLAYED]!;
  // The slot of the row whose key is not the plan's fixed one (l.309).
  const slot = row.findIndex((cap) => cap !== null && codeOf(cap) !== ESCAPE);
  expect(slot, `${window}: the row ${PLAYED} of the list bears a key beside Esc: ${JSON.stringify(row)}`).toBeGreaterThanOrEqual(0);
  const oldCap = row[slot]!, newCap = freeLetter(own);
  const at = `${window}, ${PLAYED} slot ${slot}, ${oldCap} -> ${newCap}`;
  expect(core.act(slotControl(PLAYED, slot)), `${at}: the slot`).toBe('screen');
  expect(key(core, codeOf(newCap)), `${at}: the key pressed while the slot listens is taken`).toBe('screen');
  const set = row.map((cap, i) => (i === slot ? newCap : cap));
  expect(core.bindings().keyboard?.[PLAYED], `${at}: the first page holds the key`).toEqual(set);
  return { row, set, oldCode: codeOf(oldCap), newCode: codeOf(newCap), at };
}

describe('O355: a key set on a row of Remap keys is saved (GAME-PLAN-settings.md l.55, "Account save")', () => {
  for (const window of WINDOWS) {
    it(`${window}: with a key set, the save's own word of ${KEY_BINDINGS} is no longer its default`, async () => {
      const map = new Map<string, string>();
      const { saves, core } = await page(map, window);
      const rule = settingRules().find((r) => r.name === KEY_BINDINGS);
      expect(rule, `the save knows the setting ${KEY_BINDINGS}`).toBeDefined();
      expect(saves.setting(KEY_BINDINGS), `${window}: a new profile holds the default`).toEqual(rule!.initial);
      const { at } = setKey(core, window);
      await settled(saves);
      expect(saves.status(), `${at}: the save stands saved`).toBe('saved');
      expect(saves.setting(KEY_BINDINGS), `${at}: the save holds the keys set, not its default "${String(rule!.initial)}"`).not.toEqual(rule!.initial);
      // What the save holds is a thing its own rule allows (src/app/save/setting-rules.ts, the unit `map`).
      expect(rule!.allows(saves.setting(KEY_BINDINGS)!), `${at}: the save's rule allows what it holds`).toBe(true);
    }, REMAP_SAVED_MS);

    it(`${window}: a page opened again on the same store holds the key, shows it on the row and plays it; the old key no more`, async () => {
      const map = new Map<string, string>();
      const first = await page(map, window);
      const { row, set, oldCode, newCode, at } = setKey(first.core, window);
      await settled(first.saves);

      // The page opened again: a second save reads the store as a page loaded again would (tests/app/save-wiring.test.ts).
      const { core } = await page(new Map(map), window);
      expect(core.bindings().keyboard?.[PLAYED] ?? row, `${at}: the page opened again holds the key set`).toEqual(set);
      toRemap(core, `${at}, the page opened again`);
      expect(view(core).keys.keyboard?.[PLAYED] ?? row, `${at}: the row shows the key set (l.308)`).toEqual(set);
      expect(key(core, ESCAPE), `${at}: Esc leaves Remap keys`).toBe('screen');
      expect(key(core, ESCAPE), `${at}: Esc leaves the Settings`).toBe('screen');
      expect(core.screen().id, at).toBe('title');

      // On a ride: the old key plays nothing, the key set pauses.
      expect(core.act(RIDE), `${at}: RIDE`).toBe('screen');
      expect(core.state(), `${at}: a ride is under way`).not.toBeNull();
      stepped(core);
      expect(ground(core), `${at}: the ride is live`).toBe('ride');
      expect(key(core, oldCode), `${at}: the old key ${oldCode} is taken by nothing`).toBe('none');
      expect(stepped(core), `${at}: one step after ${oldCode}, the ride is not paused`).toBe(false);
      expect(key(core, newCode), `${at}: the key set ${newCode} is taken`).toBe('input');
      expect(stepped(core), `${at}: one step after ${newCode}, the ride is paused`).toBe(true);
      expect(core.screen().id, at).toBe(PAUSE);
    }, REMAP_SAVED_MS);
  }
});
