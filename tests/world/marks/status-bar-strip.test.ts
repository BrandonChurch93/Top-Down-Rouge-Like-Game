// MARKS 140: ONE OFFER OF A DARK STRIP UNDER THE ROW OF A BOSS'S BAR, on the marks' dev page alone (the lead's
// word of Dec 7, 2026, 10:27 PM MT: "Q3 YES: one offer of a dark strip under the row of the bar, one sheet,
// dev alone"; 10:36 PM MT: "the sheet of the strip shows the pale ground beside the grass").
// THE FAULT IT IS OFFERED FOR (MARKS 138, by eye): on the pale ground the drop reads as an empty outline and
// the star and the flake are held by their outlines alone; with a foe under the bar the row reads as that
// foe's own (MARKS 139). A dark strip that hangs from the bar's lower edge behind the row gives every mark one
// ground and says that the row is the bar's.
// WHAT IS BUILT, dev alone (dev/status-bar.ts): the strip's box (barStripBox) and its laying with the row
// (layBarRow, asked by a word of its own). The strip is a part of the STAND-IN, in the stand-in's own dark:
// no number of the game. Its measure is the row's: a gap of a chip (STATUS_MARK.gap) about the row on its
// three free sides, its top the bar's lower edge. The marks are laid over it, none dimmed (BUILD-56).
// Nothing of the game asks a strip.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, barChipSizeL, barOfWindow, barRowPlace, barStripBox, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS } from '../../../src/world/marks/status';
import { inPart, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
/** The test's own: how near two numbers are one, where the window looks, how many places a side are asked of a band, and the stacks of Chill the sheet shows. */
const NEAR = 1e-9;
const VIEW = { x: 31, y: -17 };
const ASKED = 24;
const STACKS = { chill: 2 };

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

/** The rows the bar may bear: the first one, the first two, and so on to all five. */
const rows = (): string[][] => STATUS_MARK_LOOKS.map((_, i) => STATUS_MARK_LOOKS.slice(0, i + 1));

describe('dev: the offer of a dark strip under the row of a boss\'s bar', () => {
  it('is laid only where it is asked: not asked, the bar and the row as they were, part for part', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) for (const chip of [undefined, ...BAR_CHIPS]) {
      const was = screen(p.w, p.pt, p.px);
      const laid = layBarRow(was.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip);
      const none = screen(p.w, p.pt, p.px);
      expect(layBarRow(none.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip, false), `${p.at}, ${chip}`).toEqual(laid);
      expect(none.parts, `${p.at}, ${chip}`).toEqual(was.parts);
    }
  });

  it('asked, it is ONE box more, laid after the stand-in\'s three boxes and before the row: the bar and the row stay part for part, no mark is dimmed', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) for (const chip of BAR_CHIPS) {
      const was = screen(p.w, p.pt, p.px);
      const laid = layBarRow(was.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip);
      const with_ = screen(p.w, p.pt, p.px);
      expect(layBarRow(with_.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip, true), `${p.at}, ${chip}`).toEqual(laid);
      expect(with_.parts.length, `${p.at}, ${chip}`).toBe(was.parts.length + 1);
      expect(with_.parts.slice(0, 3)).toEqual(was.parts.slice(0, 3));
      expect(with_.parts.slice(4), `${p.at}, ${chip}: the row`).toEqual(was.parts.slice(3));
      const strip = with_.parts[3]!;
      expect(strip.shape).toBe('box');
      expect(strip.rot).toBe(0);
      // A dark of the stand-in's own: the tone of the bar's track (the stand-in's second box) and no weaker.
      expect(strip.colour).toBe(was.parts[1]!.colour);
      expect(strip.alpha).toBeGreaterThanOrEqual(was.parts[1]!.alpha);
      expect(strip.alpha).toBeLessThanOrEqual(1);
      const box = barStripBox(with_.sink, VIEW, STATUS_MARK_LOOKS, chip);
      expect(box, `${p.at}, ${chip}`).not.toBeNull();
      if (box === null) continue;
      expect([strip.x, strip.y, strip.sx, strip.sy]).toEqual([box.x, box.y, box.w, box.h]);
    }
  });

  it('hangs from the bar\'s lower edge under its middle, a gap of a chip about the row on its three free sides, for a row of one to five at every offer of a chip', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      const { sink } = screen(p.w, p.pt, p.px);
      const place = barRowPlace(sink, VIEW, chip);
      const box = barStripBox(sink, VIEW, shown, chip);
      const stand = barOfWindow(p.w.width, p.w.height);
      expect(box, `${p.at}, ${chip}, ${shown.length}`).not.toBeNull();
      if (box === null || place === null || stand === null) continue;
      const size = barChipSizeL(sink, chip);
      const gap = size * STATUS_MARK.gap;
      const broad = size * (1 + STATUS_MARK.gap) * (shown.length - 1) + size;
      expect(box.x, `${p.at}, ${chip}, ${shown.length}: its middle`).toBeCloseTo(place.x, 9);
      expect(box.y - box.h / 2, 'its top, the bar\'s lower edge').toBeCloseTo(place.bottom, 9);
      expect(box.y + box.h / 2, 'its foot').toBeCloseTo(place.foot + gap, 9);
      expect(box.w, 'its breadth').toBeCloseTo(broad + gap * 2, 9);
      // Back on the screen: it starts at the bar's lower edge and stands within the bar's breadth.
      expect((box.y - box.h / 2 - VIEW.y) * p.px + p.w.height / 2).toBeCloseTo(stand.bar.y + stand.bar.h, 6);
      expect(box.w * p.px, `${p.at}, ${chip}, ${shown.length}: within the bar's breadth`).toBeLessThan(stand.bar.w);
    }
  });

  it('every place of the row lies on the strip, Chill\'s pips with it', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) for (const chip of BAR_CHIPS) {
      const { sink, parts } = screen(p.w, p.pt, p.px);
      layBarRow(sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, chip, true);
      const box = barStripBox(sink, VIEW, STATUS_MARK_LOOKS, chip);
      const place = barRowPlace(sink, VIEW, chip);
      expect(box, `${p.at}, ${chip}`).not.toBeNull();
      if (box === null || place === null) continue;
      const row = parts.slice(4);
      // A band twice the strip's breadth and height about the row: where a part of the row is, the strip is.
      let on = 0;
      let off = 0;
      for (let i = 0; i <= ASKED * STATUS_MARK_LOOKS.length; i++) for (let j = 0; j <= ASKED * 2; j++) {
        const x = box.x - box.w + (box.w * 2 * i) / (ASKED * STATUS_MARK_LOOKS.length);
        const y = box.y - box.h + (box.h * 2 * j) / (ASKED * 2);
        if (!row.some((part) => inPart(part, x, y))) continue;
        if (Math.abs(x - box.x) <= box.w / 2 + NEAR && Math.abs(y - box.y) <= box.h / 2 + NEAR) on++;
        else off++;
      }
      expect(off, `${p.at}, ${chip}: places of the row off the strip`).toBe(0);
      expect(on, `${p.at}, ${chip}: places of the row on the strip`).toBeGreaterThan(0);
    }
  });

  it('a row of none bears no strip, a window that is no reference shape none, and no word throws', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) {
      const { sink, parts } = screen(p.w, p.pt, p.px);
      expect(barStripBox(sink, VIEW, [], 'plan'), p.at).toBeNull();
      expect(barStripBox(sink, VIEW, ['no mark of the five'], 'plan'), p.at).toBeNull();
      expect(layBarRow(sink, VIEW, [], {}, false, undefined, 'plan', true)).toEqual({ bar: true, marks: 0 });
      expect(parts.length, `${p.at}: the stand-in's three boxes alone`).toBe(3);
      for (const word of ['', 'none of these', undefined]) expect(() => barStripBox(sink, VIEW, STATUS_MARK_LOOKS, word)).not.toThrow();
      expect(barStripBox(sink, VIEW, STATUS_MARK_LOOKS, 'none of these')).toEqual(barStripBox(sink, VIEW, STATUS_MARK_LOOKS, 'plan'));
    }
    const odd = screen({ width: 1001, height: 777 }, 1, 80);
    expect(barStripBox(odd.sink, VIEW, STATUS_MARK_LOOKS)).toBeNull();
    expect(layBarRow(odd.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'plan', true)).toEqual({ bar: false, marks: 0 });
    expect(odd.parts.length).toBe(0);
    expect(barStripBox({}, VIEW, STATUS_MARK_LOOKS)).toBeNull();
  });
});
