// WORLD MAP ON ITS HEAD BAR, ACROSS, AS THE PAGE BINDS IT (row O2215 of the keeper's list; the second screens'
// helper's word of Dec 10, 2026, 6:59 AM MT, who lends this file: "It holds the LIVE head: World Map bound as the
// page binds it (through the binder, not the carried file alone), WORLD MAP's words against the middle of its head
// bar across, the four windows at the three Text sizes").
// THE ROW: the third screens' helper's wide table (tests/ui/words-middle-page-check.mjs) found WORLD MAP on its head
// bar off across IN FIXED LOOKS on the iPad and the sideways phone at Text 100 (the lead's mail of Dec 9, 2026,
// 1:54 AM MT: "iPad 6 (-3 px) and sideways phone 7 (-3.2 px) ... the binder cures the live head; a fixed look is laid
// by no binder"). A fixed look is the carried file drawn unbound, shown by the door from outside alone; the screen a
// player meets is the file bound. THE RULE (the lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT, point 2:
// "the icon and the word as ONE group in the middle of the face"; Dec 6, 4:05 AM MT: "more than 2 px is a fault").
// WHAT IS READ: every carried file of the World Map, in the four families at the three Text sizes, handed to the
// page's own door (src/ui/bound.ts `bound`, live) with each view the road may hand it: none (a new save, the binder's
// own) and a kept account's (the fixture Save A); composed in its family's window. The head's plate, its seal and its
// title are found by composing the file again with that piece a step fainter. THE INK of the title: where the painter
// sets it (the sum tests/ui/binders/g2-row-ink.test.ts holds, copied from it: a one-line word the composer marks for
// its capitals, set in the middle, on the painter's own column `inkColumn`; any other word by its letters' width on a
// whole pixel, less its first and last letter's own margins and the spacing after its last letter).
// THE PLACES a head word may stand (two of those tests/ui/words-middle.mjs gives a word beside a picture; the others,
// the room the pictures leave, would only widen what passes, and none is needed): the middle of its ink on the middle
// of the plate (`face`), or, where the head's seal is drawn in the word's rows, the seal and the word as one on the
// middle of the plate (`row`). It is off only where it stands in neither; its figure is the lesser.
//  (1) NONE IS LOST: every file read gives a plate and a title with its ink, in each of the four families at each of
//      the three Text sizes.
//  (2) THE LIVE HEAD: in every file, with every view, WORLD MAP stands within the mark of a place it may stand.
//  (3) THE TEETH: the same measure of a live head whose seal and title the test has moved across, by a share of the
//      plate's own width, says it is off.
// tests/ui/binders/g2-row-ink.test.ts, clause (1), holds the row of a seal and a title with no view on the heads the
// files lay so; here every head of the World Map is judged (the upright phone's too, a title with no seal beside
// it), by the door the page calls, with the road's views.
// No word and no number of the game is typed.
import { beforeAll, describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { keptOf } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { screens, viewOf } from '../../../src/ui/binders/world_map';
import { bound } from '../../../src/ui/bound';
import type { Item } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { inkColumn, wordInk } from '../../../src/ui/strip-words';
import { composed, oneLineWidth, ready, right, WHOLE_PX, type Word } from '../warning-walk';
import { carried, FAMILIES, TEXT_SIZES } from './g2-kit';

/**
 * The limit of each test here, in ms, its own by its name (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: "at least
 * 60,000 for one that reads a pack, a carried file or decodes pictures"): every carried file of one screen is read,
 * bound twice and composed four times for each. A number of the test's patience, none of the game's.
 */
const HEAD_WORD_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The test's own mark on a piece: a step of faintness. */
const FAINT = 1 / 2;
const HALF = 2;
/** THE MARK across (the lead, Dec 6, 2026, 4:05 AM MT: "more than 2 px is a fault"): the canvas sets a word on a whole pixel; one pixel is given, as tests/ui/binders/g2-row-ink.test.ts gives it. */
const MARK_PX = WHOLE_PX;
/** THE TEETH's own move: the share of the plate's width its seal and title are moved by, in the file's units. */
const MOVED_SHARE = 1 / 4;
const SCREEN = screens[0];
const [PLATE, SEAL, TITLE] = ['header plate', 'header seal', 'screen title'] as const;
/** The views the road may hand the binder: none (the binder takes a new save's), and a kept account's. */
const VIEWS: readonly { name: string; view: unknown }[] = [{ name: 'no view', view: undefined }, { name: 'Save A', view: viewOf(keptOf(saveA())) }];

interface Read { place: string; family: string; size: string; face: number; row: number | null }
const live: Read[] = [];
const lost: string[] = [];
/** A live head of each family with its seal and title moved by the test, read by the same measure. */
const movedHeads: Read[] = [];

const inSight = (elements: LayoutElement[], name: string): LayoutElement | undefined => [...each(elements)].find((el) => el.name === name && el.hidden !== true && el.box !== undefined);
/** The drawn things of one piece: those that grow fainter when the piece does. */
function drawnOf(file: LayoutFile, plain: Item[], el: LayoutElement): Item[] {
  const was = el.opacity;
  el.opacity = (was ?? 1) * FAINT;
  let told: Item[];
  try { told = composed(file); } finally { if (was === undefined) delete el.opacity; else el.opacity = was; }
  return told.length !== plain.length ? [] : plain.filter((item, n) => item.alpha > 0 && told[n]!.alpha !== item.alpha);
}
/** The ink of a word on one line as the painter sets it in its box: [first, last], in the window's px; null where the face's ink is not told (tests/ui/binders/g2-row-ink.test.ts `inkOf`, copied). */
function inkOf(word: Word, el: LayoutElement): [number, number] | null {
  const ink = wordInk(word.text, word.sizePx, word.weight);
  if (ink === null) return null;
  const letters = oneLineWidth(word, el);
  const fit = Math.min(1, word.rect.width / letters);
  const spacing = (word.tracking ?? 0) * word.sizePx;
  if (word.caps === true && word.align === 'center' && word.lines === 1) {
    const start = inkColumn(word.rect, ink, letters - spacing, fit);
    return [start + ink.left * fit, start + (letters - spacing + Math.min(0, ink.left + ink.right) - ink.right) * fit];
  }
  const wide = letters * fit;
  const start = Math.round(word.align === 'left' ? word.rect.x : word.align === 'right' ? right(word.rect) - wide : word.rect.x + (word.rect.width - wide) / HALF);
  return [start + ink.left * fit, start + wide - (spacing + ink.right) * fit];
}
/** The head of a file as drawn: how far the title's ink stands from the plate's middle, alone and with the seal as one; null where a piece is not found. */
function headOf(file: LayoutFile): { face: number; row: number | null } | null {
  const plain = composed(file);
  const [plate, seal, title] = [PLATE, SEAL, TITLE].map((name) => inSight(file.elements, name));
  const p = plate === undefined ? undefined : drawnOf(file, plain, plate).find((item) => item.kind !== 'text');
  const w = title === undefined ? undefined : drawnOf(file, plain, title).find((item): item is Word => item.kind === 'text');
  const ink = w === undefined ? null : inkOf(w, title!);
  if (p === undefined || w === undefined || ink === null) return null;
  // The seal's pictures in the word's rows: beside it, not over or under it.
  const s = seal === undefined ? [] : drawnOf(file, plain, seal).filter((item) => item.kind !== 'text' && item.rect.y < w.rect.y + w.rect.height && w.rect.y < item.rect.y + item.rect.height);
  const on = p.rect.x + p.rect.width / HALF;
  return {
    face: (ink[0] + ink[1]) / HALF - on,
    row: s.length === 0 ? null : (Math.min(ink[0], ...s.map((item) => item.rect.x)) + Math.max(ink[1], ...s.map((item) => right(item.rect)))) / HALF - on,
  };
}
/** How far a head stands from the nearest place it may stand. */
const least = (read: { face: number; row: number | null }): number => (read.row === null || Math.abs(read.face) <= Math.abs(read.row) ? read.face : read.row);

beforeAll(async () => {
  await ready();
  const teeth = new Set<string>();
  for (const of of carried(SCREEN)) {
    for (const { name, view } of VIEWS) {
      const place = `${of.name}, ${name}`;
      // The page's own door, live: a copy with the binder's content (src/ui/bound.ts).
      const file = bound(SCREEN, of.file, null, freshRunUi(), true, () => null, view);
      const read = headOf(file);
      if (read === null) { lost.push(place); continue; }
      live.push({ place, family: of.family, size: of.size, ...read });
      if (teeth.has(of.family)) continue;
      teeth.add(of.family);
      const moved: LayoutFile = { ...file, elements: structuredClone(file.elements) };
      const by = inSight(moved.elements, PLATE)!.box![2]! * MOVED_SHARE;
      for (const name2 of [SEAL, TITLE]) {
        const el = inSight(moved.elements, name2);
        if (el !== undefined) el.box = el.box!.map((n, i) => (i === 0 ? n + by : n));
      }
      const again = headOf(moved);
      if (again === null) lost.push(`${place}, moved`);
      else movedHeads.push({ place, family: of.family, size: of.size, ...again });
    }
  }
}, HEAD_WORD_MS);

describe('WORLD MAP stands on the middle of its head bar across, as the page binds it (row O2215)', () => {
  it('(1) none is lost: every file gives its plate and its title with its ink, in each of the four families at each of the three Text sizes', () => {
    expect(lost).toEqual([]);
    for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(live.filter((read) => read.family === family && read.size === size).length, `${family}${size}`).toBeGreaterThanOrEqual(VIEWS.length);
  }, HEAD_WORD_MS);

  it('(2) the live head: with every view, in every file, the title stands within the mark of a place it may stand: its ink on the plate\'s middle, or its seal and its ink as one on it', () => {
    const off = live.filter((read) => Math.abs(least(read)) > MARK_PX).map((read) => `${read.place}: ${least(read).toFixed(2)} px (alone ${read.face.toFixed(2)}${read.row === null ? '' : `, with its seal ${read.row.toFixed(2)}`})`);
    expect(off.slice(0, SHOWN), `${off.length} of ${live.length} live heads stand off across`).toEqual([]);
  }, HEAD_WORD_MS);

  it('(3) the teeth: a live head of each family whose seal and title the test moved across is read as off by the same measure', () => {
    expect(movedHeads.map((read) => read.family).sort()).toEqual([...FAMILIES].sort());
    for (const read of movedHeads) expect(Math.abs(least(read)), read.place).toBeGreaterThan(MARK_PX);
  }, HEAD_WORD_MS);
});
