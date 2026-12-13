// THE OUTFITTER'S DYES, THIRD PIECE: THE ARMOUR DYES OF APPROVED ROUND PICTURES, CUT BY A SCRIPT AND LAID IN THE TWO
// ROOMS OF THE OUTFITTER'S DYES TAB IN THE FOUR WINDOWS, A WORKING SHEET, NOT APPROVED AS LAID (the mapper's row
// O1723: "The Outfitter's plinth holds no figure and its tiles are bare: the cosmetics have no picture in the app").
// WRITTEN RED FIRST: on the tree before the record every clause fails, since neither the record nor a cut nor the
// sheet stands. The script is `assets-src/rider/outfitter/dyes.py`; its record `dyes.json`; the sheet's words and
// the Round pictures it cuts `dyes-sheet.json`; the cuts lie in `assets-src/rider/outfitter/dyes/`; the sheet in
// `assets-src/rider/proof/`. What a figure is and how it is cut is the first piece's (`cut.py`, held by
// tests/world/rider/outfitter-cuts.test.ts).
// WHAT IS HELD: the record says what it is (no take, working cuts, not approved as laid, bound nowhere, in no
// pack); each Round picture cut is a row of the approved list, by its blob, its sha256 and its bytes; the cuts are
// the catalogue's dyes whose `Picture` names a figure of those pictures, each by its picture and its figure, no two
// of one figure; every dye of the catalogue is cut or named as not cut, and each dye not cut carries its true
// reason (its Round picture has no row of the approved list, or its picture is a row that is no Round picture of
// this piece and whose tile asks no picture of its own: Original Colours, the knight's own); each cut is the
// file the record names, byte for byte, of the size of its box, and
// its box lies in its Round picture; a cut names the picture its tile asks of the layout; neither the kit's
// register nor the menus' pack names a cut; in each of the four windows the room over the plinth and the tile's
// picture are the layout's boxes in the window's pixels; a cut is laid in each as the game lays a picture whole
// (src/ui/art-fill.ts `wholeOf`), never larger than its file; how large the rider is drawn, and by how much that
// differs from one dye to another, is the record's own arithmetic of its seen pixels; the sheet is the file the
// record names, under the proofs' most bytes, and its words say it is not approved and what a fresh eye would
// fault; the script removes no file.
// WHAT IS NOT HELD: that a cut holds the Round picture's own pixels, nor the count of its seen pixels (the Round
// pictures are not laid on this tree and the tests decode no PNG: the script takes a Round picture by its sha256
// and the cut's own sha256 is held here); that the game draws a cut (it draws none: the pack and the binding are
// not the painter's); how it reads (the sheet's matter, the lead's and Brandon's). No number of the game is typed
// here.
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
const APPROVED = 'references/approved/APPROVED.tsv';
const CATALOGUE = 'src/data/catalogue.json';
const GROUP = 'Store and Outfitter / Dyes';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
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
/** How near two measures stand when they are one: the record's own digits. */
const DIGITS = 3;
/** How near two sides in pixels stand when they are one: the record rounds a scale before it is read here. */
const SIDE_DIGITS = 1;
/** The head of the name a layout asks for a look's picture, and its tail. */
const ASKED_HEAD = 'art/cache/';
const ASKED_TAIL = '.webp';
/** A Round picture's key and a figure's number at the head of the catalogue's `Picture`. */
const FIGURE = /^([A-Z]+\d+)-(\d+)/;
/** The record's word of a dye left uncut for want of a row of the approved list. */
const NO_ROW = 'its Round picture has no row of the approved list';
/** The record's word of a dye left uncut whose picture is a row of the approved list and no Round picture of this piece. */
const NOT_ASKED = 'its picture is a row of the approved list and no Round picture of this piece';
/** A picture at its file's own size. */
const WHOLE = 1;

