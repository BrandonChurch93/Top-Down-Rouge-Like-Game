// A KEY SET ON A ROW OF REMAP KEYS IS THE KEY THAT PLAYS (the finding "the bindings reach no key", a row by the
// lead's word sa44; lent by the screens app builder, Dec 10, 2026, 2:45 AM MT: "on the core as the road makes it,
// open Remap keys, set a key on a row as a player does (the binder's own deed, the press the page would send),
// leave, ride, and play ONE step with the new key and one with the old: the new key does the row's deed, the old
// one no more; and after RESET the default again").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.303 (the seventeen remappable actions of the keyboard, "with primary
// and secondary key slots and a `RESET TO DEFAULTS` button"); l.304 ("Selecting a slot opens a small prompt over
// the view, `Press any key, or Esc to cancel`"); l.306 ("Every on-screen prompt ... updates immediately to show
// the bound key"); l.307 ("`Esc` always cancels key-capture mode", "`Enter` always confirms inside the Remap
// view"); l.266 and l.286 (Pause: "`Esc` or `P`").
//
// WHAT STOOD, READ on aadd5988 before this file was written: the view's binder answers a key heard while a slot
// listens with the deed `bind` (src/ui/binders/remap_keys.ts, `heard`), and nothing hands it a key: the page's
// reader of the keys (src/app/inputs/keyboard.ts, `keyIntent`) knows no slot that listens, the core takes no
// `bind` (src/app/core.ts, `done`: `reset` alone) and shows its bindings to no reader; the keys of the rows are
// typed in the reader, the turn's alone read from what the app holds.
//
// THE PAGE, as this file stands in for it (src/app/game.ts, `onKeyDown`): the ground the key falls on, the
// bindings the core holds, the reader (`keyIntent`), the taker (`takeIntent`). Two things here are not there
// yet, and are named so the file is whole to the compiler while it is red: the ground of a slot that listens
// (`listen`), and the core's own word of its bindings (`Core.bindings`).
//
// No number of the game is typed, and no key: the row's keys are the caps the composed list bears, the new key a
// letter no cap of that list bears. What is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code) and the names of the controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { KeySteer, capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CONTROL, keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Bindings, Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The time one case of the road may take, in ms: it rides the real loop (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const REMAP_PLAYED_MS = RIDES_LOOP_MS;
/** The time the case of the readers may take, in ms: it reads a carried layout. */
const REMAP_READ_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const PAUSE_SETTINGS = 'run.pause.settings';
/** The row played on the ride: Pause, the one action of the list a ride with no hand open takes from a key that does not steer. */
const PLAYED = 'pause';
/** The keys the plan holds fixed (l.307), by the keyboard's own names: never a slot's to lose, never handed to a slot. */
const ESCAPE = 'Escape';
const ENTER = 'Enter';
const GROUNDS = ['ride', 'hand', 'page'] as const;

// ---- the page's two doors that are not there yet, named so the compiler holds the file while it is red ----
/** The reader of the keys, asked on any ground: `listen` is the ground of a slot that listens. */
const readKey = keyIntent as unknown as (code: string, ground: string, shift?: boolean, bindings?: Bindings) => Intent | null;
/** What the core holds of the bindings, as it says it; nothing held where it says nothing. */
const held = (core: Core): Bindings => (core as Core & { bindings?: () => Bindings }).bindings?.() ?? {};

