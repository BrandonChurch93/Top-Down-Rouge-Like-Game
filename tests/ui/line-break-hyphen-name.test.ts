// A RUNNER'S HYPHENED NAME ON THE GOT-AWAY NOTICE (the keepers' row O1844: "THE GOT-AWAY NOTICE BREAKS A RUNNER'S
// NAME AFTER ITS HYPHEN, ON THE UPRIGHT PHONE AT TEXT 150"; the record's breaker, src/ui/line-break.ts `broken`).
//
// THE PLAN: game-plan/rulings/LR496.md l.13: "Where the sentence asks one line more than the name, the plate grows
// by that line and the empty bar moves down with it" and "A hyphened word of a name stays whole where the name has
// a space to break at, so a first word may stand alone over the name"; research/round7/compose/look/boss_bar/RULES.md
// l.167: "a hyphened word of a name is never broken. Where the whole name does not hold on one line of the plate's
// words box, the name breaks at its space and the plate grows by one line of its words".
//
// What is held here:
//  1. the breaker: where an element's room holds one line more than its words take as they stand, a name parted
//     after its hyphen stands whole on that line more (the PICK marked in `broken`);
//  2. the guard beside it (the screens app builder's brief of Dec 10, 2026, 2:01 AM MT: "say whether your rule
//     makes any carried element of any window and text size hold a line more than its file gives it room for"):
//     no carried element whose words hold a hyphen stands on more lines than its box holds;
//  4. the bound of the plate's larger count (the screens app builder's word of Dec 10, 2026, 2:23 AM MT): a notice
//     of the data of more than one sentence, put on that plate, keeps the lines it had.
//  3. the page: the got-away notice composed for every hyphened Runner of the data, and its stronger form, in every
//     window at every Text size, parts no name after its hyphen where a room the plate can give its words (its studs
//     as near as it sets them) holds the hyphened word; and the plate is as high as the lines it shows.
// No word and no number of the game is typed here: the names are the data's Runners', the sentence the text file's,
// the rooms the carried files'.
import { describe, expect, it } from 'vitest';
import { bossCards } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesTold } from '../../src/ui/line-break';
import { LINE_HEIGHT, lineMeasure, over, widths } from '../../src/ui/own-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { sizeAt } from '../../src/ui/text-size';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time limit of a test here that reads the carried layouts, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const READS_FILES_MS = 60_000;
/** The screen whose folder holds the got-away notice, and the keys of its sentence and of a stronger form's name. */
const SCREEN = 'boss_bar';
const KEY = 'run.boss.escaped';
const DREAD = 'run.boss.dread_name';
/** What a box's height may be short of a line by and still hold it: the carry lays its boxes on half units (src/ui/line-break.ts `lineCap`). A unit of the layout, not a number of the game. */
const HALF_UNIT = 0.5;
/** The plates the composer lays anew for the sentence they show (src/ui/tail-plates.json `notices`; src/ui/strip-words.ts `noticePlates`). */
const NOTICE_PARTS = Object.keys((tailPlates as unknown as { notices: Record<string, string> }).notices);
/** A sentence's end with more words after it: words of more than one sentence. */
const MORE_SENTENCES = /[.!?] \S/;
/** The fewest lines a box is told so that its words wrap: what the plate's trial tells a sentence with no hyphen (src/ui/compose.ts `WRAPPED`). A count of lines, not a number of the game. */
const WRAPS = 2;
/** A hyphen between two letters: the place a name's word must not be parted at. */
const HYPHENED = /[A-Za-z]-[A-Za-z]/;

