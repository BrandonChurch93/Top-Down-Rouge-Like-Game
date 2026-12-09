// MARKS 141: THE ROW AND THE OFFERED STRIP UNDER A BAR THAT HAS LOST HEALTH, on the marks' dev page alone (my
// own next row, named to the lead at 11:00 PM MT Dec 7, 2026: "the strip and the bare row under a bar at LOW
// HEALTH and with a row of ONE and of THREE, one sheet, dev alone, red first").
// THE FAULT IT IS TO SHOW (MARKS 140, by eye, NOT SHOWN there): the offered strip is the dark of the bar's
// track; where the fill has left the bar over the row, strip and track may read as one dark shape. The sheets
// so far show the fill the UI's layout names, which ends to the right of the row.
// WHAT IS BUILT, dev alone (dev/status-bar.ts): the stand-in's fill takes a share handed by hand in place of
// the layout's (barOfWindow, layBarRow), and one named low share (BAR_LOW) at which the fill ends to the LEFT
// of the strip of a row of five at every offer of a chip. The share is the stand-in's own: no number of the
// game, no health of a body. Nothing of the game asks one.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_LOW, barOfWindow, barStripBox, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK_LOOKS } from '../../../src/world/marks/status';
import type { Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
/** The test's own: where the window looks, the stacks of Chill the sheet shows, and shares to hand. */
const VIEW = { x: 31, y: -17 };
const STACKS = { chill: 2 };
const SHARES = [0.1, 0.25, 0.5, 0.9, 1];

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

/** A sink that keeps what is laid, for a window of these pixels at so many pixels an L. */
function screen(w: { width: number; height: number }, pxPerPt: number, pxPerL: number): { sink: Parameters<typeof layBarRow>[0]; parts: Part[] } {
  const parts: Part[] = [];
  return { parts, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, pointL: pxPerPt / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

/** Each judged window at each view of the field: its name, its point and its pixels an L. */
function pictures(): { w: { name: string; width: number; height: number }; pt: number; px: number; at: string }[] {
  const out: { w: { name: string; width: number; height: number }; pt: number; px: number; at: string }[] = [];
  for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) out.push({ w, pt: referenceWindow(w.name, w).deviceScale, px: pxPerLOf(w, zoom), at: `${w.name} at the view ${zoom}` });
  return out;
}

describe('dev: the stand-in\'s bar at a share of health handed by hand', () => {
  it('no share handed, or a word that is no share: the bar the layout names, as it was', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) {
      const was = barOfWindow(w.width, w.height);
      expect(was, w.name).not.toBeNull();
      for (const none of [undefined, Number.NaN, Number.POSITIVE_INFINITY, 'half' as unknown as number, null as unknown as number]) expect(barOfWindow(w.width, w.height, none), `${w.name}, ${String(none)}`).toEqual(was);
    }
    for (const p of pictures()) {
      const was = screen(p.w, p.pt, p.px);
      const laid = layBarRow(was.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'plan', true);
      const none = screen(p.w, p.pt, p.px);
      expect(layBarRow(none.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'plan', true, undefined)).toEqual(laid);
      expect(none.parts, p.at).toEqual(was.parts);
    }
  });

  it('a share handed: the fill starts at the bar\'s left edge and takes that share of its breadth; the plate and the bar\'s own box stay; a share outside nought to one is held to them', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) {
      const was = barOfWindow(w.width, w.height)!;
      for (const share of SHARES) {
        const at = barOfWindow(w.width, w.height, share);
        expect(at, `${w.name}, ${share}`).not.toBeNull();
        if (at === null) continue;
        expect([at.family, at.pxPerPt, at.plate, at.bar]).toEqual([was.family, was.pxPerPt, was.plate, was.bar]);
        expect(at.fill.x).toBe(at.bar.x);
        expect([at.fill.y, at.fill.h]).toEqual([at.bar.y, at.bar.h]);
        expect(at.fill.w, `${w.name}, ${share}`).toBeCloseTo(at.bar.w * share, 9);
      }
      expect(barOfWindow(w.width, w.height, 7)!.fill.w).toBe(was.bar.w);
      expect(barOfWindow(w.width, w.height, -1)!.fill.w).toBe(0);
    }
  });

  it('laid at a share, the fill is the third box at that share; the track, the plate, the strip and the row stay part for part', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) for (const chip of BAR_CHIPS) {
      const was = screen(p.w, p.pt, p.px);
      const laid = layBarRow(was.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip, true);
      for (const share of SHARES) {
        const at = screen(p.w, p.pt, p.px);
        expect(layBarRow(at.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip, true, share)).toEqual(laid);
        expect(at.parts.length).toBe(was.parts.length);
        expect(at.parts.slice(0, 2)).toEqual(was.parts.slice(0, 2));
        expect(at.parts.slice(3), `${p.at}, ${chip}, ${share}: the strip and the row`).toEqual(was.parts.slice(3));
        const stand = barOfWindow(p.w.width, p.w.height, share)!;
        const fill = at.parts[2]!;
        expect(fill.colour).toBe(was.parts[2]!.colour);
        expect(fill.sx * p.px, `${p.at}, ${chip}, ${share}: the fill's breadth`).toBeCloseTo(stand.bar.w * share, 6);
        expect((fill.x - fill.sx / 2 - VIEW.x) * p.px + p.w.width / 2, 'its left edge').toBeCloseTo(stand.bar.x, 6);
      }
    }
  });

  it('the named low share is a share, lower than the layout\'s, and at it the fill ends to the left of the strip of a row of five at every offer of a chip, in every judged window at every view', { timeout: LIMIT_MS }, () => {
    expect(BAR_LOW).toBeGreaterThan(0);
    expect(BAR_LOW).toBeLessThan(1);
    for (const p of pictures()) {
      const was = barOfWindow(p.w.width, p.w.height)!;
      const low = barOfWindow(p.w.width, p.w.height, BAR_LOW)!;
      expect(low.fill.w, p.at).toBeLessThan(was.fill.w);
      for (const chip of BAR_CHIPS) {
        const { sink } = screen(p.w, p.pt, p.px);
        const box = barStripBox(sink, VIEW, STATUS_MARK_LOOKS, chip);
        expect(box, `${p.at}, ${chip}`).not.toBeNull();
        if (box === null) continue;
        const left = (box.x - box.w / 2 - VIEW.x) * p.px + p.w.width / 2;
        expect(low.fill.x + low.fill.w, `${p.at}, ${chip}: the fill's end against the strip's left edge`).toBeLessThan(left);
      }
    }
  });
});
