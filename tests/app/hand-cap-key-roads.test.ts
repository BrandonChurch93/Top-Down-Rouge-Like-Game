// ROW O3081, THE ROADS BESIDE THE ROW'S OWN TEST (tests/app/hand-cap-bound-key.test.ts, floor reader 3's, which
// holds the first slot of each of the four tools set to a letter, and the bound with nothing set).
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.303 (the remappable actions of the keyboard, "with primary and
// secondary key slots and a `RESET TO DEFAULTS` button"); l.308: "Every on-screen prompt, tooltip and teaching
// caption updates immediately to show the bound key."
//
// HELD HERE, each on the core as the road makes it unless it says otherwise:
// - the second slot (PICK (a) of src/ui/binders/level_up.ts `bindToolKeys`: a row has two slots and a button
//   one cap; the cap reads the first slot that holds a key): a key set on a row's second slot alone leaves the
//   cap on the row's own key; with both slots set the cap reads the first.
// - RESET TO DEFAULTS after a key was set: the cap reads the row's own key again.
// - a key whose cap is a word (PageUp, PageDown: the keys of more marks than one this keyboard hands to a
//   slot; Esc, Enter, Space and Tab are never handed, src/app/inputs/keyboard.ts `keyIntent` on the ground
//   'listen') is written on the cap as its word. WHETHER THE WORD FITS THE SQUARE CAP IS NOT HELD HERE: it is
//   measured and owed (the row's record), decided by no line of this file.
// - a row neither of whose slots holds a key (PICK (b); no road of the game makes one today, so the hand is
//   bound by hand here with the fact said): its cap is not drawn and its button keeps no room for one; the
//   three other caps read their keys.
// The computer alone: the hand's files of the three other shapes bear no key cap.
// No number of the game is typed, and no key of a row: a row's key is the cap the composed list bears, a new
// key a letter no cap of that list bears. What is typed is the keyboard's own name of a key and of its cap
// (W3C UI Events, KeyboardEvent.code, by `capCode`) and the names of the controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { ROW, capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { each } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { CONTROL, keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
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
/** The caps that are words: the keys of more marks than one a slot can be handed (Esc, Enter, Space and Tab never are). */
const WORD_CAPS = ['PageUp', 'PageDown'];
const HALF = 2;
const [FIRST, SECOND] = [[].length, [null].length];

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
/** The letters no cap of a list bears, in the letters' order: the keys a player sets here. Found, not typed. */
function freeLetters(keys: Keys): string[] {
  const taken = new Set(Object.values(keys).flat());
  return [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter((letter) => !taken.has(letter));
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
/** A key set on a slot as a player sets it: the slot pressed, the key heard while it listens. */
function set(core: Core, row: string, slot: number, cap: string): void {
  const at = `${row} slot ${slot} -> ${cap}`;
  expect(core.act(slotControl(row, slot)), `${at}: the slot`).toBe('screen');
  expect(view(core).listening, at).toEqual({ action: row, slot });
  expect(key(core, codeOf(cap)), `${at}: the key pressed while the slot listens is taken`).toBe('screen');
  expect(core.bindings().keyboard?.[row]?.[slot], `${at}: the core holds the key for the readers`).toBe(cap);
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
/** The first key a row of a list bears. */
const firstOf = (keys: Keys, row: string): string => (keys[row] ?? []).find((cap) => cap !== null)!;

describe('row O3081, GAME-PLAN-settings.md l.303 and l.308: the roads beside the first slot of a tool\'s row', () => {
  it('the second slot alone set: the cap of every tool of the hand reads the first slot still, the row\'s own key', () => {
    const core = makeCore(WINDOW);
    const own = toRemap(core);
    const free = freeLetters(own);
    TOOLS.forEach(({ row }, i) => { expect(own[row]?.[SECOND], `${row}: its second slot bears no key in the list`).toBeNull(); set(core, row, SECOND, free[i]!); });
    toFirstHand(core);
    for (const { row, button } of TOOLS) expect(capsOn(core, button), `the cap on ${button}`).toEqual([firstOf(own, row)]);
  }, RIDES_LOOP_MS);

  it('both slots set: the cap reads the key of the first', () => {
    const core = makeCore(WINDOW);
    const own = toRemap(core);
    const free = freeLetters(own);
    const firsts = TOOLS.map((_, i) => free[i]!);
    const seconds = TOOLS.map((_, i) => free[TOOLS.length + i]!);
    TOOLS.forEach(({ row }, i) => { set(core, row, FIRST, firsts[i]!); set(core, row, SECOND, seconds[i]!); });
    toFirstHand(core);
    TOOLS.forEach(({ button }, i) => expect(capsOn(core, button), `the cap on ${button}`).toEqual([firsts[i]]));
  }, RIDES_LOOP_MS);

  it('RESET TO DEFAULTS after a key was set on each row: each cap reads its row\'s own key again', () => {
    const core = makeCore(WINDOW);
    const own = toRemap(core);
    const free = freeLetters(own);
    TOOLS.forEach(({ row }, i) => set(core, row, FIRST, free[i]!));
    expect(core.act(CONTROL.reset), 'RESET TO DEFAULTS').not.toBe('none');
    for (const { row } of TOOLS) expect(core.bindings().keyboard?.[row] ?? own[row], `${row}: the core holds the row's own keys again`).toEqual(own[row]);
    toFirstHand(core);
    for (const { row, button } of TOOLS) expect(capsOn(core, button), `the cap on ${button}`).toEqual([firstOf(own, row)]);
  }, RIDES_LOOP_MS);

  it('a key whose cap is a word (PageUp, PageDown), each on a tool: the cap bears the word (its fit on the square cap is owed, not held here)', () => {
    const core = makeCore(WINDOW);
    const own = toRemap(core);
    const worded = TOOLS.slice([].length, WORD_CAPS.length);
    const rest = TOOLS.slice(WORD_CAPS.length);
    worded.forEach(({ row }, i) => set(core, row, FIRST, WORD_CAPS[i]!));
    toFirstHand(core);
    worded.forEach(({ button }, i) => expect(capsOn(core, button), `the cap on ${button}`).toEqual([WORD_CAPS[i]]));
    for (const { row, button } of rest) expect(capsOn(core, button), `the cap on ${button}`).toEqual([firstOf(own, row)]);
  }, RIDES_LOOP_MS);

  it('PICK (b), the hand bound by hand with a row that holds no key: that tool\'s cap is not drawn and its button keeps no room for one; the other caps read their keys', () => {
    const core = makeCore(WINDOW);
    const own = toRemap(core);
    toFirstHand(core);
    const file = layoutFile(HAND, core.screen().moment!, core.layout().family);
    const [bare, ...kept] = TOOLS;
    const toolKeys: Keys = { ...own, [bare!.row]: (own[bare!.row] ?? []).map(() => null) };
    const laid = bound(HAND, file, core.state(), { ...core.ui(), toolKeys } as RunUiFacts, true, () => null, core.view());
    /** A tool's button in the file laid: the element that bears the tool's key of words, itself or on a piece of its own, and holds a cap. */
    const buttonOf = (key: string): LayoutElement => {
      const found = [...each(laid.elements)].find((el) => capsOf(el).length > [].length && [el, ...(el.children ?? [])].some((piece) => piece.text_key === key));
      if (found === undefined) throw new Error(`no button of ${key} holds a cap in the file laid`);
      return found;
    };
    const capsOf = (el: LayoutElement): LayoutElement[] => (el.children ?? []).filter((kid) => KEY_CAPS.some((begin) => kid.part?.startsWith(begin) === true));
    const gone = buttonOf(bare!.button);
    expect(capsOf(gone).map((cap) => cap.hidden), `${bare!.button}: its cap is hidden`).toEqual(capsOf(gone).map(() => true));
    expect(gone.pad, `${bare!.button}: the room its file kept for the cap`).toBeUndefined();
    for (const { row, button } of kept) {
      const caps = capsOf(buttonOf(button));
      expect(caps.map((cap) => [cap.text, cap.hidden ?? false]), `the cap on ${button}`).toEqual([[firstOf(own, row), false]]);
    }
  }, RIDES_LOOP_MS);
});
