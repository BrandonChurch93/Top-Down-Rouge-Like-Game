// THE NAME PLATE OF A TILE COVERS NO WORD OF THE SAVED RUN'S LINES (row O3819 of the keeper's list, set aside
// on Dec 13, 2026 from part (b) of row O1750: "the tile's name plate on the saved run's line on the sideways
// phone"; game-plan/SCREENS-menus.md l.545: "saved land and `Level {level}`, `Saved time {wave clock}`" are
// the panel's own words, and "a tap on a tile, or the focus on it, shows its name in the `tooltip` part").
//
// WHAT STOOD: on the sideways phone the plate of a tile named is laid by `nameTile`
// (src/ui/binders/resume_panel.ts) with its middle over its tile's, above the tile or under it, clear of the
// head's word alone. Under the first tile of the weapons it reached over the end of the saved run's lines,
// which stand beside that row: the land's name, the level and the saved time lost their last letters while a
// name was shown (SEEN by me on the sheet of O471's rest; floor reader 7's old red b922367e measured it on
// the page).
//
// WHAT IS HELD HERE, one clause a thing, on every carried file of the panel that shows a plate (the moment
// `tile_name`, and the restart note with the family's plate lent to it), bound by the panel's own binder:
//   1. the files this test stands on, and that a saved run's line stands about the middle of its box;
//   2. for every item on every cell: the plate and its pointer cover no word of a saved run's line (THE RED
//      CLAUSE; how deep the plate lay in the words is printed);
//   3. the same in every land, with the widest name of each kind on every cell (a land's name is the first
//      line's words);
//   4. the plate so laid keeps what it kept: inside the design box, above its tile or under it, the pointer
//      between them at the tile's middle, the head's word not covered;
//   5. a plate that would reach no saved run's line stands where the lists laid it: its middle over its
//      tile's, or at the design box's side.
// No number of the game and no word of it is typed: the plate, its places and what it says are the files',
// the data's and the binder's own.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, levels, relics, settingNumber, weapons } from '../../../src/data/index';
import { each, kids } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { evolvedOf } from '../../../src/ui/binders/codex_armoury';
import { KINDS, TILE_NAME, bind, cellsOf, shownView } from '../../../src/ui/binders/resume_panel';
import type { Kind, ResumeView } from '../../../src/ui/binders/resume_panel';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths, wordWidth } from '../../../src/ui/own-words';
import { designBox, referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { nameOf } from '../../../src/ui/words';
import { READS_FILES_MS } from '../fit/patience';
import { everyFile, said } from './screens3_helpers';
import type { Carried } from './screens3_helpers';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'resume_panel';
const NOTE = 'boss_note';
const HEAD_WORD = 'panel head word';
const LINE = /^saved run line \d+$/;
const TWO = 2; // a half
const files = everyFile(SCREEN);
const same = (a: Carried, b: Carried): boolean => a.family === b.family && a.size === b.size;
const tips = files.filter((c) => c.moment === TILE_NAME);
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => files.find((c) => c.moment === moment && same(c, of))?.file ?? null;
/** Every file that shows a plate: the plate's own moment, and the restart note of a family that holds one (the plate lent to it). */
interface Bed { at: Carried; lord: boolean; sibling?: BindContext['sibling'] }
const beds: Bed[] = [
  ...tips.map((at) => ({ at, lord: false })),
  ...files.filter((c) => c.moment === NOTE && tips.some((tip) => same(c, tip))).map((at) => ({ at, lord: true, sibling: siblingOf(at) })),
];
/** The lands a run may be saved in, by their codes. */
const lands = levels.flatMap((land) => (land.code === undefined ? [] : [land.code]));
const nameOfBed = (bed: Bed): string => `${bed.at.moment} ${bed.at.family}${bed.at.size}`;

type Abs = { x: number; y: number; w: number; h: number };
/** Every element with its box in the file's own units. */
function placed(elements: LayoutElement[]): Map<LayoutElement, Abs> {
  const out = new Map<LayoutElement, Abs>();
  const walk = (list: LayoutElement[], x: number, y: number): void => {
    for (const el of list) {
      if (el.box === undefined) continue;
      const [bx, by, w, h] = el.box as [number, number, number, number];
      out.set(el, { x: x + bx, y: y + by, w, h });
      walk(kids(el), x + bx, y + by);
    }
  };
  walk(elements, 0, 0);
  return out;
}
const meet = (a: Abs, b: Abs): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
/** How far two boxes lie in each other across: 0 where they do not meet. */
const lap = (a: Abs, b: Abs): number => (meet(a, b) ? Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) : 0);
interface Tip { tip: LayoutElement; plate: LayoutElement; pointer: LayoutElement }
/** The name plate of a list of elements that shows; null where none is laid or the one laid is hidden. */
function tipOf(elements: LayoutElement[]): Tip | null {
  const tip = [...each(elements)].find((el) => el.name.startsWith('tile name, ') && kids(el).length > 0);
  const plate = tip === undefined ? undefined : kids(tip).find((k) => k.name_id !== undefined);
  const pointer = tip === undefined ? undefined : kids(tip).find((k) => k !== plate);
  return tip === undefined || tip.hidden === true || plate === undefined || pointer === undefined ? null : { tip, plate, pointer };
}
const linesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => LINE.test(el.name));
/**
 * WHAT A PLAYER READS OF A LINE: its words stand about the middle of their box both ways (src/ui/compose.ts:
 * no `align` and no `valign`, the middle), as high as their lines need; on one line as wide as the words
 * themselves, on more as wide as the box (the widest line is not asked for: the box is the most it can be).
 */
