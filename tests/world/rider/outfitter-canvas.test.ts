// THE OUTFITTER'S ARMOURS, SECOND PIECE: THE CUTS OF THE FIRST PIECE ON ONE CANVAS, THE HORSE AT ONE SIZE AND ONE
// PLACE UNDER EVERY ARMOUR, AND ONE BOX OF THAT CANVAS, THE HELM AND THE SHOULDERS, FOR A TILE. A WORKING SHEET, NOT
// APPROVED (the mapper's row O1723; the painter's picks to two faults of the first sheet: "flicker or pop between
// armours" and "one thing reads as another on the computer's tile").
// WRITTEN RED FIRST: on the tree before the record every clause that reads it fails, since neither the record nor
// the sheet stands. The script is `assets-src/rider/outfitter/canvas.py`; its record `canvas.json`; its words and
// the head's box `canvas-sheet.json`; the sheet in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (no take, a working laying, not approved, bound nowhere, in no pack); it
// is of the first piece's record as that lies in the tree, its cuts in its order; every cut lies whole in the
// canvas and the canvas is the least box that holds them; the first armour is not moved and no cut is moved
// farther than the reach the record names, nor to a place where the horse lies less near; the head is the words'
// share of the canvas and lies in it; in each of the four windows the canvas is laid in the room over the plinth as
// the game lays a picture whole, never larger than its pixels; the head is laid on a tile so, never larger than its
// pixels; on a tile the head is drawn larger than any whole cut of the first sheet was; the sheet is the file the
// record names, under the proofs' most bytes, and its words say it is not approved and what a fresh eye would
// fault; the script removes no file.
// WHAT IS NOT HELD: that the place the script found is where an eye would set the horse (the sheet's matter: the
// nine laid over one another are drawn on it); that the head's box holds every helm and crest (a box set by hand,
// looked at on the sheet); that the game draws a canvas (it draws none). No number of the game is typed here.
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

type Box = [number, number, number, number];
interface Rect { x: number; y: number; width: number; height: number }
/** The game's rule of a picture laid whole (src/ui/art-fill.ts), loaded once before the clauses. */
let rule: { wholeOf: (box: Rect, file: { width: number; height: number }) => { drawn: Rect } };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/menu-pictures-fill.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});
interface Cut { px: [number, number]; file: string; sha256: string }
interface First { order: string[]; cuts: Record<string, Cut>; windows: Record<string, { previewRoomPx: Box; tileRoomPx: [number, number]; laid: Record<string, { tileScale: number }> }> }
interface Place { atPx: [number, number]; shiftPx: [number, number]; difference: number; differenceUnmoved: number }
interface Window { windowPx: [number, number]; previewRoomPx: Box; canvasPx: Box; canvasScale: number; tileRoomPx: [number, number]; headPx: Box; headScale: number; wholeCutScale: [number, number] }
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string;
  of: { file: string; sha256: string }; rules: { reachPx: number; bandOfFirst: number };
  first: string; order: string[]; canvasPx: [number, number]; at: Record<string, Place>;
  head: { share: Box; boxPx: Box }; windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string } | null;
}
interface Words { head: Box; title: string; says: string; ends: string; faults: string; file: string }

const record = (): Record_ => json<Record_>(`${AT}/canvas.json`);
const first = (): First => json<First>(`${AT}/cuts.json`);
const words = (): Words => json<Words>(`${AT}/canvas-sheet.json`);
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const box = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (got: number[], want: number[]): void => {
  expect(got.length).toBe(want.length);
  got.forEach((v, i) => expect(v).toBeCloseTo(want[i] as number, DIGITS));
};

