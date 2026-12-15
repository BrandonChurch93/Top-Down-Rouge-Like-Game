// The Bestiary's land pages in fewer columns: the lists' page plan, ported (src/ui/binders/codex_bestiary.ts
// `planTiles`; research/round7/compose/list/screens/codex_bestiary.py `page_plan`). A view that has met more
// bodies than the lists' fixture may bring a name the file's tiles do not hold: the page takes fewer columns.
// Every expectation is read from the layouts as carried, the data and the fixture.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { kids, named } from '../../../src/ui/bind';
import { rosters } from '../../../src/data/index';
import { isDark } from '../../../src/ui/binders/codex_armoury';
import { LAND_PAGES, bodiesOf, entryIn, fitsLand, gridOf, landMoment, show, shownView, tileAt, tilesOf } from '../../../src/ui/binders/codex_bestiary';
import type { BestiaryView } from '../../../src/ui/binders/codex_bestiary';
import { widths } from '../../../src/ui/own-words';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { judge } from '../fit/measure';
import { everyFile, said } from './screens3_helpers';

await widths();

const HALF = 1 / 2; // the layout's half unit (the composed boxes stand on halves), not a number of the game
const HAIR = 1e-6;
const a = shownView();
const lands = rosters.map((l) => l.code);
const pages: readonly string[] = Object.values(LAND_PAGES);
const landFiles = everyFile('codex_bestiary').filter((f) => pages.includes(f.moment));
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const tilesIn = (elements: LayoutElement[]): LayoutElement[] => tilesOf(elements).map((t) => t.tile);
const nameOn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name_id !== undefined);
const pictureOn = (tile: LayoutElement): LayoutElement => kids(tile).find((k) => k.picture !== undefined)!;
const lockOn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.icon !== undefined);
const colsOf = (tiles: LayoutElement[]): number => tiles.filter((t) => t.box![Y] === tiles[0]!.box![Y]).length;
const footOf = (tiles: LayoutElement[]): number => Math.max(...tiles.map((t) => t.box![Y]! + t.box![H]!));
/** Every body of a land met: the view the lists never composed a page for. */
const allMet = (file: LayoutFile, land: string): BestiaryView => {
  const sample = entryIn(file.elements);
  return { ...a, met: bodiesOf(land), land, ...(sample === null ? {} : { opened: bodiesOf(land).find((id) => fitsLand(id, land))! }) };
};
const laid = (file: LayoutFile, view: BestiaryView): LayoutElement[] => {
  const copy = structuredClone(file.elements);
  show(copy, view, file);
  return copy;
};

