// "PRESS ANY KEY" HEARS THE KEYS THE LEAD OPENED TO A SLOT, EACH WITH A CAP WORD OF ITS OWN THAT FITS THE CAP
// (floor reader 7's fault 39, the keeper's row O3109; the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (3):
// "a slot may take every key the page hears by a code of its own, whose cap word tells it from every other key
// and fits the cap of the slot at Text 100, 125 and 150 in the four windows by the cap styles own table. So
// Backspace, Delete, Home, End, Insert and the number pads figures and marks are OPEN to you as the owner of
// the file, each only with a cap word of its own (a figure of the number pad must not read as the figure of
// the top row); your measure; what does not fit is listed by name to the keeper and stays out").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Remap keys he picks a slot; the prompt says "Press any key, or
// Esc to cancel". He presses Backspace, Delete, Home, End, Insert or a key of the number pad: the slot does not
// take it. MEASURED Dec 11, 2026, 5:49 AM MT (a scratch walk in no sha): each gave no intent.
// (Since the keys' half of the refusal, 48ccaf5d, each gives a refusal: still no slot takes it.)
//
// WHY, by reading: src/app/inputs/keyboard.ts `NAMED_KEYS` holds no word for the cap of any of them, so
// `codeCap` knows none and `keyIntent` hands the key to no slot.
//
// WHAT IS HELD, for each key of the list:
//   1. its cap has a word (`codeCap`), the word reads back to that key alone (`capCode`), and no two keys of a
//      full keyboard bear one word: a figure of the number pad does not read as the figure of the top row, nor
//      a mark of it as the mark of the main block;
//   2. at the prompt the key is heard with that word;
//   3. on every window at every Text size the rules name, with the first slot of the first row listening, the
//      press is taken, the prompt closes, the slot bears the word, and the cap the binder lays for it holds
//      the word by the cap style's own table of widths (tests/ui/fit/measure.ts `judge`, the lint's own rule),
//      with no character the table lacks.
// GREEN TODAY, the control: a letter is heard and fits the same way; and the keys the same ruling keeps from
// every slot are heard by none: Esc, the two Enters, Tab, the keys held with another, CapsLock and the F keys.
// The minus is not asked here (O3116), nor Space (the lead's correction fr7zc; its own test).
// MEASURED BEFORE THE WORDS WERE PICKED (walk 115 of Dec 11, 2026, 6:53 AM MT, in no sha; the words handed to
// the slot as a key heard): each word the cure picks fits on every window at every Text size, and each is
// narrower than `PageDown`, the widest word a composed cap bears.
//
// No key of the game is typed: the row is the first the composed list bears. What is typed is the keyboard's
// own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, codeCap, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { keysOn, rowsOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { RemapView } from '../../src/ui/binders/remap_keys';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { judge, unknownChars } from '../ui/fit/measure';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The limit of a test that reads the keys' file alone. */
const READ_MS = READS_FILES_MS;
/** The limit of a test of a window: it reads carried files and opens Remap keys once for each key at each Text size; it rides nothing. */
const WINDOW_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const LISTEN = 'listen';

/** The figures of the number pad and of the top row: as many as a hand has fingers. */
const FIGURES = [...'0123456789'];
/** The keys the ruling opens: the editing block, and the number pad's figures and marks. */
const EDITING = ['Backspace', 'Delete', 'Home', 'End', 'Insert'];
const PAD_FIGURES = FIGURES.map((n) => `Numpad${n}`);
const PAD_MARKS = ['NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide', 'NumpadDecimal'];
const OPEN = [...EDITING, ...PAD_FIGURES, ...PAD_MARKS];
/** The other keys of a full keyboard a cap may bear a word of: the letters, the top row's figures, the marks of the main block and the keys the plan's tables name. */
const OTHERS = [
  ...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `Key${l}`), ...FIGURES.map((n) => `Digit${n}`),
  'BracketLeft', 'BracketRight', 'Comma', 'Period', 'Slash', 'Semicolon', 'Quote', 'Backslash', 'Minus', 'Equal', 'Backquote',
  'Escape', 'Enter', 'Space', 'Tab', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
];
/** The keys the ruling keeps from every slot ("NEVER the key of a slot"), Space aside. */
const NEVER = [
  'Escape', 'Enter', 'NumpadEnter', 'Tab', 'CapsLock',
  ...['Shift', 'Control', 'Alt', 'Meta'].flatMap((name) => [`${name}Left`, `${name}Right`]),
  ...Array.from({ length: 'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'.split(' ').length }, (_, n) => `F${n + 1}`),
];

