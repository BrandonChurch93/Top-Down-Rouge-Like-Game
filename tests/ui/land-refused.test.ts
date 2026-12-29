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
import { layoutFile, WINDOW_NAMES, windowOf } from '../app/helpers';
import { frameOf, padOf } from '../../src/ui/binders/codex_bestiary';
import { compose } from '../../src/ui/compose';
import { views } from '../../src/data/index';
import { PLATE_FORM, plateView, TRY_AGAIN } from '../../src/ui/land-refused';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesFallen, linesTold } from '../../src/ui/line-break';
import { widths, wordWidth } from '../../src/ui/own-words';
import { designBox, layoutWindow } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { judge } from './fit/measure';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

await widths();

const BACK = 'back';
/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FILES = layoutsOf(PLATE_FORM.id).filter((held) => held.name.startsWith(`${PLATE_FORM.moment}_`));
const said = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : null);
// The lead's order of Dec 4, 2026, 7:34 PM MT: "the two keys of DV45 (menu.land.refused_head,
// menu.land.refused_notice) laid in the place of your literals".
const HEAD_KEY = 'menu.land.refused_head';
const NOTICE_KEY = 'menu.land.refused_notice';
const AGAIN_KEY = 'menu.packs.try_again';
const BACK_KEY = 'menu.common.back';
/** The view's words, by the words' table. */
const HEAD = words(HEAD_KEY);
const NOTICE = words(NOTICE_KEY);
/** The sentences of the notice, in their order: cut after a sentence's end before a blank. */
const SENTENCES = NOTICE.split(/(?<=[.!?]) /);
/**
 * BACK says where it leads (the lead's ruling of 7:34 PM MT), by the screen the press came from: the words by
 * the data's keys (DV46), none typed in the view.
 */
const LEAD_KEYS = { title: 'menu.land.refused_back_title', loadout: 'menu.land.refused_back_loadout' } as const;
const LEADS = Object.fromEntries(Object.entries(LEAD_KEYS).map(([from, key]) => [from, words(key)]));
/** The view's words, in the order they are laid, for a way back that says `back`. */
/** The notice of the form, in a file. */
const formNoticeOf = (file: LayoutFile): LayoutElement => file.elements.find((el) => said(el) !== null && el.role === undefined)!;
/**
 * Whether a file's notice box holds the WHOLE notice on one line: what a browser makes of the words alone in
 * that width. The lead's ruling of Dec 4, 2026, 10:49 PM MT: "a sentence is an element and breaks only where
 * the words do not fit; two lines is the most, not the must."
 */
const holdsWhole = (file: LayoutFile): boolean => linesFallen(formNoticeOf(file), file, NOTICE)!.length === 1;
/** The notice as the view lays it in a file: whole where the box holds it on one line, else a sentence an element. */
const noticeIn = (file: LayoutFile): readonly string[] => (holdsWhole(file) ? [NOTICE] : SENTENCES);
const spokenWith = (back: string, file: LayoutFile): string[] => [HEAD, ...noticeIn(file), words(AGAIN_KEY), back];
const spokenIn = (file: LayoutFile): string[] => spokenWith(words(BACK_KEY), file);

