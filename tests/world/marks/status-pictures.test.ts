// THE FIVE STATUS MARKS FROM THE PICTURES (the look B; src/world/marks/status.ts, layStatusPicture). The
// lead's order of Dec 7, 2026, 7:03 PM MT, its laws, each a clause below:
//   "you cut the five by script from the two references of Dec 3 (the drop, the flame, the flake and the
//     spore from the bare shapes, the star from its badge), with NO new generated picture"; his ruling of
//     7:07 PM MT: "you cut from those two files untouched, your script checks each sha256 before it cuts".
//   "(1) each of the five cut clean and fitted so that a row of five keeps the gaps that the row of A has,
//     and no mark lies on its neighbour"
//   "(2) Cut at the largest size at which any of the four windows and the films wide window draws a mark";
//     kit/PROGRESS.md l.1284: "cut at no fewer px a length than the closest view of any window draws it".
//   "(3) Your own module draws them from the pictures where it draws A today; A stays in the code".
// DEV ALONE: no pack of the game holds the five. The cut lies in assets-src/marks/status/ with a list in
// the packs' own form (pack.json there, written by src/world/marks/dev/status-cut.mjs), which a dev page
// enters by hand. A clone that holds no picture of assets-src/ reads the list alone: no clause opens a PNG.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PICTURE, layStatusMark, layStatusPicture, layStatusRow, statusFrame, statusMarkBox, statusMarkParts, statusMarkSizeL, statusPictureBox, statusRowGap, statusRowPlaces } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';
import { judgedWindows } from './windows';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
/** The cut's list, in the packs' own form. */
const LIST = 'assets-src/marks/status/pack.json';
/** The two references, as ASSETS.md names them, and which marks are cut from which (the lead's order). */
const SOURCES = {
  st1: { file: 'assets-src/fx-status/original/st1_marks_bare.png', looks: ['bleed', 'burn', 'chill', 'rot'] },
  st2: { file: 'assets-src/fx-status/original/st2_marks_badge.png', looks: ['shock'] },
} as const;
/**
 * The device pixels to one point of each judged window: the game's own (./windows.ts: the device scale its
 * window rule gives the window, which the app hands the scene; MARKS 170, before it a table typed here).
 */
const PX_A_POINT: Record<string, number> = Object.fromEntries(judgedWindows().map((w) => [w.name, w.pxAPoint]));
/** A size and a place no law depends on, and the places across a mark's box the hull is read on. */
const SIZE = 2;
const AT = { x: 7, y: -3 };
const GRID = 240;
const ROOM = 0.25;
const POINT = 3;

const list = (): PackJson => JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson;

interface Laid { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean | undefined }

/** A sink that keeps the shapes and the pictures laid, in their order. */
function keeper(): { sink: WorldSink; parts: Part[]; pictures: Laid[] } {
  const { sink, parts } = recorder();
  const pictures: Laid[] = [];
  const both: WorldSink = { ...sink, picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) { pictures.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add }); } };
  return { sink: both, parts, pictures };
}

/**
 * The largest a mark's box is drawn in device pixels in any judged window: its size at the field's closest
 * view. The closest is the least a ride may START at: the setting `field_zoom_start` or a row of the list
 * `field_zoom_start_choices`, which a ride may carry in its place (RunStart.fieldZoomStart; kit/addenda/032),
 * whichever is the less. MARKS 130: the cut read the setting alone and was too small for a ride that began
 * at the least row.
 */
function largestBoxPx(): number {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  let most = 0;
  let seen = 0;
  for (const [name, w] of Object.entries(cfg.windows)) {
    if (typeof w !== 'object' || !w.width || !w.height) continue;
    expect(PX_A_POINT[name], `the window ${name} has its pixels a point named here`).toBeGreaterThan(0);
    seen++;
    for (const zoom of [settingNumber('field_zoom_start'), ...settingNumbers('field_zoom_start_choices'), 1]) {
      const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / zoom;
      most = Math.max(most, statusMarkSizeL({ pointL: PX_A_POINT[name]! / pxPerL }) * pxPerL);
    }
  }
  expect(seen).toBe(Object.keys(PX_A_POINT).length);
  return most;
}

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): PackJson { held = list(); hold(held); return held; }

