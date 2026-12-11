// THE STAT PLATES OF THE VICTORY, A MEASURE AND NO LOOK (the look sample's line victory.104; the lead's word of
// Dec 10, 2026, 10:44 AM MT, sm31: "Go on with the sample lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): of the lines of
// work/reports/look-sample.md whose proof names no test of the composed page, this one. The stand-in list
// (research/round7/compose/STAND-INS.md, the row `victory 104`) names it: "The stat plates and the damage rows as
// built parts | Every moment, every shape | Laid by the module's own code (`screens/victory.py`) from kit pieces:
// `plate.stat`, the three stat icons, hairlines; the lit row's gold line by code". The sample says it is GONE on
// the word of the screens' second helper: the game lays the plates from kit pieces, his binder's tests
// (tests/ui/binders/results*.test.ts) holding the binding. What those do not hold is measured here: what the
// composer draws for the pieces in the four judged windows.
//
// WHAT IS MEASURED AND HELD, each needing no eye:
//   1. THE ROWS: every part and every icon a file of the Victory names, outside the composing tool's field, is a
//      row of the committed register; the plate and the three stat icons are carried at the size their rows say.
//   2. THE FILES: every file of the Victory names the plate and each of the three stat icons, and no piece of
//      it outside the field bears a STAND-IN note or a PLACEHOLDER's name.
//   3. COMPOSED in its family's own window as the app composes over a ride: no piece a file names is laid as a
//      stand-in, and the plate and each stat icon are laid as often as the file names them, each at some place
//      of its list's travel: a list that goes over its window is moved a window's height at a time from its top
//      to its end, and the places are told apart by where they stand in the list's own length. (MEASURED first
//      and red: on both phones a file names nine plates and three to seven are laid, the lists at their top.
//      That is the list's cut and no fault: the clause was mine and wrong, and is the travel now.)
//   4. THE CUT: in its family's own window, the lists at their top, none of the four is drawn over its cut (the
//      scale is printed by window). This holds the Victory's own places alone. The plate is the kit's box.block,
//      which the kit's table lists as drawn over its cut on other screens and in larger windows
//      (assets-src/ui-kit/BASE-TABLE.md; the keeper's row O1401 is that list, and the lead's ruling of Dec 5,
//      2026, 5:03 AM MT on it stands): that is the kit's measure, not taken again here.
// What is NOT held: the look; the hairlines and the lit row's line, which are by code; a Victory ridden on the
// app's own road.
//
// No number of the game is typed: sizes, boxes and windows are read by name. No file of the kit's or of src is
// touched by this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { iconWidth } from '../../../src/ui/beside';
import { each } from '../../../src/ui/bind';
import { compose, type Composed, type Item } from '../../../src/ui/compose';
import { COMMITTED, lay, REGISTER_FILE, wellOf, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf } from '../../ui/fit/walk';

/** The test's own patience, not a number of the game: every carried file of the Victory is composed once. */
const WALK_MS = 240_000;
/** The look sample's line measured here. */
const LINE = 'victory.104';
/** The folder of the Victory. */
const VICTORY = 'victory';
/** The line's pieces, by the stand-in list's own words: the plate and "the three stat icons" (the files' own names of them). */
const PLATE = 'plate.stat';
const STAT_ICONS = ['icon.skull.large', 'icon.stat.hourglass', 'icon.stat.level'];
const PIECES = [PLATE, ...STAT_ICONS];
/** What the composing tool's name of its field begins with, the note it writes on a stand-in, and its name of a placeholder. */
const FIELD = 'the field (stand-in';
const STAND_IN = 'STAND-IN';
const PLACEHOLDER = 'PLACEHOLDER';
/** A picture drawn as it was cut: the scale over which it is drawn soft. */
const AS_CUT = 1;
/** A count of nothing. */
const NONE = 0;
/** The register's own words of a row that this file prints and src does not type. */
interface Told { status?: string; copy_of?: string }
const TOLD = (JSON.parse(readFileSync(new URL(`../../../${REGISTER_FILE}`, import.meta.url), 'utf8')) as { parts: Record<string, Told> }).parts;
/** Where the carried pictures lie beside the register. */
const PICTURES = REGISTER_FILE.slice(0, REGISTER_FILE.lastIndexOf('/', REGISTER_FILE.lastIndexOf('/') - 1) + 1);

const noteOf = (el: LayoutElement): string => { const note = (el as { note?: unknown }).note; return typeof note === 'string' ? note : ''; };
const isField = (el: LayoutElement): boolean => typeof el.name === 'string' && el.name.startsWith(FIELD);

