// THE CAP THAT SAYS CONFIRM NAMES NO SPACE (the keeper's row O3121, the app builder's; the lead's word as the
// row gives it, Dec 11, 2026, 6:33 AM MT: "Space is open to a slot (LR485 (8)); a key a row holds plays that row
// where the row is read, before Confirm; A NEW ROW: the Confirm cap on such a screen must not name Space").
//
// WHAT A PLAYER WOULD MEET WHERE THIS FILE FAILS. He gives Space to a row of Remap keys, to Reroll, say. On the
// hand Space then spends a Reroll. A cap on that screen that said Space beside CONFIRM would tell him a key
// that confirms no more: the cap would lie.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.258 (Confirm: "`Enter` / `Space`"); l.308 ("Every on-screen
// prompt, tooltip and teaching caption updates immediately to show the bound key"); l.309 ("`Enter` always
// confirms inside the Remap view").
//
// THIS FILE HOLDS WHAT IS. READ on main 567ee9a4 before it was written: Space is not yet open to a slot there
// (src/app/inputs/keyboard.ts `keyIntent`: while a slot listens Space is the Confirm), and every cap of a
// carried file that names a key of Confirm names Enter: in the key legends of nine screens and on the BANISH
// button of the Banish prompt. The word Space stands on a cap in the files of Remap keys alone, on a slot of a
// row. So this file is green on that main, and is not a failing test: it is laid so that the day Space is open
// to a slot no cap of Confirm says it, and so that the key such a cap names confirms whatever row holds Space.
//
// WHAT IS HELD, under Node, by the carried files alone (src/ui/layouts, every screen, family and Text size):
//   1. a cap that names a key of Confirm, outside the slots of the Remap keys' list, does not name Space;
//   2. such caps are found (the file is not blind): at least one screen lays one, and the reader of this file
//      sees a cap of Space where one is laid in the place of a cap it found;
//   3. the key each such cap names confirms on the hand, on a page and while a slot listens, with Space set on
//      any slot of any row of the keyboard's list.
// A KEY OF CONFIRM: a key the keys' own reader answers with Confirm on a page with nothing set (`keyIntent`).
// A CAP: an element whose word is typed in its file and is the word of a key (`capCode`). A SLOT: what the
// Remap view's own binder reads as one (src/ui/binders/remap_keys.ts `rowsOn`).
// NOT HELD HERE: a cap a binder writes while the game runs (none writes a cap of Confirm on that main); the
// controller's caps; what Space does on each screen once it is open to a slot (the row O3109).
// No key of the game is typed. What is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code).
import '../ui/fit/limit-files';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bound, capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { rowsOn } from '../../src/ui/binders/remap_keys';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

/** The key the row is about, by the keyboard's own name of it. */
const SPACE = 'Space';
/** The intent of Confirm, as the keys' reader says it (src/app/inputs/intents.ts). */
const CONFIRM = 'confirm';
/** The grounds off the ride, where a key may confirm (src/app/inputs/keyboard.ts `KeyGround`: on the ride no key confirms). */
const OFF_THE_RIDE: readonly KeyGround[] = ['hand', 'page', 'listen'];
/** The ground a key of Confirm is told on, with nothing set. */
const PAGE: KeyGround = 'page';

const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const JSON_END = '.json';

/** A cap of Confirm as a file lays it: the screen's folder, the file, the cap's own name and the key it names. */
interface Found { screen: string; file: string; cap: string; code: string }

const all = (els: readonly LayoutElement[]): LayoutElement[] => els.flatMap((el) => [el, ...all(el.children ?? [])]);
/** True for a key the reader answers with Confirm on a page with nothing set. */
const confirms = (code: string): boolean => keyIntent(code, PAGE)?.kind === CONFIRM;