describe('the five status marks from the pictures: the cut', () => {
  it('is cut from the two references untouched, each named by the sha256 ASSETS.md holds', { timeout: LIMIT_MS }, () => {
    const json = list();
    const assets = readFileSync(join(ROOT, 'ASSETS.md'), 'utf8');
    for (const src of Object.values(SOURCES)) {
      const row = assets.split('\n').find((line) => line.includes(`\`${src.file}\``));
      expect(row, `ASSETS.md has a row of ${src.file}`).toBeDefined();
      const sha = /sha256 `([0-9a-f]{64})`/.exec(row!)?.[1];
      expect(sha, `the row of ${src.file} says its sha256`).toBeDefined();
      expect(json.originals[sha!]).toBe(src.file);
      for (const look of src.looks) expect(json.frames[statusFrame(look)]?.from).toEqual([sha]);
    }
    expect(Object.keys(json.originals)).toHaveLength(Object.keys(SOURCES).length);
  });

  it('holds one frame for each of the five and no other, each a picture of its own, trimmed to its paint, and says the bytes once loaded', { timeout: LIMIT_MS }, () => {
    const json = list();
    expect(Object.keys(json.frames).sort()).toEqual(STATUS_MARK_LOOKS.map(statusFrame).sort());
    expect(json.sheets).toHaveLength(STATUS_MARK_LOOKS.length);
    expect(json.looks).toEqual([]);
    expect(Object.keys(json.parts)).toEqual([STATUS_PICTURE.part]);
    let bytes = 0;
    for (const look of STATUS_MARK_LOOKS) {
      const f = json.frames[statusFrame(look)]!;
      const sheet = json.sheets[f.sheet]!;
      expect(sheet.file).toBe(`${look}.png`);
      expect([f.x, f.y, f.w, f.h]).toEqual([0, 0, sheet.width, sheet.height]);
      expect(sheet.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(sheet.bytes).toBeGreaterThan(0);
      bytes += sheet.width * sheet.height * 4;
    }
    expect(json.memoryBytes).toBe(bytes);
  });

  it('is cut at no fewer pixels than the closest view of any window draws it, and under a pixel more', { timeout: LIMIT_MS }, () => {
    const json = list();
    const box = largestBoxPx();
    // The plan's size at the closest view rules in every window: the floor in points is the smaller there.
    expect(box).toBeGreaterThan(settingNumber('status_icon_min_pt') * Math.max(...Object.values(PX_A_POINT)));
    for (const look of STATUS_MARK_LOOKS) {
      const f = json.frames[statusFrame(look)]!;
      const drawn = statusPictureBox(look, f.w, f.h);
      const wide = (drawn.x1 - drawn.x0) * box;
      const high = (drawn.y1 - drawn.y0) * box;
      expect(f.w, `${look}: its pixels across`).toBeGreaterThanOrEqual(wide - 1e-9);
      expect(f.h, `${look}: its pixels down`).toBeGreaterThanOrEqual(high - 1e-9);
      // The longer way of its fit is cut to the pixel above, the other as its shape gives.
      expect(Math.min(f.w - wide, f.h - high), `${look}: no larger than asked`).toBeLessThan(1);
      expect(Math.max(f.w - wide, f.h - high), `${look}: no larger than asked`).toBeLessThan(2);
    }
  });
});

describe('the five status marks from the pictures: the lay', () => {
  it('knows the painted box of the mark by code: the box of its own parts, read place by place', { timeout: LIMIT_MS }, () => {
    const step = 1 / GRID;
    for (const look of STATUS_MARK_LOOKS) {
      const parts = statusMarkParts(look).map((p) => ({ ...p, alpha: 1, p0: 0, p1: 0 }));
      let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
      const n = Math.round(GRID * (1 + ROOM * 2));
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = -0.5 - ROOM + (i + 0.5) * step;
        const y = -0.5 - ROOM + (j + 0.5) * step;
        if (!parts.some((p) => inPart(p, x, y))) continue;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      const box = statusMarkBox(look);
      // Never smaller than the paint; a sharp point's tip is thinner than a place of the grid, so the paint
      // read may end up to POINT places short of the box.
      for (const [said, read, out] of [[box.x0, x0, -1], [box.x1, x1, 1], [box.y0, y0, -1], [box.y1, y1, 1]] as const) {
        expect((said - read) * out, `${look}: the box holds the paint`).toBeGreaterThanOrEqual(-step);
        expect((said - read) * out, `${look}: the box is the paint's`).toBeLessThanOrEqual(step * POINT);
      }
      // It lies in the mark's own box, but for an outline's sharp point, which may stand out of it by less than the rim.
      for (const side of [-box.x0, box.x1, -box.y0, box.y1]) expect(side, `${look}: in its own box`).toBeLessThanOrEqual(0.5 + STATUS_MARK.rim);
    }
  });

  it('fits a picture into that box: its shape kept, on the box\'s middle, touching two facing sides and crossing none', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      const box = statusMarkBox(look);
      for (const [w, h] of [[10, 10], [10, 30], [30, 10], [37, 41]] as const) {
        const fit = statusPictureBox(look, w, h);
        const wide = fit.x1 - fit.x0;
        const high = fit.y1 - fit.y0;
        expect(wide / high).toBeCloseTo(w / h, 12);
        expect((fit.x0 + fit.x1) / 2).toBeCloseTo((box.x0 + box.x1) / 2, 12);
        expect((fit.y0 + fit.y1) / 2).toBeCloseTo((box.y0 + box.y1) / 2, 12);
        expect(fit.x0).toBeGreaterThanOrEqual(box.x0 - 1e-12);
        expect(fit.x1).toBeLessThanOrEqual(box.x1 + 1e-12);
        expect(fit.y0).toBeGreaterThanOrEqual(box.y0 - 1e-12);
        expect(fit.y1).toBeLessThanOrEqual(box.y1 + 1e-12);
        const acrossFull = Math.abs(wide - (box.x1 - box.x0)) < 1e-12;
        const downFull = Math.abs(high - (box.y1 - box.y0)) < 1e-12;
        expect(acrossFull || downFull, `${look} ${w}x${h}: as large as the box lets it`).toBe(true);
      }
      expect(() => statusPictureBox(look, 0, 10)).not.toThrow();
      const none = statusPictureBox(look, 0, 10);
      expect(none.x1 - none.x0).toBe(0);
    }
  });

  it('lays one picture where the register holds its frame: by its name, on its fitted box, unturned, untinted, at the strength handed', { timeout: LIMIT_MS }, () => {
    const json = holdCut();
    for (const look of STATUS_MARK_LOOKS) {
      const f = json.frames[statusFrame(look)]!;
      const fit = statusPictureBox(look, f.w, f.h);
      const { sink, parts, pictures } = keeper();
      expect(layStatusPicture(sink, look, AT.x, AT.y, SIZE, 0.5)).toBe(1);
      expect(parts).toEqual([]);
      expect(pictures).toHaveLength(1);
      const p = pictures[0]!;
      expect(p.frame).toBe(statusFrame(look));
      expect(p.x).toBeCloseTo(AT.x + ((fit.x0 + fit.x1) / 2) * SIZE, 12);
      expect(p.y).toBeCloseTo(AT.y + ((fit.y0 + fit.y1) / 2) * SIZE, 12);
      expect(p.sx).toBeCloseTo((fit.x1 - fit.x0) * SIZE, 12);
      expect(p.sy).toBeCloseTo((fit.y1 - fit.y0) * SIZE, 12);
      expect([p.rot, p.tint, p.alpha, p.ax, p.ay]).toEqual([0, 0xffffff, 0.5, 0.5, 0.5]);
      expect(p.add === undefined || p.add === false).toBe(true);
    }
  });

  it('lays the mark by code where the register holds no such frame, nothing at no size or strength, and never throws on a word', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      const a = keeper();
      const b = keeper();
      expect(layStatusPicture(a.sink, look, AT.x, AT.y, SIZE, 0.75)).toBe(layStatusMark(b.sink, look, AT.x, AT.y, SIZE, 0.75));
      expect(a.pictures).toEqual([]);
      expect(a.parts).toEqual(b.parts);
      expect(a.parts.length).toBeGreaterThan(0);
    }
    holdCut();
    const { sink, parts, pictures } = keeper();
    expect(layStatusPicture(sink, 'bleed', AT.x, AT.y, 0)).toBe(0);
    expect(layStatusPicture(sink, 'bleed', AT.x, AT.y, SIZE, 0)).toBe(0);
    expect(layStatusPicture(sink, 'frozen', AT.x, AT.y, SIZE)).toBe(0);
    expect(layStatusPicture(sink, '', AT.x, AT.y, Number.NaN)).toBe(0);
    expect(parts).toEqual([]);
    expect(pictures).toEqual([]);
  });

  it('stands in a row at the places of the game\'s row from the pictures (statusRowPlaces), and leaves between two neighbours no less room than the one length of the row by code', { timeout: LIMIT_MS }, () => {
    const json = holdCut();
    const foot = -4;
    for (let n = 1; n <= STATUS_MARK_LOOKS.length; n++) {
      const shown = STATUS_MARK_LOOKS.slice(0, n);
      const { sink, parts, pictures } = keeper();
      expect(layStatusRow(sink, shown, AT.x, foot, SIZE, 1, true)).toBe(n);
      expect(parts).toEqual([]);
      expect(pictures.map((p) => p.frame)).toEqual(shown.map(statusFrame));
      const places = statusRowPlaces(shown, AT.x, SIZE, true);
      pictures.forEach((p, i) => {
        const look = shown[i]!;
        const f = json.frames[statusFrame(look)]!;
        const fit = statusPictureBox(look, f.w, f.h);
        const middle = places[i]!.x;
        expect(p.x).toBeCloseTo(middle + ((fit.x0 + fit.x1) / 2) * SIZE, 12);
        expect(p.y).toBeCloseTo(foot - SIZE / 2 + ((fit.y0 + fit.y1) / 2) * SIZE, 12);
        // No picture reaches under the row's foot.
        expect(p.y + p.sy / 2).toBeLessThanOrEqual(foot + 1e-12);
        if (i === 0) return;
        const before = pictures[i - 1]!;
        const room = (p.x - p.sx / 2) - (before.x + before.sx / 2);
        const byCode = statusRowGap(false) * SIZE;
        expect(room, `${shown[i - 1]} and ${look}: the room between them`).toBeGreaterThanOrEqual(byCode - 1e-12);
        expect(room).toBeGreaterThan(0);
      });
    }
  });

  it('leaves the row by code as it was: with no word of pictures no picture is laid, the frames held or not', { timeout: LIMIT_MS }, () => {
    holdCut();
    const a = keeper();
    const b = keeper();
    expect(layStatusRow(a.sink, STATUS_MARK_LOOKS, AT.x, -4, SIZE)).toBe(STATUS_MARK_LOOKS.length);
    expect(layStatusRow(b.sink, STATUS_MARK_LOOKS, AT.x, -4, SIZE, 1, false)).toBe(STATUS_MARK_LOOKS.length);
    expect(a.pictures).toEqual([]);
    expect(b.pictures).toEqual([]);
    expect(a.parts).toEqual(b.parts);
    let count = 0;
    for (const look of STATUS_MARK_LOOKS) count += statusMarkParts(look).length;
    expect(a.parts).toHaveLength(count);
  });
});
