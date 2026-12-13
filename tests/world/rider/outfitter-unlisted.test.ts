// THE OUTFITTER, SEVENTH PIECE, ITS FIRST LOT: THE BANNERS AND THE HORSE CLOTHS, THE LOOKS WHOSE ROUND PICTURES HOLD NO
// ROW OF THE APPROVED LIST, CUT BY A SCRIPT AND LAID IN THE TWO ROOMS OF THEIR TAB OF THE OUTFITTER IN THE FOUR WINDOWS,
// ONE WORKING SHEET A TAB, NOT APPROVED (the mapper's row O1723: "The Outfitter's plinth holds no figure and its tiles
// are bare: the cosmetics have no picture in the app").
// BY WHOSE WORD: the first piece and the third cut a Round picture only by its row of the approved list. The lead's
// kp128 (1) of Dec 13, 2026, 3:47 AM MT: "cuts of CO5, CO6, CO8 and CO9 to CO13 are used as WORKING looks, each shown
// as not approved, named on its sheet as holding no row of the approved list, and named to Brandon in a status."
// WRITTEN RED FIRST: on the tree before the script, its words and its records every clause fails, since none of them
// stands. The script is `assets-src/rider/outfitter/unlisted.py`; a tab's words name its record, the folder of its
// cuts, its group of the catalogue, its layout and its Round pictures, each by its key, its file's name and its
// blob's id; the sheets lie in `assets-src/rider/proof/`. What a figure is and how it is cut is the first piece's
// (`cut.py`, held by tests/world/rider/outfitter-cuts.test.ts).
// WHAT IS HELD, for each tab: the record says what it is (no take, working cuts, not approved as laid, no row of the
// approved list, bound nowhere, in no pack) and names its words and its group; each Round picture cut holds NO row
// of the approved list, alone or with a figure, is the words' by its key, its file and its blob, and says so of
// itself; the cuts are the group's looks whose `Picture` names a figure of those pictures, each by its picture and
// its figure, no two of one figure; every look of the group is cut or named as not cut, each once, and a look not
// cut carries its true reason; each cut says of itself that it holds no row and is a working look; each cut is the
// file the record names, byte for byte, of the size of its box, and its box lies in its Round picture; a cut names
// the picture its tile asks of the layout; neither the kit's register nor the menus' pack names a cut; in each of
// the four windows the room over the plinth and the tile's picture are the layout's boxes in the window's pixels; a
// cut is laid in each as the game lays a picture whole (src/ui/art-fill.ts `wholeOf`), never larger than its file;
// how large a look is drawn, and by how much that differs from one to another, is the record's own arithmetic of its
// seen pixels; the sheet is the file the record names, under the proofs' most bytes, the size in its name the
// JPEG's own; its words say it is not approved, that its Round pictures hold no row, by whose word they are cut, and
// what a fresh eye would fault. And of the script: it carries its two picks, each with its undo; it stops on a key
// that holds a row; it calls no remover, and no write line of it holds the letters of the tree's root, of public
// nor of src/.
// WHAT IS NOT HELD: that a source is the Round picture of its key (the Round pictures are not laid on this tree: the
// script takes a file by its blob's id, and the record's id is held against the words' alone, not against the
// store); that a cut holds the Round picture's own pixels, nor the count of its seen pixels (the tests decode no
// PNG; the cut's own sha256 is held); that the game draws a cut (it draws none: the pack and the binding are not the
// painter's); WHERE the script writes (the last clause holds the LETTERS of its write lines; what a run wrote is
// the status read before and after it, in the painter's report); how it reads (the sheet's matter, the lead's and
// Brandon's). No number of the game is typed here.
// THE SECOND LOT (added red first, Dec 13, 2026): THE ARMOURS OF ROUND 4, the tab `armours-sheet.json`. Their Round
// pictures are one look each: the catalogue's `Picture` names a picture and its number whole (CO9-3, CO9-1 take 2)
// and the store holds one file of that name with one figure. HELD BESIDE THE ABOVE: such a Round picture holds one
// figure, is the picture of one row of the catalogue, and its file names that row's `Picture` whole; a look not cut
// whose picture is a row of the approved list and whose tile asks a picture of its own says it is cut by its row in
// another piece, and a record of this folder holds it; and of the script: it stops on a picture of one look that
// does not hold one figure, and it lays the Round pictures whole on the sheet a row of `aRow` at most.
// THE THIRD LOT (added red first, Dec 13, 2026): THE DYES OF ROUND 4, sixteen Round pictures of one figure each for
// thirteen looks, cut in THREE PARTS of the one tab, a words file and a sheet a part: `dyes-colours-sheet.json`
// (CO11-1 to CO11-6), `dyes-finishes-sheet.json` (CO12-1 to CO12-4) and `dyes-prize-sheet.json` (CO13-1 to CO13-6).
// A look of one part is named by the other two as not cut since its Round picture is none of their words, and the
// clause of the second lot now reads the group whole: no look is left uncut by EVERY words file of its group.
// THE PRIZE DYES name TWO Round pictures each (`CO13-1 crimson cloak; CO13-2 matching cloak`). The lead's kp130 (2)
// of Dec 13, 2026, 5:51 AM MT, on game-plan/GAME-PLAN-catalogue.md l.58 ("The three prize dyes each have two
// reference tiles, not two items. Show both in preview; wear the crimson-cloak look by default."): "the crimson
// cloak is the looks picture in the tile and the room, and the matching cloak is cut beside it under its own name
// and bound nowhere", and on the sheet they stand "as three pairs, crimson beside matching, in the room at true
// size". HELD BESIDE THE ABOVE: a Round picture of such a look is named once by the catalogue and its file names its
// own figure; the look is cut from its first picture; each other picture is cut beside it, named by the look and by
// what the catalogue says it shows, says of itself that it holds no row and is a working look, is the file the
// record names byte for byte, is asked by no room of any window and named by no register nor pack, and is laid in
// the room over the plinth as the game lays a picture whole; the sheet's words name the pairs, the word they are cut
// by and whose the choice is; and of the script: it stops on such a look when one of its pictures is no key of the
// words, and it lays each cut beside its look in the room right after that look.
// NOT HELD of the pairs: that the sheet shows them side by side (the script's letters are held, no pixel of the
// sheet is read), and which cloak is which in a file (the catalogue's words are taken as they stand).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/outfitter';
const SCRIPT = `${AT}/unlisted.py`;
const APPROVED = 'references/approved/APPROVED.tsv';
const CATALOGUE = 'src/data/catalogue.json';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
/** The words files of this piece, one a tab or one a part of a tab (the dyes of Round 4 are three parts): each a plain
 * name of the script's folder.
 * PICK (the painter's, rule 24; no number of the game): the thirteen dyes of Round 4 are THREE words files and so three
 * sheets (CO11, CO12, CO13), not one. It rests on kit/PROGRESS.md l.1168 (233 (a): no new proof over 3 MB); the lead's
 * kp130 (2) of Dec 13, 2026, 5:51 AM MT says "the sheet of the third lot" and is silent on how many. One sheet of the
 * thirteen was reckoned over that weight from the sheet of the nine armours (2,921,309 B at its least quality but one),
 * NOT MEASURED. The undo: one words file of the sixteen keys and one name for the three in this list. */
