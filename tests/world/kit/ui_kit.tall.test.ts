// KIT 47: THE TWO-LINE WARNING PLATE, the row `banner.danger.tall`, and THE ROOMS of both warning plates (`words`).
//
// The lead's order of Dec 5, 2026, 7:55 PM MT: "a taller plate of the same family for each of the two files, made
// by the kits own composer from the KEPT plates pieces (corners, studs, edges, the red field), no new painting if
// the pieces allow it ...; its record names the rooms: the names room for TWO lines at the names full size, and the
// kind words room wide enough for the longest kind word of the data at the size BOSS has today, the hairlines moved
// out to it." And of 8:05 PM MT: "the record names for both plates the names room, the kind words room and the four
// studs boxes." The shape of the record is the third screens helper's, who reads it (his mails of 8:00 and 8:12 PM
// MT): `words: { lines, name: [left, top, right, bottom], kind: [left, top, right, bottom], studs: [[x, y, w, h] x 4],
// taller: "<the taller plate's row>" (on banner.danger alone) }`, px of the row's own picture, the rooms as px IN
// from its four sides; "the tall plate's name room must be at least two lines high in every window".
//
// Held here: the row and who waits for it; that the taller picture is the kept plate's own px (its head down to the
// upper studs' foot and its foot from the lower studs' head as they stand, and every row between a row of the kept
// plate); the words' shape; that each stud's box lies on a stud of the picture and the name's room stands half a
// stud clear of it; that the kind word's room lies under the name's; and that in every carried layout of the
// warning, at the scale the one-line plate is drawn at, a name on two lines has a room as high as its lines at the
// name's full size, and the name's lines and the kind word's line, each centred on its room's middle as the reader
// lays a word, lie inside the picture and one over the other.
// What a WORD's WIDTH needs (the longest kind word of the data in the kind's room) needs the face: it is held by
// `python3 assets-src/ui-kit/tall/make.py --check`, which is in the kit's list of checks before every hand-in.
// No size of the game is typed here: the rooms are read from the register, the lines from the carried layouts.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAID_BY_CODE, LAYOUTS, ROOT, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Box = [number, number, number, number];
type Words = { lines: number; name: Box; kind: Box; studs: Box[]; taller?: string };
type Row = { file: string; kind: string; size: [number, number]; caps?: [number, number]; status?: string; hold?: string; awaited_by?: string[]; asked_by?: string[]; from?: string; bound?: string; words?: Words };
type Img = { width: number; height: number; data: Uint8Array };
type Element = { name?: string; part?: string; box: Box; size?: number; lines?: number };

/** The one-line plate of the warning, a row of the record; and the taller plate made of its px. */
const OF = 'banner.danger';
const ROW = 'banner.danger.tall';
const STATUS = 'not approved';
/** The screen whose carried layouts lay the warning, and its elements by their names in those layouts. */
const SCREEN = 'boss_warning';
const PLATE = 'boss warning banner';
const NAME = 'boss name in capitals';
const KIND = 'boss kind';
/** The words of a row's `words`, as the screens' reader takes them (src/ui/kit-register.ts). */
const WORDS = ['lines', 'name', 'kind', 'studs', 'taller'];
const SIDES = 4;
const STUDS = 4;
/** RGBA: four bytes a px. */
const BYTES = 4;
/** A room holds a line that is as high as it to a rounding of the layout's half units. */
const ROUNDING = 1e-6;

const made = build(ROOT) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = made.register.parts;
const picture = (name: string): Img => decodePng(Buffer.from(made.files.get(parts[name]!.file)!), parts[name]!.file) as Img;
const rowOf = (img: Img, y: number): string => Buffer.from(img.data.subarray(y * img.width * BYTES, (y + 1) * img.width * BYTES)).toString('latin1');
/** The luminance of a px, 0 to 255 (Rec. 709 weights: a name of the standard, no number of the game). */
const lum = (img: Img, x: number, y: number): number => {
  const i = (y * img.width + x) * BYTES;
  return 0.2126 * img.data[i]! + 0.7152 * img.data[i + 1]! + 0.0722 * img.data[i + 2]!;
};
/** The carried layouts of the warning: every file, every window's family, every Text size. */
const layouts = (): { file: string; elements: Element[] }[] => {
  const dir = join(ROOT, LAYOUTS, SCREEN);
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((file) => ({ file, elements: (JSON.parse(readFileSync(join(dir, file), 'utf8')) as { elements: Element[] }).elements }));
};
const one = (elements: Element[], name: string, file: string): Element => {
  const found = elements.filter((e) => e.name === name);
  expect(found.length, `${file}: elements named ${name}`).toBe(1);
  return found[0]!;
};

