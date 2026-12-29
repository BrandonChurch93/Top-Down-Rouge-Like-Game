// THE PRESS WAS TAKEN (src/ui/press-taken.ts). The lead's ruling of Dec 5, 2026, 8:37 PM MT: "a mark that the
// press was taken, in the kits language, from the first frame after the press until the field stands (the
// pressed RIDE held down and a quiet line that fills as the files come, no new screen)"; of 8:39 PM MT: "the
// pressed RIDE keeps the kits pressed state, and under it a thin bar of the kits existing bar part shows the
// share of files come; no new form, no new screen, no word the text plan does not hold"; "the mark stands on
// the first frame after the press and never goes backward".
// Held here, on the Title's carried files in the four families at every Text size: what is laid (RIDE in the
// kit's state, the kit's groove and its gold fill under it, nothing else moved, no word more), where (inside
// the family's design box, on no other thing of the screen), how far the fill reaches, and that the share shown
// never goes backward. That it stands on the first frame after the press, and goes when the field stands, is
// the page's to hold (tests/app/page-check.mjs, `only=taken`). The counts tried are counts of made-up files, no
// number of the game.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { MAIN_MENU, RESUME, RIDE } from '../../src/ui/binders/title';
import { RESUME as PANEL_RESUME } from '../../src/ui/binders/resume_panel';
import { bound } from '../../src/ui/bound';
import { freshRunUi } from '../../src/ui/flow';
import { BACK } from '../../src/app/core';
import { compose, controlId, LINE_HEIGHT, SLIDER_FILL, SLIDER_TRACK } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { MARKED, PRESSED, TAKEN_BACK, TAKEN_BAR, TAKEN_WORD, WAIT_WORDS, pctOf, pressTaken, shareCome, takenBox, takenView, takenWordBox } from '../../src/ui/press-taken';
import { FAMILIES, designBox, layoutWindow, referenceInsets, referenceSize, textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile } from '../app/helpers';
import { READS_FILES_MS } from './fit/patience';

/** The Title's moments that offer RIDE to a press (a fresh profile's, with and without the banner that it cannot save). */
const MOMENTS = ['first_ride', 'first_ride_cannot_save'] as const;
/** The shares tried: none, a quarter, a half, three quarters, the whole. */
const PARTS = 4;
const SHARES = Array.from({ length: PARTS + 1 }, (_, i) => i / PARTS);
/** The parts of a float a product may lose: a tool's tolerance. */
const EPS = 1e-6;

it('labels the available Back arrow at 99% without changing the meter or adding a control', () => {
  const file = layoutFile('title', 'first_ride', 'computer');
  const view = (share: number) => takenView(file, RIDE, share, () => true)!;
  const label = (f: LayoutFile) => items(f, 'computer').filter(i => i.kind === 'text' && i.text === words('menu.common.back'));
  const pending = view(.99);
  expect(label(pending)).toHaveLength(1);
  expect(items(pending, 'computer').some(i => i.kind === 'text' && i.text === words(WAIT_WORDS, { pct: 99 }))).toBe(true);
  expect(controls(pending, 'computer')).toEqual(controls(view(.98), 'computer'));
  expect(label(view(.98))).toHaveLength(0);
  expect(label(view(1))).toHaveLength(0);
  const noArrow = { ...file, elements: file.elements.filter(el => el.icon !== 'icon.gear') };
  expect(label(takenView(noArrow, RIDE, .99, () => true)!)).toHaveLength(0);
});
/** Made-up counts of files: a small asking, a larger one that is named later. */
const [FEW, MANY] = [PARTS, PARTS * PARTS];