describe('R119: the view of a land that did not load', () => {
  it('distinguishes a missing Loadout menu from a land launch out of Loadout', () => {
    const form = FILES[0]!.file;
    const menu = plateView(form, 'loadout', 'loadout');
    expect(everyElement(menu).map(({ el }) => said(el)).filter(Boolean)).toEqual([
      words('menu.screen.refused_head'), words('menu.screen.refused_notice'), words(AGAIN_KEY), words(BACK_KEY),
    ]);
    expect(menu.elements.filter(el => el.control).map(el => el.control)).toEqual([TRY_AGAIN, BACK]);
    expect(everyElement(plateView(form, 'loadout', null)).map(({ el }) => said(el)).filter(Boolean))
      .toEqual(spokenWith(words(LEAD_KEYS.loadout), form));
  });

  it('distinguishes a missing result from a new land request made on the same screen', () => {
    const form = FILES[0]!.file;
    for (const result of ['victory', 'defeat']) {
      const view = plateView(form, result, result);
      expect(everyElement(view).map(({ el }) => said(el)).filter(Boolean)).toEqual([
        words('run.result.refused_head'), words('run.result.refused_notice'), words(AGAIN_KEY), words('run.result.main_menu'),
      ]);
      expect(view.elements.filter(el => el.control).map(el => el.control)).toEqual([TRY_AGAIN, BACK]);
      expect(everyElement(plateView(form, result, null)).map(({ el }) => said(el)).filter(Boolean)).toEqual(spokenIn(form));
    }
  });

  it('the form is carried for every family at every Text size', () => {
    expect(FILES.length).toBeGreaterThan(0);
    const families = new Set(WINDOWS.map((name) => layoutWindow(windowOf(name)).family));
    for (const family of families) expect(FILES.some((held) => held.file.shape === family), family).toBe(true);
  }, READS_FILES_MS);

  it('the words are the table\'s: the head by its key, the notice the sentences of its key\'s words in their order, no word of them typed in the view; the key carries the data\'s mark', () => {
    for (const held of FILES) {
      const view = plateView(held.file);
      const worded = everyElement(view).map(({ el }) => el).filter((el) => said(el) !== null);
      // The head, TRY AGAIN and BACK by their keys; between them the notice's sentences, each a piece of the key's words.
      // Where the box holds the whole notice on one line the notice is laid whole, by its key, and no word of it is a piece.
      if (holdsWhole(held.file)) { expect(worded.map((el) => [el.text_key, el.text]), held.name).toEqual([HEAD_KEY, NOTICE_KEY, AGAIN_KEY, BACK_KEY].map((key) => [key, undefined])); continue; }
      expect(worded.map((el) => el.text_key), held.name).toEqual([HEAD_KEY, ...SENTENCES.map(() => undefined), AGAIN_KEY, BACK_KEY]);
      const pieces = worded.filter((el) => el.text !== undefined).map((el) => el.text);
      expect(pieces, held.name).toEqual(SENTENCES);
      expect(pieces.join(' '), held.name).toBe(NOTICE);
    }
    expect(views.lineBreakRules.sentenceKeys).toContain(NOTICE_KEY);
    expect(SENTENCES.length).toBeGreaterThan(1);
  }, READS_FILES_MS);

  // The lead's ruling of Dec 4, 2026, 10:49 PM MT: "a sentence is an element and breaks only where the words do
  // not fit; two lines is the most, not the must." Where the notice's box holds the WHOLE notice on one line, the
  // view lays it whole, by its key, on that one line (the record's breaker gives a marked key one line there:
  // src/ui/line-break.ts `bySentence`); in the other files a sentence is an element, as before.
  it('the whole notice stands on ONE line, by its key, in the files whose box holds it; a sentence is an element only where the words do not fit', () => {
    const one = FILES.filter((held) => holdsWhole(held.file));
    expect(one.length).toBeGreaterThan(0);
    expect(one.length).toBeLessThan(FILES.length);
    for (const held of one) {
      const view = plateView(held.file);
      const formNotice = formNoticeOf(held.file);
      const laid = view.elements.filter((el) => el.role === undefined && said(el) !== null);
      expect(laid.map((el) => [el.text_key, el.text]), held.name).toEqual([[NOTICE_KEY, undefined]]);
      const el = laid[0]!;
      expect(el.lines, held.name).toBe(1);
      // In the notice's own width, style and size, and drawn on one line by the breaker.
      expect([el.box![2], el.style, el.size], held.name).toEqual([formNotice.box![2], formNotice.style, formNotice.size]);
      const told = linesTold(el, view, NOTICE);
      expect(told === null || told.length === 1, `${held.name}: ${JSON.stringify(told)}`).toBe(true);
      // About the middle of the notice's own box, moved as the panel's rows are.
      const moved = (view.elements.find((c) => c.control === TRY_AGAIN)!.box as number[])[1]! - (held.file.elements.find((c) => c.role !== undefined && said(c) !== null)!.box as number[])[1]!;
      const [, y, , h] = el.box as [number, number, number, number];
      expect(y + h / 2, held.name).toBeCloseTo((formNotice.box as number[])[1]! + moved + (formNotice.box as number[])[3]! / 2, 0);
    }
  }, READS_FILES_MS);

  it('BACK says where it leads: to the Title from the Title\'s RIDE, to the Loadout from the Loadout\'s RIDE OUT, each on one line in its button in every file; from a screen with no words of its own, BACK', () => {
    for (const held of FILES) {
      for (const [from, back] of Object.entries(LEADS)) {
        const view = plateView(held.file, from);
        const spoken = everyElement(view).map(({ el }) => said(el)).filter((w): w is string => w !== null);
        expect(spoken, `${held.name} from ${from}`).toEqual(spokenWith(back, held.file));
        const button = view.elements.find((el) => el.control === BACK)!;
        const formButton = plateView(held.file).elements.find((el) => el.control === BACK)!;
        expect({ ...button, text: null, text_key: null }, held.name).toEqual({ ...formButton, text: null, text_key: null });
        const fit = judge(button, view, back);
        expect(fit.fits, `${held.name} from ${from}: ${JSON.stringify(fit)}`).toBe(true);
        expect(button.lines ?? 1).toBe(1);
        // No word of the view is typed in it: the way back is said by the data's key.
        expect(button.text, `${held.name} from ${from}`).toBeUndefined();
        expect(button.text_key, `${held.name} from ${from}`).toBe(LEAD_KEYS[from as keyof typeof LEAD_KEYS]);
      }
      expect(everyElement(plateView(held.file, 'defeat')).map(({ el }) => said(el)).filter((w): w is string => w !== null)).toEqual(spokenIn(held.file));
    }
  }, READS_FILES_MS);

  it.each(FILES.map((held) => [held.name, held] as const))('%s: the form\'s own floor and no dim layer; the words, each in its box, the head on one line; two controls and no third; inside the design box', (_name, held) => {
    const before = JSON.stringify(held.file);
    const view = plateView(held.file);
    const all = everyElement(view);
    // The form's own floor is the first thing laid, as the form lays it, and no dim layer is in the view.
    expect(view.elements[0]).toEqual(held.file.elements[0]);
    expect(view.elements[0]!.bleed).toBe(true);
    expect(all.filter(({ el }) => el.dim !== undefined)).toEqual([]);
    const spoken = all.map(({ el }) => said(el)).filter((w): w is string => w !== null);
    expect(spoken).toEqual(spokenIn(held.file));
    for (const { el, who } of all) {
      const w = said(el);
      if (w === null) continue;
      const fit = judge(el, view, w);
      expect(fit.fits, `${who}: ${JSON.stringify(fit)}`).toBe(true);
    }
    const pressed = all.filter(({ el }) => el.role !== undefined && el.control !== undefined).map(({ el }) => el.control);
    expect(pressed).toEqual([TRY_AGAIN, BACK]);
    const [, panel, ...under] = view.elements as [LayoutElement, LayoutElement, ...LayoutElement[]];
    const [again, back] = under.slice(noticeIn(held.file).length) as [LayoutElement, LayoutElement];
    expect(under).toHaveLength(noticeIn(held.file).length + [again, back].length);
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
    expect(judge(formHead, held.file, HEAD).fits).toBe(false);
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
    expect(drawn).toEqual(spokenIn(form));
  }, READS_FILES_MS);

  it.each(FILES.filter((held) => !holdsWhole(held.file)).map((held) => [held.name, held] as const))('%s: the box does not hold the whole notice on one line: its sentences, each on its own line where the width holds it', (_name, held) => {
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