/** The Runners of the data whose name holds a hyphened word and a space to break at, and the stronger form of each. */
const runners = Object.values(bossCards).flat().filter((c) => c.role === 'Runner').map((c) => c.name).filter((n) => HYPHENED.test(n) && n.includes(' '));
const names = [...runners, ...runners.map((n) => words(DREAD, { base_boss: n }))];
/** The hyphened words of a sentence. */
const hyphenedOf = (said: string): string[] => said.split(' ').filter((w) => HYPHENED.test(w));
/** Whether a line other than the last ends after a hyphen: a word parted there. */
const parted = (lines: readonly string[]): boolean => lines.slice(0, -1).some((l) => l.endsWith('-'));
/** The lines as one string again: a blank between two lines, none after a line that ends at a hyphen. */
const joined = (lines: readonly string[]): string => lines.reduce((all, l) => (all === '' ? l : all.endsWith('-') ? all + l : `${all} ${l}`), '');
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
/** The height of one line of an element's words in its file's units. */
const lineOf = (el: LayoutElement, file: LayoutFile): number => sizeAt(el, file) * ((el as { line_height?: number }).line_height ?? LINE_HEIGHT);
/** The width of a word at an element's size, by the breaker's own measure. */
const wideOf = (el: LayoutElement, file: LayoutFile, word: string): number => lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em)!(word, sizeAt(el, file));

/** The carried files of the got-away notice with the element of its sentence. */
function notices(): { name: string; file: LayoutFile; el: LayoutElement }[] {
  const out: { name: string; file: LayoutFile; el: LayoutElement }[] = [];
  for (const { name, file } of layoutsOf(SCREEN)) for (const { el } of everyElement(file)) if (el.text_key === KEY) out.push({ name, file, el });
  return out;
}

/** A carried file composed in its family's reference window, as tests/ui/line-break-beside-composed.test.ts composes one. */
function composed(file: LayoutFile): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, iconWidth: (piece: Piece, h: number): number => iconWidth(COMMITTED, piece, h) }).items;
}

