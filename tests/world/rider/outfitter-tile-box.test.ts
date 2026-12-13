// THE OUTFITTER, EIGHTH PIECE: ONE BOX A TAB. Every look of a tab that is cut stands on the one canvas of the fifth
// piece, and its tile shows one box of that canvas, the same for every look of the tab; the room over the plinth
// shows the whole rider as before. WORKING LOOKS ON WORKING SHEETS, NOT APPROVED (the mapper's row O1723; the lead's
// kp130 (1) of Dec 13, 2026, 5:51 AM MT: "one box a tab, the same for every look of that tab, cut from the one canvas,
// so that from tile to tile only the look turns; cut by the script, nothing painted, no take").
// WRITTEN RED FIRST: on the tree before the cure every clause fails, since neither the script, its words, its record
// nor a tile's cut stands. The script is `assets-src/rider/outfitter/tile-box.py`; its record `tile-box.json`; its
// words `tile-box-sheet.json`; the tiles' cuts in `tile-box/`; a sheet a tab in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is; it is of the one canvas's record and of the records its words name, as
// those lie in the tree; its tabs are the words' and none is the banners'; a tab's looks are the looks of its group
// that are cut, in the catalogue's order, each once; a look of the one canvas keeps its place there; every other
// look carries its record's cut and stands no larger than its file, the cuts of one Round picture at one scale that
// lies in the search the record names, its right edge and its foot on the first armour's but for the shift named,
// moved no farther than the fourth piece's reach, at no edge of the search; what stands out of the canvas is named
// truly; a tab's box is the words' four shares of the canvas and lies in it; a tile's cut is the file the record
// names, a PNG of the size named, the tab's box taken from the look's own file at the file's pixels, and holds seen
// pixels; no cut is bound; in the four windows the rooms are the records', the box is laid on a tile as the game
// lays a picture whole, no tile's cut is drawn larger than its file, and every look is drawn larger on its tile than
// when its cut lay whole there; a sheet a tab is the file the record names; the words say what a sheet is; the
// script carries its picks and removes nothing.
// WHAT IS NOT HELD: that a box is where an eye would set it and that a look stands where an eye would set its horse
// (the sheets' matter); that the game draws a tile's cut (it draws none: bound nowhere). No number of the game is
// typed here.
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
const SCRIPT = `${AT}/tile-box.py`;
const RECORD = `${AT}/tile-box.json`;
const WORDS = 'tile-box-sheet.json';
const ONE = 'one-canvas.json';
const FOURTH = 'dyes-canvas.json';
const CUTS = 'tile-box';
const CATALOGUE = 'src/data/catalogue.json';
const RULES = 'src/data/ui/rules.json';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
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
/** The last digit the record keeps of a scale: what a rounded scale may stand from its measure. */
const LAST_DIGIT = 0.001;
/** A picture at its file's own size; one of a kind. */
const WHOLE = 1;
/** The most a rounded side stands from its measure: half a pixel. */
const HALF = 0.5;
/** The tab of the one canvas whose first cut is the horse every look is set on. */
const FIRST_TAB = 'armours';
/** The catalogue's group no tab of this piece is of: a banner is no rider. */
const BANNERS = 'Store and Outfitter / Banners';
/** The lead's word the boxes stand by, and the lead's word the looks with no row stand by. */
const RULING = 'kp130 (1)';
const NO_ROW_RULING = 'kp128 (1)';
/** What stands before the first mark of a split: one piece. */
const FIRST_PIECE = 1;
/** How many picks the script carries: the scales sought, the boxes, the file's own pixels, no box for the banners, a sheet a tab. */
const PICKS = 5;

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
interface Sought { round: string; level: number; shiftPx: Pair; difference: number; atTheEdgeOfTheSearch: boolean }
interface Tile { file: string; bytes: number; sha256: string; px: Pair; ofFilePx: Box; seenPx: number; seenShare: number }
interface Place { tab: string; of: string; file: string; sha256: string; standing: string; atPx: Pair; scale: number; sizePx: Pair; sought: Sought | null; outOfCanvasPx: Box; tile: Tile }
interface Tab { group: string; records: string[]; shows: string; boxPx: Box; order: string[] }
interface Win { previewRoomPx: Box; tileRoomPx: Pair; boxOnTilePx: Box; boxScale: number; cutScale: Pair; wholeCutScale: Pair; timesAsLarge: Pair }
interface Sheet { file: string; bytes: number; sha256: string }
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string; words: string; of: { file: string; sha256: string }[];
  rules: { farPx: number; finePx: number; near: number[]; finerSteps: number; stepOfScale: number };
  canvasPx: Pair; first: string; tabs: Record<string, Tab>; at: Record<string, Place>; windows: Record<string, Record<string, Win>>; sheets: Record<string, Sheet> | null;
}
interface WordsTab { tab: string; group: string; records: string[]; shows: string; box: Box; aRow: number; title: string; says: string; ends: string; faults: string; file: string }
interface Words { what: string; standing: string; tabs: WordsTab[] }
interface One { canvasPx: Pair; tabs: Record<string, { first: string }>; at: Record<string, { tab: string; file: string; sha256: string; atPx: Pair; scale: number; sizePx: Pair }> }
interface Unlisted { group: string; order: string[]; cuts: Record<string, { file: string; sha256: string; standing: string; sheet: string; px: Pair }>; windows: Record<string, { previewRoomPx: Box; tileRoomPx: Pair }> }
interface Catalogue { groups: Record<string, { order: string[] }> }

