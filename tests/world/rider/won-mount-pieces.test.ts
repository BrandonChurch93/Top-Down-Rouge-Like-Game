// THE TWO REVEAL TAKES OF MOUNT WON, LAND 1, AND THE PIECE OF THE PAINTING EACH WINDOW IS GIVEN, HELD IN A RECORD (the
// lead's knp10 (1) of Dec 12, 2026, 10:11 PM MT: "ONE second take on this word: the same model, the same words, with
// the plate made by script that marks where and how large the figure stands ... Lay it in the four windows beside the
// first on one sheet. NO THIRD TAKE before Brandon or I have spoken. It is bound nowhere and cut into no pack"; Q2:
// "one painting, a piece cut for each window, held in a record, as the Titles painting is cut. The record names each
// windows box by its numbers, and one test holds that the figures box lies whole inside the room in all four windows";
// the mapper's row O1727).
// WRITTEN RED FIRST: on the tree before the second take every clause here fails, since neither the record, its words,
// the second take nor the script stand. The script is `assets-src/rider/won-mount/pieces.py`; its record
// `pieces.json`; its words `pieces-sheet.json`; the sheet lies in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (two working takes, not approved, bound nowhere, in no pack); each take is
// the file the record names, byte for byte, of one size, with its words and every picture passed in by their bytes;
// the second take is of the first's model and shape, is given the first's pictures in their order and the script's
// plate last; neither take nor the plate is named by the kit's register or the menus' pack; each take's figure's box
// is the one its words file names and lies in the take; in each of the four windows the painting's place and the
// mount's room are the layout's boxes in the window's pixels; the piece the record gives a window is the script's
// rule said again here, and where the rule has no piece the record says so; every piece has its place's shape and
// lies in the take; THE FIGURE'S BOX OF THE SECOND TAKE LIES WHOLE INSIDE THE ROOM IN ALL FOUR WINDOWS, no window
// drawing its piece up more than the Title's own painting is drawn up; the sheet is the file the record names, under
// the proofs' most bytes; the script removes no file and names no model.
// SINCE THE THIRD TAKE (the lead's knp11 (3)): the clause of the figure whole in the room is a plain test and reads
// land.json, the record of the land alone with the mount the game lays; tests/world/rider/won-mount-land.test.ts holds
// the rest of that record.
// WHAT IS NOT HELD: that the figure's box is the figure's (it is a pick read by eye on the take, drawn on the sheet
// for an eye to check); how either take reads, and that the second is the mount he has just ridden (an eye's, on the
// sheet); that the game lays a painting (it lays none); that the first take fits (the record says where it does not).
// No number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and a handful of pictures are hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/won-mount';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
const TAKES = 'assets-src/rider/original/';
const WORDS_AT = 'assets-src/rider/prompts/';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The heads of the elements the layouts name: the mount's room and the painting owed. */
const ART = 'mount art ';
const OWED = 'PLACEHOLDER reveal painting owed';
/** The model the lead forbids. */
const NEVER = 'seedream_5';
/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** The takes the lead allows before Brandon or he has spoken: the first and ONE second. */
const TAKES_ALLOWED = ['first', 'second'];
/** A PNG's own head: where its width and its height lie (the file format's, none of the game's). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
/** How near two measures stand when they are one: the record's digits; a thousandth of a pixel of a window where a
 *  box is said to lie in another. */
const DIGITS = 3;
const NEAR_PX = 0.001;
/** The halving of a box to its middle. */
const HALF = 2;

