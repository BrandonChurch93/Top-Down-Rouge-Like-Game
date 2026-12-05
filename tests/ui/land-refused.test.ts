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
import { frameOf, padOf } from '../../src/ui/binders/codex_bestiary';
import { compose } from '../../src/ui/compose';
import { PLATE_FORM, PLATE_NOTICE, PLATE_WORDS, plateView, TRY_AGAIN } from '../../src/ui/land-refused';
import type { LayoutElement } from '../../src/ui/layouts';
import { linesFallen, linesTold } from '../../src/ui/line-break';
import { widths, wordWidth } from '../../src/ui/own-words';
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
/** The sentences of the notice, in their order. */
const SENTENCES = PLATE_WORDS.sentences;
/** The view's words, in the order they are laid. */
const SPOKEN = [PLATE_WORDS.head, ...SENTENCES, words(PLATE_WORDS.again), words(PLATE_WORDS.back)];

describe('R119: the view of a land that did not load', () => {
  it('the form is carried for every family at every Text size', () => {
    expect(FILES.length).toBeGreaterThan(0);
    const families = new Set(WINDOWS.map((name) => layoutWindow(windowOf(name)).family));
    for (const family of families) expect(FILES.some((held) => held.file.shape === family), family).toBe(true);
  }, READS_FILES_MS);

  it('the words are the second ruling\'s: the head, and a notice of two sentences', () => {
    expect(PLATE_WORDS.head).toBe('LAND NOT LOADED');
    expect(PLATE_NOTICE).toBe('This land could not be loaded. Nothing is lost.');
    expect(SENTENCES).toHaveLength(PLATE_NOTICE.split('. ').length);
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
    expect(spoken).toEqual(SPOKEN);
    for (const { el, who } of all) {
      const w = said(el);
      if (w === null) continue;
      const fit = judge(el, view, w);
      expect(fit.fits, `${who}: ${JSON.stringify(fit)}`).toBe(true);
    }
    const pressed = all.filter(({ el }) => el.role !== undefined && el.control !== undefined).map(({ el }) => el.control);
    expect(pressed).toEqual([TRY_AGAIN, BACK]);
    const [, panel, ...under] = view.elements as [LayoutElement, LayoutElement, ...LayoutElement[]];
    const [again, back] = under.slice(SENTENCES.length) as [LayoutElement, LayoutElement];
    expect(under).toHaveLength(SENTENCES.length + [again, back].length);
    // The head stands on one line, in the form's own head box: the panel's crest and head are the form's, not moved.
    const formPanel = held.file.elements.find((el) => el.name === panel.name)!;
    const head = panel.children!.find((el) => said(el) !== null)!;
    const formHead = formPanel.children!.find((el) => said(el) !== null)!;
    expect(head.lines ?? 1).toBe(1);
    expect([head.size, head.style]).toEqual([formHead.size, formHead.style]);
    // (The rule under the head is the form's as high and about the same middle: its own test, below.)
    const beside = (el: LayoutElement): (number[] | undefined)[] => el.children!.filter((child) => said(child) === null && !(child.children ?? []).some((line) => line.fill !== undefined)).map((child) => child.box);
    expect(beside(panel)).toEqual(beside(formPanel));
    expect(panel.children).toHaveLength(formPanel.children!.length);
    // PICK 3: the head's words are wider than the form's head box, so the head takes what lacks into the panel's
    // padding, about its own middle, as high as it was; the padding left is not under the rule's least (the
    // frame's band plus a quarter of S.pad_s, never under S.pad_s), and the word stands clear of the frame's corners.
    expect(judge(formHead, held.file, PLATE_WORDS.head).fits).toBe(false);
    const [hx, hy, hw, hh] = head.box as [number, number, number, number];
    const [ox, oy, ow, oh] = formHead.box as [number, number, number, number];
    expect([hy, hh]).toEqual([oy, oh]);
    expect(hx + hw / 2).toBe(ox + ow / 2);
    expect(hw).toBeGreaterThan(ow);
    const frame = frameOf(panel)!;
    const pad = padOf(held.file);
    const [, , panelW, panelH] = panel.box as [number, number, number, number];
    const left = Math.min(hx, panelW - hx - hw);
    expect(left).toBeGreaterThanOrEqual(Math.max(frame.band + pad / [pad, pad, pad, pad].length, pad));
    // No rivet under the word: its box meets none of the frame's four corner squares.
    const corners = [[0, 0], [panelW - frame.corner, 0], [0, panelH - frame.corner], [panelW - frame.corner, panelH - frame.corner]] as const;
    for (const [cx, cy] of corners) expect(hx < cx + frame.corner && hx + hw > cx && hy < cy + frame.corner && hy + hh > cy, `${held.name}: a corner at ${cx}, ${cy}`).toBe(false);
    // The panel stands inside the design box, in the form's own place: as wide, and about the same middle.
    const box = designBox(held.file.shape as Family);
    const [px, py, pw, ph] = panel.box as [number, number, number, number];
    const [fx, fy, fw, fh] = formPanel.box as [number, number, number, number];
    expect([px, pw]).toEqual([fx, fw]);
    expect(py + ph / 2).toBeCloseTo(fy + fh / 2, 0);
    expect(py).toBeGreaterThanOrEqual(box.y);
    expect(py + ph).toBeLessThanOrEqual(box.y + box.height);
    for (const el of under) {
      const [x, y, w, h] = el.box as [number, number, number, number];
      expect(x >= px && x + w <= px + pw && y >= py && y + h <= py + ph, el.name).toBe(true);
    }
    // No two of the head's rule, the notice's sentences and the buttons overlap, top to bottom.
    const rule = panel.children!.at(-1)!.box as [number, number, number, number];
    const rows = [[px + rule[0], py + rule[1], rule[2], rule[3]], ...under.map((el) => el.box as [number, number, number, number])];
    for (let i = 1; i < rows.length; i++) expect(rows[i]![1], under[i - 1]!.name).toBeGreaterThanOrEqual(rows[i - 1]![1]! + rows[i - 1]![3]!);
    // The foot of the panel under its last button is the form's own, under its last.
    const formLast = held.file.elements.at(-1)!.box as [number, number, number, number];
    const lastRow = rows.at(-1)!;
    expect(py + ph - (lastRow[1]! + lastRow[3]!)).toBeCloseTo(fy + fh - (formLast[1] + formLast[3]));
    // The file it was made of is not changed.
    expect(JSON.stringify(held.file)).toBe(before);
  }, READS_FILES_MS);

  // The lead's ruling of Dec 4, 2026, 6:56 PM MT, (1): "the rule under the head at least as wide as the head's
  // words where the kit's piece stretches". The rule is two lines, each a box with a fill, and a diamond cut of
  // the kit between them: the lines stretch, the diamond does not.
  it.each(FILES.map((held) => [held.name, held] as const))('%s: the rule under the head is as wide as the head\'s words or wider: its two lines stretch, its diamond stays as cut and in the middle', (_name, held) => {
    const view = plateView(held.file);
    const panel = view.elements.find((el) => el.children !== undefined && el.children.some((child) => said(child) !== null))!;
    const formPanel = held.file.elements.find((el) => el.name === panel.name)!;
    const head = panel.children!.find((el) => said(el) !== null)!;
    // The rule: what the form lays in its panel after the head. Where the form lays none (the sideways phone
    // at one Text size, where its panel has no room for it) the view lays none: no form is drawn.
    const after = (el: LayoutElement): LayoutElement | undefined => el.children!.slice(el.children!.findIndex((child) => said(child) !== null) + 1).find((child) => child.children !== undefined);
    const formRule = after(formPanel);
    if (formRule === undefined) {
      expect(after(panel)).toBeUndefined();
      expect(panel.children).toHaveLength(formPanel.children!.length);
      return;
    }
    const rule = after(panel)!;
    const wide = wordWidth(head, view);
    expect(wide).not.toBeNull();
    const [rx, ry, rw, rh] = rule.box as [number, number, number, number];
    const [fx, fy, fw, fh] = formRule.box as [number, number, number, number];
    const [hx, , hw] = head.box as [number, number, number, number];
    expect(rw, `the rule ${rw} under words of ${wide}`).toBeGreaterThanOrEqual(wide!);
    // Under the head and no wider than the head's box; as high as the form's, about the same middle.
    expect(rx).toBeGreaterThanOrEqual(hx);
    expect(rx + rw).toBeLessThanOrEqual(hx + hw);
    expect([ry, rh]).toEqual([fy, fh]);
    expect(rx + rw / 2).toBe(fx + fw / 2);
    const parts = (el: LayoutElement): { lines: LayoutElement[]; cut: LayoutElement[] } => ({ lines: el.children!.filter((child) => child.fill !== undefined), cut: el.children!.filter((child) => child.part !== undefined) });
    const now = parts(rule);
    const was = parts(formRule);
    expect(now.lines).toHaveLength(was.lines.length);
    expect(now.cut).toHaveLength(was.cut.length);
    expect(rule.children).toHaveLength(now.lines.length + now.cut.length);
    // The diamond: the kit's cut, as large as the form lays it, in the rule's middle.
    const [diamond] = now.cut as [LayoutElement];
    const [formDiamond] = was.cut as [LayoutElement];
    const [dx, dy, dw, dh] = diamond.box as [number, number, number, number];
    const [odx, ody, odw, odh] = formDiamond.box as [number, number, number, number];
    expect([dy, dw, dh]).toEqual([ody, odw, odh]);
    expect(dx + dw / 2).toBe(rw / 2);
    expect({ ...diamond, box: null }).toEqual({ ...formDiamond, box: null });
    // The lines: from the rule's two ends to the diamond, each as far from it as the form lays it, and nothing
    // of them but their length is changed.
    const [left, right] = now.lines as [LayoutElement, LayoutElement];
    const [formLeft, formRight] = was.lines as [LayoutElement, LayoutElement];
    const [lx, ly, lw, lh] = left.box as [number, number, number, number];
    const [olx, oly, olw, olh] = formLeft.box as [number, number, number, number];
    const [sx, sy, sw, sh] = right.box as [number, number, number, number];
    const [osx, osy, osw, osh] = formRight.box as [number, number, number, number];
    expect(lx).toBe(olx);
    expect([ly, lh]).toEqual([oly, olh]);
    expect(dx - (lx + lw)).toBe(odx - (olx + olw));
    expect(sx + sw).toBe(rw - (fw - (osx + osw)));
    expect([sy, sh]).toEqual([osy, osh]);
    expect(sx - (dx + dw)).toBe(osx - (odx + odw));
    expect({ ...left, box: null }).toEqual({ ...formLeft, box: null });
    expect({ ...right, box: null }).toEqual({ ...formRight, box: null });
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
    expect(drawn).toEqual(SPOKEN);
  }, READS_FILES_MS);

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the notice\'s sentences, each on its own line where the width holds it', (_name, held) => {
    const view = plateView(held.file);
    const formNotice = held.file.elements.find((el) => said(el) !== null && el.role === undefined)!;
    const [, , fw, fh] = formNotice.box as [number, number, number, number];
    const rows = view.elements.filter((el) => (SENTENCES as readonly string[]).includes(said(el) ?? ''));
    expect(rows.map((el) => said(el))).toEqual(SENTENCES);
    let foot: number | null = null;
    for (const el of rows) {
      const sentence = said(el)!;
      const [, y, w, h] = el.box as [number, number, number, number];
      // Each in the notice's own width, style and size, and under the one before: a sentence starts a line.
      expect(w).toBe(fw);
      expect([el.style, el.size]).toEqual([formNotice.style, formNotice.size]);
      if (foot !== null) expect(y).toBe(foot);
      foot = y + h;
      // What a browser makes of the sentence alone in that width (the breaker with no rule on top): where that
      // is one line, the width holds it, and it is laid on one line and drawn on one.
      const alone = linesFallen(formNotice, view, sentence)!;
      const told = linesTold(el, view, sentence);
      if (alone.length === 1) {
        expect(el.lines, sentence).toBe(1);
        expect(told === null || told.length === 1, `${sentence}: ${JSON.stringify(told)}`).toBe(true);
      } else expect(told, sentence).toHaveLength(el.lines!);
    }
    // Together about the middle of the notice's own box, moved as the panel's rows are.
    const [, top] = rows[0]!.box as [number, number, number, number];
    const moved = (view.elements.find((el) => el.control === TRY_AGAIN)!.box as number[])[1]! - (held.file.elements.find((el) => el.role !== undefined && said(el) !== null)!.box as number[])[1]!;
    expect((top + foot!) / 2).toBeCloseTo((formNotice.box as number[])[1]! + moved + fh / 2, 0);
  }, READS_FILES_MS);
});
