/**
 * THE NINE PIECES OF THE KIT'S BUILDER'S LIST OF DEC 5, MEASURED AGAINST THE SERVED REGISTER AND THE CARRIED
 * LAYOUTS (work/OWED.md O1542, a row of the kit's builder lent to the sheets' builder: his yes of Dec 10, 2026,
 * 10:27 AM MT, "O1542, as a measuring test in tests/world/sheets, no still and no src touched: the nine pieces of
 * my list of Dec 5 ... read against public/assets/ui/kit/register.json and the carried src/ui/layouts of the four
 * families at every Text size: for each piece, whether a row of the register draws it today, and in how many
 * places of how many layouts a carried layout names a part with no row (the plate of a missing piece on the
 * page)"; the keeper's pairing of 8:58 AM MT by the lead's order).
 *
 * THE LIST (work/reports/kit_builder.md at agent/world-kit 2fa240e4, its l.18 and l.19, read Dec 10, 2026):
 *   "HELD BY THE ORDER, NOT MADE (2 rows): the selected plate.row (1.12; the kit holds the normal row alone,
 *   status fault); the page frame's two pieces (the third list's T5, "form only"; both carry fault)."
 *   "NEW, in none of the three lists (7 rows): the square tick badge (1 row ...); the icon's seat at a button's
 *   left end with a rule after it (5 rows: button.iron, button.second2, button.gold, button.disabled twice); a
 *   tile both chosen and locked (1 row)."
 * Each of the nine is a note of the carried layouts that begins STAND-IN (work/LAND1.md at c240f876, section 5,
 * the table the list was read from): the layouts' own words on the element that stands in for the piece.
 *
 * WHAT IS MEASURED, by the game's own code and by no sum of this file: every carried file of every family and
 * every Text size is read (a piece is not in every family: the print says which); the places of a piece are the elements that carry its note (for a note on an element
 * that names no part, the elements of the same file that name a part the note names). Of each place:
 *   THE ROW THAT DRAWS IT: src/ui/kit-register.ts `rowOf` on the served register, with the place's own part and
 *   state; null is the plain plate of a missing piece.
 *   HOW: by a picture of the state's own (the row's `states` names another row); by the part's own row with the
 *   state as a look of the styles, laid by code; by the part's own row as it is; or, for a seat, by the row that
 *   carries the register's `seat` where that seat names the place's plate and its icon (src/ui/seat.ts `seatOf`).
 *   WHETHER A ROW OF THE PIECE'S OWN CARRIES THE KIT'S WORD `fault`.
 * And each carried file that holds a place is composed as the page composes it, in its family's judged window
 * (config/showcase.json; src/ui/compose.ts with the page's own `cut`, `well` and `iconWidth`, src/app/game.ts
 * l.353 to l.357), and every piece told to the painter of a part its places name is laid (`lay`): a stand-in
 * that no row by code draws is THE PLATE OF A MISSING PIECE ON THE PAGE.
 *
 * WHAT STANDS TODAY (the table `LIST` below; each line is a clause, so the day a piece is made, or one that
 * is made is lost, its clause is red and its line is written anew with the row told to the keeper):
 *   MADE SINCE THE LIST, a row of its own draws it: the square tick badge (KIT 36) and the five seats (KIT 38,
 *   KIT 41). The layouts' notes still call each a stand-in: the notes are the planning's words, older than the rows.
 *   NOT MADE: the selected take of plate.row (the normal row in the styles' look of the state; the row carries
 *   `fault`); the page frame's two pieces (its own two rows, both carrying `fault`); a tile both chosen and
 *   locked (the chosen tile's row as it is; by its builder's pick of Dec 5 no picture is owed: "the locked look
 *   laid over the chosen row, by the screens").
 *   NO PLACE OF THE NINE IS A PLAIN PLATE in any carried file.
 *
 * NOT DOUBLED, NAMED: that the tick badge is a plate of its take with a run in a square box is
 * tests/world/kit/ui_kit.badge.test.ts; the seat's words, its plates and icons against the notes, and its room
 * on every plate are tests/world/kit/ui_kit.seat.test.ts, and its laying tests/ui/seat.test.ts,
 * tests/ui/seat-moments.test.ts and tests/ui/seated-caps.test.ts; that every icon and every cap a carried layout
 * names has a row are tests/world/kit/ui_kit.owed.test.ts (O1755) and ui_kit.caps_asked.test.ts; the count of
 * every part and state not drawn over the whole kit, reported and not a red by the lead's rule, is
 * tests/ui/kit_lacking.test.ts (O500). This file reads the nine alone.
 *
 * NO LOOK IS JUDGED HERE, and no count is typed: `PRINT_NINE=1 npx vitest run tests/world/sheets/kit-nine-pieces.test.ts`
 * prints the places, the files and the screens of each piece by family and Text size, and for every part of the
 * kit the pieces told to the painter in every carried file and the plain plates among them.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { iconWidth } from '../../../src/ui/beside';
import { compose, iconPart } from '../../../src/ui/compose';
import { codeOf, lay, readRegister, rowOf, wellOf, type KitRegister } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { seatOf } from '../../../src/ui/seat';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from '../../ui/fit/walk';

/**
 * The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
 * every carried file and composes those that hold a place. MEASURED alone on this machine, Dec 10, 2026: the
 * file whole in 5 s, 12 s with its print; the limit is many times that. A limit of the machine's time, not an expect of the game.
 */
