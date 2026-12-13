// THE REVEAL PAINTING OF MOUNT WON, LAND 1: ONE WORKING TAKE LAID BY A SCRIPT IN THE FOUR WINDOWS, A WORKING SHEET,
// NOT APPROVED (the lead's knp9 (5) of Dec 12, 2026, 9:14 PM MT: "draw ONE working reveal painting, one take, the
// mount of Land 1 in its lords land, laid in the four windows on a sheet beside the cut of today, with your list of
// faults ... it is bound nowhere and cut into no pack until then"; the mapper's row O1727).
// WRITTEN RED FIRST: on the tree before the record every clause here fails, since neither the record nor the take
// nor the sheet stands. The script is `assets-src/rider/won-mount/reveal.py`; its record `reveal.json`; the sheet's
// words and the script's picks `reveal-sheet.json`; the take lies whole in `assets-src/rider/original/`; the sheet
// in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (one take, a working picture, not approved, bound nowhere, in no pack);
// the take is the file the record names, byte for byte, made of the words the record names, with a model named and
// neither the default nor seedream_5; the kit's register and the menus' pack name no such picture; the figure's box
// lies in the take; in each of the four windows the painting's place and the mount's room are the layout's boxes in
// the window's pixels; laid by the game's own rule of today (src/ui/art-fill.ts `fillOf`) it lies as the record
// says; the piece cut for a window has the window's place's shape, lies in the take, sets the figure's middle on the
// middle of the room and is the least such piece's scale (an edge of the piece lies on an edge of the take); laid
// so that the whole figure stands in its room it is drawn at the room's fit, and the share of its place it then
// covers is said; the sheet is the file the record names, under the proofs' most bytes, and its words say it is not approved and what a
// fresh eye would fault.
// WHAT IS NOT HELD: that the game lays the painting (it lays none: the binder, the kit's register and the packs are
// not the painter's); that the figure's box is where an eye sees the figure (a pick of the painter's, on the sheet
// for the eye); how it reads (the sheet's matter, the lead's and Brandon's). No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and one take is hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/won-mount';
const LAYOUTS = 'src/ui/layouts/mount_won';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** The heads of the two elements a layout of Mount won names for the mount and for the painting owed. */
const ART = 'mount art ';
const OWED = 'PLACEHOLDER reveal painting owed';
/** The model the lead's rule forbids by name, and the folders a take and its words lie in. */
const NEVER = 'seedream_5';
const TAKES = 'assets-src/rider/original/';
const WORDS_AT = 'assets-src/rider/prompts/';
/** How near two measures stand when they are one: the record's own digits, and a half of a pixel of the window. */
const DIGITS = 3;
const HALF_PX = 0.5;
/** The halving of a box to its middle. */
const HALF = 2;

type Box = [number, number, number, number];
interface Rect { x: number; y: number; width: number; height: number }
interface Fill { cut: Rect; drawn: Rect }
/** The game's rule of a picture that fills its box (src/ui/art-fill.ts), loaded once before the clauses. */
let rule: { fillOf: (box: Rect, file: { width: number; height: number }) => Fill };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/menu-pictures-fill.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});
interface El { name: string; box?: Box; children?: El[] }
interface Layout { shape: string; elements: El[] }
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Tables { tables: { mounts: { order: string[]; rows: Record<string, { lands?: string[] }> } } }
interface Laid { cutPx: Box; drawnPx: Box; scale: number; figurePx: Box }
interface Window {
  layout: string; windowPx: [number, number]; pxPerPt: number; placePx: Box; roomPx: Box;
  byTheGamesRule: Laid; cutForTheWindow: Laid;
  figureInItsRoom: { scale: number; drawnPx: Box; figurePx: Box; coversOfPlace: number };
}
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string;
  mount: { id: string; land: string };
  take: { file: string; sha256: string; px: [number, number]; model: string; words: string; wordsSha256: string; passedIn: { file: string; sha256: string }[] };
  figure: { boxPx: Box; middlePx: [number, number] };
  windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string };
}
interface Words { title: string; file: string; says: string; faults: string }

