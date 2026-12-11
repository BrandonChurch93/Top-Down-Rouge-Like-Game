// THE WORDS OF THE PLATE OF A FAULT WITH NO RIDE ARE THE DATA'S OWN, AND THE PLATE NAMES THEM (rows O1379 and
// O2907 of work/OWED.md).
//
// The plate of a page that threw with no ride on hand (src/app/fault-no-ride.ts) was built before its words were
// written: its PICK 1 lays the game's own name as the head (`menu.title.logo`) and NO notice, and names its undo,
// "the two keys of `NO_RIDE_WORDS` and the one line of the notice in `noRideElements`".
// The words are laid since, by the data's builder under the lead's ruling of Dec 10, 2026, 6:00 PM MT (the data's
// builder's mail of 6:29 PM MT, STATED; his head 09be4ac6 on agent/pipeline_builder-data-joined): the head
// `menu.fault.no_ride_head`, the notice `menu.fault.no_ride_notice`, the action the ride's plate's own
// (`menu.fault.back_title`, as the plate holds it).
//
// THE TURN IS MADE (floor reader 8, Dec 11, 2026, on the app builder's tip fad39a94, the first head of the
// screens' line that stands on a main holding the data's words, main 567ee9a4): `NO_RIDE_WORDS` names the two
// keys, `noRideElements` lays the notice, and the three tests that asked it, expected fails until then, are plain
// tests. (On that tip, before the turn, the first of them was red by itself, MEASURED: the table held the keys,
// so its mark no longer failed.)
//
// HELD HERE BESIDE THE NAMES, since the turn lays words the plate never drew: on every carried file of the form
// (each family at each Text size) the plate's words are the three keys in their order, each fits its box by the
// plan's widths, the head on one line, the notice under the head and over the button and meeting neither, the
// panel inside the design box; and in each window the composed plate draws the three and one control.
// The ride's plate's twin of these is tests/ui/fault-plate.test.ts; the core's half is tests/app/fault-no-ride.test.ts.
//
// PICK (no line names a third key): the action's word is asked to stay the ride's plate's own, as the ruling
// says; that holds today and is a plain test.
// The two names are keys of the words' table, typed as the data's builder wrote them; no number of the game.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { NO_RIDE_WORDS, noRideView } from '../../src/app/fault-no-ride';
import { compose } from '../../src/ui/compose';
import { FAULT_BACK, FAULT_WORDS } from '../../src/ui/fault-plate';
import { PLATE_FORM } from '../../src/ui/land-refused';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { designBox, layoutWindow } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { hasWords, nameOf, words } from '../../src/ui/words';
import { judge } from '../ui/fit/measure';
import { everyElement, layoutsOf } from '../ui/fit/walk';
import { layoutFile, WINDOW_NAMES, windowOf } from './helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (at least 60,000 for a test that
// reads carried files; none stands on vitest's own). No test here rides the loop. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

// The table of widths has come before anything is measured: without it the plate stands as composed and no
// word is judged (src/ui/own-words.ts `widths`).
await widths();

/** The two keys the data laid for this plate (the data's builder's mail of Dec 10, 2026, 6:29 PM MT). */
const HEAD = 'menu.fault.no_ride_head';
const NOTICE = 'menu.fault.no_ride_notice';

/** The plate's words as a plain table of names. */
const held: Readonly<Record<string, string | undefined>> = NO_RIDE_WORDS;
/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The carried files of the form: each family at each Text size. */
const FILES = layoutsOf(PLATE_FORM.id).filter((file) => file.name.startsWith(`${PLATE_FORM.moment}_`));
const said = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : null);
const KEYS = [NO_RIDE_WORDS.head, NO_RIDE_WORDS.notice, NO_RIDE_WORDS.back] as const;