const view = (core: Core): RemapView => core.view() as RemapView;
/** The ground a key falls on (src/app/game.ts, `ground`), on the screens this file stands on: none of them is a hand. */
function ground(core: Core): string {
  const id = core.screen().id;
  if (id === REMAP && view(core).listening !== null) return 'listen';
  return core.state() !== null && LIVE_SCREENS.includes(id) ? 'ride' : 'page';
}
/** A fresh press of a key, as the page takes it. */
function key(core: Core, code: string): Taken {
  const intent = readKey(code, ground(core), false, held(core));
  return intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent);
}
/** The keys the list on the screen bears, row by row: the defaults (src/ui/binders/remap_keys.ts: \"an action or a device it does not name shows the keys of the composed file\"). */
const borne = (core: Core): Keys => keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements);
const codeOf = (cap: string): string => { const code = capCode(cap); if (code === null) throw new Error(`the cap "${cap}" is no key this file knows the name of`); return code; };
/** A letter no cap of a list bears: the key a player sets here. Found, not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  if (free === undefined) throw new Error('every letter is on a cap of the list');
  return free;
}

/** From the Settings to Remap keys, by the Controls group and its row. */
function toRemap(core: Core, at: string): void {
  expect(core.act(CONTROLS), `${at}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${at}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, at).toBe(REMAP);
}
/** One step of the loop after a press, and whether the ride stands paused. */
function stepped(core: Core): boolean {
  expect(core.step(), 'the loop steps').toBe(true);
  return core.state()!.run.pause !== null;
}
/** On the ride: this key pauses it at the next step (the row's deed), and Esc (the plan's fixed key) takes the ride up again. */
function pauses(core: Core, code: string, at: string): void {
  expect(ground(core), `${at}: the ride is live`).toBe('ride');
  expect(key(core, code), `${at}: ${code} is taken`).toBe('input');
  expect(stepped(core), `${at}: one step after ${code}, the ride is paused`).toBe(true);
  expect(core.screen().id, at).toBe(PAUSE);
}
function resumes(core: Core, at: string): void {
  expect(key(core, ESCAPE), `${at}: Esc on the Pause`).not.toBe('none');
  expect(stepped(core), `${at}: one step after Esc, the ride goes on`).toBe(false);
  expect(ground(core), at).toBe('ride');
}
/** On the ride: this key does nothing, and the ride is not paused a step after. */
function playsNothing(core: Core, code: string, at: string): void {
  expect(ground(core), `${at}: the ride is live`).toBe('ride');
  expect(key(core, code), `${at}: ${code} is taken by nothing`).toBe('none');
  expect(stepped(core), `${at}: one step after ${code}, the ride is not paused`).toBe(false);
  expect(ground(core), at).toBe('ride');
}

describe('a key set on a row of Remap keys is the key that plays', () => {
  for (const window of WINDOWS) {
    it(`${window}: Pause's key set on its slot pauses the ride and the old one no more; after RESET TO DEFAULTS the default again`, () => {
      const core = makeCore(window);
      core.setAttached({ keyboard: true });
      // The Title a first launch stands on, its gear, the Controls group, the row.
      expect(core.screen().id).toBe('title');
      expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
      toRemap(core, `${window}, from the Title`);
      const own = borne(core);
      const row = own[PLAYED]!;
      // The slot of the row whose key is not the plan's fixed one (l.307): the key a player may take from the row.
      const slot = row.findIndex((cap) => cap !== null && codeOf(cap) !== ESCAPE);
      expect(slot, `${window}: the row ${PLAYED} of the list bears a key beside Esc: ${JSON.stringify(row)}`).toBeGreaterThanOrEqual(0);
      const oldCap = row[slot]!, newCap = freeLetter(own);
      const oldCode = codeOf(oldCap), newCode = codeOf(newCap);
      const at = `${window}, ${PLAYED} slot ${slot}, ${oldCap} -> ${newCap}`;

      // The slot listens; Esc cancels the capture and Enter is no key for a slot (l.307): nothing is set.
      for (const fixed of [ESCAPE, ENTER]) {
        expect(core.act(slotControl(PLAYED, slot)), `${at}: the slot`).toBe('screen');
        expect(view(core).listening, at).toEqual({ action: PLAYED, slot });
        key(core, fixed);
        expect(view(core).listening, `${at}: ${fixed} closes the prompt`).toBeNull();
        expect(core.screen().id, `${at}: ${fixed} leaves the view standing`).toBe(REMAP);
        expect(held(core).keyboard?.[PLAYED] ?? row, `${at}: ${fixed} sets nothing`).toEqual(row);
      }

      // The slot listens again, and the key a player presses is the slot's.
      expect(core.act(slotControl(PLAYED, slot)), `${at}: the slot`).toBe('screen');
      expect(key(core, newCode), `${at}: the key pressed while the slot listens is taken`).toBe('screen');
      expect(view(core).listening, `${at}: the prompt is closed`).toBeNull();
      const set = row.map((cap, i) => (i === slot ? newCap : cap));
      expect(view(core).keys.keyboard?.[PLAYED], `${at}: the view shows the key on the slot (l.306)`).toEqual(set);
      expect(held(core).keyboard?.[PLAYED], `${at}: the core holds the key for the readers`).toEqual(set);
      // Every other row is as the list bore it, and still takes a press.
      for (const [action, caps] of Object.entries(own)) if (action !== PLAYED) expect(view(core).keys.keyboard?.[action] ?? caps, `${at}: the row ${action}`).toEqual(caps);

      // Leave by the keys, and ride.
      expect(key(core, ESCAPE), `${at}: Esc leaves Remap keys`).toBe('screen');
      expect(key(core, ESCAPE), `${at}: Esc leaves the Settings`).toBe('screen');
      expect(core.screen().id, at).toBe('title');
      expect(core.act(RIDE), `${at}: RIDE`).toBe('screen');
      expect(core.state(), `${at}: a ride is under way`).not.toBeNull();
      stepped(core);

      // One step with the new key: the row's deed. One with the old: no more.
      pauses(core, newCode, `${at}, the new key`);
      resumes(core, at);
      playsNothing(core, oldCode, `${at}, the old key`);

      // RESET TO DEFAULTS, from the Settings over the paused ride.
      pauses(core, newCode, `${at}, the new key again`);
      expect(core.act(PAUSE_SETTINGS), `${at}: the Settings of the Pause`).toBe('screen');
      toRemap(core, `${at}, from the Pause`);
      expect(view(core).keys.keyboard?.[PLAYED], `${at}: the view still shows the key set`).toEqual(set);
      expect(core.act(CONTROL.reset), `${at}: RESET TO DEFAULTS`).toBe('screen');
      expect(view(core).keys.keyboard?.[PLAYED] ?? row, `${at}: the view shows the default again`).toEqual(row);
      expect(held(core).keyboard?.[PLAYED] ?? row, `${at}: the core holds the default again`).toEqual(row);
      expect(key(core, ESCAPE), `${at}: Esc leaves Remap keys`).toBe('screen');
      expect(key(core, ESCAPE), `${at}: Esc leaves the Settings`).toBe('screen');
      expect(core.screen().id, at).toBe(PAUSE);
      resumes(core, `${at}, after RESET`);

      // The default again: the new key no more, the old one the row's deed.
      playsNothing(core, newCode, `${at}, after RESET, the key that was set`);
      pauses(core, oldCode, `${at}, after RESET, the default`);
      expect(core.act(BACK), `${at}: the way back from the Pause`).not.toBe('none');
      console.log(`remap-key-played: ${at}: set, played, reset`);
    }, REMAP_PLAYED_MS);
  }
});