type Box = [number, number, number, number];
interface El { name: string; box?: Box; children?: El[] }
interface Layout { elements: El[] }
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Shown { by: string; cutPx: Box; drawnPx: Box; scale: number; figurePx: Box; timesTheRoomsFit: number; shareOfFigureInRoom: number }
interface Window {
  layout: string; windowPx: [number, number]; pxPerPt: number; placePx: Box; roomPx: Box;
  mostDrawnUp: number; coverScale: number; fits: boolean; shown: Shown;
}
interface Take {
  file: string; sha256: string; px: [number, number]; model: string; aspect: string; made: string;
  words: string; wordsSha256: string; passedIn: { file: string; sha256: string }[];
  figure: { boxPx: Box };
  fitsAllFour: boolean; windows: Record<string, Window>;
}
interface Record_ {
  row: string; status: string; takesMade: number; bound: string; pack: string;
  mount: { id: string; land: string };
  plate: { file: string; sha256: string; figureBoxPx: Box };
  takes: Record<string, Take>;
  sheet: { file: string; bytes: number; sha256: string };
}
interface Words { title: string; file: string; says: string; faults: string; figureBoxPx: Box }
interface PlateRecord { plate: { file: string; sha256: string }; windows: Record<string, { mostDrawnUp: number; placePx: Box; roomPx: Box }> }
interface FirstRecord { take: { file: string; sha256: string } }
/** The third take's record (land.json, by land.py): the land alone, the mount the game lays in each window's room. */
interface Land { fitsAllFour: boolean; windows: Record<string, { roomPx: Box; mountPx: Box; mostDrawnUp: number; coverScale: number; fits: boolean; piece: { scale: number } | null }> }

const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const record = (): Record_ => json<Record_>(`${AT}/pieces.json`);
const shapes = (): Rules['shapes'] => json<Rules>('src/data/ui/rules.json').shapes;
const scaled = (box: Box, by: number): Box => box.map((v) => v * by) as Box;
const within = (inner: Box, outer: Box, by: number): boolean =>
  inner[0] >= outer[0] - by && inner[1] >= outer[1] - by && inner[0] + inner[2] <= outer[0] + outer[2] + by && inner[1] + inner[3] <= outer[1] + outer[3] + by;
const stem = (rel: string): string => (rel.split('/').pop() ?? '').replace(/\.[a-z]+$/, '');
const each = (r: Record_): [string, string, Window, Take][] =>
  Object.entries(r.takes).flatMap(([name, t]) => Object.entries(t.windows).map(([fam, w]): [string, string, Window, Take] => [name, fam, w, t]));

/** The piece of the painting a window is given, by the script's own rule (plate.py `piece_of`) said again: the figure
 *  as large as its room holds and no more drawn up than `most`, the piece of the place's shape, in the painting, the
 *  figure whole in the room and its middle as near the room's middle as the painting allows. Nothing where no such
 *  piece is. */
function pieceOf(fig: Box, size: [number, number], place: Box, room: Box, most: number): { scale: number; cut: Box; figure: Box } | null {
  const [fx, fy, fw, fh] = fig;
  const [pw, ph] = [place[2], place[3]];
  const [rx, ry, rw, rh] = [room[0] - place[0], room[1] - place[1], room[2], room[3]];
  const s = Math.min(most, rw / fw, rh / fh);
  if (s < Math.max(pw / size[0], ph / size[1]) - NEAR_PX) return null;
  const lo = [Math.max(0, fx + fw - (rx + rw) / s), Math.max(0, fy + fh - (ry + rh) / s)];
  const hi = [Math.min(size[0] - pw / s, fx - rx / s), Math.min(size[1] - ph / s, fy - ry / s)];
  if (lo[0] > hi[0] + NEAR_PX || lo[1] > hi[1] + NEAR_PX) return null;
  const want = [fx + fw / HALF - (rx + rw / HALF) / s, fy + fh / HALF - (ry + rh / HALF) / s];
  const at = want.map((w, i) => Math.min(Math.max(w, lo[i]), Math.max(lo[i], hi[i])));
  return { scale: s, cut: [at[0], at[1], pw / s, ph / s], figure: [place[0] + (fx - at[0]) * s, place[1] + (fy - at[1]) * s, fw * s, fh * s] };
}