const LIMIT_MS = 180_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const REGISTER = 'public/assets/ui/kit/register.json';
const WINDOWS = 'config/showcase.json';
const CARRY = 'src/ui/layouts/CARRY.json';
/** The kit's word of a row judged faulty (the register's `status`). */
const FAULT = 'fault';
/** A Text size is a share written as a percent: no number of the game. */
const PERCENT = 100;

/** How a place is drawn. */
const OWN = 'a picture of the state\'s own';
const LOOK = 'the part\'s own row, the state a look of the styles laid by code';
const PLAIN = 'the part\'s own row, as it is';
const SEATED = 'the plate\'s row, the seat\'s socket and rule laid by the painter';
const UNSEATED = 'the plate\'s row, no seat: the icon and the word one group';
const PLATE = 'NO ROW: the plain plate of a missing piece';
/** The two parts of the list. */
const HELD = 'HELD BY THE ORDER, NOT MADE';
const NEW = 'NEW, in none of the three lists';

/** How a piece stands: the rows that draw its places, how, and whether a row of its own carries the kit's `fault`. */
interface Standing { by: string[]; how: string[]; fault: boolean }
/** A piece of the list: its name there, the part of the list, the opening words of its note in the layouts, whether it asks a seat, and how it stands today. */
interface Listed { piece: string; list: string; note: string; seat?: true; today: Standing }

/**
 * THE NINE, IN THE LIST'S ORDER. `note` is the opening of the layouts' own note; `today` is what the measure
 * gives on this tree, a line a piece: WHEN A CLAUSE OF THIS TABLE IS RED, the piece's standing has moved: write
 * the new line here from the clause's own print and tell the keeper (O1542) and the kit's builder.
 */
