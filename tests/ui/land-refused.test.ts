// R119, the view of a land that did not load (the lead's rulings of Dec 4, 2026, 2:58 PM and 6:16 PM MT).
// The second ruling: "1. THE PLATE BECOMES A VIEW OF ITS OWN ... the form's own floor, nothing of the screen
// before drawn under it, no dim layer, the panel in the form's own place ... 2. THE HEAD, in the plan's own
// voice and on one line: LAND NOT LOADED ... 3. THE NOTICE: This land could not be loaded. Nothing is lost. Two
// sentences, each on its own line where the width holds it."
// No new form is drawn: the view is the kit's own recovery panel (src/ui/layouts/save_notices, the moment
// `unreadable`) with these words (src/ui/land-refused.ts).
// Read here: in every window and at every Text size the view holds the words, each in its box, the head on
// one line, two controls and no third, inside the window's design box, on the form's own floor and under no
// dim layer; composed, the floor fills the window and the two controls take a press.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import { PLATE_FORM, PLATE_WORDS, plateView, TRY_AGAIN } from '../../src/ui/land-refused';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesFallen, linesTold } from '../../src/ui/line-break';
import { widths } from '../../src/ui/own-words';
import { designBox, layoutWindow } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { layoutFile, WINDOW_NAMES, windowOf } from '../app/helpers';
import { judge } from './fit/measure';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

await widths();

const BACK = 'back';
/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FILES = layoutsOf(PLATE_FORM.id).filter((held) => held.name.startsWith(`${PLATE_FORM.moment}_`));
const said = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : null);
/** The sentences of the notice, each with its end. */
const SENTENCES = PLATE_WORDS.notice.match(/[^.]+\./g)!.map((t) => t.trim());

