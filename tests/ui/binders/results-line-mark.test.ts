// ROW O1487, THE BINDER'S HALF: on Victory and on Defeat the row of a mutation line in the list Damage by weapon
// shows the element's mark of the kit, `icon.element.<line>`, IN THE PICTURE'S PLACE of the row (the second
// screens' helper's mark (a), a row by the lead's order of Dec 5, 2026, 6:08 AM MT: "the mark in the picture's
// place of the line's row"; src/ui/binders/results.ts says of it "NOT BUILT HERE: the element's mark in the
// picture's place (the kit's carry row first; K5 stands till then)").
// THE KIT'S HALF IS MET (the kit's builder's line of Dec 10, 2026, 7:38 PM MT): the six rows of the register are
// held over a land and awaited by the two screens of the results (tests/world/kit/ui_kit.element_marks.test.ts
// holds it; the CONTROL here reads the shipped register for the same, and names the hold it reads).
// THE FAULT: the binder hides the picture of a line's row and lays nothing in its place.
// THE FAILING TEST ALONE: no file of src and no file of another is moved by it.
//
// HOW IT IS HELD, on the binder as the page calls it, in every carried file of the two screens whose damage rows
// hold a picture, the ride's weapon in the first row and the lines of the data in the rows after it, each line
// standing once in each of those rows (the lines turned about, one step a reading):
//   (1) THE BOUND ROW: among the parts of a line's row that show, ONE names the mark of the row's own element;
//       where it is a part laid straight in the row, it stands in the pictures' column (no further left or
//       right than the picture of the weapon's row, in the rows' own measure) and inside its row.
//   (2) THE PAGE, at the list's rest: where the row under the weapon's draws a picture when an item of the pack
//       stands in it (the PLACE, measured and not typed), a line standing in that row draws ONE mark of its
//       element, no further left or right than that place and meeting it up and down.
//   (3) A GUARD that stands green on main and after: no mark of an element is drawn where every row is an item's.
// NOT HELD BY (2): the rows further down and the lists of the phones, which stand under the fold at the list's
// rest (the CONTROL counts them); (1) holds every row of every file.
// PICK (how the mark is known): in a bound row, a part that shows whose `part` or `icon` is `icon.element.<line>`
// or whose `picture` holds that name; on the page, a drawn piece whose kit part is `icon.element.<line>`, or a
// drawn picture whose address holds that name. A cure that lays the mark by another road says so, and this line moves.
// NOT HELD HERE: the mark's size inside the place, its ink, and a still of it (a look, the owner's and the
// lead's).
// SAID PLAINLY: tests/ui/binders/results-line-row.test.ts of main holds the lead's K5 ("the picture's place is
// left EMPTY"), which this row ends: the cure moves that file's clause, this file moves none.
// No number of the game is typed: the lines are the data's, the weapon the ride's own, the damage a count of the
// test.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/index';
import { mutationId } from '../../../src/sim/weapons/frame';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { Item } from '../../../src/ui/compose';
import { ITEM_IDS, itemAddress } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { Rect } from '../../../src/ui/window-rule';
import { layoutsOf } from '../fit/walk';
import { composedOf } from './g2-kit';

/** The head of the kit's rows of the elements' marks (public/assets/ui/kit/register.json). */
const HEAD = 'icon.element.';
const markOf = (line: string): string => `${HEAD}${line}`;
/** The test's own hair, not a number of the game: a share of a device px two boxes may differ by. */
const HAIR = Number('0.5');

