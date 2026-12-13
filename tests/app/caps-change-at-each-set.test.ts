// OWED (the data's builder, Dec 12, 2026; a clause of the keeper's row O3174, asked by the app's builder in his
// mail of 6:16 PM MT, Dec 12): A KEY CAP CHANGES AT EACH SET, IN THE SAME SITTING.
//
// The plan (game-plan/GAME-PLAN-settings.md l.308, the rules of Remap keys): "Every on-screen prompt, tooltip
// and teaching caption updates immediately to show the bound key."
//
// WHY THIS FILE STANDS BESIDE tests/app/caps-show-the-bound-key.test.ts (floor reader 7's, the row's red): that
// file sets every key and reads the screens once, after the last. The app's builder's reading of the cure: the
// answer the app gives the caps is kept by the keys it was asked for, which is right only while the app hands
// a new set of keys at every set. A cure that kept an old answer would pass there on some rows and show a
// player the key he set BEFORE the last: he sets a tab's key, goes Back, sees it on the rail; sets it again on
// another key, goes Back, and the rail still shows the first.
//
// WHAT IS HELD HERE, under Node, with no page, as the page composes a screen (./helpers `composed`), on every
// window of the showcase whose Settings bear key caps with nothing told of a device (found, not typed), IN ONE
// CORE from the first press to the last:
//   OWED: the Controls group of the Settings is read; a row whose own key it draws on a cap (found, not typed)
//     is set through Remap keys, as a player sets it, on a key no row holds; Back; the same screen stands and
//     the cap that bore the row's key bears the key set, every other cap as it was. Then the same slot is set
//     on a second key no row holds; Back; the cap bears the second key. RED TODAY at the first reading: the cap
//     keeps the file's letter.
//   CONTROL: the screen bears a cap of such a row; after each set the app holds the key set; the screen that
//     stands after each Back is the screen read first.
// NOT HELD HERE: the other screens and rows (the row's own file); a controller's caps; a page; the picture.
// No key of the game is typed: the row is the keys' file's own, the keys set are letters and digits no row
// holds, the caps are read from the composed screens. What is typed is the names of controls and of screens.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { screens as titleScreens } from '../../src/ui/binders/title';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import type { Rect } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore } from './helpers';
import { WINDOWS } from './pause-page';

/** The limit of a test that opens the Settings of a window and rides nothing. */
const PAGES_MS = READS_FILES_MS;
const [TITLE] = titleScreens;
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![[].length]!;
const OWN = ownKeys();
/** The cap of Esc: the fixed key of Pause's row, no slot a player sets (the lead's fr7zh (c) of Dec 11, 2026, 8:07 AM MT). */
const FIXED = codeCap('Escape');
/** The first slot of a row that a player sets. */
const slotOf = (action: string): number => OWN[action]!.findIndex((cap) => cap !== FIXED);
/** The letters and the digits no row holds: the keys a player sets here. Found, not typed. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `Key${l}`).concat([...'0123456789'].map((d) => `Digit${d}`))
  .filter((code) => codeCap(code) !== null && !Object.values(OWN).flat().includes(codeCap(code)));
/** The two keys set, the one after the other, on the same slot. */
const [FIRST, SECOND] = FREE;