/** The caps of a file's elements that name a key of Confirm, outside the slots of the Remap keys' list. */
function confirmCaps(elements: LayoutElement[]): { cap: string; code: string }[] {
  const inSlots = new Set(rowsOn(elements).flatMap((row) => row.slots).flatMap((slot) => all([slot])));
  const caps: { cap: string; code: string }[] = [];
  for (const el of all(elements)) {
    if (inSlots.has(el) || typeof el.text !== 'string' || el.text_key !== undefined) continue;
    const code = capCode(el.text);
    if (code !== null && confirms(code)) caps.push({ cap: el.name, code });
  }
  return caps;
}

const read = (screen: string, file: string): LayoutFile => JSON.parse(readFileSync(new URL(`${screen}/${file}`, LAYOUTS), 'utf8')) as LayoutFile;
/** The screens' folders of the carried files, each with its files. */
const SCREENS = readdirSync(LAYOUTS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({ screen: entry.name, files: readdirSync(new URL(`${entry.name}/`, LAYOUTS)).filter((name) => name.endsWith(JSON_END)).sort() }))
  .sort((a, b) => (a.screen < b.screen ? -1 : 1));

/** Every cap of Confirm of every carried file, read once. */
let found: Found[] | null = null;
function everyCap(): Found[] {
  if (found !== null) return found;
  found = [];
  for (const { screen, files } of SCREENS) for (const file of files) for (const cap of confirmCaps(read(screen, file).elements)) found.push({ screen, file, ...cap });
  return found;
}

describe('the cap that says Confirm names no Space (the lead\'s word of Dec 11, 2026, 6:33 AM MT; O3121)', () => {
  it('the carried files are read: every screen\'s folder holds a file, and Space is a key the reader answers with Confirm with nothing set', () => {
    expect(SCREENS.length).toBeGreaterThan(0);
    for (const { screen, files } of SCREENS) expect(files.length, screen).toBeGreaterThan(0);
    expect(confirms(SPACE)).toBe(true);
    expect(codeCap(SPACE)).not.toBeNull();
  });

  it('caps of Confirm are found: at least one screen lays one outside the slots of the Remap keys\' list', () => {
    const screens = new Set(everyCap().map((cap) => cap.screen));
    expect(everyCap().length).toBeGreaterThan(0);
    expect(screens.size).toBeGreaterThan(0);
  });

  it('the reader of this file sees a cap of Space where one is laid in the place of a cap of Confirm it found', () => {
    const first = everyCap()[0]!;
    const file = structuredClone(read(first.screen, first.file));
    const before = confirmCaps(file.elements);
    const laid = all(file.elements).find((el) => el.name === first.cap && typeof el.text === 'string' && capCode(el.text) === first.code)!;
    expect(laid).toBeDefined();
    laid.text = codeCap(SPACE)!;
    const after = confirmCaps(file.elements);
    expect(after).toHaveLength(before.length);
    expect(after.filter((cap) => cap.code === SPACE).length).toBe(before.filter((cap) => cap.code === SPACE).length + 1);
  });

  for (const { screen, files } of SCREENS) {
    it(`${screen}: no cap of Confirm of its ${files.length} files names Space`, () => {
      const named = everyCap().filter((cap) => cap.screen === screen && cap.code === SPACE).map((cap) => `${cap.file}: ${cap.cap}`);
      expect(named).toEqual([]);
    });
  }

  it('the key a cap of Confirm names confirms off the ride with Space set on any slot of any row', () => {
    const codes = [...new Set(everyCap().map((cap) => cap.code))];
    expect(codes.length).toBeGreaterThan(0);
    const word = codeCap(SPACE)!;
    const rows = Object.entries(ownKeys());
    expect(rows.length).toBeGreaterThan(0);
    const fails: string[] = [];
    for (const code of codes) for (const [action, caps] of rows) for (let slot = 0; slot < caps.length; slot += 1) {
      const keyboard = bound(ownKeys(), action, slot, word);
      expect(keyboard[action]?.[slot], `${action} slot ${slot}`).toBe(word);
      for (const ground of OFF_THE_RIDE) if (keyIntent(code, ground, false, { keyboard })?.kind !== CONFIRM) fails.push(`${code} on ${ground} with Space on ${action} slot ${slot}`);
    }
    expect(fails).toEqual([]);
  });
});