type Ui = ReturnType<ReturnType<typeof makeCore>['ui']>;
/** A ride ended by a death (`toDefeat` of tests/app/helpers.ts): a state with its end, for the binder. */
function ended(): { state: State; ui: Ui } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}
const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const rowsOf = (file: LayoutFile): LayoutElement[] => [...each(file.elements)].filter(isRow);
/** A file's parts bound with these things in its list, the first the one of most damage. */
function boundWith(screen: string, file: LayoutFile, state: State, ui: Ui, ids: readonly string[]): LayoutElement[] {
  state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, ids.length - i]));
  const elements = structuredClone(file.elements);
  bindResults(elements, { screen, state, ui, file });
  return [...each(elements)];
}
/** What the page lays of a file bound so. */
function laidWith(screen: string, file: LayoutFile, state: State, ui: Ui, ids: readonly string[]): Item[] {
  state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, ids.length - i]));
  const elements = structuredClone(file.elements);
  bindResults(elements, { screen, state, ui, file });
  return composedOf(file, elements).items;
}
/** The parts of a row that show: the row's own and theirs, none under a hidden part. */
const shownIn = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.hidden !== true).flatMap((k) => [k, ...shownIn(k)]);
/** PICK (the header): a part names the mark of a line. */
const namesMark = (el: LayoutElement, line: string): boolean => el.part === markOf(line) || el.icon === markOf(line) || (el.picture ?? '').includes(markOf(line));
const namesAnyMark = (el: LayoutElement): boolean => (el.part ?? '').startsWith(HEAD) || (el.icon ?? '').startsWith(HEAD) || (el.picture ?? '').includes(HEAD);
/** The lines turned about: as many orders as lines, each line first once. */
const turns = (lines: readonly string[]): string[][] => lines.map((_, i) => [...lines.slice(i), ...lines.slice(0, i)]);
const [X, W, H] = [0, 2, 3] as const;
/** The test's own count, not a number of the game: how many faults a failure tells of. */
const SHOWN = Number('6');
/** The drawn pictures of an item of the pack. */
const picturesOf = (items: Item[], id: string): Rect[] => items.flatMap((item) => (item.kind !== 'text' && item.art?.address === itemAddress(id) ? [item.rect] : []));
/** The drawn marks of a line (PICK, the header). */
const marksOf = (items: Item[], line: string): Rect[] => items.flatMap((item) => (item.kind !== 'text' && (item.piece?.part === markOf(line) || (item.art?.address ?? '').includes(markOf(line))) ? [item.rect] : []));
/** Every drawn thing that names a mark of any element. */
const anyMarks = (items: Item[]): number => items.filter((item) => item.kind !== 'text' && ((item.piece?.part ?? '').startsWith(HEAD) || (item.art?.address ?? '').includes(HEAD))).length;
const px = (r: Rect): string => `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;

/** The files of the results whose damage rows hold a picture, each with its screen and its rows. */
function filesWithPictures(): { screen: string; name: string; file: LayoutFile; places: number }[] {
  return screens.flatMap((screen) => layoutsOf(screen).flatMap(({ name, file }) => {
    const rows = rowsOf(file);
    return rows.length > 1 && rows.some((row) => kids(row).some((k) => k.picture !== undefined)) ? [{ screen, name, file, places: rows.length }] : [];
  }));
}
/** The places of the rows' pictures in a file: where each row draws its own item's picture, an item of the pack in every row. */
function placesOf(screen: string, file: LayoutFile, state: State, ui: Ui, weapon: string, places: number): (Rect | null)[] {
  const items = [weapon, ...[...ITEM_IDS].filter((id) => id !== weapon)].slice(0, places);
  const laid = laidWith(screen, file, state, ui, items);
  return items.map((id) => picturesOf(laid, id)[0] ?? null);
}

describe('the results: the element\'s mark stands in the picture\'s place of a mutation line\'s row (row O1487, the binder\'s half)', () => {
  it('CONTROL: the kit holds a mark for every line of the data, awaited by the two screens of the results; the files of the results whose rows hold a picture are found; with an item of the pack in every row, rows after the first draw their own picture; with the lines in the rows, the weapon\'s row keeps its picture where it stood', () => {
    const lines = dataTableIds('mutations');
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(ITEM_IDS.has(mutationId(line)), line).toBe(false);
    const shipped = (JSON.parse(readFileSync(new URL('../../../public/assets/ui/kit/register.json', import.meta.url), 'utf8')) as { parts: Record<string, { hold?: string; awaited_by?: string[] } | undefined> }).parts;
    const holds = new Set<string>();
    for (const line of lines) {
      const row = shipped[markOf(line)];
      expect(row, `the register's row ${markOf(line)}`).toBeDefined();
      for (const screen of screens) expect(row!.awaited_by ?? [], `${markOf(line)}: awaited by ${screen}`).toContain(screen);
      holds.add(String(row!.hold));
    }
    const { state, ui } = ended();
    const weapon = state.build.weapons[0]!.item;
    expect(ITEM_IDS.has(weapon)).toBe(true);
    const files = filesWithPictures();
    expect(files.length).toBeGreaterThan(0);
    expect(new Set(files.map((f) => f.screen)).size, 'both screens of the results hold such a file').toBe(screens.length);
    let later = 0;
    let kept = 0;
    const under: string[] = [];
    for (const { screen, name, file, places } of files) {
      const place = placesOf(screen, file, state, ui, weapon, places);
      later += place.slice(1).filter((p) => p !== null).length;
      // A file whose list stands under the fold at its rest draws no row's picture: it has no place to keep.
      if (place[0] === null) { under.push(name); continue; }
      const laid = laidWith(screen, file, state, ui, [weapon, ...lines.map(mutationId)].slice(0, places));
      expect(picturesOf(laid, weapon).map(px), `${name}: the weapon's row keeps its picture beside the lines' rows`).toEqual([px(place[0]!)]);
      kept += 1;
    }
    expect(later, 'rows after the first whose picture\'s place is drawn').toBeGreaterThan(0);
    expect(kept, 'files whose first row draws the weapon\'s picture').toBeGreaterThan(0);
    console.log(`results line mark: CONTROL: ${lines.length} lines of the data, each with a row of the register, of hold ${[...holds].join(', ')}, awaited by ${screens.join(' and ')}; ${files.length} files of the results whose damage rows hold a picture, ${later} places of a picture drawn in rows after the first, the weapon's picture kept in ${kept} files; ${under.length} files draw no picture of the first row at the list's rest${under.length > 0 ? `: ${under.join(', ')}` : ''}`);
  });

  it('(1) the bound row, every carried file of the results whose rows hold a picture, each line in each row after the weapon\'s: among the parts of a line\'s row that show, ONE names the mark of its own element, icon.element.<line>, and one laid straight in the row stands in the pictures\' column, inside its row', () => {
    const lines = dataTableIds('mutations');
    const { state, ui } = ended();
    const weapon = state.build.weapons[0]!.item;
    const faults: string[] = [];
    const judgedOf = new Map<string, number>();
    let judged = 0;
    let right = 0;
    for (const { screen, name, file, places } of filesWithPictures()) {
      for (const turned of turns(lines)) {
        const ids = [weapon, ...turned.map(mutationId)].slice(0, places);
        const rows = boundWith(screen, file, state, ui, ids).filter(isRow);
        const column = kids(rows[0]!).find((k) => k.picture !== undefined && k.hidden !== true)?.box;
        expect(column, `${name}: the weapon's row shows its picture`).toBeDefined();
        ids.forEach((_, i) => {
          if (i === 0) return;
          const line = turned[i - 1]!;
          const row = rows[i]!;
          const at = `${name}: row ${i}, ${line}`;
          judged += 1;
          judgedOf.set(line, (judgedOf.get(line) ?? 0) + 1);
          if (row.hidden === true) { faults.push(`${at}: the row is hidden`); return; }
          const marks = shownIn(row).filter((el) => namesMark(el, line));
          const others = shownIn(row).filter((el) => namesAnyMark(el) && !namesMark(el, line));
          if (marks.length !== 1 || others.length > 0) { faults.push(`${at}: ${marks.length} parts that show name ${markOf(line)}, ${others.length} name another element's mark`); return; }
          const mark = marks[0]!;
          if (kids(row).includes(mark)) {
            const [x, y, w, h] = mark.box ?? [];
            if (x === undefined || y === undefined || w === undefined || h === undefined) { faults.push(`${at}: the mark has no box`); return; }
            if (x < column![X]! - HAIR || x + w > column![X]! + column![W]! + HAIR) { faults.push(`${at}: the mark stands from ${x} to ${x + w}, the pictures' column from ${column![X]} to ${column![X]! + column![W]!}`); return; }
            if (y < -HAIR || y + h > (row.box?.[H] ?? 0) + HAIR) { faults.push(`${at}: the mark stands from ${y} to ${y + h} in a row ${row.box?.[H]} high`); return; }
          }
          right += 1;
        });
      }
    }
    console.log(`results line mark: (1) ${judged} bound rows of a mutation line (${lines.map((line) => `${line} ${judgedOf.get(line) ?? 0}`).join(', ')}), ${right} with the one mark of their element among the parts that show`);
    for (const line of lines) expect(judgedOf.get(line) ?? 0, `${line}: rows judged`).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN), `${faults.length} of ${judged} bound rows of a mutation line show no mark of their element in the picture's place (the first ${SHOWN} told)`).toEqual([]);
  });

  it('(2) the page at the list\'s rest, every such file in which the row under the weapon\'s draws a picture when an item stands in it: each line standing in that row draws ONE mark of its element, no further left or right than that place and meeting it up and down', () => {
    const lines = dataTableIds('mutations');
    const { state, ui } = ended();
    const weapon = state.build.weapons[0]!.item;
    const faults: string[] = [];
    let judged = 0;
    let right = 0;
    let drawn = 0;
    let files = 0;
    for (const { screen, name, file, places } of filesWithPictures()) {
      const place = placesOf(screen, file, state, ui, weapon, places)[1];
      if (place == null) continue;
      files += 1;
      for (const turned of turns(lines)) {
        const line = turned[0]!;
        const laid = laidWith(screen, file, state, ui, [weapon, ...turned.map(mutationId)].slice(0, places));
        drawn += anyMarks(laid);
        judged += 1;
        const marks = marksOf(laid, line).filter((r) => r.y < place.y + place.height && r.y + r.height > place.y);
        if (marks.length !== 1) { faults.push(`${name}: ${line} under the weapon: ${marks.length} marks ${markOf(line)} drawn meeting the picture's place at ${px(place)}`); continue; }
        const mark = marks[0]!;
        if (mark.x < place.x - HAIR || mark.x + mark.width > place.x + place.width + HAIR) { faults.push(`${name}: ${line} under the weapon: the mark at ${px(mark)} stands further left or right than the picture's place at ${px(place)}`); continue; }
        right += 1;
      }
    }
    console.log(`results line mark: (2) ${files} files in which the row under the weapon's draws a picture at the list's rest, ${judged} readings of a line in that row, ${right} with the one mark of its element at the picture's place; ${drawn} marks of any element drawn in all`);
    expect(judged).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN), `${faults.length} of ${judged} readings draw no mark of the line's element at the picture's place (the first ${SHOWN} told)`).toEqual([]);
  });

  it('(3) GUARD, green on main too: no mark of an element is drawn in a row that is no line\'s: with an item of the pack in every row, no file of the results draws one', () => {
    const { state, ui } = ended();
    const weapon = state.build.weapons[0]!.item;
    const faults: string[] = [];
    let files = 0;
    for (const { screen, name, file, places } of filesWithPictures()) {
      files += 1;
      const items = [weapon, ...[...ITEM_IDS].filter((id) => id !== weapon)].slice(0, places);
      const marks = anyMarks(laidWith(screen, file, state, ui, items));
      if (marks > 0) faults.push(`${name}: ${marks} marks of an element drawn where every row is an item's`);
    }
    console.log(`results line mark: (3) ${files} files read with an item of the pack in every row, ${faults.length} of them drawing a mark of an element`);
    expect(files).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
});