/**
 * What each row of the list says to the screens, as an intent (src/app/inputs/intents.ts): the row's deed in the
 * readers' own words. The rows it does not name say no intent: the four that steer (KeySteer holds their keys)
 * and any row no reader plays. A step is a way, left or right; a quick pick's place is the row's own figure.
 */
function rowSays(action: string): Intent | null {
  const quick = /^quick_pick_(\d)$/.exec(action);
  if (quick !== null) return { kind: 'quick', position: Number(quick[1]) - 1 };
  const way = /_(left|right)$/.exec(action)?.[1] ?? /^(previous|next)_/.exec(action)?.[1];
  const step = way === 'left' || way === 'previous' ? -1 : 1;
  if (action.startsWith('turn_')) return { kind: 'turn', step };
  if (action.endsWith('_tab')) return { kind: 'tab', step };
  return action === 'pause' || action === 'reroll' || action === 'banish' || action === 'hold' || action === 'skip' ? { kind: action } : null;
}

describe('the reader of the keys reads every row it plays from what the app holds', () => {
  it('each key of each row the reader plays: set to another key, that key says what the row said and the old one says it no more', () => {
    const own = keysOn(layoutFile(REMAP, 'list', 'computer').elements);
    const letter = freeLetter(own), free = codeOf(letter);
    const read: string[] = [], steered: string[] = [], unread: string[] = [];
    for (const [action, caps] of Object.entries(own)) {
      const says = rowSays(action);
      caps.forEach((cap, slot) => {
        if (cap === null) return;
        const code = codeOf(cap), name = `${action}[${slot}] ${cap}`;
        // The grounds where the row's key says the row's deed with nothing set.
        const on = says === null ? [] : GROUNDS.filter((g) => JSON.stringify(readKey(code, g)) === JSON.stringify(says));
        if (on.length === 0) {
          // No ground: a key that steers (a Move row's; KeySteer holds it), or a row no reader of the keys plays.
          (says === null && new KeySteer().press(code) ? steered : unread).push(name);
          return;
        }
        const bindings: Bindings = { keyboard: { ...own, [action]: caps.map((c, i) => (i === slot ? letter : c)) } };
        for (const g of on) {
          expect(readKey(free, g), `${letter} says nothing on the ${g} with nothing set`).toBeNull();
          expect(readKey(free, g, false, bindings), `${name} on the ${g}: ${letter}, set on the slot, says what the row says`).toEqual(says);
          expect(readKey(code, g, false, bindings), `${name} on the ${g}: ${cap}, set no more, says it no more`).not.toEqual(says);
        }
        read.push(`${name} (${on.join(', ')})`);
      });
    }
    console.log(`remap-key-played: keys the reader plays from what the app holds: ${read.join('; ')}`);
    console.log(`remap-key-played: keys that steer, held by KeySteer and not asked here: ${steered.join('; ') || 'none'}`);
    console.log(`remap-key-played: keys of rows no reader of the keys plays: ${unread.join('; ') || 'none'}`);
    expect(read.length, 'the reader plays rows of the list').toBeGreaterThan(0);
  }, REMAP_READ_MS);
});
