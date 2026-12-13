// THE OUTFITTER, SIXTH PIECE: THE DEFAULT ON THE ONE CANVAS. The two looks a new save owns, the armour and the dye whose
// picture the catalogue names by the approved row KN1-1, are cut by none of the five pieces before; the layouts lay
// the knight at the halt on their tiles beside tiles of cuts at the gallop (the mapper's row O3501, its half that
// needs no take; the painter's pick, read by floor reader 2 as a working pick). A script cuts the galloping figure of
// the approved sheet whole and lays it on the one canvas of the fifth piece, its horse at the size and the place of
// the first armour's. A WORKING CUT ON A WORKING SHEET, NOT APPROVED AS LAID (the mapper's row O1723).
// WRITTEN RED FIRST, and MEASURED red alone (the commit 59ac70af1920e4b2866ba044cc2c4378e4313d23 of Dec 13, 2026):
// on the tree before the record every clause fails, nineteen by the record not being there and two by the sheet's
// words not being there. The last four clauses (the words' two, the script's two) read texts that stand before the
// record does; once those texts lie in the tree they are red before the record ONLY by their own line
// `expect(record().row.length)…`, and no other line of theirs was seen red there. The script is `assets-src/rider/outfitter/default.py`; its record `default.json`; its
// words `default-sheet.json`; its cut in `default/`; the sheet in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (no take, a working cut not approved as laid, bound nowhere, in no pack);
// the sheet it is cut from is the row of the approved list, by that list's sha256, bytes and size; the catalogue
// gives that row for the picture of one armour and of one dye, each owned from the start, and the record names
// them; neither is a cut of the pieces before; the figure's box lies in the sheet; the cut is the file the record
// names, by the armour's own id, a PNG of the box's size by its own header; the record is of the one canvas as that
// lies in the tree; the default is not larger than its file and its size is its file's at the one scale; the scale
// lies inside the scales sought and not at their least;
// it stands with its right edge and its foot on the first armour's, moved by
// the shift the record names, no farther than the fourth piece's reach; its horse lies nearer as laid than at its
// file's size unmoved; the canvas of the twenty is the least box that holds the fifth piece's canvas and the
// default; each head is the fifth piece's box moved with its canvas and lies in the canvas; in each of the four
// windows the rooms are the fifth piece's, the canvas is laid in each as the game lays a picture whole, the default
// is drawn where the canvas puts it and never larger than its file; on the tile the head's box is laid whole in the
// tile's room of the tab's piece, and the default is not drawn larger than its file there; the sheet is the file
// the record names, under the proofs' most bytes, the size in its name the JPEG's own; its words say it is not approved, what a fresh eye would fault,
// and the plan's line that every cut does not match; the script carries its pick with its undo and the catalogue's
// two lines, calls no remover, and no write line of it holds the letters of the tree's root, of public nor of src/.
// WHAT IS NOT HELD: that the box is the knight at the gallop and that the scale and the place found are where an
// eye would set the horse (the sheet's matter: the default and each tab's first look are drawn over one another on
// it); which picture the layouts lay on the default's tile (the record says what the script read at its run; the
// layouts are the screens' app builder's and the file the sheets' builder's); that the game draws a canvas (it draws
// none); WHERE the script writes (the last clause holds the LETTERS of its write lines, that none names the tree's
// root, `public` nor `src/`: it does not follow a path to the disk; what the one run wrote is the status read before
// and after it, in the painter's report). No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/outfitter';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** How near two measures stand when they are one: the record's own digits. */
const DIGITS = 3;
/** A picture at its file's own size. */
const WHOLE = 1;
/** The most a rounded side stands from its measure: half a pixel. */
const HALF = 0.5;
/** The list of the approved pictures, its columns' separator, and the catalogue. */
const APPROVED = 'references/approved/APPROVED.tsv';
const TAB = '\t';
const CATALOGUE = 'src/data/catalogue.json';
/** Where a PNG's own header says its width and its height (the PNG format: the first chunk's first two fields). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
/** The JPEG format, to read a sheet's own size: a segment opens with this byte and its marker; the two bytes after say
 * its length; a frame's head (a marker from the first of them to the last, but for the three that are tables) says the
 * height and then the width after its length and one byte of depth. */