describe('a hyphened word of a Runner\'s name on the got-away notice', () => {
  it('the data holds Runners with a hyphened word and a space, and every window and Text size carries the notice', () => {
    expect(runners.length).toBeGreaterThan(0);
    const held = notices();
    expect(new Set(held.map((h) => `${h.file.shape} ${h.file.text_scale}`)).size).toBe(held.length);
    expect(new Set(held.map((h) => h.file.shape)).size).toBeGreaterThan(1);
    expect(new Set(held.map((h) => h.file.text_scale)).size).toBeGreaterThan(1);
  }, READS_FILES_MS);

  it('the breaker: in a room that holds one line more than the words take as they stand, a name parted after its hyphen stands whole on that line more', async () => {
    await widths();
    let made = 0;
    for (const { name: where, file, el } of notices()) for (const boss of names) {
      const said = words(KEY, { boss });
      const asIs = linesTold(el, file, said);
      // Words the file does not wrap, or that part no name in this room, ask nothing; a hyphened word wider than the room cannot stand whole in it.
      if (asIs === null || !parted(asIs) || hyphenedOf(said).some((w) => over(wideOf(el, file, w), el.box![2]!))) continue;
      const lines = asIs.length + 1;
      const higher: LayoutElement = { ...el, lines, break: 'sentence', box: [el.box![0]!, el.box![1]!, el.box![2]!, lines * lineOf(el, file)] };
      const whole = linesTold(higher, file, said);
      const at = `${where}: ${said}`;
      expect(whole, at).not.toBeNull();
      expect(parted(whole!), `${at}: ${JSON.stringify(whole)}`).toBe(false);
      expect(whole!.length, at).toBe(lines);
      expect(joined(whole!), at).toBe(said);
      for (const line of whole!) expect(over(wideOf(el, file, line), el.box![2]!), `${at}: ${line}`).toBe(false);
      made++;
    }
    expect(made).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('the guard: no carried element whose words hold a hyphen stands on more lines than its box holds, in any window at any Text size', async () => {
    await widths();
    let read = 0;
    const shapes = new Set<string>();
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) for (const { el, who } of everyElement(file)) {
      const said = wordOf(el);
      if (said === null || !said.includes('-') || el.box === undefined || el.size === undefined) continue;
      const lines = linesTold(el, file, said);
      if (lines === null) continue;
      read++;
      shapes.add(`${file.shape} ${file.text_scale}`);
      expect(lines.length, `${screen}/${name}: ${who}: ${JSON.stringify(lines)}`).toBeLessThanOrEqual(Math.floor((el.box[3]! + HALF_UNIT) / lineOf(el, file)));
    }
    expect(read).toBeGreaterThan(0);
    expect(shapes.size).toBe(new Set(notices().map((h) => `${h.file.shape} ${h.file.text_scale}`)).size);
  }, READS_FILES_MS);

  it('the page: the composed notice parts no name after its hyphen where a room its plate can give the words holds the hyphened word, and stands as high as its lines', async () => {
    await widths();
    /** A notice as composed: its lines, and the room its plate gives the words, in the file's units. */
    interface Shown { where: string; at: string; said: string; told: string[]; room: number; el: LayoutElement; file: LayoutFile }
    const shown: Shown[] = [];
    let all = 0;
    for (const { name: where, file: carried } of notices()) for (const boss of names) {
      const file = structuredClone(carried);
      const said = words(KEY, { boss });
      for (const { el } of everyElement(file)) if (el.text_key === KEY) el.vars = { boss };
      const el = everyElement(file).find((e) => e.el.text_key === KEY)!.el;
      const items = composed(file).filter((i): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.text === said);
      const at = `${where}: ${said}`;
      expect(items.length, at).toBe(1);
      const item = items[0]!;
      all++;
      const told = (item as { told?: string[] }).told ?? null;
      if (told === null || told.length < 2) continue;
      const unit = item.sizePx / sizeAt(el, file);
      // As high as its lines (LR496 l.13: "the plate grows by that line").
      expect(item.rect.height / unit, at).toBeCloseTo(told.length * lineOf(el, file));
      expect(joined(told), at).toBe(said);
      shown.push({ where, at, said, told, room: item.rect.width / unit, el, file });
    }
    expect(all).toBe(notices().length * names.length);
    expect(shown.length).toBeGreaterThan(0);
    for (const s of shown) {
      // The widest room a plate of this window and Text size gives its words: the studs as near as the plate sets them
      // (src/ui/strip-words.ts `noticePlates`; LR496 l.13: "no hyphened name parted", "The air goes first").
      const widest = Math.max(...shown.filter((o) => o.where === s.where).map((o) => o.room));
      // A hyphened word wider than that cannot stand whole on the plate.
      if (hyphenedOf(s.said).some((w) => over(wideOf(s.el, s.file, w), widest))) continue;
      expect(parted(s.told), `${s.at}: ${JSON.stringify(s.told)} in ${s.room} of ${widest}`).toBe(false);
    }
  }, READS_FILES_MS);

  it('the bound: a notice of the data of more than one sentence keeps its lines on that plate, the lines the breaker makes of it in its room told two lines', async () => {
    await widths();
    // Every notice of more than one sentence that stands on a notice plate in a carried file.
    const sentences = new Set<string>();
    for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) for (const { el, outer } of everyElement(file)) {
      const plate = outer[outer.length - 1];
      if (plate?.part === undefined || !NOTICE_PARTS.includes(plate.part)) continue;
      const said = wordOf(el);
      if (said !== null && MORE_SENTENCES.test(said)) sentences.add(said);
    }
    expect(sentences.size).toBeGreaterThan(0);
    let wrapped = 0;
    for (const { name: where, file: carried } of notices()) for (const said of sentences) {
      const file = structuredClone(carried);
      const el = everyElement(file).find((e) => e.el.text_key === KEY)!.el;
      delete el.text_key;
      delete el.vars;
      el.text = said;
      const item = composed(file).find((i): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.text === said);
      const at = `${where}: ${said}`;
      expect(item, at).toBeDefined();
      const told = (item as { told?: string[] }).told ?? null;
      if (told === null) continue;
      const room = item!.rect.width / (item!.sizePx / sizeAt(el, file));
      const two = linesTold({ ...el, box: [0, 0, room, WRAPS * lineOf(el, file)], lines: WRAPS, break: el.break ?? 'sentence' }, file, said);
      expect(two, at).not.toBeNull();
      expect(told.length, `${at}: ${JSON.stringify(told)} for ${JSON.stringify(two)}`).toBe(two!.length);
      if (told.length > 1) wrapped++;
    }
    expect(wrapped).toBeGreaterThan(0);
  }, READS_FILES_MS);
});
