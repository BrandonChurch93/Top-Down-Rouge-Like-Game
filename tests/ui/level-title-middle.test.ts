// THE WORDS LEVEL UP STAND IN THE MIDDLE WHERE NO COUNTER STANDS BESIDE THEM (the lead's order of Dec 6, 2026,
// 9:55 PM MT, row (5): "every word he measured off the middle of its plate in the play copy is Brandon's first
// point of four"; reader 6's table 27: "LEVEL UP 43.8 px left of the middle on the phone, its plate 79.5 px
// left on the computer").
//
// READ: a file of the hand lays the words (`run.card.title`, on the computer and the iPad on their plate with
// its crest) and the counter of the hands still owed (`run.card.queue`, "{from} of {to}") side by side, the two
// together in the middle of their room. The binder hides the counter where no hand waits (src/ui/binders/
// level_up.ts), and the words then stand left of the middle by half of what the counter held.
//
// Held here, on every carried file of the hand that lays the two side by side, the three Text sizes:
//   - NO HAND WAITS: the banner (the words, their plate, what lies on the plate) has its middle where the
//     middle of the banner and the counter together is in the file; each piece keeps its place on the banner;
//     WHERE THE WORDS STAND ON NO PLATE (the upright phone) THE BANNER IS THE WORDS ALONE: what only laps the
//     words' own box there (the rule under the head, which its file lays in the panel's middle already) stays
//     where the file lays it (the weapons helper's find of Dec 9, 2026, 3:18 PM MT, G's yes of 3:19 PM: carried
//     with the words, the rule stood right of the panel's middle by what the counter's hiding moved them);
//   - A HAND WAITS: the counter is shown and every piece stands where the file lays it;
//   - where the file lays the counter UNDER the words (the phone held sideways) nothing moves.
// No length is typed: every place is read from the file's own boxes.
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../src/sim/contract/index';
import { each, kids } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/level_up';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';

/** This test reads the carried files of the hand: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const HAND = 'level_up';
const TITLE = 'run.card.title';
const QUEUE = 'run.card.queue';
const X = 0, Y = 1, W = 2, H = 3;
const HALVES = 2;
/** Places are compared to this many decimals (the files are laid in halves of a point). */
const DECIMALS = 3;
const right = (el: LayoutElement): number => el.box![X]! + el.box![W]!;
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
const middle = (el: LayoutElement): number => el.box![X]! + el.box![W]! / HALVES;
const holds = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! <= b.box![X]! && a.box![Y]! <= b.box![Y]! && right(a) >= right(b) && foot(a) >= foot(b);
const laps = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < right(b) && b.box![X]! < right(a) && a.box![Y]! < foot(b) && b.box![Y]! < foot(a);

/** The list of a tree that holds the element with the key, and the element. */
function listOf(elements: LayoutElement[], key: string): { list: LayoutElement[]; el: LayoutElement } | null {
  const el = elements.find((it) => it.text_key === key);
  if (el !== undefined) return { list: elements, el };
  for (const it of elements) { const found = listOf(kids(it), key); if (found !== null) return found; }
  return null;
}
/** The banner of a file: the words, the counter, the piece the words stand on (their plate, else themselves) and all that lies on it. */
function bannerOf(elements: LayoutElement[]): { words: LayoutElement; counter: LayoutElement; base: LayoutElement; pieces: LayoutElement[]; lapping: LayoutElement[]; beside: boolean } | null {
  const at = listOf(elements, QUEUE);
  if (at === null) return null;
  const words = at.list.find((el) => el.text_key === TITLE);
  if (words === undefined || words.box === undefined || at.el.box === undefined) return null;
  const counter = at.el;
  const boxed = at.list.filter((el) => el.box !== undefined && el !== counter && !holds(el, counter));
  const plates = boxed.filter((el) => el !== words && el.part !== undefined && holds(el, words)).sort((a, b) => a.box![W]! * a.box![H]! - b.box![W]! * b.box![H]!);
  const plate = plates[0];
  const base = plate ?? words;
  // On a plate, all that lies on it is of the banner; on no plate the banner is the words alone, and `lapping`
  // is what only laps their box.
  const lapping = plate === undefined ? boxed.filter((el) => el !== words && laps(el, words)) : [];
  return { words, counter, base, pieces: boxed.filter((el) => el === base || el === words || (plate !== undefined && laps(el, base))), lapping, beside: words.box[Y]! < foot(counter) && counter.box![Y]! < foot(words) };
}
const round = (n: number): number => Number(n.toFixed(DECIMALS));