const TABS = ['banners-sheet.json', 'horse-cloth-sheet.json', 'armours-sheet.json', 'dyes-colours-sheet.json', 'dyes-finishes-sheet.json', 'dyes-prize-sheet.json'];
/** The words file whose looks name several Round pictures each: the prize dyes. */
const PRIZE = 'dyes-prize-sheet.json';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** The heads and the tail of the names a layout of the Outfitter gives its two rooms of a look's picture. */
const PREVIEW = 'preview art ';
const TILE_HEAD = 'look ';
const TILE_TAIL = ' picture';
/** Where a PNG's own header holds its width and its height (the PNG's form: the IHDR's first two fields). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
/** The JPEG format, to read a sheet's own size: a segment opens with this byte and its marker; the two bytes after say
 * how long it is; a frame's head (but for the three tables among its markers) holds the height and then the width. */
const JPEG_OPENS = 0xff;
const JPEG_FRAME_FIRST = 0xc0;
const JPEG_FRAME_LAST = 0xcf;
const JPEG_TABLES = [0xc4, 0xc8, 0xcc];
const JPEG_FIRST_SEGMENT_AT = 2;
const JPEG_MARKER_BYTES = 2;
const JPEG_HEIGHT_AFTER = 5;
const JPEG_WIDTH_AFTER = 7;
/** How near two measures stand when they are one: the record's own digits. */
const DIGITS = 3;
/** How near two sides in pixels stand when they are one: the record rounds a scale before it is read here. */
const SIDE_DIGITS = 1;
/** The head of the name a layout asks for a look's picture, and its tail. */
const ASKED_HEAD = 'art/cache/';
const ASKED_TAIL = '.webp';
/** A Round picture's key and a figure's number at the head of the catalogue's `Picture`. */
const FIGURE = /^([A-Z]+\d+)-(\d+)/;
/** A git blob's id: forty letters of sixteen. */
const BLOB = /^[0-9a-f]{40}$/;
/** A plain name of the script's folder: small letters and hyphens, no path in it. */
const PLAIN = /^[a-z]+(-[a-z]+)*$/;
/** Where the Round pictures lie in the store. */
const DRAFTS = 'references/drafts/';
/** The record's words of a look left uncut. */
const NO_FIGURE = 'its Picture names no figure of a Round picture';
const NOT_OF = 'its Picture names a Round picture that is none of this words file';
const NOT_ASKED = 'its picture is a row of the approved list and no Round picture of this piece';
const BY_ROW = 'its picture is a row of the approved list and is cut by that row in another piece of the Outfitter, not here';
/** The records of this folder whose pieces cut a look by its row of the approved list. */
const BY_ROW_RECORDS = ['cuts.json', 'dyes.json'];
/** A key that names a picture and its number whole: that Round picture is one look. */
const ONE_LOOK = /^[A-Z]+\d+-\d+$/;
/** The figure of a Round picture that is one look, and how many figures it holds. */
const ONLY = 1;
/** What a source and a cut say of themselves. */
const NO_ROW = 'no row of the approved list';
const WORKING = 'WORKING look';
/** The lead's word the cuts stand by. */
const RULING = 'kp128 (1)';
/** The lead's word for a look that names several Round pictures: worn in its first, the others cut beside it. */
const PAIRS_RULING = 'kp130 (2)';
/** What parts the catalogue's `Picture` of such a look, and a part: its picture and number whole, a blank, what it shows. */
const PARTS = '; ';
const PART = /^([A-Z]+\d+-\d+) (.+)$/;
/** How many pictures of such a look are worn: its first. */
const WORN = 1;
/** What stands between the words of a file's name. */
const HYPHEN = '-';
/** What stands before the first mark of a split: one piece. */
const FIRST_PIECE = 1;
/** How many lines of the approved list are its head. */
const HEAD_LINES = 1;
/** A picture at its file's own size. */
const WHOLE = 1;
/** How many picks the script carries: how a source is taken, and the sheet's measure. */
const PICKS = 2;

