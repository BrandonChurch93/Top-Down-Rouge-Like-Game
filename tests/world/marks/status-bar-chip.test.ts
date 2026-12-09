// MARKS 139: THREE OFFERS OF A CHIP'S SIZE UNDER A BOSS'S BAR, on the marks' dev page alone (the lead's
// order of Dec 7, 2026, 10:27 PM MT: "ONE SHEET MORE, an offer, dev alone, nothing built into the game: the
// computer alone, the row of five under the stand-in bar in look B with the two stacks of Chill, at 16 px as
// the plan says, at 24 px and at 32 px (the size of a mark over a foe there), true size and enlarged, with a
// foe under the bar").
// THE PLAN: game-plan/BALANCE-feel.md l.162 "HUD status / buff chip | Fixed 16.0 pt" (`hud_status_chip_pt`);
// a mark over a foe is `status_icon_L` of the field with the floor `status_icon_min_pt` (status.ts,
// statusMarkSizeL). On the computer a chip is half a foe's mark at the widest view (MARKS 137, MEASURED on
// its sheet): the lead takes that to Brandon with these offers.
// WHAT IS BUILT, dev alone (dev/status-bar.ts): the offers by name (`plan`, `between`, `foe`), a chip's size
// at an offer (barChipSizeL), and the row's place and the laying at an offer. No size is typed: `foe` is the
// mark over a foe in the picture, `between` the middle of the two. Nothing of the game asks an offer.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, barChipSizeL, barOfWindow, barRowPlace, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, layStatusRow, statusChipSizeL, statusMarkSizeL } from '../../../src/world/marks/status';
import { inPart, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
/** The test's own: how near two numbers are one, where the window looks, how many places a side are asked of a band, and the stacks of Chill the sheet shows. */
const NEAR = 1e-9;
const VIEW = { x: 31, y: -17 };
const ASKED = 30;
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

describe('dev: the offers of a chip\'s size under a boss\'s bar', () => {
  it('are three by name, and the plan\'s is the chip as it was: none asked, the plan\'s word and a word that is none lay the same row, part for part', { timeout: LIMIT_MS }, () => {
    expect([...BAR_CHIPS]).toEqual(['plan', 'between', 'foe']);
    for (const p of pictures()) {
      const sink = { pointL: p.pt / p.px };
      for (const word of [undefined, 'plan', 'none of these', '']) expect(barChipSizeL(sink, word), `${p.at}, the word ${word}`).toBe(statusChipSizeL(sink));
      const none = screen(p.w, p.pt, p.px);
      const laid = layBarRow(none.sink, VIEW, STATUS_MARK_LOOKS, STACKS);
      expect(laid).toEqual({ bar: true, marks: STATUS_MARK_LOOKS.length });
      for (const word of ['plan', 'none of these']) {
        const asked = screen(p.w, p.pt, p.px);
        expect(layBarRow(asked.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, word)).toEqual(laid);
        expect(asked.parts, `${p.at}, the word ${word}`).toEqual(none.parts);
      }
    }
  });

  it('foe is the size of a mark over a foe in the picture, between the middle of the two; with no point handed there is none', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) {
      const sink = { pointL: p.pt / p.px };
      const plan = statusChipSizeL(sink);
      const foe = statusMarkSizeL(sink);
      expect(barChipSizeL(sink, 'foe'), p.at).toBeCloseTo(foe, 12);
      expect(barChipSizeL(sink, 'between'), p.at).toBeCloseTo((plan + foe) / 2, 12);
    }
    for (const word of BAR_CHIPS) {
      expect(barChipSizeL({}, word), word).toBe(0);
      expect(barChipSizeL({ pointL: 0 }, word), word).toBe(0);
    }
  });

  it('on the computer at the widest view the three stand apart, the plan\'s the least and the foe\'s the greatest', { timeout: LIMIT_MS }, () => {
    const w = windows().find((x) => x.name === 'wide');
    expect(w).toBeDefined();
    if (!w) return;
    const sink = { pointL: referenceWindow(w.name, w).deviceScale / pxPerLOf(w, 1) };
    const [plan, between, foe] = BAR_CHIPS.map((word) => barChipSizeL(sink, word)) as [number, number, number];
    expect(plan).toBeGreaterThan(0);
    expect(between).toBeGreaterThan(plan + NEAR);
    expect(foe).toBeGreaterThan(between + NEAR);
  });

  it('at each offer the row stands under the bar\'s middle, its top a gap of ITS chip under the bar\'s lower edge, and no part of a row of five lies on the bar', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) for (const word of BAR_CHIPS) {
      const { sink, parts } = screen(p.w, p.pt, p.px);
      const stand = barOfWindow(p.w.width, p.w.height);
      const place = barRowPlace(sink, VIEW, word);
      expect(place, `${p.at}, ${word}`).not.toBeNull();
      if (place === null || stand === null) continue;
      const size = barChipSizeL(sink, word);
      expect(place.size, `${p.at}, ${word}`).toBeCloseTo(word === 'foe' ? statusMarkSizeL(sink) : word === 'between' ? (statusChipSizeL(sink) + statusMarkSizeL(sink)) / 2 : statusChipSizeL(sink), 12);
      expect(place.size).toBe(size);
      // Back to the screen: the place of the field the window shows at a pixel.
      expect((place.x - VIEW.x) * p.px + p.w.width / 2).toBeCloseTo(stand.bar.x + stand.bar.w / 2, 6);
      expect((place.foot - place.size - VIEW.y) * p.px + p.w.height / 2 - (stand.bar.y + stand.bar.h)).toBeCloseTo(size * p.px * STATUS_MARK.gap, 6);
      expect(layBarRow(sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, word).marks).toBe(STATUS_MARK_LOOKS.length);
      // The three boxes of the stand-in, then the row: of the row no place lies in a band of a mark's height over the bar's lower edge.
      const row = parts.slice(3);
      const broad = size * (1 + STATUS_MARK.gap) * STATUS_MARK_LOOKS.length;
      let on = 0;
      let under = 0;
      for (let i = 0; i <= ASKED * STATUS_MARK_LOOKS.length; i++) for (let j = 0; j <= ASKED; j++) {
        const x = place.x - broad / 2 + (broad * i) / (ASKED * STATUS_MARK_LOOKS.length);
        if (row.some((part) => inPart(part, x, place.bottom - (size * j) / ASKED))) on++;
        if (row.some((part) => inPart(part, x, place.foot - (size * j) / ASKED))) under++;
      }
      expect(on, `${p.at}, ${word}: places of the row on the bar`).toBe(0);
      expect(under, `${p.at}, ${word}: places of the row under the bar`).toBeGreaterThan(0);
    }
  });

  it('the stand-in\'s three boxes are the same at every offer, and the row is the module\'s own row of `step` at the offer\'s size, Chill\'s pips with it: as many parts, each larger by the offer', { timeout: LIMIT_MS }, () => {
    for (const p of pictures()) {
      const plan = screen(p.w, p.pt, p.px);
      layBarRow(plan.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'plan');
      const bare = screen(p.w, p.pt, p.px);
      layBarRow(bare.sink, VIEW, STATUS_MARK_LOOKS, {}, false, undefined, 'plan');
      expect(plan.parts.length, `${p.at}: the pips are parts of the row`).toBeGreaterThan(bare.parts.length);
      for (const word of BAR_CHIPS) {
        const asked = screen(p.w, p.pt, p.px);
        layBarRow(asked.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, word);
        expect(asked.parts.slice(0, 3), `${p.at}, ${word}: the bar`).toEqual(plan.parts.slice(0, 3));
        expect(asked.parts.length, `${p.at}, ${word}`).toBe(plan.parts.length);
        const place = barRowPlace(asked.sink, VIEW, word)!;
        const own: Part[] = [];
        layStatusRow({ add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { own.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); } }, STATUS_MARK_LOOKS, place.x, place.foot, place.size, 1, false, STACKS, STATUS_PIP.way, STATUS_PIP.look, 'step');
        expect(asked.parts.slice(3), `${p.at}, ${word}: the row`).toEqual(own);
        // Larger by the offer: the row's breadth on the screen, from its leftmost to its rightmost part's middle.
        const span = (parts: Part[]): number => Math.max(...parts.map((part) => part.x)) - Math.min(...parts.map((part) => part.x));
        const by = barChipSizeL(asked.sink, word) / statusChipSizeL(asked.sink);
        expect(span(asked.parts.slice(3)) / span(plan.parts.slice(3)), `${p.at}, ${word}`).toBeCloseTo(by, 6);
        if (word !== 'plan' && statusMarkSizeL(asked.sink) > statusChipSizeL(asked.sink) + NEAR) expect(by).toBeGreaterThan(1);
      }
    }
  });
});