/** What a carried file itself says, outside the field. */
interface Said { family: Family; file: string; named: Map<string, number>; marked: string[] }
/** One piece laid in one place, the lists at their top. Lengths in px of the family's reference window. */
interface Place { family: Family; file: string; piece: string; scale: number }
/** A file's travel: the places composed, and by piece the places met at the top and over the whole travel. */
interface Travel { family: Family; file: string; stops: number; atTop: Map<string, number>; met: Map<string, number> }
interface Walk { said: Said[]; places: Place[]; lost: string[]; travels: Travel[] }

const pieceOf = (item: Item): Piece | undefined => (item.kind === 'text' ? item.icon?.piece : item.piece);
const touches = (a: Rect, b: Rect): boolean => a.y < b.y + b.height && a.y + a.height > b.y && a.x < b.x + b.width && a.x + a.width > b.x;

function walk(): Walk {
  const out: Walk = { said: [], places: [], lost: [], travels: [] };
  for (const held of layoutsOf(VICTORY)) {
    const file = held.file as LayoutFile;
    const family = file.shape as Family;
    const said: Said = { family, file: held.name, named: new Map(), marked: [] };
    for (const el of each(file.elements.filter((top) => !isField(top)))) {
      for (const name of [el.part, el.icon]) if (typeof name === 'string') said.named.set(name, (said.named.get(name) ?? NONE) + 1);
      if (noteOf(el).includes(STAND_IN) || (typeof el.name === 'string' && el.name.includes(PLACEHOLDER))) said.marked.push(`${el.part ?? el.icon ?? el.name}: "${noteOf(el)}"`);
    }
    out.said.push(said);
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    const at = (scroll: Record<string, number>): Composed => compose(file, layoutWindow(win), {
      overScene: true, words, nameOf, deviceScale: win.deviceScale, scroll,
      cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
      iconWidth: (piece: Piece, h: number): number => iconWidth(COMMITTED, piece, h),
    });
    const top = at({});
    for (const item of top.items) {
      const beside = item.kind === 'text' ? item.icon : undefined;
      const piece = pieceOf(item);
      if (piece === undefined) continue;
      const rect: Rect = beside === undefined ? item.rect : { x: NONE, y: NONE, width: iconWidth(COMMITTED, piece, beside.h), height: beside.h };
      const drawn = lay(COMMITTED, piece, rect);
      const row = COMMITTED.parts[piece.part];
      if ((drawn.kind !== 'whole' && drawn.kind !== 'slices') || row === undefined) { out.lost.push(`${held.name}: ${piece.part} is laid as a stand-in`); continue; }
      out.places.push({ family, file: held.name, piece: piece.part, scale: drawn.kind === 'slices' ? drawn.scale : drawn.width / row.size[0] });
    }
    // The travel. A place of a list is told by the list's name and where the place stands in the list's own
    // length (where it is laid, and how far the list is moved); a place of no list is told by where it is laid.
    const lists = top.scrolls.filter((list) => list.axis === undefined);
    const listOf = (rect: Rect): string | undefined => lists.find((list) => touches(rect, list.rect))?.name;
    const met = new Map<string, Set<string>>(PIECES.map((piece) => [piece, new Set<string>()]));
    const meet = (made: Composed, only: string | null, moved: number): void => {
      for (const item of made.items) {
        const part = pieceOf(item)?.part;
        const list = listOf(item.rect);
        if (part === undefined || !met.has(part) || (only !== null && list !== only)) continue;
        met.get(part)!.add(`${list ?? 'no list'} ${Math.round(item.rect.x)} ${Math.round(item.rect.y + (list === undefined ? NONE : moved))}`);
      }
    };
    meet(top, null, NONE);
    const travel: Travel = { family, file: held.name, stops: 1, atTop: new Map(PIECES.map((piece) => [piece, met.get(piece)!.size])), met: new Map() };
    for (const list of lists) {
      if (list.over <= NONE || list.rect.height <= NONE) continue;
      for (let moved = Math.min(list.rect.height, list.over); ; moved = Math.min(moved + list.rect.height, list.over)) {
        meet(at({ [list.name]: moved }), list.name, moved);
        travel.stops += 1;
        if (moved >= list.over) break;
      }
    }
    for (const piece of PIECES) travel.met.set(piece, met.get(piece)!.size);
    out.travels.push(travel);
  }
  return out;
}

let kept: Walk | null = null;
const walked = (): Walk => (kept ??= walk());
const fix = (n: number): string => n.toFixed(3);
const span = (ns: number[]): string => { const [lo, hi] = [Math.min(...ns), Math.max(...ns)]; return fix(lo) === fix(hi) ? fix(lo) : `${fix(lo)} to ${fix(hi)}`; };