const record = (): Record_ => json<Record_>(RECORD);
const words = (): Words => json<Words>(`${AT}/${WORDS}`);
const one = (): One => json<One>(`${AT}/${ONE}`);
const unlisted = (name: string): Unlisted => json<Unlisted>(`${AT}/${name}`);
const near = (got: number[], want: number[]): void => {
  expect(got.length).toBe(want.length);
  got.forEach((v, i) => expect(v).toBeCloseTo(want[i] as number, DIGITS));
};
/** A PNG's own width and height, by its header. */
const pngPx = (rel: string): Pair => {
  const bytes = read(rel);
  return [bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)];
};
/** Every look of the record with its place, tab by tab in the tabs' order: none is a clause's stop. */
const looks = (r: Record_): { id: string; tab: Tab; p: Place }[] => {
  const all = Object.values(r.tabs).flatMap((tab) => tab.order.map((id) => ({ id, tab, p: r.at[id] as Place })));
  expect(all.length).toBeGreaterThan(0);
  return all;
};
/** The looks this piece set on the canvas: those of no row of the approved list. */
const set = (r: Record_): { id: string; p: Place; s: Sought }[] => {
  const all = looks(r).flatMap((l) => (l.p.sought === null ? [] : [{ id: l.id, p: l.p, s: l.p.sought }]));
  expect(all.length).toBeGreaterThan(0);
  return all;
};
/** The right edge and the foot of a place. */
const corner = (p: { atPx: Pair; sizePx: Pair }): Pair => [p.atPx[0] + p.sizePx[0], p.atPx[1] + p.sizePx[1]];
/** The scale at which a picture laid whole is drawn in a tile's picture. */
const wholeScale = (tile: Pair, px: Pair): number => rule.wholeOf({ x: 0, y: 0, width: tile[0], height: tile[1] }, { width: px[0], height: px[1] }).drawn.width / px[0];
/** The least and the largest of a list. */
const ends = (list: number[]): Pair => [Math.min(...list), Math.max(...list)];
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

