// ONE PANEL, ONE MIDDLE (the kit's row (p), tests/world/kit/ui_kit.lay.test.ts; the lead's ruling of Dec 6, 2026,
// 2:47 AM MT: "the title stands on the window's middle with or without the pill; the pill stands beside it (or
// under it) and moves nothing"). The carried files of the Level up hand lay the title's plate and the pill that
// counts the level-ups still owed as ONE GROUP on the window's middle, so with the pill the title stood left of
// the middle (MEASURED by the kit on its stills: 79.5 px on the computer, 107 on the iPad; without the pill 1 and 2).
// The kit's stills are drawn from the screen opened from outside at a fixed moment, where no binder is called
// (src/ui/bound.ts), so what is held here is the file AS CARRIED, composed: fixed and by the road alike (the
// lead's order of Dec 9, 2026, 11:14 AM MT). The drawn pixels are the kit's to measure (its row (p), its cells).
// The phones lay no plate (their heading is the kit's row (q)) and are no cell of this file.
// No word and no number of the game is typed here: the places are the files' own, the window is the family's
// reference window (src/ui/window-rule.ts), the part of a piece is read off the file.
import './fit/limit-files';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { MIDDLE_SCREENS, titleOnMiddle } from '../../src/ui/one-middle';
import { widths } from '../../src/ui/own-words';
import { designBox, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { everyFile, said } from './binders/screens3_helpers';
import { composed, ready, right, WHOLE_PX, type Word } from './warning-walk';

await widths();
await ready();

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file of the screen is read and composed. */
const TITLE_MS = 240_000;
const SCREEN = 'level_up';
/** The folder of the carried files, a folder a screen. */
const LAYOUTS = fileURLToPath(new URL('../../src/ui/layouts/', import.meta.url));
/** The title's plate, its word, the seal of its crest and the pill beside it, as the files name them. */
const PLATE = 'title banner plate';
const WORD = 'title banner word';
const SEAL = 'title banner crest seal';
const PILL = 'title banner counter';
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const found = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
const NONE = found([]);
const round = (n: number): number => Math.round(n * 100) / 100;

const top = (file: LayoutFile, name: string): LayoutElement | undefined => file.elements.find((el) => el.name === name);
/** A piece of a file by its name, with where its box stands in the file (a child's box is in its parent's). */
interface Placed { el: LayoutElement; x: number; y: number }
const placed = (list: LayoutElement[], name: string, ox = 0, oy = 0): Placed | undefined => {
  for (const el of list) {
    const [bx, by] = (el.box ?? [0, 0]) as number[];
    if (el.name === name) return { el, x: ox + bx!, y: oy + by! };
    const under = placed(el.children ?? [], name, ox + bx!, oy + by!);
    if (under !== undefined) return under;
  }
  return undefined;
};
/** The files that lay the title's plate, each with the width of its family's window in px and the px of one of its units. */
const plated = everyFile(SCREEN).filter(({ file }) => top(file, PLATE) !== undefined).map(({ moment, family, size, file }) => {
  const ref = referenceSize(family as Family);
  const wide = ref.width * ref.pxPerPt;
  return { at: `${moment} ${family}${size}`, file, wide, k: wide / (file.elements[0]!.box as number[])[2]! };
});
/** The item of a piece: of the items drawn from its part, the one nearest the place the file lays it at. */
const pieceOf = (items: Item[], at: Placed | undefined, k: number): (Item & { kind: 'rect' }) | undefined => {
  if (at === undefined) return undefined;
  const far = (i: Item): number => Math.abs(i.rect.x - at.x * k) + Math.abs(i.rect.y - at.y * k);
  return items.filter((i): i is Item & { kind: 'rect' } => i.kind === 'rect' && i.piece?.part === at.el.part).sort((a, b) => far(a) - far(b))[0];
};
const middle = (r: { x: number; width: number }): number => r.x + r.width / 2;

describe('the Level up hand: the title stands on the window\'s middle, with the pill beside it and without (the kit\'s row (p))', () => {
  it('the files lay a plate on the computer and on the iPad, with the pill at some moments and without it at others', () => {
    expect(plated.length).toBeGreaterThan(0);
    expect(new Set(plated.map(({ file }) => file.shape)).size).toBeGreaterThan(1);
    expect(plated.some(({ file }) => top(file, PILL) !== undefined)).toBe(true);
    expect(plated.some(({ file }) => top(file, PILL) === undefined)).toBe(true);
  }, TITLE_MS);

  it('composed as carried, the title\'s word, its plate and the seal over it stand with their middle on the window\'s middle on every file', () => {
    const faults: string[] = [];
    for (const { at, file, wide, k } of plated) {
      const items = composed(file);
      const with_ = top(file, PILL) !== undefined ? 'with the pill' : 'without the pill';
      const text = said(top(file, WORD)!);
      const word = items.find((i): i is Word => i.kind === 'text' && i.text === text);
      const plate = pieceOf(items, placed(file.elements, PLATE), k);
      const seal = pieceOf(items, placed(file.elements, SEAL), k);
      for (const [name, item] of [['word', word], ['plate', plate], ['seal', seal]] as const) {
        if (item === undefined) { faults.push(`${at} ${with_}: the ${name} is not composed`); continue; }
        const off = middle(item.rect) - wide / 2;
        if (Math.abs(off) > WHOLE_PX) faults.push(`${at} ${with_}: the ${name} stands ${round(Math.abs(off))} px ${off < 0 ? 'left' : 'right'} of the window's middle`);
      }
    }
    expect(found(faults)).toEqual(NONE);
  }, TITLE_MS);

  it('the pill stands beside the plate as far from it as the file lays it, and inside the window', () => {
    let pills = 0;
    const faults: string[] = [];
    for (const { at, file, wide, k } of plated) {
      const pillEl = top(file, PILL);
      if (pillEl === undefined) continue;
      pills += 1;
      const items = composed(file);
      const plateEl = top(file, PLATE)!;
      const plate = pieceOf(items, placed(file.elements, PLATE), k);
      const pill = pieceOf(items, placed(file.elements, PILL), k);
      if (plate === undefined || pill === undefined) { faults.push(`${at}: the plate or the pill is not composed`); continue; }
      const [px, , pw] = plateEl.box as number[];
      const laid = ((pillEl.box as number[])[0]! - (px! + pw!)) * k;
      const gap = pill.rect.x - right(plate.rect);
      if (Math.abs(gap - laid) > WHOLE_PX) faults.push(`${at}: the pill stands ${round(gap)} px from the plate, the file lays ${round(laid)}`);
      if (right(pill.rect) > wide || pill.rect.x < 0) faults.push(`${at}: the pill x${round(pill.rect.x)}..${round(right(pill.rect))} leaves the window (${wide} px)`);
    }
    expect(pills).toBeGreaterThan(0);
    expect(found(faults)).toEqual(NONE);
  }, TITLE_MS);
});

/** The names of a tree's pieces, every list of it. */
const namesIn = (list: LayoutElement[]): string[] => list.flatMap((el) => [el.name ?? '', ...namesIn(el.children ?? [])]);
const X = 0;
const rightOf = (box: number[]): number => box[0]! + box[2]!;
const footOf = (box: number[]): number => box[1]! + box[3]!;
const laps = (a: number[], b: number[]): boolean => a[0]! < rightOf(b) && b[0]! < rightOf(a) && a[1]! < footOf(b) && b[1]! < footOf(a);

describe('the composer\'s pass of the title (src/ui/one-middle.ts): what it moves and what it leaves (the app builder\'s terms of Dec 12, 2026, 7:40 PM MT)', () => {
  it('gives every file of another screen back as the same object, and every file of the hand that lays no plate with a pill', () => {
    let others = 0;
    const copied: string[] = [];
    for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()) {
      for (const { moment, family, size, file } of everyFile(screen)) {
        if (MIDDLE_SCREENS.has(screen) && top(file, PLATE) !== undefined && top(file, PILL) !== undefined) continue;
        others += 1;
        if (titleOnMiddle(file) !== file) copied.push(`${screen} ${moment} ${family}${size}`);
      }
    }
    expect(others).toBeGreaterThan(0);
    expect(found(copied)).toEqual(NONE);
    expect([...MIDDLE_SCREENS]).toContain(SCREEN);
  }, TITLE_MS);

  it('no file of the hand holds the title\'s plate or its pill in an inner list: the pass reads the top list alone', () => {
    const inner = everyFile(SCREEN).filter(({ file }) => file.elements.some((el) => namesIn(el.children ?? []).some((name) => name === PLATE || name === PILL)));
    expect(found(inner.map(({ moment, family, size }) => `${moment} ${family}${size}`))).toEqual(NONE);
  }, TITLE_MS);

  it('changes no file given; told again, the plate, what lies on it and the pill differ by where they stand across alone, every other piece is the file\'s own, and a second pass gives the same object', () => {
    let told = 0;
    const faults: string[] = [];
    for (const { at, file } of plated) {
      if (top(file, PILL) === undefined) continue;
      const before = structuredClone(file);
      const now = titleOnMiddle(file);
      expect(file, at).toEqual(before);
      if (now === file) { faults.push(`${at}: not told again`); continue; }
      told += 1;
      if (titleOnMiddle(now) !== now) faults.push(`${at}: told twice, copied twice`);
      if (now.elements.length !== file.elements.length) { faults.push(`${at}: a list of another length`); continue; }
      const moves = new Set<number>();
      file.elements.forEach((el, i) => {
        const twin = now.elements[i]!;
        if (twin === el) return;
        const by = (twin.box as number[])[X]! - (el.box as number[])[X]!;
        moves.add(by);
        if (JSON.stringify({ ...twin, box: (twin.box as number[]).map((v, k) => (k === X ? v - by : v)) }) !== JSON.stringify(el)) faults.push(`${at}: "${el.name}" differs by more than its place across`);
      });
      if (moves.size !== 1) faults.push(`${at}: the pieces move by ${moves.size} lengths, not by one`);
    }
    expect(told).toBeGreaterThan(0);
    expect(found(faults)).toEqual(NONE);
  }, TITLE_MS);

  it('after the move no moved piece laps a piece of the file it did not lap before, and each stands inside the design box', () => {
    let moved = 0;
    const faults: string[] = [];
    for (const { at, file } of plated) {
      const now = titleOnMiddle(file);
      if (now === file) continue;
      const design = designBox(file.shape as Family);
      const stay = file.elements.filter((el, i) => now.elements[i] === el && el.box !== undefined);
      file.elements.forEach((el, i) => {
        const twin = now.elements[i]!;
        if (twin === el) return;
        moved += 1;
        const box = twin.box as number[];
        if (box[0]! < design.x || rightOf(box) > design.x + design.width || box[1]! < design.y || footOf(box) > design.y + design.height) faults.push(`${at}: "${el.name}" leaves the design box`);
        for (const other of stay) if (laps(box, other.box as number[]) && !laps(el.box as number[], other.box as number[])) faults.push(`${at}: "${el.name}" now laps "${other.name}"`);
      });
    }
    expect(moved).toBeGreaterThan(0);
    expect(found(faults)).toEqual(NONE);
  }, TITLE_MS);

  it('leaves a file whose pill is hidden as it finds it: a hand alone is laid by its binder (src/ui/binders/level_up.ts)', () => {
    let hidden = 0;
    for (const { file } of plated) {
      if (top(file, PILL) === undefined) continue;
      const alone = structuredClone(file);
      top(alone, PILL)!.hidden = true;
      hidden += 1;
      expect(titleOnMiddle(alone)).toBe(alone);
    }
    expect(hidden).toBeGreaterThan(0);
  }, TITLE_MS);
});