describe(`the stat plates of the Victory (the look sample's line ${LINE})`, () => {
  it('the measure, printed: by window and piece, the places and the scale against the cut', () => {
    const read = walked();
    const lines: string[] = PIECES.map((piece) => `${piece}: ${COMMITTED.parts[piece]?.file ?? 'NOT IN THE REGISTER'}, cut ${COMMITTED.parts[piece]?.size.join(' x ')} px, the register's status "${TOLD[piece]?.status ?? 'none'}"${TOLD[piece]?.copy_of === undefined ? '' : `, a copy of ${TOLD[piece]!.copy_of}`}`);
    for (const family of FAMILIES) {
      const files = read.said.filter((x) => x.family === family);
      const travels = read.travels.filter((t) => t.family === family);
      const sum = (ns: number[]): number => ns.reduce((all, n) => all + n, NONE);
      lines.push(`${family} (${files.length} files, ${sum(travels.map((t) => t.stops))} places of the lists composed): ${PIECES.map((piece) => {
        const mine = read.places.filter((p) => p.family === family && p.piece === piece);
        return `${piece} named ${sum(files.map((x) => x.named.get(piece) ?? NONE))}, laid ${sum(travels.map((t) => t.atTop.get(piece) ?? NONE))} at the top and ${sum(travels.map((t) => t.met.get(piece) ?? NONE))} over the travel, drawn at ${mine.length === NONE ? 'none' : span(mine.map((p) => p.scale))}`;
      }).join('; ')}`);
    }
    console.log(`THE LOOK SAMPLE, ${LINE}, MEASURED (the scale is the drawn width over the cut's, the lists at their top):\n${lines.join('\n')}`);
    expect(read.places.length).toBeGreaterThan(NONE);
    expect(new Set(read.said.map((s) => s.family)).size, 'every judged window holds files of the Victory').toBe(FAMILIES.length);
  }, WALK_MS);

  it('the rows: every part and icon a file of the Victory names outside the field is a row of the register, and the plate and the three stat icons are carried at the size their rows say', () => {
    const read = walked();
    const named = [...new Set(read.said.flatMap((s) => [...s.named.keys()]))].sort();
    expect(named.length).toBeGreaterThan(NONE);
    expect(named.filter((name) => COMMITTED.parts[name] === undefined), 'names that are no row of the register').toEqual([]);
    for (const piece of PIECES) {
      const row = COMMITTED.parts[piece];
      expect(row, `${piece} is a row of the register`).toBeDefined();
      expect(sizeOf(readFileSync(new URL(`../../../${PICTURES}${row!.file}`, import.meta.url)), row!.file), `${piece}: the carried picture ${row!.file}`).toEqual(row!.size);
    }
  }, WALK_MS);

  it('the files: every file of the Victory names the plate and each of the three stat icons, and no piece outside the field bears a STAND-IN note or a PLACEHOLDER\'s name', () => {
    const read = walked();
    expect(read.said.length).toBeGreaterThan(NONE);
    expect(read.said.flatMap((s) => PIECES.filter((piece) => !s.named.has(piece)).map((piece) => `${s.file}: no ${piece}`)), 'files that do not name a piece of the line').toEqual([]);
    expect(read.said.flatMap((s) => s.marked.map((mark) => `${s.file}: ${mark}`)), 'pieces that bear a mark of a stand-in').toEqual([]);
  }, WALK_MS);

  it('the cut: in its family\'s own window, the lists at their top, none of the plate and the three stat icons is drawn over its cut', () => {
    const read = walked();
    const mine = read.places.filter((p) => PIECES.includes(p.piece));
    expect(new Set(mine.map((p) => p.piece)).size, 'each of the four is laid somewhere').toBe(PIECES.length);
    expect(mine.filter((p) => p.scale > AS_CUT).map((p) => `${p.file}: ${p.piece} at ${fix(p.scale)}`)).toEqual([]);
  }, WALK_MS);

  it('composed over a ride in the four judged windows: no piece a file names is laid as a stand-in, and the plate and each stat icon are laid as often as the file names them, each at some place of its list\'s travel', () => {
    const read = walked();
    expect(read.lost).toEqual([]);
    const faults: string[] = [];
    for (const t of read.travels) {
      const said = read.said.find((x) => x.file === t.file);
      for (const piece of PIECES) {
        if (t.met.get(piece) !== said?.named.get(piece)) faults.push(`${t.file}: ${piece} named ${said?.named.get(piece)} times, met ${t.met.get(piece)} times over the travel of ${t.stops} places`);
      }
    }
    expect(faults).toEqual([]);
    expect(read.travels.some((t) => t.stops > 1), 'a list of the Victory goes over its window, so the travel is taken').toBe(true);
  }, WALK_MS);
});
