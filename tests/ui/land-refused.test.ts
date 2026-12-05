// R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT), the plate: "(b) Then your plate of the kit's own parts
// stands over the screen before, with the working words THE LAND DID NOT LOAD / The game could not load this
// land's pictures. / TRY AGAIN, and Back to the Title by the back input." No new form is drawn: the plate is
// the kit's own recovery panel (src/ui/layouts/save_notices, the moment `unreadable`) under the kit's dim
// layer, with these words (src/ui/land-refused.ts).
// Read here: in every window and at every Text size the plate holds the words, each in its box, two controls
// and no third, inside the window's design box; laid over the Title, nothing of the Title takes a press.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import { PLATE_FORM, PLATE_WORDS, plateOver, TRY_AGAIN, withPlate } from '../../src/ui/land-refused';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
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
const asFile = (form: LayoutFile): LayoutFile => ({ ...form, elements: plateOver(form) });

describe('R119: the plate of a land that did not load', () => {
  it('the form is carried for every family at every Text size', () => {
    expect(FILES.length).toBeGreaterThan(0);
    const families = new Set(WINDOWS.map((name) => layoutWindow(windowOf(name)).family));
    for (const family of families) expect(FILES.some((held) => held.file.shape === family), family).toBe(true);
  }, READS_FILES_MS);

  it('the head\'s words are wider than the form\'s head box in every file: why the head takes its own lines', () => {
    for (const held of FILES) {
      const head = everyElement(held.file).find(({ el, outer }) => outer.length > 0 && said(el) !== null)!;
      expect(judge(head.el, held.file, PLATE_WORDS.head).fits, held.name).toBe(false);
    }
  }, READS_FILES_MS);

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the words, each in its box; two controls and no third; inside the design box', (_name, held) => {
    const before = JSON.stringify(held.file);
    const plate = asFile(held.file);
    const all = everyElement(plate);
    const spoken = all.map(({ el }) => said(el)).filter((w): w is string => w !== null);
    expect(spoken).toEqual([PLATE_WORDS.head, PLATE_WORDS.notice, words(PLATE_WORDS.again), words(PLATE_WORDS.back)]);
    for (const { el, who } of all) {
      const w = said(el);
      if (w === null) continue;
      const fit = judge(el, plate, w);
      expect(fit.fits, `${who}: ${JSON.stringify(fit)}`).toBe(true);
    }
    const pressed = all.filter(({ el }) => el.role !== undefined && el.control !== undefined).map(({ el }) => el.control);
    expect(pressed).toEqual([TRY_AGAIN, BACK]);
    // The first thing laid is the dim layer, over the whole of the form's floor.
    expect(plate.elements[0]!.dim).toBe(true);
    expect(plate.elements[0]!.box).toEqual(held.file.elements[0]!.box);
    // The panel holds its notice and its buttons as the form's does, and stands inside the design box.
    const [, panel, notice, again, back] = plate.elements as [LayoutElement, LayoutElement, LayoutElement, LayoutElement, LayoutElement];
    const box = designBox(held.file.shape as Family);
    const [px, py, pw, ph] = panel.box as [number, number, number, number];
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
    const formPanel = held.file.elements.find((el) => el.name === panel.name)!.box as [number, number, number, number];
    const formLast = held.file.elements.at(-1)!.box as [number, number, number, number];
    expect(py + ph - (rows[2]![1] + rows[2]![3])).toBeCloseTo(formPanel[1] + formPanel[3] - (formLast[1] + formLast[3]));
    // The file it was made of is not changed.
    expect(JSON.stringify(held.file)).toBe(before);
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: laid over the Title, the plate\'s two controls take a press and nothing of the Title does', (name) => {
    const lay = layoutWindow(windowOf(name));
    const form = layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family);
    const title = layoutFile('title', 'first_ride', lay.family);
    const under = compose(title, lay, { overScene: false, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(under.controls.some((c) => c.enabled)).toBe(true);
    const made = compose(withPlate(title, form), lay, { overScene: false, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(made.controls.filter((c) => c.enabled).map((c) => c.id)).toEqual([TRY_AGAIN, BACK]);
  }, READS_FILES_MS);
});
