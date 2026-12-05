// O1168, the plate that stands when the loop throws in a ride (the manager's BUILD-55, point 2, which the lead
// holds as its own: its order of Dec 4, 2026, 9:11 PM MT).
// 2 (b): "a plain plate of the game's own kit over the stilled picture. It says only what is true at that
// moment. One action, in focus, reached by every input the game takes: back to the Title."
// 2 (c): "THE WORDS ... `THE RIDE STOPPED`; under it `The game hit a fault and stopped this ride.`; the action
// `BACK TO TITLE`."
// The lead, 9:11 PM MT: "They enter the data as marked picks by the pipeline builder ... do not write a word
// into a screens file by hand."
// No new form is drawn: the plate is the kit's own recovery panel (src/ui/layouts/save_notices, the moment
// `unreadable`), as the view of a land that did not load is, with these words and one of its buttons
// (src/ui/fault-plate.ts).
// Read here, in every file of the form (each family at each Text size): the three words by their keys and no
// word typed; no floor and no dim layer (the picture stands under the plate); the head on one line; the
// notice in its box; one control and no second; the panel inside the design box. Composed in the four
// windows: one control that takes a press, and nothing that fills the window.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { frameOf, padOf } from '../../src/ui/binders/codex_bestiary';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { strings, views } from '../../src/data/index';
import { FAULT_BACK, FAULT_WORDS, faultView, overStilled } from '../../src/ui/fault-plate';
import { PLATE_FORM } from '../../src/ui/land-refused';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { designBox, layoutWindow } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { hasWords, nameOf, words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { layoutFile, WINDOW_NAMES, windowOf } from '../app/helpers';
import { judge } from './fit/measure';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

await widths();

/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FILES = layoutsOf(PLATE_FORM.id).filter((held) => held.name.startsWith(`${PLATE_FORM.moment}_`));
const said = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : null);
const KEYS = [FAULT_WORDS.head, FAULT_WORDS.notice, FAULT_WORDS.back] as const;