const groove = (family: Family): number => (rules.shapes as unknown as Record<string, { sizes: { slider: { groove: number } } }>)[family]!.sizes.slider.groove;
function items(file: LayoutFile, family: Family): Item[] {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
function controls(file: LayoutFile, family: Family): Composed['controls'] {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).controls;
}
/** The kit's icons of the cog and of the way back, as the carried files name them. */
const COG = 'icon.gear';
const ARROW = 'icon.back';
/** A moment of a menu that holds the way back: the Loadout's first. */
const LOADOUT_MOMENT = 'focus_ride_out';
/** A text that holds the wait's words, and one that holds none (the text of the data may hold them or not: the data builder's row). */
const HELD = (): boolean => true;
const NONE = (): boolean => false;
/** The hundredths of a whole: a share's figure, no number of the game. */
const HUNDREDTHS = 100;
const key = (i: Item): string => JSON.stringify(i);
const textsOf = (all: Item[]): string[] => all.filter((i) => i.kind === 'text').map((i) => (i as Item & { kind: 'text' }).text).sort();
const pieceOf = (i: Item): string | undefined => (i.kind === 'text' ? undefined : i.piece?.part);
const meets = (a: number[], b: number[]): boolean => !(b[0]! >= a[0]! + a[2]! || b[0]! + b[2]! <= a[0]! || b[1]! >= a[1]! + a[3]! || b[1]! + b[3]! <= a[1]!);

describe('the share of the files come', { timeout: READS_FILES_MS }, () => {
  it('is none where nothing is asked, and the files come of all the parts over the files asked', () => {
    expect(shareCome([])).toBe(0);
    expect(shareCome([{ asked: 0, come: 0 }])).toBe(0);
    expect(shareCome([{ asked: FEW, come: 0 }])).toBe(0);
    expect(shareCome([{ asked: FEW, come: FEW }])).toBe(1);
    expect(shareCome([{ asked: FEW, come: FEW }, { asked: FEW, come: 0 }])).toBeCloseTo(1 / 2);
    expect(shareCome([{ asked: FEW, come: 1 }, { asked: MANY, come: 0 }])).toBeCloseTo(1 / (FEW + MANY));
  });
  it('counts no part further than it was asked', () => {
    expect(shareCome([{ asked: FEW, come: MANY }])).toBe(1);
    expect(shareCome([{ asked: FEW, come: MANY }, { asked: FEW, come: 0 }])).toBeCloseTo(1 / 2);
  });
});

describe('the share shown never goes backward', { timeout: READS_FILES_MS }, () => {
  it('begins at none and follows the files as they come', () => {
    const mark = pressTaken(RIDE);
    expect(mark.control).toBe(RIDE);
    expect(mark.share()).toBe(0);
    for (let come = 0; come <= FEW; come++) expect(mark.count([{ asked: FEW, come }])).toBeCloseTo(come / FEW);
    expect(mark.share()).toBe(1);
  });
  it('holds where it stood when a part named later makes the whole larger, until the files come past it', () => {
    const mark = pressTaken(RIDE);
    const before = mark.count([{ asked: FEW, come: FEW - 1 }]);
    // The ride's own pictures are named when the ride begins: the whole grows, the share of it come is smaller.
    const grown = [{ asked: FEW, come: FEW }, { asked: MANY, come: 0 }];
    expect(shareCome(grown)).toBeLessThan(before);
    expect(mark.count(grown)).toBe(before);
    const shown: number[] = [before];
    for (let come = 0; come <= MANY; come++) shown.push(mark.count([{ asked: FEW, come: FEW }, { asked: MANY, come }]));
    for (let i = 1; i < shown.length; i++) expect(shown[i]!).toBeGreaterThanOrEqual(shown[i - 1]!);
    expect(shown.at(-1)).toBe(1);
  });
  it('holds where a count falls (a file asked again)', () => {
    const mark = pressTaken(RIDE);
    const before = mark.count([{ asked: FEW, come: FEW - 1 }]);
    expect(mark.count([{ asked: FEW, come: 0 }])).toBe(before);
    expect(mark.share()).toBe(before);
  });
});

