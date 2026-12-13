// THE OUTFITTER, FIFTH PIECE: THE ARMOURS' CANVAS OF THE SECOND PIECE AND THE DYES' CANVAS OF THE FOURTH AS ONE CANVAS,
// THE HORSE AT ONE SIZE AND ONE PLACE IN BOTH TABS, AND ONE RECORD THAT NAMES FOR EACH CUT ITS FILE, ITS PLACE AND ITS
// SCALE. A WORKING SHEET, NOT APPROVED (the mapper's row O1723; the painter's pick to a fault of the two canvases laid
// each in its own tab: "flicker or pop" from the armours' tab to the dyes' tab).
// WRITTEN RED FIRST: on the tree before the record every clause fails, since neither the record nor the sheet
// stands. The script is `assets-src/rider/outfitter/one-canvas.py`; its record `one-canvas.json`; its words
// `one-canvas-sheet.json`; the sheet in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (no take, a working laying, not approved, bound nowhere, in no pack); it
// is of the two canvases' records and of their cuts' records as those lie in the tree; its cuts are the armours in
// their order and then the dyes in theirs, each with the file and the sha256 of its piece's record, and that file
// lies in the tree so; each cut stands to its tab's canvas as that canvas's record lays it, the armours' canvas not
// scaled and the dyes' at one scale; no cut is larger than its file; the canvas is the least box that holds them;
// the dyes' canvas stands with the first dye's right edge and foot on the first armour's, moved by the shift the
// record names, no farther than the fourth piece's reach and to no place where the horse lies less near than
// unmoved; each head is its piece's box moved with its canvas and lies in the canvas; in each of the four windows
// the rooms are those of the two pieces' records, the one canvas is laid in each as the game lays a picture whole
// and no cut is drawn larger than its file; what the record says of BEFORE is the two canvases each laid whole in
// its own room; the horse is drawn nearer one size in the two tabs than before, and steps less far from tab to tab
// than before; the sheet is the file the record names, under the proofs' most bytes; its words say it is not
// approved, what a fresh eye would fault, and the plan's line that every cut does not match; the script removes no
// file.
// WHAT IS NOT HELD: that the scale and the place the script found are where an eye would set the horse (the sheet's
// matter: the two tabs laid over one another are drawn on it); that the two tabs have one room (they have two: the
// layouts are the screens' app builder's); that the game draws a canvas (it draws none). No number of the game is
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
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** How near two measures stand when they are one: the record's own digits. */
const DIGITS = 3;
/** A picture at its file's own size, and a horse at one size in the two tabs. */
const WHOLE = 1;
/** The most a rounded side stands from its measure: half a pixel. */
const HALF = 0.5;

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

/** The two tabs, in the record's order. */
const TABS = ['armours', 'dyes'] as const;
type Tab = (typeof TABS)[number];
/** Each tab's canvas record and its cuts' record, in the Outfitter's folder. */
const CANVAS: Record<Tab, string> = { armours: 'canvas.json', dyes: 'dyes-canvas.json' };
const CUTS: Record<Tab, string> = { armours: 'cuts.json', dyes: 'dyes.json' };

interface Cut { px: Pair; file: string; sha256: string }
interface Piece { order: string[]; cuts: Record<string, Cut>; windows: Record<string, { windowPx: Pair; previewRoomPx: Box }> }
interface Canvas {
  of: { file: string; sha256: string }; rules: { farPx?: number; finePx?: number }; first: string; order: string[]; canvasPx: Pair;
  at: Record<string, { atPx: Pair; scale?: number; sizePx?: Pair }>; head: { boxPx: Box };
}
interface Place { tab: Tab; file: string; sha256: string; atPx: Pair; scale: number; sizePx: Pair }
interface TabOf { canvas: string; first: string; atPx: Pair; scale: number; wasPx: Pair; headPx: Box }
interface Room { previewRoomPx: Box; canvasPx: Box; canvasScale: number; cutScale: Pair; wasCanvasPx: Box; wasCanvasScale: number }
type Window = Record<Tab, Room> & { windowPx: Pair; horseRatioBefore: number; horseRatio: number; stepBeforePx: Pair; stepPx: Pair; roomsDifferPx: Box };
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string;
  of: { file: string; sha256: string }[]; rules: { farPx: number; finePx: number };
  tabs: Record<Tab, TabOf>; dyesCanvas: { scale: number; shiftPx: Pair; difference: number; differenceUnmoved: number };
  order: string[]; canvasPx: Pair; at: Record<string, Place>; windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string } | null;
}
interface Words { title: string; says: string; ends: string; faults: string; file: string }