describe('O1168: the plate of a loop that threw in a ride', () => {
  it('the form is carried for every family at every Text size', () => {
    expect(FILES.length).toBeGreaterThan(0);
    const families = new Set(WINDOWS.map((name) => layoutWindow(windowOf(name)).family));
    for (const family of families) expect(FILES.some((held) => held.file.shape === family), family).toBe(true);
  }, READS_FILES_MS);

  it('the three words are the table\'s, each by a key of its own; the notice is one sentence and no sentence key', () => {
    for (const key of KEYS) expect(hasWords(key), key).toBe(true);
    expect(new Set(KEYS).size).toBe(KEYS.length);
    // One sentence: its one end is its last letter.
    const notice = (strings as Record<string, string>)[FAULT_WORDS.notice]!;
    expect(notice.split(/(?<=[.!?]) /)).toHaveLength(1);
    expect(views.lineBreakRules.sentenceKeys).not.toContain(FAULT_WORDS.notice);
  }, READS_FILES_MS);

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the head, the notice and the one action, by their keys and none typed; no floor, no dim layer; each word in its box, the head on one line; one control; inside the design box', (_name, held) => {
    const before = JSON.stringify(held.file);
    const view = faultView(held.file);
    const all = everyElement(view);
    // Nothing fills the window: the form's floor is not laid, and no dim layer: the stilled picture stands under the plate.
    expect(all.filter(({ el }) => el.bleed === true && el.part === held.file.elements[0]!.part)).toEqual([]);
    expect(all.filter(({ el }) => el.dim !== undefined)).toEqual([]);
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
    // One action, and no second: the form's own first button, as the form lays it but for its row and its words.
    const pressed = all.filter(({ el }) => el.role !== undefined || el.control !== undefined).map(({ el }) => el);
    expect(pressed.map((el) => el.control)).toEqual([FAULT_BACK]);
    const [panel, notice, back, ...more] = view.elements as [LayoutElement, LayoutElement, LayoutElement, ...LayoutElement[]];
    expect(more).toEqual([]);
    const formButtons = held.file.elements.filter((el) => el.role !== undefined && el.part !== undefined);
    const formButton = formButtons[0]!;
    expect(back.control).toBe(FAULT_BACK);
    expect({ ...back, box: null, text_key: null, control: null }).toEqual({ ...formButton, box: null, text_key: null, control: null });
    expect([back.box![0], back.box![2], back.box![3]]).toEqual([formButton.box![0], formButton.box![2], formButton.box![3]]);
    expect(back.lines ?? 1).toBe(1);
    // The head stands on one line, in the form's own head's place, size and style; where its words are wider than
    // the form's head box it takes what lacks about its own middle, and the padding left is not under the rule's least.
    const formPanel = held.file.elements.find((el) => el.name === panel.name)!;
    const head = panel.children!.find((el) => said(el) !== null)!;
    const formHead = formPanel.children!.find((el) => said(el) !== null)!;
    expect(head.lines ?? 1).toBe(1);
    expect([head.size, head.style]).toEqual([formHead.size, formHead.style]);
    const [hx, hy, hw, hh] = head.box as [number, number, number, number];
    const [ox, oy, ow, oh] = formHead.box as [number, number, number, number];
    expect([hy, hh]).toEqual([oy, oh]);
    expect(hx + hw / 2).toBe(ox + ow / 2);
    expect(wordWidth(head, view)!).toBeLessThanOrEqual(hw);
    const frame = frameOf(panel)!;
    const pad = padOf(held.file);
    const [px, py, pw, ph] = panel.box as [number, number, number, number];
    expect(Math.min(hx, pw - hx - hw)).toBeGreaterThanOrEqual(Math.max(frame.band + pad / [pad, pad, pad, pad].length, pad));
    expect(panel.children).toHaveLength(formPanel.children!.length);
    // The panel stands inside the design box: as wide as the form's, about the form's own middle, shorter by the rows not laid.
    const box = designBox(held.file.shape as Family);
    const [fx, fy, fw, fh] = formPanel.box as [number, number, number, number];
    expect([px, pw]).toEqual([fx, fw]);
    expect(py + ph / 2).toBeCloseTo(fy + fh / 2, 0);
    expect(ph).toBeLessThan(fh);
    expect(py).toBeGreaterThanOrEqual(box.y);
    expect(py + ph).toBeLessThanOrEqual(box.y + box.height);
    for (const el of [notice, back]) {
      const [x, y, w, h] = el.box as [number, number, number, number];
      expect(x >= px && x + w <= px + pw && y >= py && y + h <= py + ph, el.name).toBe(true);
    }
    // The notice stands under the panel's head and over the button, and meets neither.
    const lowest = Math.max(...panel.children!.map((child) => child.box![1]! + child.box![3]!));
    expect(notice.box![1]!).toBeGreaterThanOrEqual(py + lowest);
    expect(back.box![1]!).toBeGreaterThanOrEqual(notice.box![1]! + notice.box![3]!);
    // The foot of the panel under its button is the form's own, under its last.
    const formLast = formButtons.at(-1)!.box as [number, number, number, number];
    expect(py + ph - (back.box![1]! + back.box![3]!)).toBeCloseTo(fy + fh - (formLast[1] + formLast[3]));
    // The file it was made of is not changed.
    expect(JSON.stringify(held.file)).toBe(before);
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: composed over a ride, one control that takes a press, the three words drawn, and nothing as large as the window', (name) => {
    const lay = layoutWindow(windowOf(name));
    const view = faultView(layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family));
    const made = compose(view, lay, { overScene: true, words, nameOf, deviceScale: windowOf(name).deviceScale });
    expect(made.controls.map((c) => [c.id, c.enabled, c.unseen, c.aside])).toEqual([[FAULT_BACK, true, false, false]]);
    expect(made.scrolls).toEqual([]);
    const drawn = made.items.filter((item) => item.kind === 'text').map((item) => (item as { text: string }).text.replace(/\n/g, ' '));
    expect(drawn).toEqual(KEYS.map((key) => words(key)));
    for (const item of made.items) expect(item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx, JSON.stringify(item.rect)).toBe(false);
    // The control stands whole in the window.
    const hit = made.controls[0]!.hit;
    expect(hit.x >= 0 && hit.y >= 0 && hit.x + hit.width <= lay.widthPx && hit.y + hit.height <= lay.heightPx).toBe(true);
  }, READS_FILES_MS);

  it('over the stilled picture: what was laid when the loop threw stays drawn under the plate, in its order, and none of its controls or lists is left', () => {
    const lay = layoutWindow(windowOf(WINDOWS[0]!));
    const plate = compose(faultView(layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family)), lay, { overScene: true, words, nameOf, deviceScale: windowOf(WINDOWS[0]!).deviceScale });
    // A screen that stood: the form itself, composed, with its three controls.
    const stood: Composed = compose(layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family), lay, { overScene: true, words, nameOf, deviceScale: windowOf(WINDOWS[0]!).deviceScale });
    expect(stood.controls.length).toBeGreaterThan(1);
    const over = overStilled(stood, plate);
    expect(over.items).toEqual([...stood.items, ...plate.items]);
    expect(over.controls).toEqual(plate.controls);
    expect(over.scrolls).toEqual([]);
    // With nothing laid before (the throw came before a screen was laid) the plate stands alone.
    expect(overStilled(null, plate)).toEqual(plate);
  }, READS_FILES_MS);
});