describe('R119: the view of a land that did not load', () => {
  it('the form is carried for every family at every Text size', () => {
    expect(FILES.length).toBeGreaterThan(0);
    const families = new Set(WINDOWS.map((name) => layoutWindow(windowOf(name)).family));
    for (const family of families) expect(FILES.some((held) => held.file.shape === family), family).toBe(true);
  }, READS_FILES_MS);

  it('the notice is two sentences', () => {
    expect(SENTENCES).toHaveLength(2);
    expect(SENTENCES.join(' ')).toBe(PLATE_WORDS.notice);
  });

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the form\'s own floor and no dim layer; the words, each in its box, the head on one line; two controls and no third; inside the design box', (_name, held) => {
    const before = JSON.stringify(held.file);
    const view = plateView(held.file);
    const all = everyElement(view);
    // The form's own floor is the first thing laid, as the form lays it, and no dim layer is in the view.
    expect(view.elements[0]).toEqual(held.file.elements[0]);
    expect(view.elements[0]!.bleed).toBe(true);
    expect(all.filter(({ el }) => el.dim !== undefined)).toEqual([]);
    const spoken = all.map(({ el }) => said(el)).filter((w): w is string => w !== null);
    expect(spoken).toEqual([PLATE_WORDS.head, PLATE_WORDS.notice, words(PLATE_WORDS.again), words(PLATE_WORDS.back)]);
    for (const { el, who } of all) {
      const w = said(el);
      if (w === null) continue;
      const fit = judge(el, view, w);
      expect(fit.fits, `${who}: ${JSON.stringify(fit)}`).toBe(true);
    }
    const pressed = all.filter(({ el }) => el.role !== undefined && el.control !== undefined).map(({ el }) => el.control);
    expect(pressed).toEqual([TRY_AGAIN, BACK]);
    const [, panel, notice, again, back] = view.elements as [LayoutElement, LayoutElement, LayoutElement, LayoutElement, LayoutElement];
    expect(view.elements).toHaveLength([panel, notice, again, back].length + 1);
    // The head stands on one line, in the form's own head box: the panel's crest, head and rule are the form's, not moved.
    const formPanel = held.file.elements.find((el) => el.name === panel.name)!;
    const head = panel.children!.find((el) => said(el) !== null)!;
    const formHead = formPanel.children!.find((el) => said(el) !== null)!;
    expect(head.box).toEqual(formHead.box);
    expect(head.lines ?? 1).toBe(1);
    expect(panel.children!.map((el) => el.box)).toEqual(formPanel.children!.map((el) => el.box));
    // The panel stands inside the design box, in the form's own place: as wide, and about the same middle.
    const box = designBox(held.file.shape as Family);
    const [px, py, pw, ph] = panel.box as [number, number, number, number];
    const [fx, fy, fw, fh] = formPanel.box as [number, number, number, number];
    expect([px, pw]).toEqual([fx, fw]);
    expect(py + ph / 2).toBeCloseTo(fy + fh / 2, 0);
    expect(py).toBeGreaterThanOrEqual(box.y);
    expect(py + ph).toBeLessThanOrEqual(box.y + box.height);
    for (const el of [notice, again, back]) {
      const [x, y, w, h] = el.box as [number, number, number, number];
      expect(x >= px && x + w <= px + pw && y >= py && y + h <= py + ph, el.name).toBe(true);
    }
    // No two of the notice and the buttons overlap, top to bottom.
    const rows = [notice, again, back].map((el) => el.box as [number, number, number, number]);
    for (let i = 1; i < rows.length; i++) expect(rows[i]![1]).toBeGreaterThanOrEqual(rows[i - 1]![1] + rows[i - 1]![3]);
    // The foot of the panel under its last button is the form's own, under its last.
    const formLast = held.file.elements.at(-1)!.box as [number, number, number, number];
    expect(py + ph - (rows[2]![1] + rows[2]![3])).toBeCloseTo(fy + fh - (formLast[1] + formLast[3]));
    // The file it was made of is not changed.
    expect(JSON.stringify(held.file)).toBe(before);
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: composed, the floor fills the window, nothing of another screen is laid, and the view\'s two controls take a press', (name) => {
    const lay = layoutWindow(windowOf(name));
    const form = layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family);
    const made = compose(plateView(form), lay, { overScene: false, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(made.controls.map((c) => [c.id, c.enabled])).toEqual([[TRY_AGAIN, true], [BACK, true]]);
    // The first thing drawn is the floor, and it covers the whole window.
    const floor = made.items[0]!.rect;
    expect(floor.x).toBeLessThanOrEqual(0);
    expect(floor.y).toBeLessThanOrEqual(0);
    expect(floor.x + floor.width).toBeGreaterThanOrEqual(lay.widthPx);
    expect(floor.y + floor.height).toBeGreaterThanOrEqual(lay.heightPx);
    // The same with a run under it (Retry's road): the floor is laid there too.
    const over = compose(plateView(form), lay, { overScene: true, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(over.items[0]!.rect).toEqual(floor);
    // The words drawn are the view's and no other screen's.
    const drawn = made.items.flatMap((item) => (item.kind === 'text' ? [item.text.replace(/\s+/g, ' ')] : []));
    expect(drawn).toEqual([PLATE_WORDS.head, PLATE_WORDS.notice, words(PLATE_WORDS.again), words(PLATE_WORDS.back)]);
  }, READS_FILES_MS);

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the notice\'s sentences, each on its own line where the width holds it', (_name, held) => {
    const view = plateView(held.file);
    const notice = view.elements.find((el) => said(el) === PLATE_WORDS.notice)!;
    // The record's own line ends for the notice in its box (src/ui/line-break.ts), as the page draws them.
    const lines = linesTold(notice, view, PLATE_WORDS.notice)!.map((t) => t.trim());
    expect(lines.join(' ')).toBe(PLATE_WORDS.notice);
    // Every sentence starts a line; and where a sentence is held by the width alone (it fits its box on one line), it is one line.
    let at = 0;
    for (const sentence of SENTENCES) {
      expect(sentence.startsWith(lines[at]!), `${sentence}: ${JSON.stringify(lines)}`).toBe(true);
      const alone = linesFallen(notice, view, sentence)!;
      let taken = lines[at]!;
      let n = 1;
      while (taken !== sentence) { taken = `${taken} ${lines[at + n]!}`; n += 1; }
      if (alone.length === 1) expect(n, `${sentence}: ${JSON.stringify(lines)}`).toBe(1);
      at += n;
    }
    expect(at).toBe(lines.length);
  }, READS_FILES_MS);
});