describe('the two reveal takes of Mount won, land 1, and the piece of the painting each window is given, by its numbers', () => {
  it('the record says what it is: the two takes the lead allows, working pictures, not approved, bound nowhere and cut into no pack', () => {
    expect(has(`${AT}/pieces.json`), 'the record stands').toBe(true);
    const r = record();
    expect(r.row).toBe('O1727');
    expect(r.status).toMatch(/working/i);
    expect(r.status).toMatch(/not approved/i);
    expect(r.status).toMatch(/no third/i);
    expect(Object.keys(r.takes)).toEqual(TAKES_ALLOWED);
    expect(r.takesMade).toBe(TAKES_ALLOWED.length);
    expect(r.bound).toMatch(/nowhere/i);
    expect(r.pack).toMatch(/none/i);
  });

  it('each take is the file the record names, byte for byte, kept whole among the takes, and the two are of one size', () => {
    const r = record();
    for (const [name, t] of Object.entries(r.takes)) {
      expect(t.file.startsWith(TAKES), name).toBe(true);
      expect(has(t.file), name).toBe(true);
      expect(sha(t.file), name).toBe(t.sha256);
      const bytes = read(t.file);
      expect([bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)], name).toEqual(t.px);
    }
    expect(r.takes.second.px).toEqual(r.takes.first.px);
    expect(r.takes.second.file).not.toBe(r.takes.first.file);
    expect(r.takes.second.sha256).not.toBe(r.takes.first.sha256);
    expect(r.takes.first.file).toBe(json<FirstRecord>(`${AT}/reveal.json`).take.file);
    expect(r.takes.first.sha256).toBe(json<FirstRecord>(`${AT}/reveal.json`).take.sha256);
  });

  it('each take\'s words are the file the record names, byte for byte, and every picture passed in is named with its bytes', () => {
    const r = record();
    for (const [name, t] of Object.entries(r.takes)) {
      expect(t.words.startsWith(WORDS_AT), name).toBe(true);
      expect(sha(t.words), name).toBe(t.wordsSha256);
      expect(t.passedIn.length, name).toBeGreaterThan(0);
      for (const p of t.passedIn) expect(sha(p.file), `${name} ${p.file}`).toBe(p.sha256);
      expect(t.made.length, name).toBeGreaterThan(0);
    }
    expect(r.takes.second.words).not.toBe(r.takes.first.words);
  });

  it('the second take is of the first\'s model and shape, named, and is given the first\'s pictures in their order and the script\'s plate last', () => {
    const r = record();
    const [first, second] = [r.takes.first, r.takes.second];
    expect(second.model.length).toBeGreaterThan(0);
    expect(second.model).not.toMatch(/default/i);
    expect(second.model).not.toBe(NEVER);
    expect(second.model).toBe(first.model);
    expect(second.aspect).toBe(first.aspect);
    expect(second.passedIn.slice(0, first.passedIn.length)).toEqual(first.passedIn);
    expect(second.passedIn).toHaveLength(first.passedIn.length + 1);
    const plate = json<PlateRecord>(`${AT}/plate.json`).plate;
    const last = second.passedIn[second.passedIn.length - 1];
    expect(last.file).toBe(`${AT}/${plate.file}`);
    expect(last.sha256).toBe(plate.sha256);
    expect(r.plate.file).toBe(plate.file);
    expect(r.plate.sha256).toBe(plate.sha256);
  });

  it('neither take nor the plate is bound: the kit\'s register and the menus\' pack name none of them', () => {
    const r = record();
    const register = read(`${KIT}/register.json`).toString('utf8');
    const pack = read(`${PACK}/pack.json`).toString('utf8');
    for (const rel of [r.takes.first.file, r.takes.second.file]) {
      const name = stem(rel);
      expect(name.length, rel).toBeGreaterThan(0);
      expect(register.includes(name), rel).toBe(false);
      expect(pack.includes(name), rel).toBe(false);
    }
    // the plate's own name is a plain word the kit uses of other things: it is looked for by its folder
    expect(r.plate.file.length).toBeGreaterThan(0);
    expect(register.includes(AT)).toBe(false);
    expect(pack.includes(AT)).toBe(false);
  });

  it('each take\'s figure\'s box is the one its words file names and lies in the take', () => {
    const r = record();
    expect(r.takes.first.figure.boxPx).toEqual(json<Words>(`${AT}/reveal-sheet.json`).figureBoxPx);
    expect(r.takes.second.figure.boxPx).toEqual(json<Words>(`${AT}/pieces-sheet.json`).figureBoxPx);
    for (const [name, t] of Object.entries(r.takes)) {
      expect(t.figure.boxPx.every((v) => Number.isInteger(v) && v >= 0), name).toBe(true);
      expect(t.figure.boxPx[2], name).toBeGreaterThan(0);
      expect(t.figure.boxPx[3], name).toBeGreaterThan(0);
      expect(within(t.figure.boxPx, [0, 0, t.px[0], t.px[1]], 0), name).toBe(true);
    }
  });

  it('in each of the four windows the painting\'s place and the mount\'s room are the layout\'s boxes in the window\'s pixels', () => {
    const r = record();
    const families = Object.keys(shapes()).sort();
    for (const [name, t] of Object.entries(r.takes)) expect(Object.keys(t.windows).sort(), name).toEqual(families);
    for (const [name, fam, w] of each(r)) {
      const by = shapes()[fam].px_per_pt;
      const els = flat(json<Layout>(w.layout).elements);
      const owed = els.find((el) => el.name.startsWith(OWED));
      const art = els.find((el) => el.name === ART + r.mount.id);
      expect(w.layout.endsWith(`_${fam}.json`), `${name} ${fam}`).toBe(true);
      expect(w.pxPerPt, `${name} ${fam}`).toBe(by);
      expect(w.windowPx, `${name} ${fam}`).toEqual(shapes()[fam].pt.map((v) => v * by));
      expect(w.placePx, `${name} ${fam}`).toEqual(scaled(owed!.box!, by));
      expect(w.roomPx, `${name} ${fam}`).toEqual(scaled(art!.box!, by));
    }
  });

  it('no window may draw a piece up more than the Title\'s own painting is drawn up in that family, as the plate\'s record holds it', () => {
    const r = record();
    const plate = json<PlateRecord>(`${AT}/plate.json`).windows;
    for (const [name, fam, w] of each(r)) {
      expect(w.mostDrawnUp, `${name} ${fam}`).toBeCloseTo(plate[fam].mostDrawnUp, DIGITS);
      expect(w.coverScale, `${name} ${fam}`).toBeCloseTo(Math.max(w.placePx[2] / r.takes[name].px[0], w.placePx[3] / r.takes[name].px[1]), DIGITS);
    }
  });

  it('the piece the record gives a window is the script\'s rule said again here, and where the rule has no piece the record says so', () => {
    const r = record();
    for (const [name, fam, w, t] of each(r)) {
      const p = pieceOf(t.figure.boxPx, t.px, w.placePx, w.roomPx, w.mostDrawnUp);
      expect(w.fits, `${name} ${fam}`).toBe(p !== null);
      if (p === null) {
        expect(w.shown.by, `${name} ${fam}`).toMatch(/cut_for/);
        continue;
      }
      expect(w.shown.by, `${name} ${fam}`).toMatch(/piece_of/);
      expect(w.shown.scale, `${name} ${fam}`).toBeCloseTo(p.scale, DIGITS);
      p.cut.forEach((v, i) => expect(w.shown.cutPx[i], `${name} ${fam} cut ${i}`).toBeCloseTo(v, DIGITS));
      p.figure.forEach((v, i) => expect(w.shown.figurePx[i], `${name} ${fam} figure ${i}`).toBeCloseTo(v, DIGITS));
    }
    for (const [name, t] of Object.entries(r.takes)) expect(t.fitsAllFour, name).toBe(Object.values(t.windows).every((w) => w.fits));
  });

  it('every piece shown has its place\'s shape, lies in the take and is drawn over the whole place, the figure where the piece and its scale put it', () => {
    const r = record();
    for (const [name, fam, w, t] of each(r)) {
      const s = w.shown;
      expect(s.drawnPx, `${name} ${fam}`).toEqual(w.placePx);
      expect(s.cutPx[2] * s.scale, `${name} ${fam}`).toBeCloseTo(w.placePx[2], DIGITS);
      expect(s.cutPx[3] * s.scale, `${name} ${fam}`).toBeCloseTo(w.placePx[3], DIGITS);
      expect(within(s.cutPx, [0, 0, t.px[0], t.px[1]], NEAR_PX), `${name} ${fam}`).toBe(true);
      const [fx, fy, fw, fh] = t.figure.boxPx;
      const drawn: Box = [s.drawnPx[0] + (fx - s.cutPx[0]) * s.scale, s.drawnPx[1] + (fy - s.cutPx[1]) * s.scale, fw * s.scale, fh * s.scale];
      drawn.forEach((v, i) => expect(s.figurePx[i], `${name} ${fam} ${i}`).toBeCloseTo(v, DIGITS));
      expect(s.timesTheRoomsFit, `${name} ${fam}`).toBeCloseTo(s.scale / Math.min(w.roomPx[2] / fw, w.roomPx[3] / fh), DIGITS);
    }
  });

  // WAS WANTED AND NOT SO (row O1727; the lead's Q2 of knp10: "one test holds that the figures box lies whole inside the
  // room in all four windows"): the second take's figure came near twice as wide as its plate asked and no window had a
  // piece that held it whole. TURNED TO A PLAIN TEST on the lead's knp11 (3) of Dec 12, 2026, 11:41 PM MT: "The clause
  // ... is turned from it.fails to a plain test in the head that lays the piece, and its row of the skips list goes out
  // there." The third take is THE LAND ALONE and the figure is the mount the game lays, the kit's cut of the approved
  // picture: "its box lies whole in the room by the record and not by the paint". The record is land.json, by land.py;
  // the two painted takes' record above stays as it was written and says of each window where its figure did not fit.
  it('the figure\'s box lies whole inside the room in all four windows over the third take, the land alone: the mount the game lays, no piece of the painting drawn up more than the Title\'s painting (O1727; the lead\'s knp11 (3))', () => {
    expect(has(`${AT}/land.json`), 'the third take\'s record stands').toBe(true);
    const land = json<Land>(`${AT}/land.json`);
    const families = Object.keys(shapes()).sort();
    expect(Object.keys(land.windows).sort()).toEqual(families);
    for (const [fam, w] of Object.entries(land.windows)) {
      // the room is the layout's own, as the painted takes' record names it for this window
      expect(w.roomPx, fam).toEqual(record().takes.second.windows[fam].roomPx);
      expect(w.fits, fam).toBe(true);
      expect(w.mountPx[2], fam).toBeGreaterThan(0);
      expect(w.mountPx[3], fam).toBeGreaterThan(0);
      expect(within(w.mountPx, w.roomPx, NEAR_PX), fam).toBe(true);
      expect(w.piece, fam).not.toBeNull();
      expect(w.piece!.scale, fam).toBeLessThanOrEqual(w.mostDrawnUp + NEAR_PX);
      expect(w.piece!.scale, fam).toBeGreaterThanOrEqual(w.coverScale - NEAR_PX);
    }
    expect(land.fitsAllFour).toBe(true);
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, and its words say it is not approved and what a fresh eye would fault', () => {
    const r = record();
    const words = json<Words>(`${AT}/pieces-sheet.json`);
    const rel = join(AT, r.sheet.file);
    expect(has(rel)).toBe(true);
    expect(read(rel).length).toBe(r.sheet.bytes);
    expect(sha(rel)).toBe(r.sheet.sha256);
    expect(r.sheet.bytes).toBeLessThan(MOST_BYTES);
    expect(r.sheet.file.startsWith(`../proof/Dusk Knight - ${words.file} - `)).toBe(true);
    expect(r.sheet.file.endsWith('.jpg')).toBe(true);
    expect(words.file).toMatch(/not approved/i);
    expect(words.title).toMatch(/NOT APPROVED/);
    expect(words.faults.length).toBeGreaterThan(0);
  });

  it('the script removes no file and names no model', () => {
    expect(has(`${AT}/pieces.py`), 'the script stands').toBe(true);
    const text = read(`${AT}/pieces.py`).toString('utf8');
    for (const word of ['os.remove', 'os.unlink', 'os.rmdir', 'rmtree', 'shutil.move', 'os.rename', 'os.replace']) expect(text, word).not.toContain(word);
    for (const word of ['nano_banana', 'gpt_image', 'seedream', 'generate_image']) expect(text, word).not.toContain(word);
  });
});