const JPEG_OPENS = 0xff;
const JPEG_FRAME_FIRST = 0xc0;
const JPEG_FRAME_LAST = 0xcf;
const JPEG_TABLES = [0xc4, 0xc8, 0xcc];
const JPEG_FIRST_SEGMENT_AT = 2;
const JPEG_MARKER_BYTES = 2;
const JPEG_HEIGHT_AFTER = 5;
const JPEG_WIDTH_AFTER = 7;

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

/** The two tabs, in the record's order, each with its group of the catalogue and its cuts' record. */
const TABS = ['armours', 'dyes'] as const;
type Tab = (typeof TABS)[number];
const GROUP: Record<Tab, string> = { armours: 'Store and Outfitter / Armour', dyes: 'Store and Outfitter / Dyes' };
const CUTS: Record<Tab, string> = { armours: 'cuts.json', dyes: 'dyes.json' };

interface Look { id: string; name: string; picture: string; openedBy: string }
interface Room {
  previewRoomPx: Box; canvasPx: Box; canvasScale: number; oneCanvasScale: number; defaultPx: Box; defaultScale: number;
  tileRoomPx: Pair; tileHeadPx: Box; tileHeadScale: number; tileDefaultScale: number; tileHaltPx: Box; tileHaltScale: number;
}
type Window = Record<Tab, Room> & { windowPx: Pair };
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string;
  of: { key: string; planLine: string; sheet: string; sha256: string; bytes: number; px: Pair; figureBoxPx: Box };
  looks: Record<Tab, Look>; layouts: { picture: string; px: Pair };
  cut: { file: string; px: Pair; bytes: number; sha256: string };
  oneCanvas: { file: string; sha256: string; first: string; canvasPx: Pair };
  rules: { farPx: number; finePx: number };
  found: { scale: number; shiftPx: Pair; difference: number; differenceUnmoved: number; soughtFrom: number; soughtTo: number; coarse: number };
  canvasPx: Pair; oneCanvasAtPx: Pair; atPx: Pair; sizePx: Pair; headsPx: Record<Tab, Box>; windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string };
}
interface One {
  order: string[]; canvasPx: Pair; rules: { farPx: number; finePx: number };
  tabs: Record<Tab, { first: string; headPx: Box }>; at: Record<string, { atPx: Pair; sizePx: Pair }>;
  windows: Record<string, Record<Tab, { previewRoomPx: Box }> & { windowPx: Pair }>;
}
interface Piece { order: string[]; windows: Record<string, { tileRoomPx: Pair }> }
interface Words { title: string; says: string; ends: string; faults: string; file: string }
interface Catalogue { groups: Record<string, { items: Record<string, Record<string, { raw: string }>> }> }

const record = (): Record_ => json<Record_>(`${AT}/default.json`);
const one = (): One => json<One>(`${AT}/one-canvas.json`);
const piece = (tab: Tab): Piece => json<Piece>(`${AT}/${CUTS[tab]}`);
const words = (): Words => json<Words>(`${AT}/default-sheet.json`);
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const box = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (got: number[], want: number[]): void => {
  expect(got.length).toBe(want.length);
  got.forEach((v, i) => expect(v).toBeCloseTo(want[i] as number, DIGITS));
};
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
const whole = (room: Box, px: Pair): Box => box(rule.wholeOf(rect(room), { width: px[0], height: px[1] }).drawn);
/** The row of the approved list with a key, by the list's own heads. */
const approved = (key: string): Record<string, string> => {
  const lines = read(APPROVED).toString('utf8').split('\n').filter((l) => l.length > 0).map((l) => l.split(TAB));
  const heads = lines[0] as string[];
  const row = lines.find((l) => l[0] === key) ?? [];
  return Object.fromEntries(heads.map((h, i) => [h, row[i] ?? '']));
};
/** The looks of a tab whose picture the catalogue names by a key: the picture's first word. */
const looksOf = (tab: Tab, key: string): [string, Record<string, { raw: string }>][] =>
  Object.entries(json<Catalogue>(CATALOGUE).groups[GROUP[tab]]?.items ?? {}).filter(([, row]) => (row.Picture?.raw ?? '').split(' ')[0]?.replace(/;$/, '') === key);