type Box = [number, number, number, number];
type Pair = [number, number];
interface Rect { x: number; y: number; width: number; height: number }
/** The game's rule of a picture laid whole (src/ui/art-fill.ts), loaded once before the clauses. */
let rule: { wholeOf: (box: Rect, file: { width: number; height: number }) => { drawn: Rect } };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/menu-pictures-fill.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});
interface El { name: string; box?: Box; picture?: string; fit?: string; children?: El[] }
interface Layout { elements: El[] }
interface Rules { shapes: Record<string, { pt: Pair; px_per_pt: number }> }
interface Group { order: string[]; items: Record<string, Record<string, { raw: string }>> }
interface Catalogue { groups: Record<string, Group> }
interface Source { key: string; approvedRow: string | null; standing: string; file: string; blob: string; sha256: string; bytes: number; px: Pair; figures: number; cut: number; notCut: number[] }
interface Cut { id: string; name: string; sheet: string; figure: number; approvedRow: string | null; standing: string; boxPx: Box; px: Pair; seenPx: number; layoutPicture: string | null; file: string; bytes: number; sha256: string }
interface NotCut { id: string; name: string; picture: string; row: string | null; why: string; layoutPicture: string | null }
interface Laid { previewPx: Box; previewScale: number; previewShareOfRoom: number; seenSidePx: number; tilePx: Box; tileScale: number; tileSeenSidePx: number }
/** A cut beside its look: another Round picture of that look, of no tile. */
interface Beside { id: string; of: string; shows: string; sheet: string; figure: number; approvedRow: string | null; standing: string; boxPx: Box; px: Pair; seenPx: number; layoutPicture: string | null; file: string; bytes: number; sha256: string }
interface Window {
  layout: string; windowPx: Pair; pxPerPt: number; previewRoomPx: Box; tileRoomPx: Pair; seenSideSpread: number; tileSeenSideSpread: number; laid: Record<string, Laid>;
  besideLaid?: Record<string, { previewPx: Box; previewScale: number }>;
}
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string; words: string; group: string;
  sources: Source[]; order: string[]; cuts: Record<string, Cut>; notCut: NotCut[]; windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string } | null;
  beside?: Record<string, Beside>;
}
interface Words {
  record: string; cuts: string; group: string; layout: string; kind: string; what: string; standing: string;
  sheets: { key: string; file: string; blob: string }[]; aRow: number; title: string; says: string; faults: string; file: string;
}

const words = (tab: string): Words => json<Words>(`${AT}/${tab}`);
const record = (tab: string): Record_ => json<Record_>(`${AT}/${words(tab).record}`);
const keys = (tab: string): string[] => words(tab).sheets.map((s) => s.key);
const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const box = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (got: number[], want: number[]): void => {
  expect(got.length).toBe(want.length);
  got.forEach((v, i) => expect(v).toBeCloseTo(want[i] as number, DIGITS));
};
/** The keys of the approved list: the first cell of each line after its head. */
const approved = (): string[] => read(APPROVED).toString('utf8').split('\n').filter((l) => l.length > 0).slice(HEAD_LINES).map((l) => l.split('\t')[0] as string);
/** A tab's group of the catalogue. */
const groupOf = (tab: string): Group => {
  const group = json<Catalogue>(CATALOGUE).groups[words(tab).group];
  if (group === undefined) throw new Error(`the catalogue holds no group ${words(tab).group}`);
  return group;
};
/** The group's looks whose `Picture` names a figure of one of the Round pictures asked, as `<picture>-<n>`, in the
 * catalogue's order. A Round picture asked by a key that is the `<picture>-<n>` whole is one look: its one figure. */
const wanted = (tab: string): { id: string; sheet: string; figure: number }[] => {
  const group = groupOf(tab);
  const sheets = keys(tab);
  return group.order.flatMap((id) => {
    const m = FIGURE.exec(group.items[id]?.Picture?.raw ?? '');
    if (m === null) return [];
    if (sheets.includes(m[0] as string)) return [{ id, sheet: m[0] as string, figure: ONLY }];
    return sheets.includes(m[1] as string) ? [{ id, sheet: m[1] as string, figure: Number(m[2]) }] : [];
  });
};
/** The looks of a tab's group whose `Picture` names several Round pictures, a part each (`<picture>-<n> <what it
 * shows>`), where a part is a key of the tab's words: the look is worn in its first, each other is cut beside it. */
