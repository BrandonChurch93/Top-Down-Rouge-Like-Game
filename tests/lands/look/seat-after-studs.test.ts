// O1651, A MEASURE AND NO CURE (work/OWED.md: "On the iron button the icon's seat stands close after the plate's
// two left studs, crowded on the sideways phone: one row for the look list, no cure ordered"). Asked by the kit's
// builder, whose the seat's words are (his line to me of Dec 10, 2026, 9:54 AM MT: "a test that MEASURES ...
// measure the gap in the four windows from the carried files and the register"), under the lead's pairing of
// 9:50 AM MT. His figures of Dec 5 (about 7 px on the 156 px UPGRADES plate of the sideways phone, about 10 px
// on the iPad, about 20 px on the wide window) were STATED from stills; this file MEASURES them by the game's
// own sums and prints them, by window, plate and plate size.
//
// WHAT IS MEASURED. Every button the carried layouts say has no seat (the note "STAND-IN on `plate`: the icon
// ... has no seat at the plate's left end", found by the note itself, as tests/ui/seat-moments.test.ts finds it)
// is composed in its family's own window as the app composes it. On its plate the painter's own sum lays the
// socket (src/ui/seat.ts `seatIn`, called by src/ui/paint.ts `seatUnder` on the plate's box with HAIR_PX). THE
// STUDS' INNER END is the kit's own word: the register's `face` of the plate's row, its first figure, "px IN from
// the picture's sides to the face's painted ends: the rim's inner line, a stud's inner end" (pipeline/art/
// ui_kit.mjs, KIT 53; held to the pictures by tests/world/kit/ui_kit.faces.test.ts, not by this file), drawn at
// the scale the painter draws the plate's ends at (src/ui/kit-register.ts `lay`). THE GAP is the socket's left
// end less that end, in px of the family's reference window; in pt it is the gap over the family's px per pt.
//
// WHAT IS HELD, and what is not. PICK (mine, by rule 24's guard: no painted look is judged before the look
// sample is approved; the row itself says "no cure ordered"): NO BAR OF "CROWDED" IS LAID HERE. Whether a gap of
// so many px is too close is a look, and the kit's builder's pick is that a red is told and not cured. The
// clauses hold what no eye is needed for: the socket begins after the studs and ends before the face's far end;
// the seat's growth (KIT 41) never brings the socket nearer the studs; every noted button on a plate with a
// face is measured, in every window that carries the note; and the row's own plate is among them. The figures
// are printed for the owner of the look, with two rooms of the kit's own beside each for whoever orders a bar:
// the socket's air to the edge under its rule (the seat's own words), and the room a word keeps from the face's
// end (the plate's `face_air` of its face's height, KIT 53 row (d)).
//
// A NOTED BUTTON UNDER THE FOOT OF ITS LIST (mended Dec 10, 2026, by the keeper of the look sample, on the
// lead's sm55, over the join of the fifth round; READ there). Two carried files of Main (the dark card with the
// banner of another tab, the sideways phone at the two larger Text sizes; carried by the screens' second
// helper's row O2618) hold UPGRADES with its note in a column that scrolls, wholly under the window's foot at
// rest (the files' own words, "P2C-147 (j), as ruled: ... the window's foot stands 10 pt higher and shows
// nothing of it"), and the composer lays nothing for a thing out of its list's sight (src/ui/compose.ts, "a
// thing out of sight is dropped"). This file composed every file at rest alone and called such a button lost:
// the walk was the test's own, stale against a list that scrolls; the note is true of the button and the page
// is as ruled, so no file of the game is named a fault. THE MEND: a noted button not laid at rest in a file
// with a list that scrolls is looked for again with every such list moved to its end (the composer's own
// `scroll`, by each list's own `over`), and is read there as every other is: measured where its plate's row
// says a face (the seat's sum is of the plate's box alone, which a move does not change), counted with the
// plates of no face where it says none (so the two of Main, on `button.disabled`). Which buttons were found so
// is printed; a button found in neither laying is lost and red as before.
//
// THE SEAT'S HEIGHT (the keeper's row O3983). The painter reckons the seat's lengths from the height the plate's
// lines leave it (src/ui/paint.ts: `seatIn(on, of, HAIR_PX, this.tallOf(plate, items))`; src/ui/seat.ts
// `seatTall`), and this file made its sum from the plate's whole height: on a plate that bears two lines or more
// under its seated word it would have measured a seat the game does not paint. THE MEND: the sum is made as the
// painter's, by the tests' one reader of that height (tests/ui/seat-tall.ts `tallOn`); which measured plates are
// reckoned short is printed; and a clause on a MADE plate (no carried file is needed for it) asks that a second
// line under the word moves no socket.
//
// No number of the game is typed: the seat's shares, the plates' faces and sizes, the windows and their px per
// pt are read by name. No file of the kit's or of src is touched by this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compose, type Composed, type Item } from '../../../src/ui/compose';
import { COMMITTED, lay, REGISTER_FILE, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { growOf, HAIR_PX, seatIn, seatOf, type SeatOf } from '../../../src/ui/seat';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { everyElement, layoutsOf, screenFolders, type Held } from '../../ui/fit/walk';
import { tallOn } from '../../ui/seat-tall';

/** The time the walk of every carried file may take, in ms: each file that carries the note is composed once. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** The slack of a sum of floats, in px. A fineness of the test's own. */
const FINE = 1e-6;
/** The row of OWED this file measures, and the plate it names. */
const ROW = 'O1651';
const ROW_PLATE = 'button.iron';

/** The note of a plate whose icon has no seat, the plate and the icon it names (the carried layouts' own words). */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
const holds = (outer: Rect, inner: Rect): boolean => { const x = inner.x + inner.width / 2, y = inner.y + inner.height / 2; return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height; };
const right = (r: Rect): number => r.x + r.width;
/** The seat as the painter lays it (src/ui/paint.ts: `seatIn(on, of, HAIR_PX, this.tallOf(plate, items))`): reckoned from the height the plate's lines leave it, not from its whole height. */
const socketOn = (items: readonly Item[], plate: Item, of: SeatOf): ReturnType<typeof seatIn> => seatIn(plate.rect, of, HAIR_PX, tallOn(items, plate, of));
/** The bands a MADE plate is parted in, one for its word and one for each line under it. A number of the test's own. */
const BANDS = 4;
type Word = Extract<Item, { kind: 'text' }>;
/** A noted button's word as composed, its icon apart: what the made plate's word and lines are made of. */
interface Sample { icon: NonNullable<Word['icon']>; plain: Omit<Word, 'icon'> }

/** The kit's own words of a plate's face, read from the committed register's file (the src reader's row does not carry them). */
interface FaceRow { size: [number, number]; face?: [number, number, number, number]; face_air?: number }
const FACES = (JSON.parse(readFileSync(new URL(`../../../${REGISTER_FILE}`, import.meta.url), 'utf8')) as { parts: Record<string, FaceRow> }).parts;

/** One noted button as measured. Lengths in px of the family's reference window, from the plate's left end where they are places. */
interface Measured {
  family: Family; pxPerPt: number; file: string; text: string; plate: string; wide: number; high: number;
  /** How much the seat grows on this plate (KIT 41), and the scale the plate's ends are drawn at. */
  grow: number; scale: number;
  /** The height the seat is reckoned from on this plate (src/ui/seat.ts `seatTall`, read by tests/ui/seat-tall.ts): the plate's own, less what the lines beyond the first under its word add. */
  tall: number;
  studsEnd: number; socketFrom: number; socketTo: number; faceTo: number;
  /** The socket's left end less the studs' inner end; and the same with the seat not grown. */
  gap: number; gapUngrown: number;
  /** The socket's right end to the edge under its rule (to the rule where the row gives no edge). */
  airToRule: number;
  /** The room a word keeps from the face's end on this plate: `face_air` of the face's height as drawn; null where the row gives none. */
  wordAir: number | null;
}

interface Walk { measured: Measured[]; noted: Map<Family, number>; faceless: Map<string, number>; lost: string[]; moved: string[]; sample: Sample | null }

function walk(): Walk {
  const register: KitRegister = COMMITTED;
  const of = seatOf(register);
  const out: Walk = { measured: [], noted: new Map(), faceless: new Map(), lost: [], moved: [], sample: null };
  if (of === null) return out;
  const ungrown: SeatOf = { ...of, seat: { ...of.seat, across_least: undefined } as SeatOf['seat'] };
  const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
  for (const held of all) {
    const noted: { plate: string; icon: string; text: string }[] = [];
    for (const { el } of everyElement(held.file)) {
      const said = NOTE.exec((el as unknown as { note?: string }).note ?? '');
      if (said === null) continue;
      const bearer = el.icon !== undefined ? el : (el.children ?? []).find((child) => child.icon !== undefined);
      noted.push({ plate: said[1]!, icon: said[2]!, text: (bearer !== undefined ? textOf(bearer) : null) ?? '' });
    }
    if (noted.length === 0) continue;
    const family = held.file.shape as Family;
    const name = `${held.screen}/${held.name}`;
    out.noted.set(family, (out.noted.get(family) ?? 0) + noted.length);
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    const laidWith = (scroll?: Record<string, number>): Composed => compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
      ...(scroll === undefined ? {} : { scroll }),
    });
    const rest = laidWith();
    // The lists that scroll up and down and reach under their window's foot: each moved to its end (the header, A NOTED BUTTON UNDER THE FOOT OF ITS LIST).
    const lists = rest.scrolls.filter((list) => list.axis === undefined && list.place !== true && list.over > 0);
    let far: Item[] | null = null;
    const takenOf = new Map<Item[], Set<number>>();
    // The painter's own rule (src/ui/paint.ts `seatUnder`): the word's plate is the last thing drawn before it that holds its middle.
    const plateIn = (items: Item[], at: number): Exclude<Item, { kind: 'text' }> | null => {
      for (let i = at - 1; i >= 0; i -= 1) { const p = items[i]!; if (p.kind !== 'text' && holds(p.rect, items[at]!.rect)) return p; }
      return null;
    };
    const seek = (items: Item[], one: { plate: string; icon: string; text: string }): number => {
      const taken = takenOf.get(items) ?? new Set<number>();
      takenOf.set(items, taken);
      const at = items.findIndex((item, i) => !taken.has(i) && item.kind === 'text' && item.text === one.text && item.icon?.piece.part === one.icon && plateIn(items, i)?.piece?.part === one.plate);
      if (at >= 0) taken.add(at);
      return at;
    };
    for (const one of noted) {
      let items = rest.items;
      let at = seek(items, one);
      if (at < 0 && lists.length > 0) {
        far ??= laidWith(Object.fromEntries(lists.map((list) => [list.name, list.over]))).items;
        items = far;
        at = seek(items, one);
        if (at >= 0) out.moved.push(`${name}: "${one.text}"`);
      }
      const plate = at < 0 ? null : plateIn(items, at);
      if (at < 0 || plate === null || plate.piece === undefined) { out.lost.push(`${name}: the noted button "${one.text}" (${one.icon} on ${one.plate}) is not among the items`); continue; }
      const row = FACES[one.plate];
      if (row?.face === undefined) { out.faceless.set(one.plate, (out.faceless.get(one.plate) ?? 0) + 1); continue; }
      const on = plate.rect;
      const drawn = lay(register, plate.piece, on);
      if (drawn.kind !== 'slices') { out.lost.push(`${name}: "${one.text}": its plate ${one.plate} is not drawn by its ends (${drawn.kind})`); continue; }
      const seated = items[at]!;
      if (out.sample === null && seated.kind === 'text') { const { icon, ...plain } = seated; if (icon !== undefined) out.sample = { icon, plain }; }
      const tall = tallOn(items, plate, of);
      const laid = socketOn(items, plate, of);
      const bare = socketOn(items, plate, ungrown);
      const studsEnd = drawn.x + row.face[0] * drawn.scale;
      const faceTo = drawn.x + drawn.width * drawn.scale - row.face[2] * drawn.scale;
      const faceHigh = (row.size[1] - row.face[1] - row.face[3]) * drawn.scale;
      out.measured.push({
        family, pxPerPt: ref.pxPerPt, file: name, text: one.text, plate: one.plate, wide: on.width, high: on.height,
        grow: growOf(of.seat, { ...on, height: tall }), scale: drawn.scale, tall,
        studsEnd: studsEnd - on.x, socketFrom: laid.seat.x - on.x, socketTo: right(laid.seat) - on.x, faceTo: faceTo - on.x,
        gap: laid.seat.x - studsEnd, gapUngrown: bare.seat.x - studsEnd,
        airToRule: (laid.edge ?? laid.rule).x - right(laid.seat),
        wordAir: row.face_air !== undefined ? row.face_air * faceHigh : null,
      });
    }
  }
  return out;
}