describe('the Outfitter\'s armours on one canvas, and the head for a tile: a working laying on a working sheet (O1723)', () => {
  it('the record says what it is: no take, a working laying not approved, bound nowhere, in no pack', () => {
    const r = record();
    expect(r.row).toBe('O1723');
    expect(r.takes).toBe(0);
    expect(r.status).toContain('NOT APPROVED');
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('it is of the first piece\'s record as that lies in the tree, its cuts in its order', () => {
    const r = record();
    expect(r.of.file).toBe('cuts.json');
    expect(r.of.sha256).toBe(sha(`${AT}/cuts.json`));
    expect(r.order).toEqual(first().order);
    expect(Object.keys(r.at).sort()).toEqual([...r.order].sort());
    expect(r.first).toBe(r.order[0]);
  });

  it('every cut lies whole in the canvas, and the canvas is the least box that holds them', () => {
    const r = record();
    const f = first();
    const boxes = r.order.map((id) => [...(r.at[id] as Place).atPx, ...(f.cuts[id] as Cut).px] as Box);
    expect(boxes.length).toBeGreaterThan(0);
    expect(Math.min(...boxes.map((b) => b[0]))).toBe(0);
    expect(Math.min(...boxes.map((b) => b[1]))).toBe(0);
    expect([Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))]).toEqual(r.canvasPx);
  });

  it('the first armour is not moved, and no cut is moved farther than the reach the record names', () => {
    const r = record();
    expect((r.at[r.first] as Place).shiftPx).toEqual([0, 0]);
    for (const id of r.order) for (const v of (r.at[id] as Place).shiftPx) expect(Math.abs(v)).toBeLessThanOrEqual(r.rules.reachPx);
  });

  it('no cut is moved to a place where the horse lies less near the first armour\'s than where it stood', () => {
    const r = record();
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) expect((r.at[id] as Place).difference).toBeLessThanOrEqual((r.at[id] as Place).differenceUnmoved);
  });

  it('where a cut stands on the canvas is its right edge and its foot on the first armour\'s, moved by its shift', () => {
    const r = record();
    const f = first();
    const corner = (id: string): [number, number] => {
      const p = r.at[id] as Place;
      const c = f.cuts[id] as Cut;
      return [p.atPx[0] + c.px[0] - p.shiftPx[0], p.atPx[1] + c.px[1] - p.shiftPx[1]];
    };
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) expect(corner(id)).toEqual(corner(r.first));
  });

  it('the head is the words\' share of the canvas and lies in it', () => {
    const r = record();
    const w = words();
    expect(r.head.share).toEqual(w.head);
    expect(r.head.boxPx).toEqual([Math.round(w.head[0] * r.canvasPx[0]), Math.round(w.head[1] * r.canvasPx[1]), Math.round(w.head[2] * r.canvasPx[0]), Math.round(w.head[3] * r.canvasPx[1])]);
    expect(r.head.boxPx[0]).toBeGreaterThanOrEqual(0);
    expect(r.head.boxPx[1]).toBeGreaterThanOrEqual(0);
    expect(r.head.boxPx[0] + r.head.boxPx[2]).toBeLessThanOrEqual(r.canvasPx[0]);
    expect(r.head.boxPx[1] + r.head.boxPx[3]).toBeLessThanOrEqual(r.canvasPx[1]);
  });

  it('in each of the four windows the rooms are those of the first piece\'s record', () => {
    const r = record();
    const f = first();
    expect(Object.keys(r.windows).sort()).toEqual(Object.keys(f.windows).sort());
    for (const [family, w] of Object.entries(r.windows)) {
      expect(w.previewRoomPx).toEqual(f.windows[family]?.previewRoomPx);
      expect(w.tileRoomPx).toEqual(f.windows[family]?.tileRoomPx);
    }
  });

  it('the canvas is laid in the room over the plinth as the game lays a picture whole, never larger than its pixels', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      near(w.canvasPx, box(rule.wholeOf(rect(w.previewRoomPx), { width: r.canvasPx[0], height: r.canvasPx[1] }).drawn));
      expect(w.canvasScale).toBeCloseTo(w.canvasPx[2] / r.canvasPx[0], DIGITS);
      expect(w.canvasScale).toBeLessThanOrEqual(WHOLE);
    }
  });

  it('the head is laid on a tile as the game lays a picture whole, never larger than its pixels', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      near(w.headPx, box(rule.wholeOf({ x: 0, y: 0, width: w.tileRoomPx[0], height: w.tileRoomPx[1] }, { width: r.head.boxPx[2], height: r.head.boxPx[3] }).drawn));
      expect(w.headScale).toBeCloseTo(w.headPx[2] / r.head.boxPx[2], DIGITS);
      expect(w.headScale).toBeLessThanOrEqual(WHOLE);
    }
  });

  it('on a tile the head is drawn larger than any whole cut of the first sheet was', () => {
    const r = record();
    const f = first();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const [family, w] of Object.entries(r.windows)) {
      const whole = Object.values(f.windows[family]?.laid ?? {}).map((l) => l.tileScale);
      expect(whole.length).toBe(r.order.length);
      expect(w.wholeCutScale).toEqual([Math.min(...whole), Math.max(...whole)]);
      expect(w.headScale).toBeGreaterThan(Math.max(...whole));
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
    expect(w.ends.length).toBeGreaterThan(0);
  });

  it('the script removes no file', () => {
    expect(record().order.length).toBeGreaterThan(0);
    const script = read(`${AT}/canvas.py`).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
  });
});