const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const tables = json<Tables>('src/data/tables.json').tables.mounts;
/** The first mount a lord gives, by the Stable's order, and its lord's land (the data's own rows). */
const FIRST = tables.order.find((id) => (tables.rows[id]?.lands ?? []).length > 0) ?? '';
const LAND = (tables.rows[FIRST]?.lands ?? [])[0] ?? '';
const rules = json<Rules>('src/data/ui/rules.json').shapes;
const FAMILIES = Object.keys(rules).sort();
const files = readdirSync(join(ROOT, LAYOUTS)).filter((f) => f.endsWith('.json')).sort();
/** The layout of Mount won at the plain text size that is composed for the mount in a window's family. */
function layoutOf(mount: string, family: string): { rel: string; art: El; owed: El } {
  for (const f of files) {
    if (!f.endsWith(`_${family}.json`)) continue;
    const els = flat(json<Layout>(`${LAYOUTS}/${f}`).elements);
    const art = els.find((el) => el.name === ART + mount);
    const owed = els.find((el) => el.name.startsWith(OWED));
    if (art !== undefined && owed !== undefined) return { rel: `${LAYOUTS}/${f}`, art, owed };
  }
  throw new Error(`no layout of Mount won holds ${mount} for ${family}`);
}
const px = (box: Box, by: number): Box => [box[0] * by, box[1] * by, box[2] * by, box[3] * by];
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const boxOf = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (a: Box, b: Box): void => a.forEach((v, i) => expect(v).toBeCloseTo(b[i] ?? NaN, DIGITS));
const middle = (b: Box): [number, number] => [b[0] + b[2] / HALF, b[1] + b[3] / HALF];
/** Where a box of the take is drawn, by a piece cut of the take and the place it is drawn in. */
const drawnOf = (b: Box, l: Laid): Box => [l.drawnPx[0] + (b[0] - l.cutPx[0]) * l.scale, l.drawnPx[1] + (b[1] - l.cutPx[1]) * l.scale, b[2] * l.scale, b[3] * l.scale];

const record = (): Record_ => json<Record_>(`${AT}/reveal.json`);