describe(`${ROW}: the gap between a plate's left studs and the icon's seat, measured in the four windows`, () => {
  /** The walk, made once by the first clause that asks it, inside that clause's own time limit. */
  let made: Walk | null = null;
  const walked = (): Walk => (made ??= walk());
  const fix = (n: number, places = 2): string => n.toFixed(places);

  it('prints the gap by window, plate and plate size (the figures the row owes), and names every window', () => {
    const read = walked();
    expect(seatOf(COMMITTED), 'the committed register holds a seat').not.toBeNull();
    const lines: string[] = [];
    for (const family of FAMILIES) {
      const noted = read.noted.get(family) ?? 0;
      const mine = read.measured.filter((m) => m.family === family);
      if (noted === 0) { lines.push(`${family}: no carried file of this window says a button's icon has no seat: no seat is laid there, nothing to measure`); continue; }
      const groups = new Map<string, Measured[]>();
      for (const m of mine) { const key = `${m.plate} ${fix(m.wide, 1)} x ${fix(m.high, 1)} px`; groups.set(key, [...(groups.get(key) ?? []), m]); }
      lines.push(`${family} (${referenceSize(family).pxPerPt} px per pt): ${noted} noted buttons, ${mine.length} on a plate whose row says a face`);
      for (const [key, group] of [...groups].sort()) {
        const m = group[0]!;
        const texts = [...new Set(group.map((g) => g.text))].sort().join(', ');
        lines.push(`  ${key}, ${group.length} buttons (${texts}): the seat grows ${fix(m.grow, 3)}, the ends drawn at ${fix(m.scale, 3)}; studs end ${fix(m.studsEnd)}, socket ${fix(m.socketFrom)} to ${fix(m.socketTo)}; GAP ${fix(m.gap)} px = ${fix(m.gap / m.pxPerPt)} pt = ${fix(m.gap / m.high, 4)} of the plate's height (not grown it were ${fix(m.gapUngrown)} px); beside it: socket to the rule's edge ${fix(m.airToRule)} px, a word's air from the face's end ${m.wordAir === null ? 'none said' : `${fix(m.wordAir)} px`}`);
      }
    }
    for (const [plate, n] of [...read.faceless].sort()) lines.push(`not measured: ${n} noted buttons on ${plate}, whose row of the register says no face (no studs' end is the kit's word there)`);
    lines.push(`found with their list moved to its end, being under its window's foot at rest (read there as every other): ${read.moved.length === 0 ? 'none' : `${read.moved.length} (${read.moved.join('; ')})`}`);
    const own = read.measured.filter((m) => m.plate === ROW_PLATE);
    const least = own.reduce<Measured | null>((a, m) => (a === null || m.gap / m.pxPerPt < a.gap / a.pxPerPt ? m : a), null);
    if (least !== null) lines.push(`the least on ${ROW_PLATE}, by pt: ${fix(least.gap)} px = ${fix(least.gap / least.pxPerPt)} pt on the ${fix(least.high, 1)} px plate of ${least.family} ("${least.text}", ${least.file})`);
    const short = read.measured.filter((m) => m.tall < m.high - FINE);
    lines.push(`reckoned from less than the plate's height (two lines or more under the seated word; src/ui/seat.ts seatTall): ${short.length === 0 ? 'none' : `${short.length} (${short.map((m) => `${m.file} "${m.text}" ${fix(m.tall, 1)} of ${fix(m.high, 1)} px`).join('; ')})`}`);
    console.log(`${ROW}, MEASURED:\n${lines.join('\n')}`);
    expect(read.lost, 'every noted button is found among the composed items, on a plate drawn by its ends').toEqual([]);
    expect(read.measured.length).toBeGreaterThan(0);
  }, WALK_MS);

  it('measures every noted button on a plate with a face, in every window that carries the note, the row\'s own plate among them', () => {
    const read = walked();
    const noted = [...read.noted.values()].reduce((a, n) => a + n, 0);
    const faceless = [...read.faceless.values()].reduce((a, n) => a + n, 0);
    expect(noted).toBeGreaterThan(0);
    expect(read.measured.length + faceless + read.lost.length).toBe(noted);
    for (const [family, n] of read.noted) if (n > 0) expect(read.measured.some((m) => m.family === family), family).toBe(true);
    expect(read.measured.some((m) => m.plate === ROW_PLATE), ROW_PLATE).toBe(true);
    expect(FACES[ROW_PLATE]?.face, `${ROW_PLATE}: its face in the register`).toBeDefined();
  }, WALK_MS);

  it('the socket begins after the studs\' inner end and ends before the face\'s far end: close, not touching', () => {
    const read = walked();
    const faults: string[] = [];
    for (const m of read.measured) {
      if (!(m.gap > FINE)) faults.push(`${m.file}: "${m.text}" on ${m.plate}: the socket begins ${fix(-m.gap)} px on the studs`);
      if (!(m.socketTo < m.faceTo - FINE)) faults.push(`${m.file}: "${m.text}" on ${m.plate}: the socket ends past the face's far end`);
    }
    expect(faults).toEqual([]);
  }, WALK_MS);

  it('the seat\'s growth (KIT 41) never brings the socket nearer the studs: a grown seat stands further from them than the same seat not grown', () => {
    const read = walked();
    const faults: string[] = [];
    let grown = 0;
    for (const m of read.measured) {
      if (m.grow > 1 + FINE) { grown += 1; if (!(m.gap > m.gapUngrown + FINE)) faults.push(`${m.file}: "${m.text}": grown ${fix(m.grow, 3)}, the gap ${fix(m.gap)} px, not grown ${fix(m.gapUngrown)} px`); }
      else if (Math.abs(m.gap - m.gapUngrown) > FINE) faults.push(`${m.file}: "${m.text}": not grown, and the gap differs from the bare seat's`);
    }
    console.log(`${ROW}: ${grown} of ${read.measured.length} measured seats grow`);
    expect(faults).toEqual([]);
  }, WALK_MS);

  it('reckons a seat from the height its plate\'s lines leave it, as the painter does: on a MADE plate a second line under the word moves no socket', () => {
    const read = walked();
    const of = seatOf(COMMITTED);
    const part = of?.seat.icons[0];
    const first = read.measured[0];
    const sample = read.sample;
    if (of === null || part === undefined || first === undefined || sample === null) throw new Error(`${ROW}: no seat, no icon of the seat or no noted button measured: nothing to make the plate of`);
    // The made plate: as wide as the first measured, and so high that its seat does not grow (a grown seat's lengths are the width's: no height moves them).
    const wide = first.wide;
    const high = of.seat.across_least === undefined ? first.high : Math.max(first.high, (of.seat.across_least * wide) / of.seat.across);
    const band = high / BANDS;
    const box = (y: number, height: number): Rect => ({ x: 0, y, width: wide, height });
    const plate = (height: number): Item => ({ kind: 'rect', rect: box(0, height), fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1 });
    const word: Item = { ...sample.plain, rect: box(0, band), icon: { ...sample.icon, side: 'left', piece: { ...sample.icon.piece, part } } };
    const line = (n: number): Item => ({ ...sample.plain, rect: box(n * band, band) });
    // One line under the word on the plate as high as made; two on the same plate grown by the second line's band.
    const one = plate(high);
    const two = plate(high + band);
    const withOne: Item[] = [one, word, line(1)];
    const withTwo: Item[] = [two, word, line(1), line(2)];
    expect(growOf(of.seat, two.rect), 'the made plate is one whose seat does not grow').toBe(1);
    expect(tallOn(withTwo, two, of), 'the second line under the word is left out of the height the seat is reckoned from').toBeLessThan(two.rect.height);
    const a = socketOn(withOne, one, of).seat;
    const b = socketOn(withTwo, two, of).seat;
    console.log(`${ROW}, a MADE plate ${fix(wide, 1)} px wide: one line under the word on ${fix(high, 1)} px, the socket from ${fix(a.x)} px, ${fix(a.width)} px wide; two lines on ${fix(high + band, 1)} px, from ${fix(b.x)} px, ${fix(b.width)} px wide`);
    expect(Math.max(Math.abs(b.x - a.x), Math.abs(b.width - a.width)), 'the socket of the plate with a second line under its word is that of the same plate without it').toBeLessThan(FINE);
  }, WALK_MS);
});