const record = (): Record_ => json<Record_>(`${AT}/one-canvas.json`);
const canvas = (tab: Tab): Canvas => json<Canvas>(`${AT}/${CANVAS[tab]}`);
const piece = (tab: Tab): Piece => json<Piece>(`${AT}/${CUTS[tab]}`);
const words = (): Words => json<Words>(`${AT}/one-canvas-sheet.json`);
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const box = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (got: number[], want: number[]): void => {
  expect(got.length).toBe(want.length);
  got.forEach((v, i) => expect(v).toBeCloseTo(want[i] as number, DIGITS));
};
const whole = (room: Box, px: Pair): Box => box(rule.wholeOf(rect(room), { width: px[0], height: px[1] }).drawn);
/** The right edge and the foot of a cut on its own tab's canvas, as that canvas's record lays it. */
const cornerOn = (tab: Tab, id: string): Pair => {
  const p = canvas(tab).at[id] as { atPx: Pair; sizePx?: Pair };
  const size = p.sizePx ?? (piece(tab).cuts[id] as Cut).px;
  return [p.atPx[0] + size[0], p.atPx[1] + size[1]];
};
/** The right edge and the foot of a cut on the one canvas. */
const corner = (r: Record_, id: string): Pair => {
  const p = r.at[id] as Place;
  return [p.atPx[0] + p.sizePx[0], p.atPx[1] + p.sizePx[1]];
};
/** Each cut's right edge and foot on the one canvas is its tab's canvas's, at that canvas's scale and place. */
const standsAsOnItsCanvas = (r: Record_, tab: Tab): void => {
  const c = canvas(tab);
  const t = r.tabs[tab];
  expect(c.order.length).toBeGreaterThan(0);
  for (const id of c.order) {
    const on = cornerOn(tab, id);
    const got = corner(r, id);
    got.forEach((v, k) => expect(Math.abs(v - (t.atPx[k] as number) - t.scale * (on[k] as number))).toBeLessThanOrEqual(HALF));
    expect((r.at[id] as Place).scale).toBeCloseTo(t.scale * ((c.at[id] as { scale?: number }).scale ?? WHOLE), DIGITS);
  }
};
/** One point of the horse, the right edge and the foot of the first armour, on the one canvas. */
const point = (r: Record_): Pair => corner(r, r.tabs.armours.first);
/** How far a vector reaches. */
const far = (v: Pair): number => Math.hypot(v[0], v[1]);

