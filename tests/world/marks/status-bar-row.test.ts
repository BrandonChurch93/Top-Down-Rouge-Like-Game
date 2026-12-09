// MARKS 137: THE ROW UNDER A BOSS'S BAR, on the marks' dev page (the lead's order of Dec 7, 2026, 9:35 PM
// MT: "THEN: the row under a bosss bar on the dev page, red first, a sheet first").
// THE PLAN: game-plan/GAME-PLAN-systems.md l.182 "Icons sit in a short row above the foe and under a boss's
// bar. Each is told apart by its shape, never by colour alone."; l.556 "Boss bar | Name, big health bar,
// status icons"; game-plan/BALANCE-feel.md l.162 "HUD status / buff chip | Fixed 16.0 pt" (the setting
// `hud_status_chip_pt`, read by name here and in the code).
// WHAT IS BUILT: where a body's row stands (status.ts, statusRowStands), the size of a mark under the bar
// (statusChipSizeL) and the row's foot under a bar (statusRowFootUnder); and, dev alone, a STAND-IN of the
// bar read from the UI's own layout of a giant's bar with the row under it (dev/status-bar.ts). Nothing of
// the game asks any of it: the bar of the game is the UI's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { barOfWindow, barRowPlace, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, layStatusRow, statusChipSizeL, statusMarkSizeL, statusRowFootUnder, statusRowStands } from '../../../src/world/marks/status';
import { inPart, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
/** The test's own: how near two numbers are one, where the window looks, and how many places a side are asked of a band. */
const NEAR = 1e-9;
const VIEW = { x: 31, y: -17 };
const ASKED = 60;

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}

/** The device pixels to one L of the field in a window at a row of the field's zoom (1: the widest view). */
function pxPerLOf(w: { width: number; height: number }, zoom: number): number {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  return visibleArea(w.width, w.height, rule).pxPerL / zoom;
}

/** The UI's own layout of a giant's bar for a family, read as a file: the boxes of the bar and of the name plate, in points. */
function layoutOf(family: string): { bar: number[]; plate: number[]; amount: number } {
  const file = JSON.parse(readFileSync(join(ROOT, `src/ui/layouts/boss_bar/bar_giant_${family}.json`), 'utf8')) as { elements: { name: string; box: number[]; children?: { amount?: number }[] }[] };
  const bar = file.elements.find((e) => e.name === 'boss health bar')!;
  const plate = file.elements.find((e) => e.name === 'boss name plate')!;
  return { bar: bar.box, plate: plate.box, amount: bar.children![0]!.amount! };
}