const LIST: Listed[] = [
  { piece: 'the selected plate.row', list: HELD, note: 'STAND-IN: the selected row is `plate.row` (normal) with its rim and glow drawn by code', today: { by: ['plate.row'], how: [LOOK], fault: true } },
  { piece: 'the page frame\'s two pieces', list: HELD, note: 'STAND-IN: the page frame is laid from the kit\'s two pieces', today: { by: ['frame.page.corners.t2', 'frame.page.rails.t1'], how: [PLAIN], fault: true } },
  { piece: 'the square tick badge', list: NEW, note: 'STAND-IN: `badge` (iron face) drawn square with `icon.tick` stands in for a tick badge', today: { by: ['badge.iron'], how: [OWN], fault: false } },
  { piece: 'the icon\'s seat on button.iron', list: NEW, seat: true, note: 'STAND-IN on `button.iron`: the icon `icon.crossed_swords` has no seat', today: { by: ['button.iron', 'button.seat'], how: [SEATED], fault: false } },
  { piece: 'the icon\'s seat on button.second2', list: NEW, seat: true, note: 'STAND-IN on `button.second2`: the icon `icon.castle` has no seat', today: { by: ['button.seat', 'button.second2'], how: [SEATED], fault: false } },
  { piece: 'the icon\'s seat on button.gold', list: NEW, seat: true, note: 'STAND-IN on `button.gold`: the icon `icon.castle` has no seat', today: { by: ['button.gold', 'button.seat'], how: [SEATED], fault: false } },
  { piece: 'the icon\'s seat on button.disabled, the castle', list: NEW, seat: true, note: 'STAND-IN on `button.disabled`: the icon `icon.castle` has no seat', today: { by: ['button.disabled', 'button.seat'], how: [SEATED], fault: false } },
  { piece: 'the icon\'s seat on button.disabled, the crossed swords', list: NEW, seat: true, note: 'STAND-IN on `button.disabled`: the icon `icon.crossed_swords` has no seat', today: { by: ['button.disabled', 'button.seat'], how: [SEATED], fault: false } },
  { piece: 'a tile both chosen and locked', list: NEW, note: 'STAND-IN for `well.art.locked` on a tile both chosen and locked', today: { by: ['well.art.chosen'], how: [PLAIN], fault: false } },
];

type Raw = { parts: Record<string, { status?: string; states?: Record<string, string>; seat?: unknown }> };
const raw = read(REGISTER) as Raw;
const served = readRegister(raw);
/** The kit's word on a row, read from the register as served. */
const statusIn = (from: Raw) => (row: string): string => from.parts[row]?.status ?? 'no status';

const carry = read(CARRY) as { families: string[]; textSizes: number[] };
/** The judged windows by their names, each as the reference window it is. */
const judged = Object.entries((read(WINDOWS) as { windows: Record<string, unknown> }).windows)
  .filter((entry): entry is [string, { width: number; height: number }] => typeof entry[1] === 'object' && entry[1] !== null && 'width' in entry[1] && 'height' in entry[1])
  .map(([name, size]) => referenceWindow(name, size));

/** Every carried file, with its screen, its family and its Text size. */
const files = screenFolders().flatMap((screen) => layoutsOf(screen).map(({ name, file }) => ({ screen, path: `${screen}/${name}`, file, family: file.shape as string, size: Math.round(file.text_scale * PERCENT) })));