describe('the Outfitter\'s armours and dyes on one canvas: a working laying on a working sheet (O1723)', () => {
  it('the record says what it is: no take, a working laying not approved, bound nowhere, in no pack', () => {
    const r = record();
    expect(r.row).toBe('O1723');
    expect(r.takes).toBe(0);
    expect(r.status).toContain('NOT APPROVED');
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('it is of the two canvases\' records and of their cuts\' records as those lie in the tree', () => {
    const r = record();
    const want = TABS.flatMap((tab) => [CANVAS[tab], CUTS[tab]]);
    expect(r.of.map((o) => o.file)).toEqual(want);
    expect(r.of.map((o) => o.sha256)).toEqual(want.map((f) => sha(`${AT}/${f}`)));
    for (const tab of TABS) {
      expect([r.tabs[tab].canvas, r.tabs[tab].first, r.tabs[tab].wasPx]).toEqual([CANVAS[tab], canvas(tab).first, canvas(tab).canvasPx]);
      expect(canvas(tab).of).toEqual({ file: CUTS[tab], sha256: sha(`${AT}/${CUTS[tab]}`) });
    }
  });

  it('its cuts are the armours in their order and then the dyes in theirs, each named with its tab', () => {
    const r = record();
    expect(r.order).toEqual(TABS.flatMap((tab) => canvas(tab).order));
    expect(Object.keys(r.at).sort()).toEqual([...r.order].sort());
    for (const tab of TABS) for (const id of canvas(tab).order) expect((r.at[id] as Place).tab).toBe(tab);
  });

  it('each cut carries the file and the sha256 of its piece\'s record, and that file lies in the tree so', () => {
    const r = record();
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const p = r.at[id] as Place;
      const c = piece(p.tab).cuts[id] as Cut;
      expect([p.file, p.sha256]).toEqual([c.file, c.sha256]);
      expect(sha(`${AT}/${p.file}`)).toBe(p.sha256);
    }
  });

  it('the armours stand to one another as on their own canvas, which is not scaled', () => {
    const r = record();
    expect(r.tabs.armours.scale).toBe(WHOLE);
    standsAsOnItsCanvas(r, 'armours');
  });

  it('the dyes stand to one another as on their own canvas, at the one scale of that canvas', () => {
    const r = record();
    expect(r.tabs.dyes.scale).toBe(r.dyesCanvas.scale);
    standsAsOnItsCanvas(r, 'dyes');
  });

  it('no cut is larger than its file', () => {
    const r = record();
    expect(r.order.length).toBeGreaterThan(0);
    for (const id of r.order) {
      const p = r.at[id] as Place;
      expect(p.scale).toBeGreaterThan(0);
      expect(p.scale).toBeLessThanOrEqual(WHOLE);
      p.sizePx.forEach((side, k) => expect(Math.abs(side - ((piece(p.tab).cuts[id] as Cut).px[k] as number) * p.scale)).toBeLessThanOrEqual(HALF));
    }
  });

  it('every cut lies whole in the canvas, and the canvas is the least box that holds them', () => {
    const r = record();
    const boxes = r.order.map((id) => [...(r.at[id] as Place).atPx, ...(r.at[id] as Place).sizePx] as Box);
    expect(boxes.length).toBeGreaterThan(0);
    expect(Math.min(...boxes.map((b) => b[0]))).toBe(0);
    expect(Math.min(...boxes.map((b) => b[1]))).toBe(0);
    expect([Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))]).toEqual(r.canvasPx);
  });

  it('the dyes\' canvas stands with the first dye\'s right edge and foot on the first armour\'s, moved by the shift the record names', () => {
    const r = record();
    const got = corner(r, r.tabs.dyes.first);
    const on = corner(r, r.tabs.armours.first);
    expect([got[0] - on[0], got[1] - on[1]]).toEqual(r.dyesCanvas.shiftPx);
  });

  it('the dyes\' canvas is moved no farther than the fourth piece\'s reach, and to no place where the horse lies less near than unmoved', () => {
    const r = record();
    const reach = canvas('dyes').rules;
    expect([r.rules.farPx, r.rules.finePx]).toEqual([reach.farPx, reach.finePx]);
    expect(r.rules.farPx + r.rules.finePx).toBeGreaterThan(0);
    for (const v of r.dyesCanvas.shiftPx) expect(Math.abs(v)).toBeLessThanOrEqual(r.rules.farPx + r.rules.finePx);
    expect(r.dyesCanvas.difference).toBeLessThanOrEqual(r.dyesCanvas.differenceUnmoved);
  });

  it('each head is its piece\'s box moved with its canvas, and lies in the canvas', () => {
    const r = record();
    for (const tab of TABS) {
      const t = r.tabs[tab];
      const b = canvas(tab).head.boxPx;
      expect(t.headPx).toEqual([t.atPx[0] + Math.round(t.scale * b[0]), t.atPx[1] + Math.round(t.scale * b[1]), Math.round(t.scale * b[2]), Math.round(t.scale * b[3])]);
      expect(t.headPx[0]).toBeGreaterThanOrEqual(0);
      expect(t.headPx[1]).toBeGreaterThanOrEqual(0);
      expect(t.headPx[0] + t.headPx[2]).toBeLessThanOrEqual(r.canvasPx[0]);
      expect(t.headPx[1] + t.headPx[3]).toBeLessThanOrEqual(r.canvasPx[1]);
    }
  });

  it('in each of the four windows the rooms are those of the two pieces\' records', () => {
    const r = record();
    for (const tab of TABS) {
      const p = piece(tab);
      expect(Object.keys(r.windows).sort()).toEqual(Object.keys(p.windows).sort());
      for (const [family, w] of Object.entries(r.windows)) {
        expect(w[tab].previewRoomPx).toEqual(p.windows[family]?.previewRoomPx);
        expect(w.windowPx).toEqual(p.windows[family]?.windowPx);
      }
    }
  });

  it('the one canvas is laid in each tab\'s room as the game lays a picture whole, and no cut is drawn larger than its file there', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const tab of TABS) {
        const each = canvas(tab).order.map((id) => (r.at[id] as Place).scale);
        near(w[tab].canvasPx, whole(w[tab].previewRoomPx, r.canvasPx));
        expect(w[tab].canvasScale).toBeCloseTo(w[tab].canvasPx[2] / r.canvasPx[0], DIGITS);
        near(w[tab].cutScale, [w[tab].canvasScale * Math.min(...each), w[tab].canvasScale * Math.max(...each)]);
        expect(w[tab].cutScale[1]).toBeLessThanOrEqual(WHOLE);
      }
    }
  });

  it('what the record says of before is the two canvases, each laid whole in its own tab\'s room', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      for (const tab of TABS) {
        near(w[tab].wasCanvasPx, whole(w[tab].previewRoomPx, canvas(tab).canvasPx));
        expect(w[tab].wasCanvasScale).toBeCloseTo(w[tab].wasCanvasPx[2] / canvas(tab).canvasPx[0], DIGITS);
      }
      expect(w.horseRatioBefore).toBeCloseTo(w.dyes.wasCanvasScale / (r.dyesCanvas.scale * w.armours.wasCanvasScale), DIGITS - 1);
      const p = point(r);
      const stood = TABS.map((tab) => [0, 1].map((k) => (w[tab].wasCanvasPx[k] as number) + (((p[k] as number) - (r.tabs[tab].atPx[k] as number)) / r.tabs[tab].scale) * w[tab].wasCanvasScale));
      [0, 1].forEach((k) => expect(w.stepBeforePx[k]).toBeCloseTo(((stood[1] as number[])[k] as number) - ((stood[0] as number[])[k] as number), DIGITS - 2));
    }
  });

  it('the horse is drawn nearer one size in the two tabs than before', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      expect(w.horseRatio).toBeCloseTo(w.dyes.canvasScale / w.armours.canvasScale, DIGITS - 1);
      expect(Math.abs(w.horseRatio - WHOLE)).toBeLessThan(Math.abs(w.horseRatioBefore - WHOLE));
    }
  });

  it('the horse steps less far from the armours\' tab to the dyes\' tab than before', () => {
    const r = record();
    expect(Object.keys(r.windows).length).toBeGreaterThan(0);
    for (const w of Object.values(r.windows)) {
      const p = point(r);
      const stands = TABS.map((tab) => [0, 1].map((k) => (w[tab].canvasPx[k] as number) + (p[k] as number) * w[tab].canvasScale));
      [0, 1].forEach((k) => expect(w.stepPx[k]).toBeCloseTo(((stands[1] as number[])[k] as number) - ((stands[0] as number[])[k] as number), DIGITS - 2));
      expect(far(w.stepPx)).toBeLessThan(far(w.stepBeforePx));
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

  it('the sheet\'s words name, under DOES NOT MATCH, the plan\'s line of the preview\'s weapon', () => {
    const w = words();
    expect(record().order.length).toBeGreaterThan(0);
    const after = w.faults.split('DOES NOT MATCH')[1] ?? '';
    expect(after).toContain('game-plan/SCREENS-menus.md l.506');
    expect(after).toContain('lance');
  });

  it('the script removes no file', () => {
    expect(record().order.length).toBeGreaterThan(0);
    const script = read(`${AT}/one-canvas.py`).toString('utf8');
    expect(script).not.toMatch(/os\.remove|os\.unlink|rmtree|os\.rmdir/);
  });
});