describe('the reveal painting of Mount won for land 1, one working take laid by a script (the lead\'s knp9 (5); row O1727)', () => {
  it('the record says what it is: one take, a working picture, not approved, bound nowhere and cut into no pack', () => {
    expect(has(`${AT}/reveal.json`)).toBe(true);
    const r = record();
    expect(r.row).toBe('O1727');
    expect(r.status).toMatch(/working/i);
    expect(r.status).toMatch(/not approved/i);
    expect(r.takes).toBe(1);
    expect(r.bound).toMatch(/nowhere/i);
    expect(r.pack).toMatch(/none/i);
  });

  it('the mount it paints is the first a lord gives, in its lord\'s land, by the data', () => {
    const r = record();
    expect(r.mount.id).toBe(FIRST);
    expect(r.mount.land).toBe(LAND);
  });

  it('the take is the file the record names, byte for byte, kept whole among the takes', () => {
    const r = record();
    expect(r.take.file.startsWith(TAKES)).toBe(true);
    expect(has(r.take.file)).toBe(true);
    expect(sha(r.take.file)).toBe(r.take.sha256);
    expect(r.take.px.every((v) => Number.isInteger(v) && v > 0)).toBe(true);
  });

  it('its model is named, and is neither left to the default nor the one the lead forbids', () => {
    const r = record();
    expect(typeof r.take.model).toBe('string');
    expect(r.take.model.length).toBeGreaterThan(0);
    expect(r.take.model).not.toMatch(/default/i);
    expect(r.take.model).not.toBe(NEVER);
  });

  it('its words are the file the record names, byte for byte, and every picture passed in is named with its bytes', () => {
    const r = record();
    expect(r.take.words.startsWith(WORDS_AT)).toBe(true);
    expect(sha(r.take.words)).toBe(r.take.wordsSha256);
    expect(r.take.passedIn.length).toBeGreaterThan(0);
    for (const p of r.take.passedIn) expect(sha(p.file)).toBe(p.sha256);
  });

  it('it is bound nowhere: neither the kit\'s register nor the menus\' pack names the take', () => {
    const r = record();
    const name = (r.take.file.split('/').pop() ?? '').replace(/\.[a-z]+$/, '');
    expect(name.length).toBeGreaterThan(0);
    expect(read(`${KIT}/register.json`).toString('utf8').includes(name)).toBe(false);
    expect(read(`${PACK}/pack.json`).toString('utf8').includes(name)).toBe(false);
  });

  it('the figure\'s box lies in the take and its middle is the box\'s own', () => {
    const r = record();
    const [x, y, w, h] = r.figure.boxPx;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(w).toBeGreaterThan(0);
    expect(h).toBeGreaterThan(0);
    expect(x + w).toBeLessThanOrEqual(r.take.px[0]);
    expect(y + h).toBeLessThanOrEqual(r.take.px[1]);
    middle(r.figure.boxPx).forEach((v, i) => expect(r.figure.middlePx[i]).toBeCloseTo(v, DIGITS));
  });

  it('in each of the four windows the painting\'s place and the mount\'s room are the layout\'s boxes in the window\'s pixels', () => {
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(FAMILIES);
    for (const family of FAMILIES) {
      const w = r.windows[family] as Window;
      const { rel, art, owed } = layoutOf(r.mount.id, family);
      const shape = rules[family];
      expect(w.layout).toBe(rel);
      expect(w.pxPerPt).toBe(shape?.px_per_pt);
      expect(w.windowPx).toEqual((shape?.pt ?? []).map((v) => v * (shape?.px_per_pt ?? NaN)));
      near(w.placePx, px(owed.box as Box, w.pxPerPt));
      near(w.roomPx, px(art.box as Box, w.pxPerPt));
    }
  });

  it('laid by the game\'s own rule of today, it fills its place with its middle in view, as the record says', () => {
    const r = record();
    for (const family of FAMILIES) {
      const w = r.windows[family] as Window;
      const fill = rule.fillOf(rect(w.placePx), { width: r.take.px[0], height: r.take.px[1] });
      near(w.byTheGamesRule.cutPx, boxOf(fill.cut));
      near(w.byTheGamesRule.drawnPx, boxOf(fill.drawn));
      expect(w.byTheGamesRule.scale).toBeCloseTo(fill.drawn.width / fill.cut.width, DIGITS);
      near(w.byTheGamesRule.figurePx, drawnOf(r.figure.boxPx, w.byTheGamesRule));
    }
  });

  it('the piece cut for a window has its place\'s shape, lies in the take and is drawn over the whole place', () => {
    const r = record();
    for (const family of FAMILIES) {
      const w = r.windows[family] as Window;
      const c = w.cutForTheWindow;
      near(c.drawnPx, w.placePx);
      expect(c.cutPx[2] * c.scale).toBeCloseTo(w.placePx[2], DIGITS);
      expect(c.cutPx[3] * c.scale).toBeCloseTo(w.placePx[3], DIGITS);
      expect(c.cutPx[0]).toBeGreaterThanOrEqual(-HALF_PX);
      expect(c.cutPx[1]).toBeGreaterThanOrEqual(-HALF_PX);
      expect(c.cutPx[0] + c.cutPx[2]).toBeLessThanOrEqual(r.take.px[0] + HALF_PX);
      expect(c.cutPx[1] + c.cutPx[3]).toBeLessThanOrEqual(r.take.px[1] + HALF_PX);
    }
  });

  it('that piece sets the figure\'s middle on the middle of the room the layout keeps for the mount', () => {
    const r = record();
    for (const family of FAMILIES) {
      const w = r.windows[family] as Window;
      near(w.cutForTheWindow.figurePx, drawnOf(r.figure.boxPx, w.cutForTheWindow));
      const at = middle(w.cutForTheWindow.figurePx);
      const want = middle(w.roomPx);
      expect(Math.abs(at[0] - want[0])).toBeLessThanOrEqual(HALF_PX);
      expect(Math.abs(at[1] - want[1])).toBeLessThanOrEqual(HALF_PX);
    }
  });

  it('and it is the largest such piece: one of its edges lies on an edge of the take, or it is the piece of the game\'s own rule', () => {
    const r = record();
    for (const family of FAMILIES) {
      const c = (r.windows[family] as Window).cutForTheWindow;
      const gaps = [c.cutPx[0], c.cutPx[1], r.take.px[0] - (c.cutPx[0] + c.cutPx[2]), r.take.px[1] - (c.cutPx[1] + c.cutPx[3])];
      expect(Math.min(...gaps.map(Math.abs))).toBeLessThanOrEqual(HALF_PX);
    }
  });

  it('laid so that the whole figure stands in its room, the painting is drawn at the room\'s fit, and the record says what share of its place it then covers', () => {
    const r = record();
    for (const family of FAMILIES) {
      const w = r.windows[family] as Window;
      const f = w.figureInItsRoom;
      const fit = Math.min(w.roomPx[2] / r.figure.boxPx[2], w.roomPx[3] / r.figure.boxPx[3]);
      expect(f.scale).toBeCloseTo(fit, DIGITS);
      near(f.drawnPx, [f.figurePx[0] - r.figure.boxPx[0] * f.scale, f.figurePx[1] - r.figure.boxPx[1] * f.scale, r.take.px[0] * f.scale, r.take.px[1] * f.scale]);
      near(f.figurePx, [middle(w.roomPx)[0] - (r.figure.boxPx[2] * f.scale) / HALF, middle(w.roomPx)[1] - (r.figure.boxPx[3] * f.scale) / HALF, r.figure.boxPx[2] * f.scale, r.figure.boxPx[3] * f.scale]);
      const wide = Math.max(0, Math.min(f.drawnPx[0] + f.drawnPx[2], w.placePx[0] + w.placePx[2]) - Math.max(f.drawnPx[0], w.placePx[0]));
      const high = Math.max(0, Math.min(f.drawnPx[1] + f.drawnPx[3], w.placePx[1] + w.placePx[3]) - Math.max(f.drawnPx[1], w.placePx[1]));
      expect(f.coversOfPlace).toBeCloseTo((wide * high) / (w.placePx[2] * w.placePx[3]), DIGITS);
    }
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, and its words say it is not approved and what a fresh eye would fault', () => {
    const r = record();
    const words = json<Words>(`${AT}/reveal-sheet.json`);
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

  // The prober's word of Dec 12, 2026, 9:46 PM MT, on floor reader 2's naming: "turn those lines into a stop that
  // removes nothing". A run that gives the sheet another name stops; the former sheet is taken out by a hand, on a line.
  it('the script removes no file', () => {
    const script = read(`${AT}/reveal.py`).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
  });
});