describe('the Outfitter\'s tiles, one box a tab cut from the one canvas: working looks on working sheets (O1723, kp130 (1))', () => {
  it('the record says what it is: no take, working cuts not approved, bound nowhere, in no pack', () => {
    const r = record();
    expect([r.row, r.takes, r.words]).toEqual(['O1723', 0, WORDS]);
    expect(r.status).toContain('WORKING');
    expect(r.status).toContain('NOT APPROVED');
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('it is of the one canvas\'s record and of every record its words name, as those lie in the tree', () => {
    const r = record();
    expect(r.of.map((o) => o.file)).toEqual([ONE, ...words().tabs.flatMap((t) => t.records)]);
    for (const o of r.of) expect(sha(`${AT}/${o.file}`), o.file).toBe(o.sha256);
  });

  it('its tabs are the words\' tabs in their order, each with its group, its records and what its box shows', () => {
    const r = record();
    const w = words();
    expect(w.tabs.length).toBeGreaterThan(0);
    expect(Object.keys(r.tabs)).toEqual(w.tabs.map((t) => t.tab));
    for (const t of w.tabs) expect([r.tabs[t.tab]?.group, r.tabs[t.tab]?.records, r.tabs[t.tab]?.shows]).toEqual([t.group, t.records, t.shows]);
  });

  it('no tab is of the banners: a banner is no rider and stands on no canvas', () => {
    const w = words();
    expect(w.tabs.length).toBeGreaterThan(0);
    expect(w.tabs.filter((t) => t.group === BANNERS)).toEqual([]);
  });

  it('a tab\'s looks are the looks of its group that stand on the one canvas in that tab or are cut in its records, in the catalogue\'s order, each once', () => {
    const r = record();
    const o = one();
    const groups = json<Catalogue>(CATALOGUE).groups;
    for (const [name, tab] of Object.entries(r.tabs)) {
      const cut = [...Object.keys(o.at).filter((id) => o.at[id]?.tab === name), ...tab.records.flatMap((rec) => unlisted(rec).order)];
      expect(new Set(cut).size).toBe(cut.length);
      expect(tab.order).toEqual((groups[tab.group]?.order ?? []).filter((id) => cut.includes(id)));
      expect(tab.order.length).toBe(cut.length);
    }
    expect(Object.keys(r.at)).toEqual(Object.values(r.tabs).flatMap((t) => t.order));
  });

  it('a look of the one canvas keeps its file, its place, its scale and its size there, and is not set anew', () => {
    const r = record();
    const o = one();
    const kept = looks(r).filter((l) => l.p.of === ONE);
    expect(kept.length).toBe(Object.keys(o.at).filter((id) => o.at[id]?.tab !== undefined && r.tabs[o.at[id]?.tab as string] !== undefined).length);
    for (const { id, p } of kept) {
      const was = o.at[id];
      expect([p.file, p.sha256, p.atPx, p.scale, p.sizePx, p.sought], id).toEqual([was?.file, was?.sha256, was?.atPx, was?.scale, was?.sizePx, null]);
    }
  });

  it('every other look carries the file, the sha256 and the standing of its record\'s cut, and that file lies in the tree so', () => {
    const r = record();
    for (const { id, p, s } of set(r)) {
      const c = unlisted(p.of).cuts[id];
      expect([p.file, p.sha256, p.standing, s.round], id).toEqual([c?.file, c?.sha256, c?.standing, c?.sheet]);
      expect(sha(`${AT}/${p.file}`), id).toBe(p.sha256);
    }
  });

  it('no look stands larger than its file, and its size on the canvas is its file\'s at its scale', () => {
    const r = record();
    for (const { id, p } of looks(r)) {
      const px = pngPx(`${AT}/${p.file}`);
      expect(p.scale, id).toBeGreaterThan(0);
      expect(p.scale, id).toBeLessThanOrEqual(WHOLE);
      expect(Math.abs(p.sizePx[0] - px[0] * p.scale), id).toBeLessThanOrEqual(HALF);
      expect(Math.abs(p.sizePx[1] - px[1] * p.scale), id).toBeLessThanOrEqual(HALF);
    }
  });

  it('the cuts of one Round picture stand at one scale', () => {
    const r = record();
    const scales = new Map<string, Set<number>>();
    for (const { p, s } of set(r)) scales.set(`${p.of} ${s.round}`, (scales.get(`${p.of} ${s.round}`) ?? new Set<number>()).add(p.scale));
    for (const [key, got] of scales) expect(got.size, key).toBe(WHOLE);
  });

  it('the level of a Round picture is the scale at which its tallest cut is as high as the first armour, and its scale lies in the search around it, never over the file\'s size', () => {
    const r = record();
    const first = r.at[r.first] as Place;
    const all = set(r);
    for (const { id, p, s } of all) {
      const tallest = Math.max(...all.filter((q) => q.p.of === p.of && q.s.round === s.round).map((q) => pngPx(`${AT}/${q.p.file}`)[1]));
      expect(s.level, id).toBeCloseTo(pngPx(`${AT}/${first.file}`)[1] / tallest, DIGITS);
      const reach = r.rules.finerSteps * r.rules.stepOfScale * s.level;
      expect(p.scale, id).toBeGreaterThanOrEqual(Math.min(WHOLE, s.level * Math.min(...r.rules.near)) - reach - LAST_DIGIT);
      expect(p.scale, id).toBeLessThanOrEqual(Math.min(WHOLE, s.level * Math.max(...r.rules.near) + reach + LAST_DIGIT));
    }
  });

  it('the first is the one canvas\'s first armour, at its file\'s size, and the canvas is the one canvas\'s', () => {
    const r = record();
    const o = one();
    expect([r.first, r.canvasPx]).toEqual([o.tabs[FIRST_TAB]?.first, o.canvasPx]);
    expect(r.at[r.first]?.scale).toBe(WHOLE);
  });

  it('a look set here stands with its right edge and its foot on the first armour\'s, moved by the shift the record names', () => {
    const r = record();
    const on = corner(r.at[r.first] as Place);
    for (const { id, p, s } of set(r)) expect([corner(p)[0] - on[0], corner(p)[1] - on[1]], id).toEqual(s.shiftPx);
  });

  it('no look set here is moved farther than the fourth piece\'s reach', () => {
    const r = record();
    const reach = json<{ rules: { farPx: number; finePx: number } }>(`${AT}/${FOURTH}`).rules;
    expect([r.rules.farPx, r.rules.finePx]).toEqual([reach.farPx, reach.finePx]);
    expect(r.rules.farPx + r.rules.finePx).toBeGreaterThan(0);
    for (const { id, s } of set(r)) for (const v of s.shiftPx) expect(Math.abs(v), id).toBeLessThanOrEqual(r.rules.farPx + r.rules.finePx);
  });

  it('no look set here stands at an edge of the scales sought', () => {
    for (const { id, s } of set(record())) expect(s.atTheEdgeOfTheSearch, id).toBe(false);
  });

  it('what of a look stands out of the canvas is named truly, left, top, right and foot', () => {
    const r = record();
    for (const { id, p } of looks(r)) {
      const c = corner(p);
      expect(p.outOfCanvasPx, id).toEqual([Math.max(0, -p.atPx[0]), Math.max(0, -p.atPx[1]), Math.max(0, c[0] - r.canvasPx[0]), Math.max(0, c[1] - r.canvasPx[1])]);
    }
  });

  it('a tab\'s box is the words\' four shares of the canvas, each rounded to a pixel, and lies in the canvas', () => {
    const r = record();
    const w = words();
    expect(w.tabs.length).toBeGreaterThan(0);
    for (const t of w.tabs) {
      const b = r.tabs[t.tab]?.boxPx as Box;
      const want = [t.box[0] * r.canvasPx[0], t.box[1] * r.canvasPx[1], t.box[2] * r.canvasPx[0], t.box[3] * r.canvasPx[1]];
      b.forEach((v, i) => {
        expect(Number.isInteger(v), t.tab).toBe(true);
        expect(Math.abs(v - (want[i] as number)), t.tab).toBeLessThanOrEqual(HALF);
      });
      expect(Math.min(b[0], b[1], b[2] - WHOLE, b[3] - WHOLE), t.tab).toBeGreaterThanOrEqual(0);
      expect([b[0] + b[2] <= r.canvasPx[0], b[1] + b[3] <= r.canvasPx[1]], t.tab).toEqual([true, true]);
    }
  });

  it('a tile\'s cut is the file the record names, byte for byte, a PNG of the size named, in the folder of the tiles\' cuts under its look\'s name', () => {
    const r = record();
    for (const { id, p } of looks(r)) {
      expect(p.tile.file, id).toBe(`${CUTS}/${id}.png`);
      const rel = `${AT}/${p.tile.file}`;
      expect(has(rel), rel).toBe(true);
      expect([statSync(join(ROOT, rel)).size, sha(rel)], id).toEqual([p.tile.bytes, p.tile.sha256]);
      expect(pngPx(rel), id).toEqual(p.tile.px);
    }
  });

  it('a tile\'s cut is its tab\'s box of the canvas taken from the look\'s own file at the file\'s pixels: the box\'s corner less the look\'s place and its sides, over the look\'s scale', () => {
    const r = record();
    for (const { id, tab, p } of looks(r)) {
      const want = [(tab.boxPx[0] - p.atPx[0]) / p.scale, (tab.boxPx[1] - p.atPx[1]) / p.scale, tab.boxPx[2] / p.scale, tab.boxPx[3] / p.scale];
      p.tile.ofFilePx.forEach((v, i) => {
        expect(Number.isInteger(v), id).toBe(true);
        expect(Math.abs(v - (want[i] as number)), id).toBeLessThanOrEqual(HALF);
      });
      expect(p.tile.px, id).toEqual([p.tile.ofFilePx[2], p.tile.ofFilePx[3]]);
    }
  });

  it('a tile\'s cut holds seen pixels, no more than it has pixels, and names their share', () => {
    const r = record();
    for (const { id, p } of looks(r)) {
      expect(p.tile.seenPx, id).toBeGreaterThan(0);
      expect(p.tile.seenPx, id).toBeLessThanOrEqual(p.tile.px[0] * p.tile.px[1]);
      expect(p.tile.seenShare, id).toBeCloseTo(p.tile.seenPx / (p.tile.px[0] * p.tile.px[1]), DIGITS);
    }
  });

  it('neither the kit\'s register nor the menus\' pack names a tile\'s cut: it is bound nowhere', () => {
    const r = record();
    const parts = Object.keys(json<{ parts: Record<string, unknown> }>(`${KIT}/register.json`).parts);
    const sheets = json<{ sheets: { name: string; file: string }[] }>(`${PACK}/pack.json`).sheets;
    for (const { id } of looks(r)) {
      expect(parts.filter((p) => p.endsWith(`.${id}`))).toEqual([]);
      expect(sheets.filter((s) => s.name.endsWith(`.${id}`) || s.file.includes(id))).toEqual([]);
    }
  });

  it('the windows are the rules\' four, and in each a tab\'s two rooms are those of every record the words name for it', () => {
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(Object.keys(json<{ shapes: Record<string, unknown> }>(RULES).shapes).sort());
    for (const [fam, tabs] of Object.entries(r.windows)) {
      expect(Object.keys(tabs)).toEqual(Object.keys(r.tabs));
      for (const [name, w] of Object.entries(tabs)) {
        const recs = (r.tabs[name] as Tab).records;
        expect(recs.length).toBeGreaterThan(0);
        for (const rec of recs) expect([w.previewRoomPx, w.tileRoomPx], `${fam} ${rec}`).toEqual([unlisted(rec).windows[fam]?.previewRoomPx, unlisted(rec).windows[fam]?.tileRoomPx]);
      }
    }
  });

  it('a tab\'s box is laid on a tile as the game lays a picture whole', () => {
    const r = record();
    for (const [fam, tabs] of Object.entries(r.windows)) {
      for (const [name, w] of Object.entries(tabs)) {
        const b = (r.tabs[name] as Tab).boxPx;
        const d = rule.wholeOf({ x: 0, y: 0, width: w.tileRoomPx[0], height: w.tileRoomPx[1] }, { width: b[2], height: b[3] }).drawn;
        near(w.boxOnTilePx, [d.x, d.y, d.width, d.height]);
        expect(w.boxScale, `${fam} ${name}`).toBeCloseTo(d.width / b[2], DIGITS);
      }
    }
  });

  it('on a tile a look\'s cut is drawn at the box\'s scale times the look\'s own, and none larger than its file', () => {
    const r = record();
    for (const [fam, tabs] of Object.entries(r.windows)) {
      for (const [name, w] of Object.entries(tabs)) {
        near(w.cutScale, ends((r.tabs[name] as Tab).order.map((id) => w.boxScale * (r.at[id] as Place).scale)));
        expect(w.cutScale[1], `${fam} ${name}`).toBeLessThanOrEqual(WHOLE);
      }
    }
  });

  it('what the record says of before is each cut laid whole on its tile', () => {
    const r = record();
    for (const tabs of Object.values(r.windows)) {
      for (const [name, w] of Object.entries(tabs)) {
        near(w.wholeCutScale, ends((r.tabs[name] as Tab).order.map((id) => wholeScale(w.tileRoomPx, pngPx(`${AT}/${(r.at[id] as Place).file}`)))));
      }
    }
  });

  it('how many times as large a look is drawn on its tile as when its cut lay whole there is what the record names', () => {
    const r = record();
    for (const tabs of Object.values(r.windows)) {
      for (const [name, w] of Object.entries(tabs)) {
        const times = (r.tabs[name] as Tab).order.map((id) => (w.boxScale * (r.at[id] as Place).scale) / wholeScale(w.tileRoomPx, pngPx(`${AT}/${(r.at[id] as Place).file}`)));
        near(w.timesAsLarge, ends(times));
      }
    }
  });

  it('a sheet a tab is the file the record names, under the proofs\' most bytes, the size in its name the JPEG\'s own', () => {
    const r = record();
    const w = words();
    expect(w.tabs.length).toBeGreaterThan(0);
    expect(Object.keys(r.sheets ?? {})).toEqual(w.tabs.map((t) => t.tab));
    for (const t of w.tabs) {
      const s = r.sheets?.[t.tab];
      const rel = join(AT, s?.file ?? '').split('\\').join('/');
      expect(rel).toMatch(/^assets-src\/rider\/proof\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
      expect(rel).toContain(t.file);
      expect(has(rel), rel).toBe(true);
      expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([s?.bytes, s?.sha256]);
      expect(s?.bytes).toBeLessThan(MOST_BYTES);
      const named = /- (\d+)x(\d+)\.jpg$/.exec(rel);
      expect(jpegPx(read(rel))).toEqual([Number(named?.[1]), Number(named?.[2])]);
    }
  });

  it('the sheets\' words say they are not approved, by whose words the tiles are cut, and what a fresh eye would fault', () => {
    const w = words();
    expect(w.tabs.length).toBeGreaterThan(0);
    expect(w.standing).toContain(RULING);
    expect(w.standing).toContain(NO_ROW_RULING);
    expect(w.standing).toContain('NOT APPROVED');
    for (const t of w.tabs) {
      expect(t.title).toContain('NOT APPROVED');
      expect(t.file).toContain('not approved');
      expect(t.faults.length).toBeGreaterThan(t.title.length);
      expect(t.says.length).toBeGreaterThan(0);
      expect(t.ends.length).toBeGreaterThan(0);
      expect(Number.isInteger(t.aRow) && t.aRow >= WHOLE).toBe(true);
    }
  });

  it('the script carries its five picks, each with the plan\'s silence and its undo, and says by whose word it cuts', () => {
    const script = read(SCRIPT).toString('utf8');
    // The head is read as running words: a line's end stands for one blank. What stands before the first PICK is no pick.
    const picks = script.split('\nPICK (').slice(FIRST_PIECE).map((p) => (p.split('\n\n')[0] ?? '').split('\n').join(' '));
    expect(picks.length).toBe(PICKS);
    for (const p of picks) {
      expect(p).toContain('the plan is silent');
      expect(p).toContain('UNDO:');
    }
    expect(script.split('\n').join(' ')).toContain(RULING);
    expect(script.split('\n').join(' ')).toContain('one box a tab, the same for every look of that tab, cut from the one canvas');
  });

  it('the script scales no tile\'s cut: what takes a box from a file holds no resize', () => {
    const script = read(SCRIPT).toString('utf8');
    const body = (script.split('\ndef tile_of(')[FIRST_PIECE] ?? '').split('\ndef ')[0] ?? '';
    expect(body).toContain('.paste(');
    expect(body).not.toMatch(/resize|scaled\(/);
  });

  it('the script calls no remover, and no write line of it holds the letters of the tree\'s root, of public nor of src/ (their letters are held, not where they write)', () => {
    const script = read(SCRIPT).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
    const written = script.split('\n').filter((l) => /\.save\(|open\(.*'wb?'\)/.test(l));
    expect(written.length).toBeGreaterThan(0);
    for (const l of written) expect(l).not.toMatch(/ROOT|public|src\//);
  });
});