describe('the two-line warning plate, the kept plate made taller of its own px, and the rooms of both plates', { timeout: READS_MS }, () => {
  it('builds with no fault; the row is a plate of the kept plate\'s take, its caps and its width, taller, a working picture the warning\'s screen waits for, held through a ride', () => {
    expect(made.faults).toEqual([]);
    const row = parts[ROW]!;
    const of = parts[OF]!;
    expect(row, ROW).toBeDefined();
    expect(row.kind).toBe('plate');
    expect(row.kind).toBe(of.kind);
    expect(row.caps).toEqual(of.caps);
    expect(row.size[0]).toBe(of.size[0]);
    expect(row.size[1]).toBeGreaterThan(of.size[1]);
    expect(row.status).toBe(STATUS);
    expect(row.hold).toBe('run');
    expect(typeof row.bound).toBe('string');
    expect(row.from).toBe(of.from);
    // Who waits for it: the screen whose painter lays it where a name takes two lines, a screen that asks the one-line plate.
    const laid = (LAID_BY_CODE as Record<string, { screens: string[] }>)[ROW]!;
    expect(laid, `LAID_BY_CODE: ${ROW}`).toBeDefined();
    expect(laid.screens).toEqual([SCREEN]);
    expect(of.asked_by).toContain(SCREEN);
    expect(row.asked_by ?? []).toEqual([]);
    expect(row.awaited_by).toEqual([SCREEN]);
  });

  it('is the kept plate\'s own px: its head and its foot as they stand, and every row between them a row of the kept plate', () => {
    const kept = picture(OF);
    const tall = picture(ROW);
    expect([tall.width, tall.height]).toEqual(parts[ROW]!.size);
    expect(tall.width).toBe(kept.width);
    const more = tall.height - kept.height;
    expect(more).toBeGreaterThan(0);
    const studs = parts[OF]!.words!.studs;
    const head = Math.max(...studs.filter((b) => b[1] + b[3] / 2 < kept.height / 2).map((b) => b[1] + b[3]));
    const foot = Math.min(...studs.filter((b) => b[1] + b[3] / 2 > kept.height / 2).map((b) => b[1]));
    expect(head).toBeGreaterThan(0);
    expect(foot).toBeGreaterThan(head);
    for (let y = 0; y < head; y++) expect(rowOf(tall, y) === rowOf(kept, y), `row ${y} of the head`).toBe(true);
    for (let y = foot; y < kept.height; y++) expect(rowOf(tall, y + more) === rowOf(kept, y), `row ${y} of the foot`).toBe(true);
    const rows = new Set(Array.from({ length: kept.height }, (_, y) => rowOf(kept, y)));
    let strange = 0;
    for (let y = 0; y < tall.height; y++) if (!rows.has(rowOf(tall, y))) strange++;
    expect(strange, 'rows of the taller picture that are no row of the kept plate').toBe(0);
  });

  it('names the rooms of both plates in the shape the screens\' reader takes: the lines, the name\'s room, the kind word\'s room, the four studs, and on the one-line plate its taller plate', () => {
    for (const name of [OF, ROW]) {
      const row = parts[name]!;
      const words = row.words!;
      expect(words, `${name}: words`).toBeDefined();
      for (const word of Object.keys(words)) expect(WORDS, `${name}: the word ${word}`).toContain(word);
      expect(Number.isInteger(words.lines) && words.lines >= 1, `${name}: lines`).toBe(true);
      for (const room of [words.name, words.kind]) {
        expect(room.length).toBe(SIDES);
        for (const n of room) expect(typeof n === 'number' && Number.isFinite(n) && n >= 0, `${name}: ${JSON.stringify(room)}`).toBe(true);
        // A room is px in from the four sides: something is left of the picture each way.
        expect(room[0] + room[2]).toBeLessThan(row.size[0]);
        expect(room[1] + room[3]).toBeLessThan(row.size[1]);
      }
      expect(words.studs.length).toBe(STUDS);
      for (const b of words.studs) {
        expect(b.length).toBe(SIDES);
        for (const n of b) expect(Number.isInteger(n) && n >= 0, `${name}: ${JSON.stringify(b)}`).toBe(true);
        expect(b[2]).toBeGreaterThan(0);
        expect(b[3]).toBeGreaterThan(0);
        expect(b[0] + b[2]).toBeLessThanOrEqual(row.size[0]);
        expect(b[1] + b[3]).toBeLessThanOrEqual(row.size[1]);
      }
    }
    const kept = parts[OF]!.words!;
    const tall = parts[ROW]!.words!;
    expect(kept.taller).toBe(ROW);
    expect(tall.taller).toBeUndefined();
    expect(tall.lines).toBeGreaterThan(kept.lines);
    // ONE room for the name and one for the kind word across both plates: the same sides, the same head.
    expect([tall.name[0], tall.name[1], tall.name[2]]).toEqual([kept.name[0], kept.name[1], kept.name[2]]);
    expect([tall.kind[0], tall.kind[2]]).toEqual([kept.kind[0], kept.kind[2]]);
    // The taller plate's studs are the kept plate's: the upper two where they stand, the lower two lower by the rows laid in.
    const more = parts[ROW]!.size[1] - parts[OF]!.size[1];
    expect(tall.studs).toEqual(kept.studs.map((b) => (b[1] + b[3] / 2 < parts[OF]!.size[1] / 2 ? b : [b[0], b[1] + more, b[2], b[3]])));
  });

  it('lays each stud\'s box on a stud of its picture, the name\'s room half a stud clear of it, and the kind word\'s room under the name\'s and between the studs', () => {
    for (const name of [OF, ROW]) {
      const row = parts[name]!;
      const words = row.words!;
      const img = picture(name);
      const [wide, high] = row.size;
      // The field's light: the px at the middle of the name's room. A stud is gold on it: far lighter at its own middle.
      const field = lum(img, Math.round((words.name[0] + wide - words.name[2]) / 2), Math.round((words.name[1] + high - words.name[3]) / 2));
      const corners = new Set<string>();
      for (const b of words.studs) {
        const [mx, my] = [b[0] + b[2] / 2, b[1] + b[3] / 2];
        expect(lum(img, Math.floor(mx), Math.floor(my)), `${name}: the stud ${JSON.stringify(b)} against the field's ${field.toFixed(1)}`).toBeGreaterThan(2 * field);
        corners.add(`${mx < wide / 2 ? 'left' : 'right'} ${my < high / 2 ? 'upper' : 'lower'}`);
        // The name's room: half a stud clear of the stud's far edge, on the stud's side.
        if (mx < wide / 2) expect(words.name[0], `${name}: the name's left side`).toBeGreaterThanOrEqual(b[0] + b[2] + b[2] / 2);
        else expect(wide - words.name[2], `${name}: the name's right side`).toBeLessThanOrEqual(b[0] - b[2] / 2);
        // The kind word's room: between the studs, clear of each.
        if (mx < wide / 2) expect(words.kind[0]).toBeGreaterThan(b[0] + b[2]);
        else expect(wide - words.kind[2]).toBeLessThan(b[0]);
      }
      expect(corners.size, `${name}: a stud in each corner`).toBe(STUDS);
      // The kind word's room lies under the name's: it begins where the name's ends, or lower.
      expect(words.kind[1]).toBeGreaterThanOrEqual(high - words.name[3]);
    }
  });

  // CHANGED WITH THE PIECE, said in its commit: the red test asked the kind word's room as high as the kind word's
  // line on BOTH plates, and every name's room as high as its lines. MEASURED by tall/make.py on the iPad's
  // layouts: the one-line plate's kind room is 28.6 units high for a line of 31.5, and no room of that plate can
  // be as high as both lines in every window (the iPad's two lines are 136.8 px of the picture and its head 9).
  // The helper's reader does not ask it (his mail of Dec 5, 2026, 8:12 PM MT: "a word on ONE line is judged by its
  // WIDTH only and centred on its room's middle; a line box taller than its room neither shrinks nor fails ...
  // Only a word on TWO lines is also fitted to height"). So what is held is what his laying needs: a name on two
  // lines has a room as high as its lines; and the lines of the name and the line of the kind word, each centred
  // on its room's middle, lie inside the picture, the name's over the kind word's.
  it('holds a two-line name at its full size in its room, and lays the name\'s lines and the kind word\'s line, each centred on its room, inside the picture and one over the other, in every carried layout of the warning at the scale the one-line plate is drawn at', () => {
    const files = layouts();
    expect(files.length).toBeGreaterThan(0);
    let judged = 0;
    for (const { file, elements } of files) {
      const plate = one(elements, PLATE, file);
      expect(plate.part, `${file}: the banner's part`).toBe(OF);
      const name = one(elements, NAME, file);
      const kind = one(elements, KIND, file);
      expect(name.lines, `${file}: the name's lines`).toBeGreaterThanOrEqual(1);
      // Units of the layout to a px of the picture: the plate's box is as high as the one-line plate's picture.
      const s = plate.box[3] / parts[OF]!.size[1];
      const line = name.box[3] / name.lines!;
      const kindLine = kind.box[3];
      for (const row of [OF, ROW]) {
        const words = parts[row]!.words!;
        const high = parts[row]!.size[1];
        const nameRoom = (high - words.name[1] - words.name[3]) * s;
        if (words.lines > 1) expect(nameRoom + ROUNDING, `${file}: ${row}: the name's room ${nameRoom} for ${words.lines} lines of ${line}`).toBeGreaterThanOrEqual(words.lines * line);
        const nameMid = ((words.name[1] + high - words.name[3]) / 2) * s;
        const kindMid = ((words.kind[1] + high - words.kind[3]) / 2) * s;
        const lines = words.lines * line;
        expect(nameMid - lines / 2, `${file}: ${row}: the head of the name's lines`).toBeGreaterThanOrEqual(-ROUNDING);
        expect(nameMid + lines / 2, `${file}: ${row}: the end of the name's lines against the head of the kind word's line`).toBeLessThanOrEqual(kindMid - kindLine / 2 + ROUNDING);
        expect(kindMid + kindLine / 2, `${file}: ${row}: the end of the kind word's line against the picture's foot`).toBeLessThanOrEqual(high * s + ROUNDING);
        judged++;
      }
    }
    expect(judged).toBe(2 * files.length);
  });
});