describe('the words LEVEL UP stand in the middle where no counter stands beside them', () => {
  let alone: State;
  let queued: State;
  let ui: RunUi;
  let files: Carried[];
  const bound = (of: Carried, state: State): LayoutElement[] => {
    const all = structuredClone(of.file.elements);
    bind(all, { screen: HAND, state, ui, file: of.file });
    return all;
  };
  /** The pieces of the bound hand that answer the file's, by their names. */
  const again = (all: LayoutElement[], names: string[]): Map<string, LayoutElement> => new Map([...each(all)].filter((el) => names.includes(el.name)).map((el) => [el.name, el]));

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    alone = structuredClone(core.state()!);
    alone.xp.handQueue = [];
    queued = structuredClone(alone);
    // A hand more is owed: the level after this one, at its own cost as the state says the last.
    queued.xp.handQueue = [{ level: queued.xp.level + 1, cost: queued.xp.current }];
    ui = core.ui();
    files = carried(HAND).filter((of) => bannerOf(of.file.elements) !== null);
  }, READS_FILES_MS);

  it('stands on files of every shape, and on files that lay the two side by side', () => {
    for (const family of FAMILIES) expect([family, files.some((of) => of.family === family)]).toEqual([family, true]);
    // Files whose words stand on a plate, and files whose words stand on none with a thing that laps them.
    expect(files.some((of) => { const b = bannerOf(of.file.elements)!; return b.beside && b.base !== b.words; })).toBe(true);
    expect(files.some((of) => { const b = bannerOf(of.file.elements)!; return b.beside && b.lapping.length > 0; })).toBe(true);
    expect(files.some((of) => bannerOf(of.file.elements)!.beside)).toBe(true);
    expect(files.some((of) => !bannerOf(of.file.elements)!.beside)).toBe(true);
  }, READS_FILES_MS);

  it('NO HAND WAITS: the banner has its middle where the middle of the banner and the counter together is in the file', () => {
    const off: unknown[] = [];
    for (const of of files) {
      const b = bannerOf(of.file.elements)!;
      if (!b.beside) continue;
      const now = again(bound(of, alone), [...b.pieces.map((el) => el.name), ...b.lapping.map((el) => el.name), b.counter.name]);
      const want = (Math.min(b.base.box![X]!, b.counter.box![X]!) + Math.max(right(b.base), right(b.counter))) / HALVES;
      const base = now.get(b.base.name)!;
      if (now.get(b.counter.name)!.hidden !== true) off.push([of.name, 'the counter is shown']);
      if (round(middle(base)) !== round(want)) off.push([of.name, b.base.name, round(middle(base)), 'for', round(want)]);
      // Each piece keeps its place on the banner, and its rows.
      for (const el of b.pieces) {
        const it = now.get(el.name)!;
        if (round(it.box![X]! - base.box![X]!) !== round(el.box![X]! - b.base.box![X]!) || round(it.box![Y]!) !== round(el.box![Y]!)) off.push([of.name, el.name, 'left its place on the banner']);
      }
      // What only laps the words where they stand on no plate stays where its file lays it.
      for (const el of b.lapping) {
        const it = now.get(el.name)!;
        if (round(it.box![X]!) !== round(el.box![X]!) || round(it.box![Y]!) !== round(el.box![Y]!)) off.push([of.name, el.name, 'was carried with the words', round(it.box![X]! - el.box![X]!)]);
      }
    }
    expect(off).toEqual([]);
  }, READS_FILES_MS);

  it('A HAND WAITS: the counter is shown and every piece stands where the file lays it', () => {
    const off: unknown[] = [];
    for (const of of files) {
      const b = bannerOf(of.file.elements)!;
      const now = again(bound(of, queued), [...b.pieces.map((el) => el.name), b.counter.name]);
      if (now.get(b.counter.name)!.hidden === true) off.push([of.name, 'the counter is hidden']);
      for (const el of b.pieces) if (round(now.get(el.name)!.box![X]!) !== round(el.box![X]!)) off.push([of.name, el.name, 'moved']);
    }
    expect(off).toEqual([]);
  }, READS_FILES_MS);

  it('THE COUNTER UNDER THE WORDS: nothing moves where no hand waits', () => {
    const off: unknown[] = [];
    for (const of of files) {
      const b = bannerOf(of.file.elements)!;
      if (b.beside) continue;
      const now = again(bound(of, alone), b.pieces.map((el) => el.name));
      for (const el of b.pieces) if (round(now.get(el.name)!.box![X]!) !== round(el.box![X]!)) off.push([of.name, el.name, 'moved']);
    }
    expect(off).toEqual([]);
  }, READS_FILES_MS);
});