function inkOf(el: LayoutElement, box: Abs, file: LayoutFile): Abs {
  const need = needOf(el, file);
  const wide = wordWidth(el, file);
  const high = Math.min(need?.height ?? box.h, box.h);
  const w = need !== null && need.lines === [el].length && wide !== null ? Math.min(wide, box.w) : box.w;
  return { x: box.x + (box.w - w) / TWO, y: box.y + (box.h - high) / TWO, w, h: high };
}

/** Every item a run may carry on a tile: the weapons, their evolved forms and the fusions; the relics. */
const carried: Record<Kind, string[]> = {
  weapons: [...new Set([...Object.keys(weapons), ...Object.keys(weapons).map(evolvedOf).filter((id) => id !== ''), ...Object.keys(fusions)])],
  relics: [...relics.order],
};
/** A run that fills every cell of a file, each item at a rank that differs from its neighbour's; saved at its lord where the file is the restart note's. */
function fullRun(bed: Bed): SavedRun {
  const file = bed.at.file;
  const cap = settingNumber('rank_cap');
  const rank = (i: number): number => cap - (i % cap);
  const base = shownView().run as SavedRun;
  return {
    ...base,
    atBoss: bed.lord,
    weapons: Object.keys(weapons).slice(0, cellsOf(file.elements, 'weapons').size).map((id, i) => ({ id, rank: rank(i) })),
    relics: relics.order.slice(0, cellsOf(file.elements, 'relics').size).map((id, i) => ({ id, rank: rank(i + 1) })),
  };
}
/** `run` with `id` on the cell `n` of its kind (the item that stood there takes the place `id` had, if it had one). */
function withAt(run: SavedRun, kind: Kind, n: number, id: string): SavedRun {
  const row = run[kind].map((item) => ({ ...item }));
  const had = row.findIndex((item) => item.id === id);
  if (had >= 0) row[had]!.id = row[n - 1]!.id;
  row[n - 1]!.id = id;
  return { ...run, [kind]: row };
}
const viewOf = (run: SavedRun, named: string): ResumeView => ({ ...shownView(), run, named });
/** A file laid by the panel's own binder for a view. */
function laid(bed: Bed, view: ResumeView): LayoutElement[] {
  const file = bed.at.file;
  const elements = structuredClone(file.elements);
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view, ...(bed.sibling === undefined ? {} : { sibling: bed.sibling }) });
  return elements;
}
/** Every case of a file: each cell of each kind with each item a run may carry on it. */
function* cases(bed: Bed): Generator<{ kind: Kind; n: number; id: string; run: SavedRun }> {
  const run = fullRun(bed);
  for (const kind of KINDS) for (const n of cellsOf(bed.at.file.elements, kind).keys()) for (const id of carried[kind]) yield { kind, n, id, run: withAt(run, kind, n, id) };
}
/** The item of a kind whose name is the widest on a file's plate. */
function widest(bed: Bed, kind: Kind): string {
  const tip = tipOf(bed.sibling?.(TILE_NAME)?.elements ?? bed.at.file.elements)!;
  const file = bed.sibling?.(TILE_NAME) ?? bed.at.file;
  return carried[kind].reduce((a, b) => (wordWidth(tip.plate, file, nameOf(b))! > wordWidth(tip.plate, file, nameOf(a))! ? b : a));
}