describe('the mark laid on the Title', { timeout: READS_FILES_MS }, () => {
  it('marks both title actions, Ride Out and the Resume panel', () => {
    expect(MARKED).toEqual([RIDE, RESUME, RIDE_OUT, PANEL_RESUME]);
    expect(Object.keys(styles.states)).toContain(PRESSED);
    const deck = layoutFile('loadout', LOADOUT_MOMENT, 'computer');
    const wait = takenView(deck, RIDE_OUT, 0.37)!;
    expect(wait.elements.find(el => el.text_key === WAIT_WORDS)?.vars).toEqual({ pct: 37 });
    expect(controls(wait, 'computer').some(c => c.id === BACK && c.enabled)).toBe(true);
    const panel = layoutFile('resume_panel', 'focus_resume', 'sideways_phone');
    const resuming = takenView(panel, PANEL_RESUME, 0.37)!;
    expect(resuming.elements.find(el => el.text_key === WAIT_WORDS)?.vars).toEqual({ pct: 37 });
    expect(controls(resuming, 'sideways_phone').some(c => c.id === BACK && c.enabled && !c.unseen)).toBe(true);
  });
  it('shows progress and Back instead of Main Menu while a saved ride loads, without changing the title', () => {
    const title = bound('title', layoutFile('title', 'returning_main', 'computer'), null, freshRunUi(), true,
      undefined, { fresh: false, run: true });
    const before = structuredClone(title);
    const waiting = takenView(title, RESUME, 0.42)!;
    expect(waiting.elements.find(el => el.text_key === RESUME)?.state).toBe(PRESSED);
    expect(waiting.elements.find(el => el.name === TAKEN_BAR)?.children?.[0]?.amount).toBe(0.42);
    expect(waiting.elements.find(el => el.name === TAKEN_WORD)?.vars).toEqual({ pct: 42 });
    const during = controls(waiting, 'computer');
    expect(during.some(c => c.id === BACK && c.enabled)).toBe(true);
    expect(during.some(c => c.id === MAIN_MENU)).toBe(false);
    expect(title).toEqual(before);
    expect(controls(title, 'computer').map(c => c.id)).toEqual(expect.arrayContaining([RESUME, MAIN_MENU]));
  });
  for (const family of FAMILIES) for (const scale of textScales()) for (const moment of MOMENTS) {
    const file = layoutFile('title', moment, family, scale);
    const name = `${family}, ${moment}, Text size ${scale}`;
    it(`${name}: RIDE stands in the kit's pressed state and the bar under it; nothing else of the screen is moved`, () => {
      const before = JSON.stringify(file);
      const laid = takenView(file, RIDE, 1 / 2, NONE)!;
      expect(laid).not.toBeNull();
      // The file given is not changed.
      expect(JSON.stringify(file)).toBe(before);
      const at = file.elements.findIndex((el) => el.text_key === RIDE);
      expect(at).toBeGreaterThanOrEqual(0);
      expect(laid.elements).toHaveLength(file.elements.length + 1);
      expect(laid.elements[at]).toEqual({ ...file.elements[at]!, state: PRESSED });
      const bar = laid.elements[at + 1]!;
      expect(bar.name).toBe(TAKEN_BAR);
      expect(bar.part).toBe(SLIDER_TRACK);
      expect(bar.children).toHaveLength(1);
      expect(bar.children![0]!.part).toBe(SLIDER_FILL);
      expect(bar.children![0]!.well).toBe(true);
      expect(bar.children![0]!.amount).toBe(1 / 2);
      // Every other element is the file's own, in its order; the cog alone is laid as the way back (below).
      const others = (all: LayoutElement[]): LayoutElement[] => all.filter((el) => el.icon !== COG && el.name !== TAKEN_BACK);
      expect(others([...laid.elements.slice(0, at), ...laid.elements.slice(at + 2)])).toEqual(others([...file.elements.slice(0, at), ...file.elements.slice(at + 1)]));
    });
    // The lead's ruling of Dec 6, 2026, 7:23 AM MT: "the wait carries a word and a way back ... Escape or the
    // back control returning to the Title with the load going on behind".
    it(`${name}: the way back stands where the cog stood: the cog's own box and part, the menus' arrow, the menus' control; the cog takes no press`, () => {
      const cog = file.elements.filter((el) => el.icon === COG);
      expect(cog).toHaveLength(1);
      const laid = takenView(file, RIDE, 0, NONE)!;
      expect(laid.elements.filter((el) => el.icon === COG)).toEqual([]);
      const back = laid.elements.filter((el) => el.name === TAKEN_BACK);
      expect(back).toEqual([{ ...cog[0]!, name: TAKEN_BACK, icon: ARROW }]);
      expect(laid.elements.indexOf(back[0]!)).toBe(file.elements.indexOf(cog[0]!) + (file.elements.indexOf(cog[0]!) > file.elements.findIndex((el) => el.text_key === RIDE) ? 1 : 0));
      // The arrow is the one every menu's carried file holds for its way back, by the same part.
      const menu = layoutFile('loadout', LOADOUT_MOMENT, family, scale).elements.find((el) => el.name === TAKEN_BACK)!;
      expect({ part: back[0]!.part, icon: back[0]!.icon, role: back[0]!.role }).toEqual({ part: menu.part, icon: menu.icon, role: menu.role });
      // Composed, it is a control of the menus' way back, where the cog's control stood, and the cog's is gone.
      const before = controls(file, family);
      const after = controls(laid, family);
      const was = before.find((c) => c.id === controlId(cog[0]!, 0))!;
      const now = after.find((c) => c.id === BACK)!;
      expect(now.enabled).toBe(true);
      expect(now.hit).toEqual(was.hit);
      expect(after.some((c) => c.id === was.id)).toBe(false);
      expect(before.some((c) => c.id === BACK)).toBe(false);
    });
    it(`${name}: the bar is as wide as RIDE, as high as the family's groove, one groove under RIDE's foot, inside the design box and on no other thing`, () => {
      const [x, y, width, height] = file.elements.find((el) => el.text_key === RIDE)!.box as [number, number, number, number];
      const high = groove(family);
      const box = takenBox(file, RIDE)!;
      expect(box).toEqual([x, y + height + high, width, high]);
      expect(takenView(file, RIDE, 0, NONE)!.elements.find((el) => el.name === TAKEN_BAR)!.box).toEqual(box);
      const design = designBox(family);
      expect(box[0]).toBeGreaterThanOrEqual(design.x);
      expect(box[1]).toBeGreaterThanOrEqual(design.y);
      expect(box[0] + box[2]).toBeLessThanOrEqual(design.x + design.width + EPS);
      expect(box[1] + box[3]).toBeLessThanOrEqual(design.y + design.height + EPS);
      // The ground of the screen (a painting, its rider: `bleed`) lies under everything; no other thing meets the bar.
      const met = file.elements.filter((el: LayoutElement) => el.box !== undefined && el.bleed !== true && el.text_key !== RIDE && meets(box, el.box)).map((el) => el.name);
      expect(met).toEqual([]);
    });
    it(`${name}: no word is added, and the fill reaches as far as the share`, () => {
      const plain = items(file, family);
      const had = new Set(plain.map(key));
      const widths: number[] = [];
      for (const share of SHARES) {
        const now = items(takenView(file, RIDE, share, NONE)!, family);
        expect(textsOf(now)).toEqual(textsOf(plain));
        const more = now.filter((i) => !had.has(key(i)));
        const track = more.filter((i) => pieceOf(i) === SLIDER_TRACK);
        const fill = more.filter((i) => pieceOf(i) === SLIDER_FILL);
        expect(track).toHaveLength(1);
        expect(fill.length).toBe(share > 0 ? 1 : fill.length);
        const wide = fill.reduce((sum, i) => sum + i.rect.width, 0);
        widths.push(wide);
        expect(wide).toBeLessThanOrEqual(track[0]!.rect.width + EPS);
      }
      expect(widths[0]).toBe(0);
      for (let i = 1; i < widths.length; i++) expect(widths[i]!).toBeGreaterThan(widths[i - 1]!);
    });
  }
  // THE WORD OF THE WAIT (the lead's ruling of Dec 6, 2026, 7:23 AM MT: "A line of words under the bar").
  for (const family of FAMILIES) for (const scale of textScales()) for (const moment of MOMENTS) {
    const file = layoutFile('title', moment, family, scale);
    const name = `${family}, ${moment}, Text size ${scale}`;
    it(`${name}: where the text holds the wait's words one line of them stands by the bar, inside the design box and on no other thing; where it holds none, none`, () => {
      expect(takenView(file, RIDE, 1 / 2, NONE)!.elements.some((el) => el.name === TAKEN_WORD || el.text_key === WAIT_WORDS)).toBe(false);
      const laid = takenView(file, RIDE, 1 / 2, HELD)!;
      const at = laid.elements.findIndex((el) => el.name === TAKEN_BAR);
      const word = laid.elements[at + 1]!;
      expect(laid.elements.filter((el) => el.name === TAKEN_WORD)).toEqual([word]);
      expect(laid.elements).toHaveLength(file.elements.length + 2);
      expect(word.text_key).toBe(WAIT_WORDS);
      expect(word.vars).toEqual({ pct: pctOf(1 / 2) });
      expect(word.lines).toBe(1);
      expect(word.scales).toBe(true);
      expect(Object.keys(styles.styles)).toContain(word.style);
      const box = takenWordBox(file, RIDE)!;
      expect(word.box).toEqual(box);
      const ride = file.elements.find((el) => el.text_key === RIDE)!.box as [number, number, number, number];
      const bar = takenBox(file, RIDE)!;
      // As wide as RIDE; one line of the size high; a groove from the bar under it, or from RIDE's head where the design box ends first.
      expect([box[0], box[2]]).toEqual([ride[0], ride[2]]);
      expect(box[3]).toBeCloseTo(word.size! * scale * LINE_HEIGHT);
      const design = designBox(family);
      const under = bar[1] + bar[3] + groove(family);
      if (under + box[3] <= design.y + design.height) expect(box[1]).toBe(under);
      else expect(box[1] + box[3]).toBeCloseTo(ride[1] - groove(family));
      expect(box[0]).toBeGreaterThanOrEqual(design.x);
      expect(box[1]).toBeGreaterThanOrEqual(design.y);
      expect(box[0] + box[2]).toBeLessThanOrEqual(design.x + design.width + EPS);
      expect(box[1] + box[3]).toBeLessThanOrEqual(design.y + design.height + EPS);
      const met = laid.elements.filter((el: LayoutElement) => el !== word && el.box !== undefined && el.bleed !== true && meets(box, el.box)).map((el) => el.name);
      expect(met).toEqual([]);
      // The word's size is no smaller than the family's floor of text and of the display face.
      const shape = (rules.shapes as unknown as Record<string, { display_face_min: number; text_min: number }>)[family]!;
      expect(word.size).toBeGreaterThanOrEqual(shape.text_min);
      expect(word.size).toBeGreaterThanOrEqual(shape.display_face_min);
    });
  }
  it('the figure of the word is the share in whole hundredths, rounded down: the whole only when every file has come', () => {
    expect(pctOf(0)).toBe(0);
    expect(pctOf(1)).toBe(HUNDREDTHS);
    expect(pctOf(1 - EPS)).toBeLessThan(pctOf(1));
    expect(pctOf(1 / PARTS)).toBe(pctOf(1) / PARTS);
    for (const share of SHARES) expect(takenView(layoutFile('title', MOMENTS[0], FAMILIES[0]), RIDE, share, HELD)!.elements.find((el) => el.name === TAKEN_WORD)!.vars).toEqual({ pct: pctOf(share) });
  });
  it('a screen that holds no such control is left as it stands', () => {
    const file = layoutFile('title', MOMENTS[0], FAMILIES[0]);
    expect(takenBox(file, 'no control of this screen')).toBeNull();
    expect(takenView(file, 'no control of this screen', 1)).toBeNull();
  });
});