const several = (tab: string): { id: string; parts: { key: string; shows: string }[] }[] => {
  const group = groupOf(tab);
  const sheets = keys(tab);
  return group.order.flatMap((id) => {
    const parts = (group.items[id]?.Picture?.raw ?? '').split(PARTS).map((p) => PART.exec(p));
    if (parts.length <= WORN || parts.includes(null)) return [];
    const list = parts.map((p) => ({ key: p?.[1] as string, shows: p?.[2] as string }));
    return list.some((p) => sheets.includes(p.key)) ? [{ id, parts: list }] : [];
  });
};
/** Every Round picture the looks of a tab's group name, by its picture and number whole, and what its file's name
 * holds: the `Picture` whole where the look names one picture, the picture's own figure where it names several. */
const named = (tab: string): { key: string; inFile: string }[] => {
  const group = groupOf(tab);
  const pairs = several(tab);
  return group.order.flatMap((id) => {
    const pair = pairs.find((p) => p.id === id);
    if (pair !== undefined) return pair.parts.map((p) => ({ key: p.key, inFile: p.key }));
    const raw = group.items[id]?.Picture?.raw ?? '';
    const m = FIGURE.exec(raw);
    return m === null ? [] : [{ key: m[0] as string, inFile: raw }];
  });
};
/** The cuts a tab's record must hold beside its looks: each picture after the first of a look of several, named by
 * the look's id and what the catalogue says it shows. */
const besides = (tab: string): { id: string; of: string; sheet: string; shows: string }[] =>
  several(tab).flatMap((p) => p.parts.slice(WORN).map((part) => ({ id: `${p.id}${HYPHEN}${part.shows.split(' ').join(HYPHEN)}`, of: p.id, sheet: part.key, shows: part.shows })));
/** The two rooms of a look's picture in a window's layout, in the window's pixels. */
const rooms = (w: Window): { preview: Box; tile: Pair } => {
  const els = flat(json<Layout>(w.layout).elements);
  const preview = els.filter((el) => el.name.startsWith(PREVIEW) && el.picture !== undefined);
  const tiles = els.filter((el) => el.name.startsWith(TILE_HEAD) && el.name.endsWith(TILE_TAIL) && el.picture !== undefined);
  expect(preview.length).toBe(WHOLE);
  const sizes = [...new Set(tiles.map((el) => `${(el.box as Box)[2]} ${(el.box as Box)[3]}`))];
  expect(sizes.length).toBe(WHOLE);
  expect([...new Set([...preview, ...tiles].map((el) => el.fit))]).toEqual(['contain']);
  const [tw, th] = (sizes[0] as string).split(' ').map(Number) as Pair;
  return { preview: ((preview[0] as El).box as Box).map((v) => v * w.pxPerPt) as Box, tile: [tw * w.pxPerPt, th * w.pxPerPt] };
};
/** What the tile of a look asks of a window's layout, by the look's shown name. */
const asked = (w: Window): Record<string, string> =>
  Object.fromEntries(flat(json<Layout>(w.layout).elements)
    .filter((el) => el.name.startsWith(TILE_HEAD) && el.name.endsWith(TILE_TAIL) && el.picture !== undefined)
    .map((el) => [el.name.slice(TILE_HEAD.length, -TILE_TAIL.length), el.picture as string]));
/** The side of the square of the pixels seen, at a scale. */
const side = (c: Cut, scale: number): number => scale * Math.sqrt(c.seenPx);
/** The largest of a list over its least. */
const spread = (sides: number[]): number => Math.max(...sides) / Math.min(...sides);
/** A JPEG's own width and height, by the head of its first frame; none when no frame's head is found. */
const jpegPx = (bytes: Buffer): Pair | undefined => {
  let at = JPEG_FIRST_SEGMENT_AT;
  while (at + JPEG_WIDTH_AFTER + JPEG_MARKER_BYTES <= bytes.length && bytes[at] === JPEG_OPENS) {
    const marker = bytes[at + 1] as number;
    if (marker >= JPEG_FRAME_FIRST && marker <= JPEG_FRAME_LAST && !JPEG_TABLES.includes(marker)) {
      return [bytes.readUInt16BE(at + JPEG_WIDTH_AFTER), bytes.readUInt16BE(at + JPEG_HEIGHT_AFTER)];
    }
    at += JPEG_MARKER_BYTES + bytes.readUInt16BE(at + JPEG_MARKER_BYTES);
  }
  return undefined;
};

