// MARKS 135: WHAT THE DEV PAGE'S OLD POINT DID TO THE OLDER SHEETS OF THE DANGER MARKS.
// Before MARKS 132 the marks' dev page (dev/pack.ts) handed its scene no point: a still of an iPad's or a
// phone's window was drawn at ONE pixel a point. A status mark's floor was the fault found there. The danger
// marks hold floors in points too (paint.ts, widths: the dark outer edge `danger_border_min_pt`, the pale
// edge `pale_edge_min_pt`, and what `Highlight enemy attacks` adds, `highlight_dark_rim_add_pt`), and every
// older sheet of an iPad's or a phone's window was a still of that page at the view of the setting
// (`field_zoom_start`: the page took another view of no lay before the status lay, dev/pack-state.ts, Asked.view)
// with the setting Highlight at its start.
// HELD HERE, of the paint's own numbers: at that view and that start the widths of a danger mark's paint are
// the same at one pixel a point as at the window's own point in EVERY judged window, so that an older sheet
// stands as the device draws it; and where they are not the same (a wider view on a window of more pixels a
// point; Highlight on), which no older sheet drew.
// No clause here was red: the test measures code that stood. The stills of both pages are compared pixel by
// pixel by the stills' own scripts with `--point-one` (the report, MARKS 135).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { pointAsked, pointOfWindow } from '../../../src/world/marks/dev/window-point';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
/** Two widths are one where they stand nearer than this share of a device pixel. */
const SAME_PX = 1e-9;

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

/** The widths of a danger mark's paint in device pixels, for a screen of `point` pixels a point. */
function drawn(highlight: boolean, point: number, px: number): { dark: number; pale: number; surround: number } {
  const w = widths(paintNumbers(highlight), point / px, true, 1 / px);
  return { dark: w.dark * px, pale: w.pale * px, surround: w.surround * px };
}

/** How far the old page's widths stand from the window's own, the greatest of the three, in device pixels. */
function apart(highlight: boolean, w: { width: number; height: number }, zoom: number): number {
  const px = pxPerLOf(w, zoom);
  const old = drawn(highlight, pointAsked('?point=one', w.width, w.height), px);
  const now = drawn(highlight, pointOfWindow(w.width, w.height), px);
  return Math.max(Math.abs(old.dark - now.dark), Math.abs(old.pale - now.pale), Math.abs(old.surround - now.surround));
}

/** Every view a ride may start at: the setting, the rows of its list, and the widest. */
const views = (): number[] => [...new Set([settingNumber('field_zoom_start'), ...settingNumbers('field_zoom_start_choices'), 1])];

describe('the older sheets of the danger marks, drawn by the dev page at one pixel a point', () => {
  it('painted with Highlight enemy attacks at its start, which is off', { timeout: LIMIT_MS }, () => {
    expect(paintNumbers().highlight).toBe(false);
  });

  it('stand as the device draws them: at the view of the setting the widths are the same in every judged window', { timeout: LIMIT_MS }, () => {
    const all = windows();
    expect(all.length).toBeGreaterThan(0);
    let more = 0;
    for (const w of all) {
      expect(apart(false, w, settingNumber('field_zoom_start')), `the window ${w.name}`).toBeLessThan(SAME_PX);
      if (pointOfWindow(w.width, w.height) > 1) more++;
    }
    // The clause is no empty one: there are judged windows whose point the old page did not hand.
    expect(more, 'windows of more than one pixel a point').toBeGreaterThan(0);
  });

  it('would not stand at every view: there is a judged window and a wider view whose floor in points binds', { timeout: LIMIT_MS }, () => {
    const bound: string[] = [];
    for (const w of windows()) for (const zoom of views()) if (apart(false, w, zoom) >= SAME_PX) bound.push(`${w.name} at the zoom ${zoom}`);
    expect(bound.length, 'views whose widths differ').toBeGreaterThan(0);
    // Never at the view of the setting (the clause above), and never in a window of one pixel a point.
    for (const w of windows()) if (pointOfWindow(w.width, w.height) === 1) for (const zoom of views()) expect(apart(false, w, zoom), `${w.name} at the zoom ${zoom}`).toBeLessThan(SAME_PX);
  });

  it('would not stand with Highlight enemy attacks on: the dark edge differs in every window of more than one pixel a point, at every view', { timeout: LIMIT_MS }, () => {
    let seen = 0;
    for (const w of windows()) {
      const point = pointOfWindow(w.width, w.height);
      if (point === 1) continue;
      for (const zoom of views()) {
        // What the switch adds is in points alone: the old page drew it by as many pixels too thin as the
        // window's point stands over one, times the data's points, and never by less.
        expect(apart(true, w, zoom), `${w.name} at the zoom ${zoom}`).toBeGreaterThanOrEqual(paintNumbers(true).highlightDarkPt * (point - 1) - SAME_PX);
        seen++;
      }
    }
    expect(seen, 'views read').toBeGreaterThan(0);
  });
});
