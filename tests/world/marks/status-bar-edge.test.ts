// MARKS 148: A FOURTH WAY FOR THE ROW UNDER A BOSS'S BAR, on the marks' dev page alone: THE ROW GROWN FROM THE
// BAR'S OWN LEFT END (the lead's order of Dec 8, 2026, 1:10 AM MT: "one more column beside (d): the row grown
// from THE BARS OWN LEFT END (the first marks left edge at the bars left edge), so that I see whether a row
// flush with the bar reads as meant where (d) reads as not yet filled").
// THE OFFER, `edge`: the first mark of the row stands with its left edge (the left edge of its chip, the
// square a mark is laid in) at the left edge of the stand-in's bar, and the others follow a step apart in
// the row's order, with no hole. It is the row of `left` moved as a whole, so what moves when a mark begins
// or ends is what moves there: the marks to its right, each by one whole step.
// No strip goes with it: the offered strip hangs under the bar's middle (barStripBox) and is not asked here.
// Over a foe nothing changes: src/world/marks/status.ts is not touched. Nothing of the game asks a way.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_ROW_WAYS, barOfWindow, barRowPlace, barRowPlaces, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS } from '../../../src/world/marks/status';
import type { Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
const VIEW = { x: 31, y: -17 };
const STACKS = { chill: 2 };
/** The parts the stand-in's bar lays before the row: its plate, its track and its fill. */
const BAR_PARTS = 3;

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}

/** A sink that keeps what is laid, for a judged window at a row of the field's zoom (left out, or 1: the widest view). */
function screen(w: { name: string; width: number; height: number }, zoom?: number): { sink: Parameters<typeof layBarRow>[0]; parts: Part[]; pixelL: number } {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / (zoom ?? 1);
  const parts: Part[] = [];
  return { parts, pixelL: 1 / pxPerL, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, pointL: referenceWindow(w.name, w).deviceScale / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

/** Every row that can be shown: each choice of the five, the row of none among them, in the row's order. */
function rows(): string[][] {
  const out: string[][] = [];
  for (let bits = 0; bits < 1 << STATUS_MARK_LOOKS.length; bits += 1) out.push(STATUS_MARK_LOOKS.filter((_, i) => (bits >> i) & 1));
  return out;
}

/** The two ends of the stand-in's bar in L of the field at a picture of a window: the window looks at VIEW with its middle. */
function barEnds(w: { name: string; width: number; height: number }, pixelL: number): { left: number; right: number } {
  const stand = barOfWindow(w.width, w.height);
  if (stand === null) throw new Error(`${w.name}: no stand-in of a bar`);
  return { left: VIEW.x + (stand.bar.x - w.width / 2) * pixelL, right: VIEW.x + (stand.bar.x + stand.bar.w - w.width / 2) * pixelL };
}

describe('dev: the offer of a row grown from the bar\'s own left end', () => {
  it('the ways are seven by name (the last two, `even` and `level`, are held by status-bar-level.test.ts) (the fifth, `flush`, is held by status-bar-flush.test.ts); `edge` lays as many marks as the row holds and a row of none the bar alone', { timeout: LIMIT_MS }, () => {
    expect([...BAR_ROW_WAYS]).toEqual(['close', 'kept', 'left', 'edge', 'flush', 'even', 'level']);
    for (const w of windows()) for (const shown of rows()) {
      const s = screen(w);
      expect(layBarRow(s.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, 'edge').marks, `${w.name}, ${shown.join(' ')}, edge`).toBe(shown.length);
      if (shown.length === 0) expect(s.parts.length, `${w.name}: a row of none, edge`).toBe(BAR_PARTS);
    }
  });

  it('the places: the left edge of the first mark\'s chip is the left edge of the bar, whatever the row, and the others follow a step apart in the row\'s order; the row of five ends within the bar\'s breadth', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) {
      const s = screen(w, zoom);
      const place = barRowPlace(s.sink, VIEW, chip);
      expect(place, w.name).not.toBeNull();
      if (place === null) continue;
      const step = place.size * (1 + STATUS_MARK.gap);
      const ends = barEnds(w, s.pixelL);
      for (const shown of rows()) {
        const edge = barRowPlaces(s.sink, VIEW, shown, chip, 'edge');
        expect(edge.map((m) => m.look)).toEqual(shown);
        edge.forEach((m, i) => expect(m.x, `${w.name}, ${zoom}, ${chip}, edge ${shown.join(' ')}: ${m.look}`).toBeCloseTo(ends.left + place.size / 2 + step * i, 9));
      }
      const five = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'edge');
      expect(five[five.length - 1]!.x + place.size / 2, `${w.name}, ${zoom}, ${chip}: the right edge of the fifth chip`).toBeLessThan(ends.right);
    }
  });

  it('`edge` is the row of `left` moved to the left as a whole, by one length for every row of a picture: so as a mark begins or ends the same marks move, each by the same whole step', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) {
      const s = screen(w);
      const by = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'edge')[0]!.x - barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'left')[0]!.x;
      expect(by, `${w.name}, ${chip}: the bar's left end lies left of the left end of the five`).toBeLessThan(0);
      for (const shown of rows()) {
        const edge = barRowPlaces(s.sink, VIEW, shown, chip, 'edge');
        const left = barRowPlaces(s.sink, VIEW, shown, chip, 'left');
        expect(edge.length).toBe(left.length);
        edge.forEach((m, i) => {
          expect(m.look).toBe(left[i]!.look);
          expect(m.x - left[i]!.x, `${w.name}, ${chip}, ${shown.join(' ')}: ${m.look}`).toBeCloseTo(by, 9);
        });
      }
    }
  });

  it('no strip goes with `edge`: with the offered strip asked the bar and the row are laid as without it, part for part', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      const asked = screen(w);
      layBarRow(asked.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'edge');
      const bare = screen(w);
      layBarRow(bare.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, 'edge');
      expect(asked.parts, `${w.name}, ${chip}, ${shown.join(' ')}`).toEqual(bare.parts);
      // The clause bites: the same asked of `left` lays one part more for a row that shows a mark.
      const left = screen(w);
      layBarRow(left.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'left');
      expect(left.parts.length - bare.parts.length, `${w.name}, ${chip}, ${shown.join(' ')}: left`).toBe(shown.length === 0 ? 0 : 1);
    }
  });
});