const view = (core: Core): RemapView => core.view() as RemapView;
/** A page on Remap keys at a Text size, with the first slot of the first row listening, by the keyboard's list. */
function listening(window: string, scale: number): { core: Core; action: string; file: () => LayoutFile } {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  core.setTextSize(pctOf(scale));
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, window).toBe(REMAP);
  const family = core.layout().family;
  const file = (): LayoutFile => layoutFile(REMAP, core.screen().moment!, family, scale);
  const action = Object.keys(keysOn(file().elements))[0]!;
  expect(core.act(slotControl(action, 0)), `${window}: the slot`).toBe('screen');
  expect(view(core).listening, `${window}: the prompt is up`).toEqual({ action, slot: 0 });
  return { core, action, file };
}
/** A fresh press of a key while the slot listens, as the page takes it (src/app/game.ts: the ground is `listen`). */
function key(core: Core, code: string): Taken {
  const intent = keyIntent(code, LISTEN);
  return intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent);
}
/** The cap of the first slot of a row as the binder lays it for what the app holds (src/ui/bound.ts, as the page binds). */
function capLaid(core: Core, action: string, file: LayoutFile, scale: number): LayoutElement | null {
  const family = core.layout().family;
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(REMAP, moment, family, scale); } catch { return null; } };
  const out = bound(REMAP, file, core.fixed() ? null : core.state(), core.ui(), !core.fixed(), sibling, core.view());
  return (rowsOn(out.elements).find((r) => r.action === action)?.slots[0]?.children ?? [])[0] ?? null;
}
/** What is wrong with a key's press on a window at a Text size; nothing where the slot took it and its cap holds the word. */
function wrongWith(window: string, scale: number, code: string): string | null {
  const at = `${code} at Text ${pctOf(scale)}`;
  const { core, action, file } = listening(window, scale);
  const took = key(core, code);
  if (took !== 'screen' || view(core).listening !== null) return `${at}: the press ${took}, the prompt ${view(core).listening === null ? 'closed' : 'still up'}`;
  const word = view(core).keys.keyboard?.[action]?.[0] ?? null;
  if (word === null || capCode(word) !== code) return `${at}: the slot bears ${JSON.stringify(word)}`;
  const now = file();
  const cap = capLaid(core, action, now, scale);
  if (cap === null || cap.text !== word || cap.style === undefined) return `${at}: the cap laid bears ${JSON.stringify(cap?.text)}`;
  const lacks = unknownChars(word, cap.style);
  if (lacks.length > [].length) return `${at}: the table of widths lacks ${JSON.stringify(lacks)} of "${word}"`;
  const fit = judge(cap, now, word);
  return fit.fits ? null : `${at}: "${word}" is ${fit.widest} wide in a room of ${fit.roomW} (${cap.part}), on ${fit.used} of ${fit.allowed} lines`;
}

describe('at "Press any key" the keys the lead opened are heard, each with a cap word of its own (fr7za (3), O3109)', () => {
  it('each open key has a cap word that reads back to it, and no two keys of a keyboard bear one word', { timeout: READ_MS }, () => {
    const none = OPEN.filter((code) => codeCap(code) === null);
    expect(none, 'the open keys with no cap word').toEqual([]);
    for (const code of OPEN) expect(capCode(codeCap(code)!), code).toBe(code);
    const words = new Map<string, string[]>();
    for (const code of [...OPEN, ...OTHERS]) { const word = codeCap(code); if (word !== null) words.set(word, [...(words.get(word) ?? []), code]); }
    const shared = [...words].filter(([, codes]) => codes.length > [OPEN[0]].length).map(([word, codes]) => `"${word}": ${codes.join(', ')}`);
    expect(shared, 'the words two keys bear').toEqual([]);
    console.log(`remap-hears-the-open-keys: ${OPEN.map((code) => `${code} "${codeCap(code)}"`).join(', ')}`);
  });

  it('at the prompt each open key is heard with its word', { timeout: READ_MS }, () => {
    const silent = OPEN.filter((code) => keyIntent(code, LISTEN)?.kind !== 'heard');
    expect(silent, 'the open keys not heard').toEqual([]);
    for (const code of OPEN) expect(keyIntent(code, LISTEN), code).toEqual({ kind: 'heard', key: codeCap(code) });
  });

  it('the keys the ruling keeps from every slot are heard by none (the control)', { timeout: READ_MS }, () => {
    for (const code of NEVER) expect(keyIntent(code, LISTEN)?.kind, code).not.toBe('heard');
  });

  for (const window of WINDOWS) {
    it(`${window}: a letter is the slot's and fits its cap at every Text size (the control)`, { timeout: WINDOW_MS }, () => {
      for (const scale of textScales()) expect(wrongWith(window, scale, 'KeyG'), `${window}, Text ${pctOf(scale)}`).toBeNull();
    });

    it(`${window}: each open key is the slot's at every Text size, and its word fits the cap laid for it`, { timeout: WINDOW_MS }, () => {
      const wrong: string[] = [];
      for (const scale of textScales()) for (const code of OPEN) { const said = wrongWith(window, scale, code); if (said !== null) wrong.push(said); }
      console.log(`remap-hears-the-open-keys: ${window}: ${OPEN.length} keys at Text ${textScales().map(pctOf).join(', ')}: ${wrong.length} wrong`);
      expect(wrong, `${window}: the keys not taken or not fitting`).toEqual([]);
    });
  }
});