describe.each(TABS)('the Outfitter\'s looks of Round pictures with no row of the approved list, cut by a script as working looks (O1723): %s', (tab) => {
  it('the record says what it is: no take, working cuts not approved as laid, no row of the approved list, bound nowhere, in no pack', () => {
    const r = record(tab);
    expect(r.row).toBe('O1723');
    expect(r.takes).toBe(0);
    expect(r.status).toContain('NOT APPROVED');
    expect(r.status).toContain('NO ROW of the approved list');
    expect(r.status).toContain(RULING);
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('the record names its words and its group, and the words name a record and a folder of this folder alone', () => {
    const r = record(tab);
    const w = words(tab);
    expect([r.words, r.group]).toEqual([tab, w.group]);
    expect(w.record.endsWith('.json')).toBe(true);
    expect(w.record.slice(0, -'.json'.length)).toMatch(PLAIN);
    expect(w.cuts).toMatch(PLAIN);
  });

  it('each Round picture cut holds NO row of the approved list, alone or with a figure', () => {
    const r = record(tab);
    const rows = approved();
    expect(rows.length).toBeGreaterThan(0);
    expect(r.sources.length).toBeGreaterThan(0);
    for (const s of r.sources) {
      expect(rows.filter((k) => k === s.key || k.startsWith(`${s.key}-`)), s.key).toEqual([]);
      expect(s.approvedRow, s.key).toBeNull();
      expect(s.standing, s.key).toContain(NO_ROW);
      expect(s.standing, s.key).toContain(RULING);
    }
  });

  it('each Round picture cut is the words\' own, by its key, its file and its blob\'s id, a file of the store\'s drafts that names its key', () => {
    const r = record(tab);
    const w = words(tab);
    expect(r.sources.map((s) => [s.key, s.file, s.blob])).toEqual(w.sheets.map((s) => [s.key, s.file, s.blob]));
    for (const s of r.sources) {
      expect(s.blob, s.key).toMatch(BLOB);
      expect(s.file.startsWith(DRAFTS), s.key).toBe(true);
      expect(s.file, s.key).toContain(` ${s.key} `);
      expect(s.bytes, s.key).toBeGreaterThan(0);
    }
    expect(new Set(r.sources.map((s) => s.key)).size).toBe(r.sources.length);
  });

  it('a Round picture whose key names a picture and its number whole is one look, or one picture of a look that names several: it holds one figure, the catalogue names it once, and its file names that row\'s Picture whole or, of a look of several, its own figure', () => {
    const r = record(tab);
    const pictures = named(tab);
    expect(r.sources.length).toBeGreaterThan(0);
    for (const s of r.sources.filter((x) => ONE_LOOK.test(x.key))) {
      expect(s.figures, s.key).toBe(ONLY);
      const mine = pictures.filter((p) => p.key === s.key);
      expect(mine.length, s.key).toBe(ONLY);
      expect(s.file, s.key).toContain(` ${mine[0]?.inFile} - `);
    }
  });

  it('the cuts are the group\'s looks whose Picture names a figure of those pictures, in the catalogue\'s order', () => {
    const r = record(tab);
    const want = wanted(tab);
    expect(want.length).toBeGreaterThan(0);
    expect(r.order).toEqual(want.map((w) => w.id));
    expect(Object.keys(r.cuts).sort()).toEqual([...r.order].sort());
    for (const w of want) expect([r.cuts[w.id]?.sheet, r.cuts[w.id]?.figure]).toEqual([w.sheet, w.figure]);
  });

  it('no cut is of a figure its Round picture does not hold, and no two cuts are of one figure', () => {
    const r = record(tab);
    const seen = new Set<string>();
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      const s = r.sources.find((x) => x.key === c.sheet) as Source;
      expect(c.figure).toBeGreaterThan(0);
      expect(c.figure).toBeLessThanOrEqual(s.figures);
      expect(seen.has(`${c.sheet} ${c.figure}`)).toBe(false);
      seen.add(`${c.sheet} ${c.figure}`);
    }
    for (const s of r.sources) expect(s.cut + s.notCut.length).toBe(s.figures);
  });

  it('each cut says of itself that it holds no row of the approved list and is a working look', () => {
    const r = record(tab);
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      expect(c.approvedRow, id).toBeNull();
      expect(c.standing, id).toContain(NO_ROW);
      expect(c.standing, id).toContain(WORKING);
    }
  });

  it('each cut is the file the record names, byte for byte, a PNG of the size of its box', () => {
    const r = record(tab);
    const folder = words(tab).cuts;
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      const rel = `${AT}/${c.file}`;
      expect(has(rel), rel).toBe(true);
      expect(c.file).toBe(`${folder}/${id}.png`);
      expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([c.bytes, c.sha256]);
      const png = read(rel);
      expect([png.readUInt32BE(PNG_WIDTH_AT), png.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(c.px);
      expect(c.px).toEqual([c.boxPx[2], c.boxPx[3]]);
    }
  });

  it('each cut\'s box lies in its Round picture', () => {
    const r = record(tab);
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      const s = r.sources.find((x) => x.key === c.sheet) as Source;
      expect(c.boxPx[0]).toBeGreaterThanOrEqual(0);
      expect(c.boxPx[1]).toBeGreaterThanOrEqual(0);
      expect(c.boxPx[0] + c.boxPx[2]).toBeLessThanOrEqual(s.px[0]);
      expect(c.boxPx[1] + c.boxPx[3]).toBeLessThanOrEqual(s.px[1]);
    }
  });

  it('every look of the group is cut or is named as not cut, each once', () => {
    const r = record(tab);
    const group = groupOf(tab);
    expect(group.order.length).toBeGreaterThan(0);
    expect([...r.order, ...r.notCut.map((n) => n.id)].sort()).toEqual([...group.order].sort());
    for (const n of r.notCut) expect(n.picture).toBe(group.items[n.id]?.Picture?.raw);
  });

  it('a look not cut carries its true reason: no figure named, a Round picture that is none of the words\', a row of the approved list whose tile asks no picture of its own, or a row of the approved list cut by that row in another piece', () => {
    const r = record(tab);
    const rows = approved();
    const sheets = keys(tab);
    expect(r.order.length).toBeGreaterThan(0);
    for (const n of r.notCut) {
      const m = FIGURE.exec(n.picture);
      if (m === null) {
        expect([n.row, n.why], n.id).toEqual([null, NO_FIGURE]);
        continue;
      }
      const [whole, key] = m as unknown as [string, string];
      expect(sheets, n.id).not.toContain(key);
      expect(sheets, n.id).not.toContain(whole);
      // the approved list keys a picture alone (CO3) or a picture and its figure together (the knight's own)
      const row = rows.includes(whole) ? whole : rows.includes(key) ? key : null;
      expect(n.row, n.id).toBe(row);
      // a tile that asks a picture of its own for a row of the approved list: that look is another piece's cut
      const own = n.layoutPicture === `${ASKED_HEAD}${n.id}${ASKED_TAIL}`;
      expect(n.why, n.id).toBe(row === null ? NOT_OF : own ? BY_ROW : NOT_ASKED);
      if (row !== null && own) expect(BY_ROW_RECORDS.filter((rel) => json<{ order: string[] }>(`${AT}/${rel}`).order.includes(n.id)).length, n.id).toBe(ONLY);
    }
  });

  // THE SECOND LOT WHOLE (the nine armours of Round 4): a tab is not done while a look of its group waits on a Round
  // picture its words do not hold. Red on the tree that cut three of the nine; green when the words hold all nine.
  // THE THIRD LOT (the dyes of Round 4, three words files of one group): the clause reads the group whole. A look this
  // words file leaves since its Round picture is none of its own must be a cut of another words file of the group.
  it('no look of the group is left not cut because its Round picture is none of the words\': every Round picture the catalogue names for the group is cut by this words file, by another of its group, or by its row of the approved list', () => {
    const r = record(tab);
    expect(r.order.length).toBeGreaterThan(0);
    const others = TABS.filter((t) => t !== tab && words(t).group === words(tab).group).flatMap((t) => record(t).order);
    expect(r.notCut.filter((n) => n.why === NOT_OF && !others.includes(n.id)).map((n) => n.id)).toEqual([]);
  });

  it('a cut names the picture its tile asks of the layout in every window: the name a binder would lay it under', () => {
    const r = record(tab);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      const names = asked(w);
      for (const id of r.order) {
        const c = r.cuts[id] as Cut;
        expect(c.layoutPicture).toBe(`${ASKED_HEAD}${id}${ASKED_TAIL}`);
        expect(names[c.name]).toBe(c.layoutPicture);
      }
      for (const n of r.notCut) expect(names[n.name] ?? null).toBe(n.layoutPicture);
    }
  });

  it('a cut holds seen pixels, and no more than its box holds', () => {
    const r = record(tab);
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      expect(c.seenPx).toBeGreaterThan(0);
      expect(c.seenPx).toBeLessThanOrEqual(c.px[0] * c.px[1]);
    }
  });

  it('neither the kit\'s register nor the menus\' pack names a cut: it is bound nowhere', () => {
    const r = record(tab);
    const parts = Object.keys(json<{ parts: Record<string, unknown> }>(`${KIT}/register.json`).parts);
    const sheets = json<{ sheets: { name: string; file: string }[] }>(`${PACK}/pack.json`).sheets;
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      expect(parts.filter((p) => p.endsWith(`.${id}`))).toEqual([]);
      expect(sheets.filter((s) => s.name.endsWith(`.${id}`) || s.file.includes(id))).toEqual([]);
    }
  });

  it('in each of the four windows the room over the plinth and the tile\'s picture are the layout\'s boxes in the window\'s pixels', () => {
    const r = record(tab);
    const shapes = json<Rules>('src/data/ui/rules.json').shapes;
    const layout = words(tab).layout;
    expect(Object.keys(r.windows).sort()).toEqual(Object.keys(shapes).sort());
    for (const [family, w] of Object.entries(r.windows)) {
      const shape = shapes[family] as Rules['shapes'][string];
      expect(w.layout).toBe(layout.split('{family}').join(family));
      expect(w.pxPerPt).toBe(shape.px_per_pt);
      expect(w.windowPx).toEqual(shape.pt.map((v) => v * shape.px_per_pt));
      const { preview, tile } = rooms(w);
      near(w.previewRoomPx, preview);
      near(w.tileRoomPx, tile);
    }
  });

  it('a cut is laid in the room over the plinth as the game lays a picture whole', () => {
    const r = record(tab);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) {
        const c = r.cuts[id] as Cut;
        const l = w.laid[id] as Laid;
        near(l.previewPx, box(rule.wholeOf(rect(w.previewRoomPx), { width: c.px[0], height: c.px[1] }).drawn));
        expect(l.previewScale).toBeCloseTo(l.previewPx[2] / c.px[0], DIGITS);
      }
    }
  });

  it('a cut is laid on a tile as the game lays a picture whole', () => {
    const r = record(tab);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) {
        const c = r.cuts[id] as Cut;
        const l = w.laid[id] as Laid;
        near(l.tilePx, box(rule.wholeOf({ x: 0, y: 0, width: w.tileRoomPx[0], height: w.tileRoomPx[1] }, { width: c.px[0], height: c.px[1] }).drawn));
        expect(l.tileScale).toBeCloseTo(l.tilePx[2] / c.px[0], DIGITS);
      }
    }
  });

  it('no cut is drawn larger than its file in any room of any window', () => {
    const r = record(tab);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) {
        const l = w.laid[id] as Laid;
        expect(l.previewScale).toBeLessThanOrEqual(WHOLE);
        expect(l.tileScale).toBeLessThanOrEqual(WHOLE);
        expect(l.previewShareOfRoom).toBeLessThanOrEqual(WHOLE);
      }
    }
  });

  it('how large a look is drawn in the room over the plinth is its scale there times the root of its seen pixels, and a window\'s spread the largest over the least', () => {
    const r = record(tab);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) expect((w.laid[id] as Laid).seenSidePx).toBeCloseTo(side(r.cuts[id] as Cut, (w.laid[id] as Laid).previewScale), SIDE_DIGITS);
      expect(w.seenSideSpread).toBeCloseTo(spread(r.order.map((id) => (w.laid[id] as Laid).seenSidePx)), DIGITS);
      expect(w.seenSideSpread).toBeGreaterThanOrEqual(WHOLE);
    }
  });

  it('how large a look is drawn on a tile is its scale there times the root of its seen pixels, and a window\'s spread the largest over the least', () => {
    const r = record(tab);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) expect((w.laid[id] as Laid).tileSeenSidePx).toBeCloseTo(side(r.cuts[id] as Cut, (w.laid[id] as Laid).tileScale), SIDE_DIGITS);
      expect(w.tileSeenSideSpread).toBeCloseTo(spread(r.order.map((id) => (w.laid[id] as Laid).tileSeenSidePx)), DIGITS);
      expect(w.tileSeenSideSpread).toBeGreaterThanOrEqual(WHOLE);
    }
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, the size in its name the JPEG\'s own', () => {
    const r = record(tab);
    expect(r.sheet).not.toBeNull();
    const rel = join(AT, r.sheet?.file ?? '').split('\\').join('/');
    expect(rel).toMatch(/^assets-src\/rider\/proof\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
    expect(rel).toContain(words(tab).file);
    expect(has(rel), rel).toBe(true);
    expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([r.sheet?.bytes, r.sheet?.sha256]);
    expect(r.sheet?.bytes).toBeLessThan(MOST_BYTES);
    const named = /- (\d+)x(\d+)\.jpg$/.exec(rel);
    expect(jpegPx(read(rel))).toEqual([Number(named?.[1]), Number(named?.[2])]);
  });

  it('the sheet\'s words say it is not approved, that its Round pictures hold no row of the approved list, by whose word they are cut, and what a fresh eye would fault', () => {
    const w = words(tab);
    expect(record(tab).order.length).toBeGreaterThan(0);
    expect(w.title).toContain('NOT APPROVED');
    expect(w.title).toContain('NO ROW OF THE APPROVED LIST');
    expect(w.file).toContain('not approved');
    expect(w.file).toContain(NO_ROW);
    expect(w.standing).toContain(RULING);
    expect(w.standing).toContain('Brandon');
    expect(w.faults.length).toBeGreaterThan(w.title.length);
    expect(w.says.length).toBeGreaterThan(0);
  });
});