type Box = [number, number, number, number];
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
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Catalogue { groups: Record<string, { order: string[]; items: Record<string, Record<string, { raw: string }>> }> }
interface Source { key: string; tier: string; file: string; blob: string; sha256: string; bytes: number; px: [number, number]; figures: number; cut: number; notCut: number[] }
interface Cut { id: string; name: string; sheet: string; figure: number; boxPx: Box; px: [number, number]; seenPx: number; layoutPicture: string | null; file: string; bytes: number; sha256: string }
interface NotCut { id: string; name: string; picture: string; row: string | null; why: string; layoutPicture: string | null }
interface Laid { previewPx: Box; previewScale: number; previewShareOfRoom: number; seenSidePx: number; tilePx: Box; tileScale: number; tileSeenSidePx: number }
interface Window { layout: string; windowPx: [number, number]; pxPerPt: number; previewRoomPx: Box; tileRoomPx: [number, number]; seenSideSpread: number; tileSeenSideSpread: number; laid: Record<string, Laid> }
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string;
  sources: Source[]; order: string[]; cuts: Record<string, Cut>; notCut: NotCut[]; windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string } | null;
}
interface Words { sheets: string[]; title: string; says: string; faults: string; file: string }

const record = (): Record_ => json<Record_>(`${AT}/dyes.json`);
const words = (): Words => json<Words>(`${AT}/dyes-sheet.json`);
const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const box = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (got: number[], want: number[]): void => {
  expect(got.length).toBe(want.length);
  got.forEach((v, i) => expect(v).toBeCloseTo(want[i] as number, DIGITS));
};
/** The rows of the approved list by their key, as its own first line names the columns. */
const approved = (): Record<string, Record<string, string>> => {
  const [head, ...lines] = read(APPROVED).toString('utf8').split('\n').filter((l) => l.length > 0);
  const columns = (head as string).split('\t');
  return Object.fromEntries(lines.map((l) => l.split('\t')).map((cells) => [cells[0], Object.fromEntries(columns.map((c, i) => [c, cells[i] ?? '']))]));
};
/** The catalogue's dyes whose `Picture` names a figure of one of the Round pictures asked, as `<picture>-<n>`, in the catalogue's order. */
const wanted = (sheets: string[]): { id: string; sheet: string; figure: number }[] => {
  const group = json<Catalogue>(CATALOGUE).groups[GROUP];
  if (group === undefined) throw new Error(`the catalogue holds no group ${GROUP}`);
  return group.order.flatMap((id) => {
    const m = FIGURE.exec(group.items[id]?.Picture?.raw ?? '');
    return m !== null && sheets.includes(m[1] as string) ? [{ id, sheet: m[1] as string, figure: Number(m[2]) }] : [];
  });
};
/** The two rooms of a look's picture in a window's layout, in the window's pixels. */
const rooms = (w: Window): { preview: Box; tile: [number, number] } => {
  const els = flat(json<Layout>(w.layout).elements);
  const preview = els.filter((el) => el.name.startsWith(PREVIEW) && el.picture !== undefined);
  const tiles = els.filter((el) => el.name.startsWith(TILE_HEAD) && el.name.endsWith(TILE_TAIL) && el.picture !== undefined);
  expect(preview.length).toBe(WHOLE);
  const sizes = [...new Set(tiles.map((el) => `${(el.box as Box)[2]} ${(el.box as Box)[3]}`))];
  expect(sizes.length).toBe(WHOLE);
  expect([...new Set([...preview, ...tiles].map((el) => el.fit))]).toEqual(['contain']);
  const [tw, th] = (sizes[0] as string).split(' ').map(Number) as [number, number];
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

describe('the Outfitter\'s dyes of approved Round pictures, cut by a script: working cuts on a working sheet (O1723)', () => {
  it('the record says what it is: no take, working cuts not approved as laid, bound nowhere, in no pack', () => {
    const r = record();
    expect(r.row).toBe('O1723');
    expect(r.takes).toBe(0);
    expect(r.status).toContain('NOT APPROVED');
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('each Round picture cut is a row of the approved list, by its blob, its sha256 and its bytes', () => {
    const r = record();
    const rows = approved();
    expect(r.sources.map((s) => s.key)).toEqual(words().sheets);
    for (const s of r.sources) {
      const row = rows[s.key];
      expect(row, s.key).toBeDefined();
      expect([s.file, s.blob, s.sha256, String(s.bytes), s.tier]).toEqual([row?.source_path, row?.blob, row?.sha256, row?.bytes, row?.tier]);
      expect([String(s.px[0]), String(s.px[1])]).toEqual([row?.width, row?.height]);
    }
  });

  it('the cuts are the catalogue\'s dyes whose Picture names a figure of those pictures, in the catalogue\'s order', () => {
    const r = record();
    const want = wanted(words().sheets);
    expect(want.length).toBeGreaterThan(0);
    expect(r.order).toEqual(want.map((w) => w.id));
    expect(Object.keys(r.cuts).sort()).toEqual([...r.order].sort());
    for (const w of want) expect([r.cuts[w.id]?.sheet, r.cuts[w.id]?.figure]).toEqual([w.sheet, w.figure]);
  });

  it('no cut is of a figure its Round picture does not hold, and no two cuts are of one figure', () => {
    const r = record();
    const seen = new Set<string>();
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

  it('each cut is the file the record names, byte for byte, a PNG of the size of its box', () => {
    const r = record();
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      const rel = `${AT}/${c.file}`;
      expect(has(rel), rel).toBe(true);
      expect(c.file).toBe(`dyes/${id}.png`);
      expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([c.bytes, c.sha256]);
      const png = read(rel);
      expect([png.readUInt32BE(PNG_WIDTH_AT), png.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(c.px);
      expect(c.px).toEqual([c.boxPx[2], c.boxPx[3]]);
    }
  });

  it('each cut\'s box lies in its Round picture', () => {
    const r = record();
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      const s = r.sources.find((x) => x.key === c.sheet) as Source;
      expect(c.boxPx[0]).toBeGreaterThanOrEqual(0);
      expect(c.boxPx[1]).toBeGreaterThanOrEqual(0);
      expect(c.boxPx[0] + c.boxPx[2]).toBeLessThanOrEqual(s.px[0]);
      expect(c.boxPx[1] + c.boxPx[3]).toBeLessThanOrEqual(s.px[1]);
    }
  });

  it('every dye of the catalogue is cut or is named as not cut, each once', () => {
    const r = record();
    const group = json<Catalogue>(CATALOGUE).groups[GROUP];
    expect([...r.order, ...r.notCut.map((n) => n.id)].sort()).toEqual([...(group?.order ?? [])].sort());
    for (const n of r.notCut) expect(n.picture).toBe(group?.items[n.id]?.Picture?.raw);
  });

  it('a dye not cut carries its true reason: no row of the approved list, or a row that is no Round picture of this piece and whose tile asks no picture of its own', () => {
    const r = record();
    const rows = approved();
    const sheets = words().sheets;
    expect(r.order.length).toBeGreaterThan(0);
    for (const n of r.notCut) {
      const m = FIGURE.exec(n.picture);
      expect(m, n.id).not.toBeNull();
      const [whole, key] = m as unknown as [string, string];
      // the approved list keys a picture alone (CO3) or a picture and its figure together (the knight's own)
      const row = rows[whole] !== undefined ? whole : rows[key] !== undefined ? key : null;
      expect(n.row, n.id).toBe(row);
      expect(n.why, n.id).toBe(row === null ? NO_ROW : NOT_ASKED);
      if (row !== null) {
        expect(sheets, n.id).not.toContain(key);
        expect(n.layoutPicture, n.id).not.toBe(`${ASKED_HEAD}${n.id}${ASKED_TAIL}`);
      }
    }
  });

  it('a cut names the picture its tile asks of the layout in every window: the name a binder would lay it under', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      const names = asked(w);
      for (const id of r.order) {
        const c = r.cuts[id] as Cut;
        expect(c.layoutPicture).toBe(`${ASKED_HEAD}${id}${ASKED_TAIL}`);
        expect(names[c.name]).toBe(c.layoutPicture);
      }
      for (const n of r.notCut) expect(names[n.name]).toBe(n.layoutPicture);
    }
  });

  it('a cut holds seen pixels, and no more than its box holds', () => {
    const r = record();
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const c = r.cuts[id] as Cut;
      expect(c.seenPx).toBeGreaterThan(0);
      expect(c.seenPx).toBeLessThanOrEqual(c.px[0] * c.px[1]);
    }
  });

  it('neither the kit\'s register nor the menus\' pack names a cut: it is bound nowhere', () => {
    const r = record();
    const parts = Object.keys(json<{ parts: Record<string, unknown> }>(`${KIT}/register.json`).parts);
    const sheets = json<{ sheets: { name: string; file: string }[] }>(`${PACK}/pack.json`).sheets;
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      expect(parts.filter((p) => p.endsWith(`.${id}`))).toEqual([]);
      expect(sheets.filter((s) => s.name.endsWith(`.${id}`) || s.file.includes(id))).toEqual([]);
    }
  });

  it('in each of the four windows the room over the plinth and the tile\'s picture are the layout\'s boxes in the window\'s pixels', () => {
    const r = record();
    const shapes = json<Rules>('src/data/ui/rules.json').shapes;
    expect(Object.keys(r.windows).sort()).toEqual(Object.keys(shapes).sort());
    for (const [family, w] of Object.entries(r.windows)) {
      const shape = shapes[family] as Rules['shapes'][string];
      expect(w.layout.endsWith(`_${family}.json`)).toBe(true);
      expect(w.pxPerPt).toBe(shape.px_per_pt);
      expect(w.windowPx).toEqual(shape.pt.map((v) => v * shape.px_per_pt));
      const { preview, tile } = rooms(w);
      near(w.previewRoomPx, preview);
      near(w.tileRoomPx, tile);
    }
  });

  it('a cut is laid in the room over the plinth as the game lays a picture whole', () => {
    const r = record();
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
    const r = record();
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
    const r = record();
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) {
        const l = w.laid[id] as Laid;
        expect(l.previewScale).toBeLessThanOrEqual(WHOLE);
        expect(l.tileScale).toBeLessThanOrEqual(WHOLE);
        expect(l.previewShareOfRoom).toBeLessThanOrEqual(WHOLE);
      }
    }
  });

  it('how large the rider is drawn in the room over the plinth is its scale there times the root of its seen pixels, and a window\'s spread the largest over the least', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) expect((w.laid[id] as Laid).seenSidePx).toBeCloseTo(side(r.cuts[id] as Cut, (w.laid[id] as Laid).previewScale), SIDE_DIGITS);
      expect(w.seenSideSpread).toBeCloseTo(spread(r.order.map((id) => (w.laid[id] as Laid).seenSidePx)), DIGITS);
      expect(w.seenSideSpread).toBeGreaterThanOrEqual(WHOLE);
    }
  });

  it('how large the rider is drawn on a tile is its scale there times the root of its seen pixels, and a window\'s spread the largest over the least', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const id of r.order) expect((w.laid[id] as Laid).tileSeenSidePx).toBeCloseTo(side(r.cuts[id] as Cut, (w.laid[id] as Laid).tileScale), SIDE_DIGITS);
      expect(w.tileSeenSideSpread).toBeCloseTo(spread(r.order.map((id) => (w.laid[id] as Laid).tileSeenSidePx)), DIGITS);
      expect(w.tileSeenSideSpread).toBeGreaterThanOrEqual(WHOLE);
    }
  });

  it('the sheet is the file the record names, under the proofs\' most bytes', () => {
    const r = record();
    expect(r.sheet).not.toBeNull();
    const rel = join(AT, r.sheet?.file ?? '').split('\\').join('/');
    expect(rel).toMatch(/^assets-src\/rider\/proof\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
    expect(rel).toContain(words().file);
    expect(has(rel), rel).toBe(true);
    expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([r.sheet?.bytes, r.sheet?.sha256]);
    expect(r.sheet?.bytes).toBeLessThan(MOST_BYTES);
  });

  it('the sheet\'s words say it is not approved and what a fresh eye would fault', () => {
    const w = words();
    expect(record().order.length).toBeGreaterThan(0);
    expect(w.title).toContain('NOT APPROVED');
    expect(w.file).toContain('not approved');
    expect(w.faults.length).toBeGreaterThan(w.title.length);
    expect(w.says.length).toBeGreaterThan(0);
  });

  it('the script removes no file', () => {
    expect(record().order.length).toBeGreaterThan(0);
    const script = read(`${AT}/dyes.py`).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
  });
});