describe('the Bestiary\'s land pages in fewer columns (the lists\' page plan, ported)', () => {
  it('reads every composed grid with the name under the picture, and lays the file\'s own tile at the file\'s own columns', () => {
    let read = 0;
    for (const { file, moment, family, size } of landFiles) {
      const tiles = tilesIn(file.elements);
      const grid = gridOf(tiles);
      const under = tiles.every((t) => nameOn(t) === undefined || nameOn(t)!.box![Y]! >= pictureOn(t).box![Y]! + pictureOn(t).box![H]!);
      // A page the lists gave wide tiles (the name at the picture's right) is no grid of this plan: it stays as composed.
      expect(grid !== null, `${moment} ${family}${size}`).toBe(under && colsOf(tiles) > 1);
      if (grid === null) continue;
      read += 1;
      const own = tileAt(grid, grid.cols);
      const row = tiles.slice(0, grid.cols);
      expect([own.wide, own.high, own.inset], `${moment} ${family}${size}`).toEqual([tiles[0]!.box![W], tiles[0]!.box![H], pictureOn(tiles[0]!).box![X]]);
      expect(own.lefts.map((x) => x + grid.left), `${moment} ${family}${size}`).toEqual(row.map((t) => t.box![X]));
      const dark = tiles.find((t) => lockOn(t) !== undefined);
      if (dark !== undefined) expect(own.lock, `${moment} ${family}${size}`).toBe(lockOn(dark)!.box![H]);
    }
    expect(read).toBeGreaterThan(0);
    console.log(`bestiary plan: ${read} of ${landFiles.length} land files are grids of this plan (the others the lists' wide tiles)`);
  });

  it('lays a tile of fewer columns as the lists lay one: against every composed file of the same window in fewer columns, the row to the hair, the tile\'s height, inset and padlock to the half unit', () => {
    let pairs = 0;
    let exact = 0;
    const off: string[] = [];
    for (const from of landFiles) {
      const grid = gridOf(tilesIn(from.file.elements));
      if (grid === null) continue;
      for (const to of landFiles.filter((f) => f.family === from.family)) {
        const theirs = tilesIn(to.file.elements);
        const other = gridOf(theirs);
        if (other === null || other.cols >= grid.cols) continue;
        pairs += 1;
        const at = `${from.moment} ${from.family}${from.size} (${grid.cols}) to ${to.moment}${to.size} (${other.cols})`;
        const plan = tileAt(grid, other.cols);
        expect(plan.wide, at).toBe(theirs[0]!.box![W]);
        expect(plan.lefts.map((x) => x + grid.left), at).toEqual(theirs.slice(0, other.cols).map((t) => t.box![X]));
        const dark = theirs.find((t) => lockOn(t) !== undefined);
        const gaps = [plan.high - theirs[0]!.box![H]!, plan.inset - pictureOn(theirs[0]!).box![X]!, dark === undefined || plan.lock === null ? 0 : plan.lock - lockOn(dark)!.box![H]!];
        for (const gap of gaps) expect(Math.abs(gap), at).toBeLessThanOrEqual(HALF + HAIR);
        if (gaps.every((gap) => Math.abs(gap) < HAIR)) exact += 1;
        else off.push(`${at}: height ${gaps[0]}, inset ${gaps[1]}, padlock ${gaps[2]}`);
      }
    }
    expect(pairs).toBeGreaterThan(0);
    console.log(`bestiary plan: ${pairs} pairs of composed files (more columns, fewer columns, one window); ${exact} laid on the lists' own boxes to the hair, ${pairs - exact} off by a half unit`);
    if (process.env['PRINT_PLAN'] !== undefined) console.log(off.join('\n'));
  });

  it('with every body of a land met, a page whose names do not hold takes fewer columns: every name then fits its tile, no tile is cut or lies on another, and the pane ends as far under its last tile as composed', () => {
    let fewer = 0;
    let shown = 0;
    const stepped = new Map<string, number>();
    for (const { file, moment, family, size } of landFiles) {
      const before = tilesIn(file.elements);
      const grid = gridOf(before);
      const pane = named(file.elements, 'bodies') as LayoutElement & { content_h?: number };
      for (const land of lands.filter((l) => landMoment(l) === moment)) {
        const at = `${moment} ${family}${size} ${land}`;
        const elements = laid(file, allMet(file, land));
        const tiles = tilesIn(elements);
        const cols = colsOf(tiles);
        shown += 1;
        expect(cols, at).toBeLessThanOrEqual(colsOf(before));
        if (cols === colsOf(before)) {
          // Not stepped: every tile keeps the size the file gave it.
          for (const t of tiles) expect([t.box![W], t.box![H]], at).toEqual([before[0]!.box![W], before[0]!.box![H]]);
          continue;
        }
        fewer += 1;
        stepped.set(`${family}${size}`, (stepped.get(`${family}${size}`) ?? 0) + 1);
        expect(grid, at).not.toBeNull();
        const stood = named(elements, 'bodies') as LayoutElement & { content_h?: number };
        const room = stood.box![W]!;
        tiles.forEach((tile, i) => {
          const [x, y, w, h] = tile.box as [number, number, number, number];
          expect(x, at).toBeGreaterThanOrEqual(0);
          expect(x + w, at).toBeLessThanOrEqual(room + HAIR);
          // In the order of the catalogue, row by row; no tile on its neighbour, none on the row over it.
          const left = i % cols === 0 ? undefined : tiles[i - 1]!;
          if (left !== undefined) { expect(left.box![Y], at).toBe(y); expect(left.box![X]! + left.box![W]!, at).toBeLessThanOrEqual(x + HAIR); }
          const over = tiles[i - cols];
          if (over !== undefined) expect(over.box![Y]! + over.box![H]!, at).toBeLessThanOrEqual(y + HAIR);
          // The picture, the air and the name fill the room inside the rim; the picture keeps half of it or more.
          const [name, picture, lock] = [nameOn(tile), pictureOn(tile), lockOn(tile)];
          const inset = picture.box![X]!;
          expect(picture.box![Y], at).toBe(inset);
          expect(picture.box![W], at).toBeCloseTo(w - inset - inset);
          if (name !== undefined) {
            expect(name.box![Y]! + name.box![H]!, at).toBeCloseTo(h - inset);
            expect(picture.box![H]!, at).toBeGreaterThanOrEqual(h - inset - inset - picture.box![H]! - HAIR);
            const judged = judge(name, file, said(name));
            expect(judged.fits, `${at}: ${said(name)} (over ${judged.overX} wide, ${judged.overY} high)`).toBe(true);
          }
          // A body not met keeps its padlock whole at its picture's foot, in the tile's middle.
          if (lock !== undefined) {
            expect(isDark(tile), at).toBe(true);
            expect(lock.box![Y]! + lock.box![H]!, at).toBeCloseTo(picture.box![Y]! + picture.box![H]!);
            expect(Math.abs(lock.box![X]! + lock.box![W]! * HALF - w * HALF), at).toBeLessThanOrEqual(HALF);
          }
        });
        // The pane scrolls to its last tile, with the foot the file composed.
        if (pane.content_h !== undefined) {
          const headBy = tiles[0]!.box![Y]! - before[0]!.box![Y]!;
          expect(stood.content_h! - footOf(tiles), at).toBeCloseTo(pane.content_h - footOf(before));
          expect(Number.isFinite(headBy), at).toBe(true);
        }
      }
    }
    expect(fewer).toBeGreaterThan(0);
    console.log(`bestiary plan: of ${shown} pages (a land file, a land of its kind, every body met) ${fewer} take fewer columns: ${[...stepped].map(([k, n]) => `${k} ${n}`).join(', ')}`);
  });

  // ROW O4116: the case above lays every body of its land met, so no tile of it bears a padlock and its asks after
  // one are reached on no tile. Here one body of the land stays not met: the land's last that is not the one opened.
  it('with one body of a land left not met, a page that takes fewer columns keeps that body\'s padlock at its picture\'s foot, in its tile\'s middle', () => {
    let locks = 0;
    for (const { file, moment, family, size } of landFiles) {
      const before = tilesIn(file.elements);
      for (const land of lands.filter((l) => landMoment(l) === moment)) {
        const at = `${moment} ${family}${size} ${land}`;
        const all = allMet(file, land);
        const left = bodiesOf(land).filter((id) => id !== all.opened).pop();
        const tiles = tilesIn(laid(file, { ...all, met: all.met.filter((id) => id !== left) }));
        if (colsOf(tiles) === colsOf(before)) continue;
        for (const tile of tiles) {
          const [picture, lock] = [pictureOn(tile), lockOn(tile)];
          if (lock === undefined) continue;
          locks += 1;
          expect(lock.box![Y]! + lock.box![H]!, at).toBeCloseTo(picture.box![Y]! + picture.box![H]!);
          expect(Math.abs(lock.box![X]! + lock.box![W]! * HALF - tile.box![W]! * HALF), at).toBeLessThanOrEqual(HALF);
        }
      }
    }
    expect(locks).toBeGreaterThan(0);
    console.log(`bestiary plan: ${locks} padlocks asked on pages that take fewer columns with one body of the land not met`);
  });

  it('leaves a page as composed where the view is the file\'s own: no tile moves', () => {
    for (const { file, moment, family, size } of landFiles) {
      const sample = entryIn(file.elements);
      const view: BestiaryView = { ...a, ...(sample === null ? {} : { met: [...new Set([...a.met, sample])], opened: sample }) };
      const land = tilesOf(file.elements)[0]!.id;
      void land;
      const tiles = tilesIn(laid(file, view));
      expect(tiles.map((t) => t.box), `${moment} ${family}${size}`).toEqual(tilesIn(file.elements).map((t) => t.box));
    }
  });
});