type Noted = LayoutElement & { note?: string };
const noteOf = (el: LayoutElement): string => (el as Noted).note ?? '';
/** The names a note writes between backticks. */
const namedIn = (note: string): string[] => [...note.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
/** The icons an element and its children carry, as parts of the kit. */
const iconsOf = (el: LayoutElement): string[] => [el, ...(el.children ?? [])].flatMap((one) => (one.icon === undefined ? [] : [iconPart(one.icon)]));

/** A place of a piece: the element that stands in for it, in its file. */
interface Place { screen: string; path: string; family: string; size: number; file: LayoutFile; el: LayoutElement }
/** The places of a piece: the elements that carry its note; where such an element names no part, the elements of its file that name a part the note names. */
function placesOf(listed: Listed): Place[] {
  return files.flatMap(({ screen, path, family, size, file }) => {
    const all = everyElement(file).map(({ el }) => el);
    return all.filter((el) => noteOf(el).startsWith(listed.note)).flatMap((marked) => {
      const names = namedIn(noteOf(marked));
      const those = marked.part !== undefined ? [marked] : all.filter((el) => el.part !== undefined && names.includes(el.part));
      return those.map((el) => ({ screen, path, family, size, file, el }));
    });
  });
}
const placed = new Map(LIST.map((listed) => [listed.piece, placesOf(listed)]));

/** How one place is drawn by a register: the rows that draw it, how, and the rows that are the piece's own. */
function drawn(register: KitRegister, listed: Listed, el: LayoutElement): { by: string[]; how: string; own: string[] } {
  const part = el.part ?? '';
  const hit = rowOf(register, { part, pt: 1, ...(el.state !== undefined ? { state: el.state } : {}) });
  if (hit === null) return { by: [], how: PLATE, own: [] };
  if (listed.seat === true) {
    const seat = seatOf(register);
    const seated = seat !== null && seat.seat.on.includes(part) && iconsOf(el).some((icon) => seat.seat.icons.includes(icon));
    return seated ? { by: [hit.name, seat.part], how: SEATED, own: [seat.part] } : { by: [hit.name], how: UNSEATED, own: [] };
  }
  if (hit.name !== part) return { by: [hit.name], how: OWN, own: [hit.name] };
  return { by: [hit.name], how: el.state !== undefined ? LOOK : PLAIN, own: [hit.name] };
}
const sorted = (all: Iterable<string>): string[] => [...new Set(all)].sort();
/** How a piece stands by a register, over all its places. */
function standing(register: KitRegister, status: (row: string) => string, listed: Listed): Standing {
  const all = (placed.get(listed.piece) ?? []).map(({ el }) => drawn(register, listed, el));
  return { by: sorted(all.flatMap((one) => one.by)), how: sorted(all.map((one) => one.how)), fault: all.some((one) => one.own.some((row) => status(row) === FAULT)) };
}

/**
 * THE PAGE: a carried file composed as the page composes it in its family's judged window, and every piece told
 * to the painter of a part named among `parts` (null: of every part) laid by `register`. Gives the pieces laid
 * and, of them, those no row draws and no row by code: the plain plates.
 */
function onThePage(register: KitRegister, file: LayoutFile, parts: ReadonlySet<string> | null): { laid: number; plates: string[] } {
  const asked = (part: string): boolean => parts === null || parts.has(part);
  const win = judged.find((one) => layoutWindow(one).family === file.shape);
  if (win === undefined) return { laid: 0, plates: [`no judged window of the family ${file.shape}`] };
  const { items } = compose(file, layoutWindow(win), {
    overScene: false, words, nameOf, deviceScale: win.deviceScale,
    cut: (part) => register.parts[part] !== undefined,
    well: (piece, rect) => wellOf(register, piece, rect),
    iconWidth: (piece, h) => iconWidth(register, piece, h),
  });
  let laid = 0;
  const plates: string[] = [];
  const said = (part: string, state: string | undefined): string => (state === undefined ? part : `${part} | ${state}`);
  for (const item of items) {
    if (item.kind !== 'text' && item.piece !== undefined && asked(item.piece.part) && item.rect.width > 0 && item.rect.height > 0) {
      laid++;
      if (lay(register, item.piece, item.rect).kind === 'stand_in' && codeOf(register, item.piece) === null) plates.push(said(item.piece.part, item.piece.state));
    }
    if (item.kind === 'text' && item.icon !== undefined && asked(item.icon.piece.part)) {
      laid++;
      if (rowOf(register, item.icon.piece) === null && codeOf(register, item.icon.piece) === null) plates.push(said(item.icon.piece.part, item.icon.piece.state));
    }
  }
  return { laid, plates };
}
/** The carried files that hold a place of a piece, each with the parts and the icons its places name. */
function pagesOf(listed: Listed): { path: string; file: LayoutFile; parts: Set<string> }[] {
  const by = new Map<string, { path: string; file: LayoutFile; parts: Set<string> }>();
  for (const { path, file, el } of placed.get(listed.piece) ?? []) {
    const page = by.get(path) ?? { path, file, parts: new Set<string>() };
    for (const part of [...(el.part !== undefined ? [el.part] : []), ...iconsOf(el)]) page.parts.add(part);
    by.set(path, page);
  }
  return [...by.values()];
}
/** The plain plates of a piece's pages by a register, each with its file; and the pieces laid. */
function platesOf(register: KitRegister, listed: Listed): { laid: number; plates: string[] } {
  let laid = 0;
  const plates: string[] = [];
  for (const { path, file, parts } of pagesOf(listed)) {
    const page = onThePage(register, file, parts);
    laid += page.laid;
    plates.push(...page.plates.map((plate) => `${path}: ${plate}`));
  }
  return { laid, plates };
}

/** The served register with one change by hand, read as the game reads it. */
function changed(change: (parts: Raw['parts']) => void): { register: KitRegister; status: (row: string) => string } {
  const copy = JSON.parse(JSON.stringify(raw)) as Raw;
  change(copy.parts);
  return { register: readRegister(copy).register, status: statusIn(copy) };
}
const pieceOf = (name: string): Listed => LIST.find((listed) => listed.piece === name)!;

describe('the nine pieces of the kit\'s list of Dec 5 against the served register and the carried layouts (O1542)', () => {
  it('reads the served register without a fault; the judged windows are one of each family the carry names, and every carried file is of one of them at a Text size the carry names', () => {
    expect(served.faults).toEqual([]);
    expect(judged.map((win) => layoutWindow(win).family as string).sort()).toEqual([...carry.families].sort());
    expect(files.length).toBeGreaterThan(0);
    expect(sorted(files.map(({ family }) => family))).toEqual([...carry.families].sort());
    expect(sorted(files.map(({ size }) => String(size)))).toEqual(carry.textSizes.map(String).sort());
  });

  it('finds each of the nine in the carried layouts by its note, at every Text size, in families the carry names; no two share a place', () => {
    const seen = new Set<LayoutElement>();
    for (const listed of LIST) {
      const places = placed.get(listed.piece) ?? [];
      expect(places.length, listed.piece).toBeGreaterThan(0);
      for (const family of sorted(places.map((place) => place.family))) expect(carry.families, listed.piece).toContain(family);
      expect(sorted(places.map(({ size }) => String(size))), listed.piece).toEqual(carry.textSizes.map(String).sort());
      for (const { el } of places) { expect(seen.has(el), `${listed.piece}: ${el.name}`).toBe(false); seen.add(el); }
    }
    expect(new Set(LIST.map((listed) => listed.piece)).size).toBe(LIST.length);
  });

  it.each(LIST.map((listed) => [listed.piece, listed.list, listed] as const))('%s (%s) stands today as the table of this file says: the rows that draw it, how, and whether a row of its own carries a fault', (_piece, _list, listed) => {
    expect(standing(served.register, statusIn(raw), listed)).toEqual(listed.today);
  });

  it('NO PLACE OF THE NINE IS A PLAIN PLATE ON THE PAGE: in every carried file that holds one, composed in its family\'s judged window, every piece told to the painter of a part its places name is laid by a row of the register or drawn by code', () => {
    for (const listed of LIST) {
      const page = platesOf(served.register, listed);
      expect(page.laid, listed.piece).toBeGreaterThan(0);
      expect(page.plates, listed.piece).toEqual([]);
    }
  });

  it('the table says of each piece of the list\'s first part that it is not made, and the layouts\' own note on a piece made since is older than its row: nothing here calls a look finished', () => {
    for (const listed of LIST.filter((one) => one.list === HELD)) expect(listed.today.how.every((how) => how === LOOK || how === PLAIN), listed.piece).toBe(true);
    for (const listed of LIST.filter((one) => one.today.how.includes(OWN) || one.today.how.includes(SEATED))) expect(listed.note.startsWith('STAND-IN'), listed.piece).toBe(true);
  });

  if (process.env.PRINT_NINE !== undefined) {
    it('prints the measure', () => {
      const lines: string[] = [`carried files ${files.length}; judged windows ${judged.map((win) => win.name).join(', ')}`];
      for (const listed of LIST) {
        const places = placed.get(listed.piece) ?? [];
        const now = standing(served.register, statusIn(raw), listed);
        const page = platesOf(served.register, listed);
        const count = (key: (place: Place) => string): string => sorted(places.map(key)).map((k) => `${k} ${places.filter((place) => key(place) === k).length}`).join(', ');
        lines.push([
          listed.piece, listed.list, `by ${now.by.join(' + ')} (${now.by.map(statusIn(raw)).join(', ')})`, now.how.join('; '), now.fault ? 'a row of its own at fault' : 'no row of its own at fault',
          `places ${places.length} in ${new Set(places.map(({ path }) => path)).size} files of ${new Set(places.map(({ screen }) => screen)).size} screens (${sorted(places.map(({ screen }) => screen)).join(', ')})`,
          `by family: ${count(({ family }) => family)}`, `by Text size: ${count(({ size }) => String(size))}`,
          `on the page: ${page.laid} pieces laid, ${page.plates.length} plain plates`,
        ].join(' | '));
      }
      // And the whole kit, for the row's last question: every piece of every part told to the painter in every carried file.
      let laid = 0;
      const plates: string[] = [];
      for (const { path, file } of files) { const page = onThePage(served.register, file, null); laid += page.laid; plates.push(...page.plates.map((plate) => `${path}: ${plate}`)); }
      lines.push(`EVERY PART, every carried file: ${laid} pieces told to the painter, ${plates.length} plain plates in ${new Set(plates.map((plate) => plate.split(': ')[0])).size} files${plates.length > 0 ? `: ${sorted(plates.map((plate) => plate.split(': ')[1]!)).join(', ')}` : ''}`);
      console.log(lines.join('\n'));
    });
  }
});

describe('the measure bites: the same reading on a register changed by hand', () => {
  it('a tick badge whose own row is gone is a plain plate, in its standing and on the page', () => {
    const badge = pieceOf('the square tick badge');
    const own = badge.today.by[0]!;
    const { register, status } = changed((parts) => { delete parts[own]; });
    expect(standing(register, status, badge).how).toEqual([PLATE]);
    expect(platesOf(register, badge).plates.length).toBeGreaterThan(0);
  });

  it('a register with no seat leaves every seat\'s place the plate\'s row alone, the icon and the word one group', () => {
    const { register, status } = changed((parts) => { for (const row of Object.values(parts)) delete row.seat; });
    for (const listed of LIST.filter((one) => one.seat === true)) {
      const now = standing(register, status, listed);
      expect(now.how, listed.piece).toEqual([UNSEATED]);
      expect(now.by, listed.piece).toEqual(listed.today.by.filter((row) => row !== seatOf(served.register)?.part));
    }
  });

  it('a selected row given a picture of the state\'s own stands as made, and the fault of the normal row is no longer its own', () => {
    const row = pieceOf('the selected plate.row');
    const normal = row.today.by[0]!;
    const taken = 'a row made by this test';
    const { register, status } = changed((parts) => {
      const state = (placed.get(row.piece) ?? [])[0]!.el.state!;
      parts[taken] = { ...parts[normal]!, status: 'not approved' };
      parts[normal] = { ...parts[normal]!, states: { ...(parts[normal]!.states ?? {}), [state]: taken } };
    });
    expect(standing(register, status, row)).toEqual({ by: [taken], how: [OWN], fault: false });
  });

  it('a page frame whose two rows are judged anew carries no fault; one whose rails are gone is a plain plate on the page', () => {
    const frame = pieceOf('the page frame\'s two pieces');
    const passed = changed((parts) => { for (const row of frame.today.by) parts[row] = { ...parts[row]!, status: 'passed' }; });
    expect(standing(passed.register, passed.status, frame)).toEqual({ ...frame.today, fault: false });
    const gone = changed((parts) => { delete parts[frame.today.by.at(-1)!]; });
    expect(standing(gone.register, gone.status, frame).how).toContain(PLATE);
    expect(platesOf(gone.register, frame).plates.length).toBeGreaterThan(0);
  });
});