describe(`the looks that name several Round pictures, worn in the first, each other cut beside it (the prize dyes, ${PAIRS_RULING}): ${PRIZE}`, () => {
  it('each such look names keys of the words alone and is cut from its first picture', () => {
    const r = record(PRIZE);
    const pairs = several(PRIZE);
    expect(pairs.length).toBeGreaterThan(0);
    for (const p of pairs) {
      expect(p.parts.filter((part) => !keys(PRIZE).includes(part.key)), p.id).toEqual([]);
      expect([r.cuts[p.id]?.sheet, r.cuts[p.id]?.figure], p.id).toEqual([p.parts[0]?.key, ONLY]);
    }
  });

  it('each other picture of such a look is cut beside it, named by the look and by what the catalogue says it shows', () => {
    const r = record(PRIZE);
    const want = besides(PRIZE);
    expect(want.length).toBeGreaterThan(0);
    expect(Object.keys(r.beside ?? {}).sort()).toEqual(want.map((w) => w.id).sort());
    for (const w of want) {
      const b = r.beside?.[w.id];
      expect([b?.id, b?.of, b?.sheet, b?.figure, b?.shows], w.id).toEqual([w.id, w.of, w.sheet, ONLY, w.shows]);
    }
  });

  it('a cut beside its look says of itself that it holds no row of the approved list and is a working look', () => {
    const beside = Object.values(record(PRIZE).beside ?? {});
    expect(beside.length).toBeGreaterThan(0);
    for (const b of beside) {
      expect(b.approvedRow, b.id).toBeNull();
      expect(b.standing, b.id).toContain(NO_ROW);
      expect(b.standing, b.id).toContain(WORKING);
    }
  });

  it('a cut beside its look is the file the record names, byte for byte, a PNG of the size of its box, in the folder of the cuts', () => {
    const beside = Object.values(record(PRIZE).beside ?? {});
    const folder = words(PRIZE).cuts;
    expect(beside.length).toBeGreaterThan(0);
    for (const b of beside) {
      const rel = `${AT}/${b.file}`;
      expect(has(rel), rel).toBe(true);
      expect(b.file).toBe(`${folder}/${b.id}.png`);
      expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([b.bytes, b.sha256]);
      const png = read(rel);
      expect([png.readUInt32BE(PNG_WIDTH_AT), png.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(b.px);
      expect(b.px).toEqual([b.boxPx[2], b.boxPx[3]]);
    }
  });

  it('a cut beside its look holds seen pixels, and no more than its box holds', () => {
    const beside = Object.values(record(PRIZE).beside ?? {});
    expect(beside.length).toBeGreaterThan(0);
    for (const b of beside) {
      expect(b.seenPx).toBeGreaterThan(0);
      expect(b.seenPx).toBeLessThanOrEqual(b.px[0] * b.px[1]);
    }
  });

  it('a cut beside its look is asked by no room of any window, and neither the kit\'s register nor the menus\' pack names it: it is bound nowhere', () => {
    const r = record(PRIZE);
    const beside = Object.values(r.beside ?? {});
    const parts = Object.keys(json<{ parts: Record<string, unknown> }>(`${KIT}/register.json`).parts);
    const sheets = json<{ sheets: { name: string; file: string }[] }>(`${PACK}/pack.json`).sheets;
    expect(beside.length).toBeGreaterThan(0);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const b of beside) {
      expect(b.layoutPicture, b.id).toBeNull();
      for (const w of Object.values(r.windows)) {
        expect(flat(json<Layout>(w.layout).elements).filter((el) => (el.picture ?? '').includes(b.id)), b.id).toEqual([]);
      }
      expect(parts.filter((p) => p.endsWith(`.${b.id}`))).toEqual([]);
      expect(sheets.filter((s) => s.name.endsWith(`.${b.id}`) || s.file.includes(b.id))).toEqual([]);
    }
  });

  it('in each window a cut beside its look is laid in the room over the plinth as the game lays a picture whole', () => {
    const r = record(PRIZE);
    const beside = Object.values(r.beside ?? {});
    expect(beside.length).toBeGreaterThan(0);
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      expect(Object.keys(w.besideLaid ?? {}).sort()).toEqual(beside.map((b) => b.id).sort());
      for (const b of beside) {
        const l = w.besideLaid?.[b.id] as { previewPx: Box; previewScale: number };
        near(l.previewPx, box(rule.wholeOf(rect(w.previewRoomPx), { width: b.px[0], height: b.px[1] }).drawn));
        expect(l.previewScale).toBeCloseTo(l.previewPx[2] / b.px[0], DIGITS);
      }
    }
  });

  it('the sheet\'s words name the pairs: by whose word they are cut, what each picture of a pair shows, and that the choice is Brandon\'s', () => {
    const w = words(PRIZE);
    const shown = [...new Set(several(PRIZE).flatMap((p) => p.parts.map((part) => part.shows)))];
    expect(shown.length).toBeGreaterThan(WORN);
    expect(w.says).toContain(PAIRS_RULING);
    expect(w.says).toContain('Brandon');
    for (const s of shown) expect(w.says).toContain(s);
  });
});