describe('the Outfitter\'s default on the one canvas: a working cut on a working sheet (O1723)', () => {
  it('the record says what it is: no take, a working cut not approved as laid, bound nowhere, in no pack', () => {
    const r = record();
    expect(r.row).toBe('O1723');
    expect(r.takes).toBe(0);
    expect(r.status).toContain('NOT APPROVED AS LAID');
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('the sheet it is cut from is the row of the approved list, by that list\'s sha256, bytes and size', () => {
    const r = record();
    const row = approved(r.of.key);
    expect(row.sha256?.length).toBeGreaterThan(0);
    expect([r.of.sheet, r.of.sha256, String(r.of.bytes), r.of.px.map(String), r.of.planLine]).toEqual([basename(row.source_path ?? ''), row.sha256, row.bytes, [row.width, row.height], row.plan_line]);
  });

  it('the catalogue gives that row for the picture of one armour and of one dye, each owned from the start, and the record names them', () => {
    const r = record();
    for (const tab of TABS) {
      const got = looksOf(tab, r.of.key);
      expect(got.length).toBe(1);
      const [id, row] = got[0] as [string, Record<string, { raw: string }>];
      expect(r.looks[tab]).toEqual({ id, name: row['Shown name']?.raw, picture: row.Picture?.raw, openedBy: row['Opened by']?.raw });
      expect(r.looks[tab].openedBy).toMatch(/^Owned from start/);
    }
  });

  it('neither look is a cut of the pieces before', () => {
    const r = record();
    for (const tab of TABS) {
      expect(piece(tab).order.length).toBeGreaterThan(0);
      expect(piece(tab).order).not.toContain(r.looks[tab].id);
      expect(one().order).not.toContain(r.looks[tab].id);
    }
  });

  it('the figure\'s box lies in the sheet', () => {
    const b = record().of.figureBoxPx;
    const px = record().of.px;
    expect(b[2] * b[3]).toBeGreaterThan(0);
    expect(Math.min(b[0], b[1])).toBeGreaterThanOrEqual(0);
    expect(b[0] + b[2]).toBeLessThanOrEqual(px[0]);
    expect(b[1] + b[3]).toBeLessThanOrEqual(px[1]);
  });

  it('the cut is the file the record names, a PNG of the box\'s size by its own header', () => {
    const r = record();
    const rel = `${AT}/${r.cut.file}`;
    expect(r.cut.file).toBe(`default/${r.looks.armours.id}.png`);
    expect(has(rel), rel).toBe(true);
    expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([r.cut.bytes, r.cut.sha256]);
    const bytes = read(rel);
    expect([bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(r.cut.px);
    expect(r.cut.px).toEqual([r.of.figureBoxPx[2], r.of.figureBoxPx[3]]);
  });

  it('the record is of the one canvas as that lies in the tree', () => {
    const r = record();
    expect(r.oneCanvas).toEqual({ file: 'one-canvas.json', sha256: sha(`${AT}/one-canvas.json`), first: one().tabs.armours.first, canvasPx: one().canvasPx });
  });

  it('the default is not larger than its file, and its size is its file\'s at the one scale', () => {
    const r = record();
    expect(r.found.scale).toBeGreaterThan(0);
    expect(r.found.scale).toBeLessThanOrEqual(WHOLE);
    r.sizePx.forEach((side, k) => expect(Math.abs(side - (r.cut.px[k] as number) * r.found.scale)).toBeLessThanOrEqual(HALF));
  });

  it('the scale lies inside the scales sought, and not at their least', () => {
    const f = record().found;
    expect(f.soughtTo).toBeLessThanOrEqual(WHOLE);
    expect(f.coarse).toBeGreaterThan(f.soughtFrom);
    expect(f.coarse).toBeLessThanOrEqual(f.soughtTo);
    expect(f.scale).toBeGreaterThan(f.soughtFrom);
  });

  it('it stands with its right edge and its foot on the first armour\'s, moved by the shift the record names, no farther than the fourth piece\'s reach', () => {
    const r = record();
    const first = one().at[r.oneCanvas.first] as { atPx: Pair; sizePx: Pair };
    const on = [0, 1].map((k) => (r.oneCanvasAtPx[k] as number) + (first.atPx[k] as number) + (first.sizePx[k] as number));
    const got = [0, 1].map((k) => (r.atPx[k] as number) + (r.sizePx[k] as number));
    expect([(got[0] as number) - (on[0] as number), (got[1] as number) - (on[1] as number)]).toEqual(r.found.shiftPx);
    expect([r.rules.farPx, r.rules.finePx]).toEqual([one().rules.farPx, one().rules.finePx]);
    expect(r.rules.farPx + r.rules.finePx).toBeGreaterThan(0);
    for (const v of r.found.shiftPx) expect(Math.abs(v)).toBeLessThanOrEqual(r.rules.farPx + r.rules.finePx);
  });

  it('its horse lies nearer over the first armour\'s as laid than at its file\'s size unmoved', () => {
    const f = record().found;
    expect(f.difference).toBeGreaterThanOrEqual(0);
    expect(f.difference).toBeLessThan(f.differenceUnmoved);
  });

  it('the canvas of the twenty is the least box that holds the fifth piece\'s canvas and the default', () => {
    const r = record();
    const boxes: Box[] = [[...r.oneCanvasAtPx, ...r.oneCanvas.canvasPx], [...r.atPx, ...r.sizePx]];
    expect(Math.min(...boxes.map((b) => b[0]))).toBe(0);
    expect(Math.min(...boxes.map((b) => b[1]))).toBe(0);
    expect([Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))]).toEqual(r.canvasPx);
  });

  it('each head is the fifth piece\'s box moved with its canvas, and lies in the canvas', () => {
    const r = record();
    for (const tab of TABS) {
      const b = one().tabs[tab].headPx;
      const h = r.headsPx[tab];
      expect(h).toEqual([b[0] + r.oneCanvasAtPx[0], b[1] + r.oneCanvasAtPx[1], b[2], b[3]]);
      expect(Math.min(h[0], h[1])).toBeGreaterThanOrEqual(0);
      expect(h[0] + h[2]).toBeLessThanOrEqual(r.canvasPx[0]);
      expect(h[1] + h[3]).toBeLessThanOrEqual(r.canvasPx[1]);
    }
  });

  it('in each of the four windows the rooms are the fifth piece\'s', () => {
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(Object.keys(one().windows).sort());
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const [family, w] of Object.entries(r.windows)) {
      expect(w.windowPx).toEqual(one().windows[family]?.windowPx);
      for (const tab of TABS) expect(w[tab].previewRoomPx).toEqual(one().windows[family]?.[tab].previewRoomPx);
    }
  });

  it('the canvas is laid in each tab\'s room as the game lays a picture whole, and the default is drawn where the canvas puts it, never larger than its file', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const tab of TABS) {
        const c = w[tab];
        near(c.canvasPx, whole(c.previewRoomPx, r.canvasPx));
        expect(c.canvasScale).toBeCloseTo(c.canvasPx[2] / r.canvasPx[0], DIGITS);
        const laid = whole(c.previewRoomPx, r.canvasPx);
        const by = laid[2] / r.canvasPx[0];
        near(c.defaultPx, [laid[0] + r.atPx[0] * by, laid[1] + r.atPx[1] * by, r.sizePx[0] * by, r.sizePx[1] * by]);
        expect(c.defaultScale).toBeCloseTo(c.canvasScale * r.found.scale, DIGITS);
        expect(c.defaultScale).toBeLessThanOrEqual(WHOLE);
      }
    }
  });

  it('on the tile the head\'s box is laid whole in the tile\'s room of the tab\'s piece, and the default is not drawn larger than its file there', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const [family, w] of Object.entries(r.windows)) {
      for (const tab of TABS) {
        const c = w[tab];
        const h = r.headsPx[tab];
        expect(c.tileRoomPx).toEqual(piece(tab).windows[family]?.tileRoomPx);
        near(c.tileHeadPx, whole([0, 0, ...c.tileRoomPx], [h[2], h[3]]));
        expect(c.tileHeadScale).toBeCloseTo(c.tileHeadPx[2] / h[2], DIGITS);
        expect(c.tileDefaultScale).toBeCloseTo(c.tileHeadScale * r.found.scale, DIGITS);
        expect(c.tileDefaultScale).toBeLessThanOrEqual(WHOLE);
        near(c.tileHaltPx, whole([0, 0, ...c.tileRoomPx], r.layouts.px));
      }
    }
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, and the size in its name is the JPEG\'s own', () => {
    const r = record();
    const rel = join(AT, r.sheet.file).split('\\').join('/');
    expect(rel).toMatch(/^assets-src\/rider\/proof\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
    expect(rel).toContain(words().file);
    expect(has(rel), rel).toBe(true);
    expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([r.sheet.bytes, r.sheet.sha256]);
    expect(r.sheet.bytes).toBeLessThan(MOST_BYTES);
    const named = /- (\d+)x(\d+)\.jpg$/.exec(rel);
    expect(jpegPx(read(rel))).toEqual([Number(named?.[1]), Number(named?.[2])]);
  });

  it('the sheet\'s words say it is not approved and what a fresh eye would fault', () => {
    const w = words();
    expect(record().row.length).toBeGreaterThan(0);
    expect(w.title).toContain('NOT APPROVED');
    expect(w.file).toContain('not approved');
    expect(w.faults.length).toBeGreaterThan(w.title.length);
    expect(w.says.length).toBeGreaterThan(0);
    expect(w.ends.length).toBeGreaterThan(0);
  });

  it('the sheet\'s words name, under DOES NOT MATCH, the plan\'s line of the preview\'s weapon', () => {
    const w = words();
    expect(record().row.length).toBeGreaterThan(0);
    const after = w.faults.split('DOES NOT MATCH')[1] ?? '';
    expect(after).toContain('game-plan/SCREENS-menus.md l.506');
    expect(after).toContain('lance');
  });

  it('the script carries its pick with its undo and the catalogue\'s two lines', () => {
    expect(record().row.length).toBeGreaterThan(0);
    const script = read(`${AT}/default.py`).toString('utf8');
    // The comment is read as running words: a line's end and the mark of the next comment line stand for one blank.
    const pick = (script.split('\n# PICK (')[1]?.split('\nKEY = ')[0] ?? '').split('\n# ').join(' ');
    expect(pick).toContain('game-plan/GAME-PLAN-catalogue.md l.36 and l.62');
    expect(pick).toContain('the plan is silent');
    expect(pick).toContain('UNDO:');
  });

  it('the script calls no remover, and no write line of it holds the letters of the tree\'s root, of public nor of src/ (their letters are held, not where they write)', () => {
    expect(record().row.length).toBeGreaterThan(0);
    const script = read(`${AT}/default.py`).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
    const written = script.split('\n').filter((l) => /\.save\(|open\(.*'w'\)/.test(l));
    expect(written.length).toBeGreaterThan(0);
    for (const l of written) expect(l).not.toMatch(/ROOT|public|src\//);
  });
});