/** A sink that keeps what is laid, for a window of these pixels at so many pixels an L. */
function screen(w: { width: number; height: number }, pxPerPt: number, pxPerL: number): { sink: Parameters<typeof layBarRow>[0]; parts: Part[] } {
  const parts: Part[] = [];
  return { parts, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, pointL: pxPerPt / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

describe('the row under a boss\'s bar', () => {
  it('stands under the bar for a body whose health the bar at the top shows, over the health mark of one that wears it, else over the body', { timeout: LIMIT_MS }, () => {
    expect(statusRowStands(true, true)).toBe('under-bar');
    expect(statusRowStands(true, false)).toBe('under-bar');
    expect(statusRowStands(false, true)).toBe('over-mark');
    expect(statusRowStands(false, false)).toBe('over-body');
  });

  it('is of the plan\'s chip size in points in every judged window, the same pixels at every view of the field, and none where no point is handed', { timeout: LIMIT_MS }, () => {
    const chip = settingNumber('hud_status_chip_pt');
    expect(chip).toBeGreaterThan(0);
    const zooms = settingNumbers('field_zoom_start_choices');
    expect(zooms.length).toBeGreaterThan(1);
    for (const w of windows()) {
      const pt = referenceWindow(w.name, w).deviceScale;
      const seen = new Set<number>();
      for (const zoom of zooms) {
        const px = pxPerLOf(w, zoom);
        const size = statusChipSizeL({ pointL: pt / px });
        expect(size * px, `${w.name} at the view ${zoom}`).toBeCloseTo(chip * pt, 6);
        seen.add(Math.round(size * px * 1e6));
        // A mark over a foe is another size: of the field, with a floor.
        expect(statusMarkSizeL({ pointL: pt / px }) * px).toBeGreaterThanOrEqual(settingNumber('status_icon_min_pt') * pt - NEAR);
      }
      expect(seen.size, `${w.name}: one size on the screen`).toBe(1);
    }
    expect(statusChipSizeL({})).toBe(0);
    expect(statusChipSizeL({ pointL: 0 })).toBe(0);
  });

  it('has its top a gap of a mark under the bar\'s lower edge, and no part of a row of five laid there lies on the bar', { timeout: LIMIT_MS }, () => {
    const size = 2;
    const bottom = -3;
    const foot = statusRowFootUnder(bottom, size);
    expect(foot - size - bottom).toBeCloseTo(size * STATUS_MARK.gap, 9);
    const parts: Part[] = [];
    const laid = layStatusRow({ add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); } }, STATUS_MARK_LOOKS, 7, foot, size, 1, false, { chill: settingNumber('status_chill_stacks_to_freeze') - 1 });
    expect(laid).toBe(STATUS_MARK_LOOKS.length);
    const broad = size * (1 + STATUS_MARK.gap) * STATUS_MARK_LOOKS.length;
    let on = 0;
    let under = 0;
    for (let i = 0; i <= ASKED * STATUS_MARK_LOOKS.length; i++) for (let j = 0; j <= ASKED; j++) {
      const x = 7 - broad / 2 + (broad * i) / (ASKED * STATUS_MARK_LOOKS.length);
      // A band of a mark's height over the bar's lower edge, and the row's own band under it.
      if (parts.some((p) => inPart(p, x, bottom - (size * j) / ASKED))) on++;
      if (parts.some((p) => inPart(p, x, foot - (size * j) / ASKED))) under++;
    }
    expect(on, 'places of the row on the bar').toBe(0);
    expect(under, 'places of the row under the bar').toBeGreaterThan(0);
  });

  it('dev: the stand-in\'s bar is the UI\'s own layout of a giant\'s bar at the window\'s point, and none in a window of no reference shape', { timeout: LIMIT_MS }, () => {
    const all = windows();
    expect(all.length).toBeGreaterThan(0);
    const families = new Set<string>();
    for (const w of all) {
      const stand = barOfWindow(w.width, w.height);
      expect(stand, `the window ${w.name}`).not.toBeNull();
      if (stand === null) continue;
      families.add(stand.family);
      expect(stand.pxPerPt).toBe(referenceWindow(w.name, w).deviceScale);
      const lay = layoutOf(stand.family);
      expect([stand.bar.x, stand.bar.y, stand.bar.w, stand.bar.h]).toEqual(lay.bar.map((n) => n * stand.pxPerPt));
      expect([stand.plate.x, stand.plate.y, stand.plate.w, stand.plate.h]).toEqual(lay.plate.map((n) => n * stand.pxPerPt));
      // The fill: from the bar's left, the share of its breadth the layout names.
      expect([stand.fill.x, stand.fill.y, stand.fill.h]).toEqual([stand.bar.x, stand.bar.y, stand.bar.h]);
      expect(stand.fill.w).toBeCloseTo(stand.bar.w * lay.amount, 9);
    }
    expect(families.size, 'a layout a judged window').toBe(all.length);
    expect(barOfWindow(all[0]!.width + 1, all[0]!.height + 1)).toBeNull();
    expect(barOfWindow(0, 0)).toBeNull();
  });

  it('dev: the row stands under the middle of the stand-in\'s bar on the screen, a chip in size, at every view of the field', { timeout: LIMIT_MS }, () => {
    const chip = settingNumber('hud_status_chip_pt');
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) {
      const pt = referenceWindow(w.name, w).deviceScale;
      const px = pxPerLOf(w, zoom);
      const { sink } = screen(w, pt, px);
      const stand = barOfWindow(w.width, w.height);
      const place = barRowPlace(sink, VIEW);
      expect(place, `${w.name} at the view ${zoom}`).not.toBeNull();
      if (place === null || stand === null) continue;
      // Back to the screen: the place of the field the window shows at a pixel.
      const sx = (place.x - VIEW.x) * px + w.width / 2;
      const top = (place.foot - place.size - VIEW.y) * px + w.height / 2;
      expect(sx).toBeCloseTo(stand.bar.x + stand.bar.w / 2, 6);
      expect(place.size * px).toBeCloseTo(chip * pt, 6);
      expect(top - (stand.bar.y + stand.bar.h)).toBeCloseTo(chip * pt * STATUS_MARK.gap, 6);
    }
    // A list drawn for no screen, and a window of no reference shape: no place.
    expect(barRowPlace({}, VIEW)).toBeNull();
    expect(barRowPlace({ pointL: 1, pixelL: 1, widthPx: 3, heightPx: 3 }, VIEW)).toBeNull();
  });

  it('dev: lays the plate, the bar and its fill as boxes at the layout\'s pixels, then the row, a mark each of what is shown; with nothing shown the bar alone', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) {
      const pt = referenceWindow(w.name, w).deviceScale;
      const px = pxPerLOf(w, 1);
      const stand = barOfWindow(w.width, w.height);
      expect(stand).not.toBeNull();
      if (stand === null) continue;
      const none = screen(w, pt, px);
      expect(layBarRow(none.sink, VIEW, [])).toEqual({ bar: true, marks: 0 });
      expect(none.parts.map((p) => p.shape)).toEqual(['box', 'box', 'box']);
      [stand.plate, stand.bar, stand.fill].forEach((box, i) => {
        const p = none.parts[i]!;
        expect((p.x - VIEW.x) * px + w.width / 2, `${w.name}, box ${i}`).toBeCloseTo(box.x + box.w / 2, 6);
        expect((p.y - VIEW.y) * px + w.height / 2).toBeCloseTo(box.y + box.h / 2, 6);
        expect(p.sx * px).toBeCloseTo(box.w, 6);
        expect(p.sy * px).toBeCloseTo(box.h, 6);
      });
      const three = screen(w, pt, px);
      expect(layBarRow(three.sink, VIEW, ['chill', 'shock', 'rot'], { chill: 2 })).toEqual({ bar: true, marks: 3 });
      expect(three.parts.length).toBeGreaterThan(none.parts.length);
      // The row as the module lays it by `step` at the place said: part for part (the game's own row over a foe is `even` since MARKS 160; the dev page's row under a bar is built on `step`).
      const place = barRowPlace(three.sink, VIEW)!;
      const own: Part[] = [];
      layStatusRow({ add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { own.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); } }, ['chill', 'shock', 'rot'], place.x, place.foot, place.size, 1, false, { chill: 2 }, STATUS_PIP.way, STATUS_PIP.look, 'step');
      expect(three.parts.slice(none.parts.length)).toEqual(own);
    }
    // No screen: nothing is laid.
    const parts: Part[] = [];
    expect(layBarRow({ add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); } }, VIEW, ['burn'])).toEqual({ bar: false, marks: 0 });
    expect(parts.length).toBe(0);
  });
});