describe('O2907: the plate of a fault with no ride names the data\'s own words (src/app/fault-no-ride.ts, `NO_RIDE_WORDS`)', () => {
  it('O2907, the turn: the words\' table holds the head and the notice laid for this plate', () => {
    expect([hasWords(HEAD), hasWords(NOTICE)]).toEqual([true, true]);
  });

  it('O2907, the turn: the plate\'s head is the key laid for it, and no longer the game\'s name', () => {
    expect(held.head).toBe(HEAD);
  });

  it('O2907, the turn: the plate holds a notice, the key laid for it', () => {
    expect(held.notice).toBe(NOTICE);
  });

  it('the action\'s word stays the ride\'s plate\'s own, and the table writes it', () => {
    expect(held.back).toBe(FAULT_WORDS.back);
    expect(hasWords(FAULT_WORDS.back)).toBe(true);
  });

  it('the head and the notice are not the ride\'s plate\'s, nor the game\'s name; the notice is one sentence', () => {
    expect(words(HEAD)).not.toBe(words(FAULT_WORDS.head));
    expect(words(NOTICE)).not.toBe(words(FAULT_WORDS.notice));
    expect(words(HEAD)).not.toBe(words('menu.title.logo'));
    expect(words(NOTICE).split(/(?<=[.!?])\s+/)).toHaveLength(1);
  });

  it.each(FILES.map((file) => [file.name, file] as const))('%s: the floor, the head, the notice and the one action, by their keys and none typed; each word in its box, the head on one line; the notice between the head and the button; inside the design box', (_name, carried) => {
    const before = JSON.stringify(carried.file);
    const view = noRideView(carried.file);
    const all = everyElement(view);
    // The words, in the order they are laid, each by its key; no word is typed in the view.
    const worded = all.map(({ el }) => el).filter((el) => said(el) !== null);
    expect(worded.map((el) => el.text_key)).toEqual([...KEYS]);
    expect(worded.filter((el) => el.text !== undefined)).toEqual([]);
    for (const { el, who } of all) {
      const w = said(el);
      if (w === null) continue;
      const fit = judge(el, view, w);
      expect(fit.fits, `${who}: ${JSON.stringify(fit)}`).toBe(true);
    }
    // One action, and no second.
    expect(all.filter(({ el }) => el.role !== undefined || el.control !== undefined).map(({ el }) => el.control)).toEqual([FAULT_BACK]);
    // The floor of the form first, then the panel, the notice (one sentence: one element) and the button.
    const [floor, panel, notice, back, ...more] = view.elements as [LayoutElement, LayoutElement, LayoutElement, LayoutElement, ...LayoutElement[]];
    expect(more).toEqual([]);
    expect(floor).toEqual(carried.file.elements[0]);
    expect(floor.bleed).toBe(true);
    expect(notice.text_key).toBe(NOTICE);
    expect(back.control).toBe(FAULT_BACK);
    expect(back.lines ?? 1).toBe(1);
    // The head on one line, as wide as its words at the least.
    const head = panel.children!.find((el) => said(el) !== null)!;
    expect(head.text_key).toBe(HEAD);
    expect(head.lines ?? 1).toBe(1);
    expect(wordWidth(head, view)!).toBeLessThanOrEqual(head.box![2]!);
    // The panel stands inside the design box, as wide as the form's and shorter by the rows not laid.
    const formPanel = carried.file.elements.find((el) => el.name === panel.name)!;
    const box = designBox(carried.file.shape as Family);
    const [px, py, pw, ph] = panel.box as [number, number, number, number];
    const [fx, , fw, fh] = formPanel.box as [number, number, number, number];
    expect([px, pw]).toEqual([fx, fw]);
    expect(ph).toBeLessThan(fh);
    expect(py).toBeGreaterThanOrEqual(box.y);
    expect(py + ph).toBeLessThanOrEqual(box.y + box.height);
    for (const el of [notice, back]) {
      const [x, y, w, h] = el.box as [number, number, number, number];
      expect(x >= px && x + w <= px + pw && y >= py && y + h <= py + ph, el.name).toBe(true);
    }
    // The notice stands under the panel's head and its rule and over the button, and meets neither.
    const lowest = Math.max(...panel.children!.map((child) => child.box![1]! + child.box![3]!));
    expect(notice.box![1]!).toBeGreaterThanOrEqual(py + lowest);
    expect(back.box![1]!).toBeGreaterThanOrEqual(notice.box![1]! + notice.box![3]!);
    // The file it was made of is not changed.
    expect(JSON.stringify(carried.file)).toBe(before);
  });

  it.each(WINDOWS)('%s: composed with no ride, one control that takes a press and the three words drawn in their order, the control whole in the window', (name) => {
    const lay = layoutWindow(windowOf(name));
    const view = noRideView(layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family));
    const made = compose(view, lay, { overScene: false, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(made.controls.map((c) => [c.id, c.enabled, c.unseen, c.aside])).toEqual([[FAULT_BACK, true, false, false]]);
    expect(made.scrolls).toEqual([]);
    const drawn = made.items.filter((item) => item.kind === 'text').map((item) => (item as { text: string }).text.replace(/\n/g, ' '));
    expect(drawn).toEqual(KEYS.map((key) => words(key)));
    const hit = made.controls[0]!.hit;
    expect(hit.x >= 0 && hit.y >= 0 && hit.x + hit.width <= lay.widthPx && hit.y + hit.height <= lay.heightPx).toBe(true);
  });
});
