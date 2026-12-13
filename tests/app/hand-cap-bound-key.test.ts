// ROW O3081, A KEY SET ON REMAP KEYS IS NOT THE KEY THE HAND'S CAP SHOWS. A FAILING TEST ALONE (no file of src is
// written here).
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.303 (the remappable actions of the keyboard: "... Pause, Reroll,
// Banish, Hold, Skip, ..."); l.308, of the rebinding rules: "Every on-screen prompt, tooltip and teaching caption
// updates immediately to show the bound key."
//
// WHAT STANDS: the hand's file of the computer bears a key cap on each of its four tools (`tool reroll cap R`,
// `tool banish cap B`, `tool hold cap H`, `tool skip cap S` of src/ui/layouts/level_up), each a letter written in
// the file; the hand's binder (src/ui/binders/level_up.ts) writes a tool's charges and nothing of its cap, and
// no line of src lays the key the core holds (`Core.bindings`) on it. The key itself plays: the reader takes the
// row's key from the bindings (src/app/inputs/keyboard.ts `plays`; tests/app/remap-key-played.test.ts).
// FOUND by floor reader 5 on the built page of trial/t65 48134a75, computer (his line of Dec 11, 2026, 3:59 AM
// MT, STATED by the keeper: after Reroll is set to K the cap on the hand's Reroll button still reads R).
//
// HELD HERE, on the core as the road makes it: Remap keys opened from the Title's gear, a tool's key set on its
// slot as a player sets it (the slot pressed, a key heard), the views left, a ride begun and its first hand
// open: the cap on that tool's button reads the key set. Reroll is the row; the hand bears the caps of Banish,
// Hold and Skip by the same line of the plan, each its own case. The last case holds today and is a bound on
// the cure: with nothing set each cap reads its row's own key, as the list of Remap keys bears it.
// The computer alone: the hand's files of the three other shapes bear no key cap.
// No number of the game is typed, and no key: a row's key is the cap the composed list bears, the new key a
// letter no cap of that list bears. What is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code, by `capCode`) and the names of the controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { ROW, capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import type { Item } from '../../src/ui/compose';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, makeCore, toHand } from './helpers';

/** The window of the computer: the one shape whose hand bears key caps. */
const WINDOW = 'wide';
const REMAP = 'remap_keys';
const HAND = 'level_up';
const TITLE = 'title';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ESCAPE = 'Escape';
/** The hand's tools that a row of the keyboard's list plays: the row, and the tool's button on the hand. */
const TOOLS = [ROW.reroll, ROW.banish, ROW.hold, ROW.skip].map((row) => ({ row, button: `run.card.tool_${row}` }));
const HALF = 2;

type Rect = Item['rect'];
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => {
  const [x, y] = [inner.x + inner.width / HALF, inner.y + inner.height / HALF];
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};
const view = (core: Core): RemapView => core.view() as RemapView;
/** A fresh press of a key, as the page takes it (src/app/game.ts `onKeyDown`): the ground it falls on, the bindings the core holds, the reader, the taker. */
function key(core: Core, code: string): Taken {
  const ground = core.screen().id === REMAP && view(core).listening !== null ? 'listen' : 'page';
  const intent = keyIntent(code, ground, false, core.bindings());
  return intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent);
}
/** The keys the list on the screen bears, row by row: the defaults. */
const borne = (core: Core): Keys => keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements);
const codeOf = (cap: string): string => { const code = capCode(cap); if (code === null) throw new Error(`the cap "${cap}" is no key this file knows the name of`); return code; };
/** A letter no cap of a list bears: the key a player sets here. Found, not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  if (free === undefined) throw new Error('every letter is on a cap of the list');
  return free;
}
/** From the Title of a first launch to Remap keys: the gear, the Controls group, the row. */
function toRemap(core: Core): Keys {
  core.setAttached({ keyboard: true });
  expect(core.screen().id).toBe(TITLE);
  expect(core.act(SETTINGS), 'the gear').toBe('screen');
  expect(core.act(CONTROLS), 'the Controls group').toBe('screen');
  expect(core.act(REMAP_ROW), 'the row REMAP KEYS').toBe('screen');
  expect(core.screen().id).toBe(REMAP);
  return borne(core);
}
/** Back to the Title by the keys, and a ride to its first open hand. */
function toFirstHand(core: Core): void {
  expect(key(core, ESCAPE), 'Esc leaves Remap keys').toBe('screen');
  expect(key(core, ESCAPE), 'Esc leaves the Settings').toBe('screen');
  expect(core.screen().id).toBe(TITLE);
  toHand(core);
  expect(core.screen().id).toBe(HAND);
}
/** The words on the key caps a button of the screen bears: each cap of the kit that stands on the button, and the word drawn on it. */
function capsOn(core: Core, button: string): string[] {
  const all = composed(core);
  const control = all.controls.find((c) => c.id === button);
  if (control === undefined) throw new Error(`${core.screen().id}: no ${button} is drawn; the controls are ${all.controls.map((c) => c.id).join(', ')}`);
  const caps = all.items.filter((item) => item.kind !== 'text' && item.piece !== undefined && item.alpha > 0 && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)) && within(item.rect, control.drawn));
  return caps.flatMap((cap) => all.items.filter((item): item is Item & { kind: 'text' } => item.kind === 'text' && item.alpha > 0 && within(item.rect, cap.rect)).map((word) => word.text));
}

describe('row O3081, GAME-PLAN-settings.md l.308 ("Every on-screen prompt ... updates immediately to show the bound key"): the cap on a tool of the hand reads the key set on its row of Remap keys', () => {
  for (const { row, button } of TOOLS) {
    it(`${row}: its key set on its slot of Remap keys, the first hand's cap on ${button} reads the key set and the row's own key no more`, () => {
      const core = makeCore(WINDOW);
      const own = toRemap(core);
      const slot = (own[row] ?? []).findIndex((cap) => cap !== null);
      expect(slot, `the row ${row} of the list bears a key: ${JSON.stringify(own[row])}`).toBeGreaterThanOrEqual([].length);
      const [oldCap, newCap] = [own[row]![slot]!, freeLetter(own)];
      const at = `${row} slot ${slot}, ${oldCap} -> ${newCap}`;
      expect(core.act(slotControl(row, slot)), `${at}: the slot`).toBe('screen');
      expect(view(core).listening, at).toEqual({ action: row, slot });
      expect(key(core, codeOf(newCap)), `${at}: the key pressed while the slot listens is taken`).toBe('screen');
      const set = own[row]!.map((cap, i) => (i === slot ? newCap : cap));
      expect(core.bindings().keyboard?.[row], `${at}: the core holds the key for the readers`).toEqual(set);
      toFirstHand(core);
      expect(capsOn(core, button), `${at}: the cap on ${button}`).toEqual([newCap]);
    }, RIDES_LOOP_MS);
  }

  it('A BOUND ON THE CURE (holds today): with nothing set, each cap of the hand reads its row\'s own key, as the list of Remap keys bears it', () => {
    const core = makeCore(WINDOW);
    const own = toRemap(core);
    toFirstHand(core);
    for (const { row, button } of TOOLS) expect(capsOn(core, button), `the cap on ${button}`).toEqual((own[row] ?? []).filter((cap) => cap !== null));
  }, RIDES_LOOP_MS);
});