/** The words of the saved run's lines a laid plate covers: each as a fault, and the deepest lap across, in the file's units. */
function covered(bed: Bed, elements: LayoutElement[], at: string): { faults: string[]; deepest: number } {
  const shown = tipOf(elements);
  if (shown === null) return { faults: [`${at}: no plate`], deepest: 0 };
  const where = placed(elements);
  const faults: string[] = [];
  let deepest = 0;
  for (const line of linesOf(elements)) {
    const ink = inkOf(line, where.get(line)!, bed.at.file);
    for (const part of [shown.plate, shown.pointer]) {
      const deep = lap(where.get(part)!, ink);
      if (deep <= 0) continue;
      faults.push(`${at}: the plate lies ${deep} units in the words of "${line.name}" ("${said(line)}")`);
      deepest = Math.max(deepest, deep);
    }
  }
  return { faults, deepest };
}

describe('the name plate of a tile of the Resume panel covers no word of the saved run\'s lines (game-plan/SCREENS-menus.md l.545; row O3819, from O1750 (b))', () => {
  it('1. stands on its files: a family carries the plate\'s moment at some Text size and the restart note beside each; every such file holds the saved run\'s lines, and each line says words and stands about the middle of its box', () => {
    expect(tips.length).toBeGreaterThan(0);
    expect(beds.length).toBe(tips.length + tips.length);
    expect(lands.length).toBeGreaterThan(0);
    for (const bed of beds) {
      const lines = linesOf(laid(bed, viewOf(fullRun(bed), fullRun(bed).weapons[0]!.id)));
      expect(lines.length, nameOfBed(bed)).toBeGreaterThan(0);
      for (const line of lines) {
        expect(said(line), `${nameOfBed(bed)} ${line.name}`).not.toBe('');
        expect([line.align, line.valign], `${nameOfBed(bed)} ${line.name}`).toEqual([undefined, undefined]);
      }
    }
  }, READS_FILES_MS);

  it('2. for every item on every cell, the plate of the tile named and its pointer cover no word of a saved run\'s line', () => {
    const faults: string[] = [];
    const deep: string[] = [];
    let seen = 0;
    for (const bed of beds) {
      let [deepest, count] = [0, 0];
      for (const { kind, n, id, run } of cases(bed)) {
        const got = covered(bed, laid(bed, viewOf(run, id)), `${nameOfBed(bed)}: ${id} on ${kind} ${n}`);
        seen += 1;
        faults.push(...got.faults);
        if (got.faults.length > 0) count += 1;
        deepest = Math.max(deepest, got.deepest);
      }
      deep.push(`${nameOfBed(bed)}: ${count} cases cover a word, at most ${deepest} units across (${deepest * referenceSize(bed.at.family as Family).pxPerPt} px of its judged window)`);
    }
    console.log(['resume, the name plate over the words of the saved run\'s lines, by file', ...deep].join('\n'));
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${seen} cases`).toEqual([]);
  }, READS_FILES_MS);

  it('3. the same in every land: with the widest name of each kind on every cell, no word of a saved run\'s line is covered', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const bed of beds) {
      const run = fullRun(bed);
      for (const land of lands) for (const kind of KINDS) {
        const id = widest(bed, kind);
        for (const n of cellsOf(bed.at.file.elements, kind).keys()) {
          const got = covered(bed, laid(bed, viewOf({ ...withAt(run, kind, n, id), land }, id)), `${nameOfBed(bed)}, ${land}: ${id} on ${kind} ${n}`);
          seen += 1;
          faults.push(...got.faults);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${seen} cases`).toEqual([]);
  }, READS_FILES_MS);

  it('4. the plate keeps what it kept: inside the design box, above its tile or under it, the pointer between them at the tile\'s middle, the head\'s word not covered', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const bed of beds) {
      const box = designBox(bed.at.family as Family);
      for (const { kind, n, id, run } of cases(bed)) {
        const at = `${nameOfBed(bed)}: ${id} on ${kind} ${n}`;
        const elements = laid(bed, viewOf(run, id));
        const shown = tipOf(elements);
        seen += 1;
        if (shown === null) { faults.push(`${at}: no plate`); continue; }
        const where = placed(elements);
        const [p, a, tile] = [where.get(shown.plate)!, where.get(shown.pointer)!, where.get(cellsOf(elements, kind).get(n)!.tile!)!];
        if (said(shown.plate) !== nameOf(id)) faults.push(`${at}: says "${said(shown.plate)}"`);
        if (!(p.x >= box.x && p.y >= box.y && p.x + p.w <= box.x + box.width && p.y + p.h <= box.y + box.height)) faults.push(`${at}: outside the design box`);
        const above = p.y + p.h <= tile.y;
        if (!above && !(p.y >= tile.y + tile.h)) faults.push(`${at}: the plate lies on its tile`);
        if (above ? !(a.y + a.h <= tile.y && a.y >= p.y) : !(a.y >= tile.y + tile.h && a.y + a.h <= p.y + p.h)) faults.push(`${at}: the pointer is not between the plate and the tile`);
        if (Math.abs(a.x + a.w / TWO - (tile.x + tile.w / TWO)) > Number.EPSILON * box.width) faults.push(`${at}: the pointer's middle is not the tile's`);
        if (!(a.x >= p.x && a.x + a.w <= p.x + p.w)) faults.push(`${at}: the pointer stands out of the plate's sides`);
        if ((shown.pointer.rotate === undefined) !== above) faults.push(`${at}: the pointer is turned away from its tile`);
        for (const [el, h] of where) if (el.name === HEAD_WORD && meet(h, p)) faults.push(`${at}: the head's word is covered`);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${seen} cases`).toEqual([]);
  }, READS_FILES_MS);

  it('5. a plate that would reach no saved run\'s line stands where the lists laid it: its middle over its tile\'s, or at the design box\'s side', () => {
    const faults: string[] = [];
    let [seen, clear] = [0, 0];
    for (const bed of beds) {
      const box = designBox(bed.at.family as Family);
      for (const { kind, n, id, run } of cases(bed)) {
        const at = `${nameOfBed(bed)}: ${id} on ${kind} ${n}`;
        const elements = laid(bed, viewOf(run, id));
        const shown = tipOf(elements);
        seen += 1;
        if (shown === null) { faults.push(`${at}: no plate`); continue; }
        const where = placed(elements);
        const [p, tile] = [where.get(shown.plate)!, where.get(cellsOf(elements, kind).get(n)!.tile!)!];
        // Where the lists lay it: its middle over the tile's, inside the design box.
        const x = Math.min(Math.max(tile.x + tile.w / TWO - p.w / TWO, box.x), box.x + box.width - p.w);
        if (linesOf(elements).some((line) => meet({ ...p, x }, where.get(line)!))) continue;
        clear += 1;
        if (Math.abs(p.x - x) > Number.EPSILON * box.width) faults.push(`${at}: the plate stands ${p.x - x} units aside of where the lists lay it, and reaches no line there`);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(clear).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${clear} clear cases of ${seen}`).toEqual([]);
  }, READS_FILES_MS);
});