describe('the script of the looks with no row of the approved list (O1723)', () => {
  it('the script carries its two picks, each with the plan\'s silence and its undo', () => {
    const script = read(SCRIPT).toString('utf8');
    // The head is read as running words: a line's end stands for one blank. What stands before the first PICK is no pick.
    const picks = script.split('\nPICK (').slice(FIRST_PIECE).map((p) => (p.split('\n\n')[0] ?? '').split('\n').join(' '));
    expect(picks.length).toBe(PICKS);
    for (const p of picks) {
      expect(p).toContain('the plan is silent');
      expect(p).toContain('UNDO:');
    }
    expect(picks.join(' ')).toContain('blob\'s id');
    expect(picks.join(' ')).toContain('game-plan/GAME-PLAN-systems.md l.516');
  });

  it('the script stops on a key that holds a row of the approved list, and says by whose word it cuts the others', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).toMatch(/if key in rows:\n\s+stop\(/);
    expect(script.split('\n').join(' ')).toContain(RULING);
  });

  it('the script stops on a Round picture of one look that does not hold one figure', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).toMatch(/if ONE_LOOK\.fullmatch\(key\) and len\(order\) != 1:\n\s+stop\(/);
  });

  it('the script lays the Round pictures whole on the sheet a row of `aRow` at most', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).toMatch(/for k in range\(0, len\(whole\), per\)/);
    expect(script).not.toMatch(/for im in whole:\n/);
  });

  it('the script stops on a look of several Round pictures when one of them is no key of the words, and says by whose word it cuts the others beside the look', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).toMatch(/if h\[1\] not in keys:\n\s+stop\(/);
    expect(script.split('\n').join(' ')).toContain(PAIRS_RULING);
  });

  it('the script lays each cut beside its look in the room right after that look, so a row of the sheet shows them side by side', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).toMatch(/for i in items for j in \[i\] \+ \[b for b in beside if beside\[b\]\['of'\] == i\]/);
  });

  it('the script calls no remover, and no write line of it holds the letters of the tree\'s root, of public nor of src/ (their letters are held, not where they write)', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
    const written = script.split('\n').filter((l) => /\.save\(|open\(.*'wb?'\)/.test(l));
    expect(written.length).toBeGreaterThan(0);
    for (const l of written) expect(l).not.toMatch(/ROOT|public|src\//);
  });
});