const inside = (r: Rect, x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.width && y < r.y + r.height;
const mid = (r: Rect): [number, number] => [r.x + r.width / [0, 0].length, r.y + r.height / [0, 0].length];
/** The words on the key caps drawn on the screen that stands (src/ui/tail-plates.json `caps`, the keyboard's: a cap that bears one word), in the order drawn. */
function capWords(core: Core): string[] {
  const now = composed(core);
  return now.items.flatMap((item, i): string[] => {
    if (item.kind === 'text' || item.piece === undefined || item.alpha <= [].length || !KEY_CAPS.some((cap) => item.piece!.part.startsWith(cap))) return [];
    const words = now.items.flatMap((word, j) => (j > i && word.kind === 'text' && inside(item.rect, ...mid(word.rect)) ? [word.text] : []));
    return words.length === [0].length ? words : [];
  });
}
const standing = (core: Core): string => `${core.screen().id}/${core.screen().moment ?? ''}`;
/** A page with a keyboard, on the Controls group of its Settings. */
function onControls(window: string): Core {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  return core;
}
/** One slot set through Remap keys, as a player sets it, and Back to the screen that opened the view. */
function setAndBack(core: Core, window: string, action: string, code: string): void {
  expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  expect(core.act(slotControl(action, slotOf(action))), `${window}: the slot of ${action}`).toBe('screen');
  expect(listens(core), `${window}: the prompt of ${action} is up`).toBe(true);
  takeIntent(core, new Focus(), composed(core).controls, keyIntent(code, 'listen')!);
  expect(listens(core), `${window}: the prompt after ${code}`).toBe(false);
  expect(core.act(BACK), `${window}: Back from Remap keys`).toBe('screen');
}
interface Walk { screen: string; own: string[]; action: string | undefined; after: { screen: string; held: string | null | undefined; words: string[] }[] }
const walks = new Map<string, Walk>();
/** One walk of a window, shared by its OWED test and its CONTROL: the Controls group with nothing set, then after each of the two sets of one slot. */
function walk(window: string): Walk {
  const done = walks.get(window);
  if (done !== undefined) return done;
  const core = onControls(window);
  const screen = standing(core);
  const own = capWords(core);
  // The first row whose key a player sets is drawn on a cap of this screen.
  const action = Object.keys(OWN).find((row) => slotOf(row) >= [].length && own.includes(OWN[row]![slotOf(row)] ?? ''));
  const after: Walk['after'] = [];
  if (action !== undefined) {
    for (const code of [FIRST!, SECOND!]) {
      setAndBack(core, window, action, code);
      after.push({ screen: standing(core), held: core.bindings().keyboard?.[action]?.[slotOf(action)], words: capWords(core) });
    }
  }
  const made: Walk = { screen, own, action, after };
  walks.set(window, made);
  return made;
}
/** The windows whose Settings bear a key cap with nothing told of a device. */
const CAPPED = WINDOWS.filter((window) => capWords(onControls(window)).length > [].length);

describe('a key cap changes at each set of its row, in the same sitting (GAME-PLAN-settings.md l.308)', () => {
  it('CONTROL: a window of the showcase bears key caps on the Controls group of its Settings; two keys no row holds', { timeout: PAGES_MS }, () => {
    expect(CAPPED.length).toBeGreaterThan([].length);
    expect([FIRST, SECOND].map((code) => code !== undefined), 'two free keys').toEqual([true, true]);
    expect(FIRST).not.toBe(SECOND);
  });

  for (const window of CAPPED) {
    it(`OWED, ${window}: after each of two sets of one slot, the cap of its row bears the key set last`, { timeout: PAGES_MS }, () => {
      const { own, action, after } = walk(window);
      expect(action, 'a row drawn on a cap').toBeDefined();
      const word = OWN[action!]![slotOf(action!)];
      expect(after.map((a) => a.words), 'the caps after the first set and after the second')
        .toEqual([FIRST!, SECOND!].map((code) => own.map((w) => (w === word ? codeCap(code) : w))));
    });

    it(`CONTROL, ${window}: the screen bears a cap of a row a player sets; the app holds each key set; the same screen stands after each Back`, { timeout: PAGES_MS }, () => {
      const { screen, action, after } = walk(window);
      expect(action, 'a row drawn on a cap').toBeDefined();
      expect(after.map((a) => a.held), 'the keys the app holds').toEqual([FIRST!, SECOND!].map((code) => codeCap(code)));
      expect(after.map((a) => a.screen), 'the screen after each Back').toEqual([screen, screen]);
    });
  }
});
