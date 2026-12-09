// MARKS 143: AN OFFER OF KEPT PLACES FOR THE ROW UNDER A BOSS'S BAR, on the marks' dev page alone (the
// painter's own row, named to the lead Dec 7, 2026, 11:26 PM MT: "the offer (a), kept places under the bar
// (five, four, three; 24 and 16 px; grass and pale), beside the row as now; nothing of the game's row changed").
// THE FAULT IT IS OFFERED FOR (MARKS 142, read back from drawn stills): the row is laid with its middle under
// the bar's middle and no place kept for a mark that is off, so when a mark ends EVERY mark that stays jumps
// half a step of the row sideways and none lands where a mark stood.
// THE OFFER, `kept`: under the bar each of the five has a place of its own, where it stands in the row of
// five; a mark that is off leaves its place empty; no mark ever moves. `close` is the row as it is laid now.
// Over a foe nothing changes: src/world/marks/status.ts is not touched. Nothing of the game asks a way.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_ROW_WAYS, barRowPlace, barRowPlaces, barStripBox, layBarRow } from '../../../src/world/marks/dev/status-bar';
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
function screen(w: { name: string; width: number; height: number }, zoom?: number): { sink: Parameters<typeof layBarRow>[0]; parts: Part[] } {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / (zoom ?? 1);
  const parts: Part[] = [];
  return { parts, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, pointL: referenceWindow(w.name, w).deviceScale / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

/** Every row that can be shown: each choice of the five, the row of none among them, in the row's order. */
function rows(): string[][] {
  const out: string[][] = [];
  for (let bits = 0; bits < 1 << STATUS_MARK_LOOKS.length; bits += 1) out.push(STATUS_MARK_LOOKS.filter((_, i) => (bits >> i) & 1));
  return out;
}

/** The parts of the row alone (after the bar's own), laid in a way, as text to be compared. */
function rowParts(w: { name: string; width: number; height: number }, shown: readonly string[], way?: string, chip = 'between'): string[] {
  const s = screen(w);
  layBarRow(s.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, way);
  return s.parts.slice(BAR_PARTS).map((part) => JSON.stringify(part));
}

describe('dev: the offer of kept places for the row under the bar', () => {
  it('the ways are seven by name (the last two, `even` and `level`, are held by status-bar-level.test.ts) (the third, `left`, is held by status-bar-left.test.ts, the fourth, `edge`, by status-bar-edge.test.ts, the fifth, `flush`, by status-bar-flush.test.ts); no way asked, `close` or a word that is none lay the row as it was, part for part, and the count of the marks; a row of none lays the bar alone in either way', { timeout: LIMIT_MS }, () => {
    expect([...BAR_ROW_WAYS]).toEqual(['close', 'kept', 'left', 'edge', 'flush', 'even', 'level']);
    for (const w of windows()) for (const shown of rows()) {
      const was = screen(w);
      const laid = layBarRow(was.sink, VIEW, shown, STACKS, false, undefined, 'plan', false);
      expect(laid.marks, `${w.name}, ${shown.join(' ')}`).toBe(shown.length);
      for (const way of ['close', 'none of these', undefined]) {
        const now = screen(w);
        expect(layBarRow(now.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, way)).toEqual(laid);
        expect(now.parts, `${w.name}, ${shown.join(' ')}, ${String(way)}`).toEqual(was.parts);
      }
      const kept = screen(w);
      expect(layBarRow(kept.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, 'kept').marks, `${w.name}, ${shown.join(' ')}, kept`).toBe(shown.length);
      if (shown.length === 0) expect(kept.parts.length, `${w.name}: a row of none, kept`).toBe(BAR_PARTS);
    }
  });

  it('kept: the row of five is the row as it was; each of the five alone lies part for part where it lies in the row of five; any row is its marks one after the other in the row\'s order, each at its own place', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) {
      const five = rowParts(w, STATUS_MARK_LOOKS, 'close', chip);
      expect(rowParts(w, STATUS_MARK_LOOKS, 'kept', chip), `${w.name}, ${chip}: five`).toEqual(five);
      const alone = new Map<string, string[]>();
      let at = 0;
      for (const look of STATUS_MARK_LOOKS) {
        const one = rowParts(w, [look], 'kept', chip);
        expect(one.length, `${w.name}, ${chip}, ${look}: laid`).toBeGreaterThan(0);
        expect(one, `${w.name}, ${chip}, ${look}: where it lies in the row of five`).toEqual(five.slice(at, at + one.length));
        at += one.length;
        alone.set(look, one);
      }
      expect(at, `${w.name}, ${chip}: the five alone are the whole row of five`).toBe(five.length);
      for (const shown of rows()) expect(rowParts(w, shown, 'kept', chip), `${w.name}, ${chip}, ${shown.join(' ')}`).toEqual(shown.flatMap((look) => alone.get(look) ?? []));
    }
  });

  it('the places: close, the marks stand a step apart about the bar\'s middle and a mark that ends moves every other by half a step; kept, each mark stands where it stands in the row of five whatever else is shown, and a mark that ends moves no other', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) {
      const s = screen(w, zoom);
      const place = barRowPlace(s.sink, VIEW, chip);
      expect(place, w.name).not.toBeNull();
      if (place === null) continue;
      const step = place.size * (1 + STATUS_MARK.gap);
      const five = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'kept');
      expect(five.map((m) => m.look)).toEqual([...STATUS_MARK_LOOKS]);
      expect(five).toEqual(barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'close'));
      expect(five).toEqual(barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip));
      five.forEach((m, i) => expect(m.x, `${w.name}, ${zoom}, ${chip}, ${m.look}`).toBeCloseTo(place.x + step * (i - (five.length - 1) / 2), 9));
      for (const shown of rows()) {
        const close = barRowPlaces(s.sink, VIEW, shown, chip, 'close');
        const kept = barRowPlaces(s.sink, VIEW, shown, chip, 'kept');
        expect(close.map((m) => m.look)).toEqual(shown);
        expect(kept.map((m) => m.look)).toEqual(shown);
        close.forEach((m, i) => expect(m.x, `${w.name}, ${chip}, close ${shown.join(' ')}`).toBeCloseTo(place.x + step * (i - (close.length - 1) / 2), 9));
        for (const m of kept) expect(m.x, `${w.name}, ${zoom}, ${chip}, kept ${shown.join(' ')}: ${m.look}`).toBe(five.find((f) => f.look === m.look)?.x);
      }
      // The sheet of MARKS 142: five, then Burn ends, then Bleed too.
      const four = STATUS_MARK_LOOKS.filter((look) => look !== 'burn');
      const closeFive = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'close');
      for (const m of barRowPlaces(s.sink, VIEW, four, chip, 'close')) expect(Math.abs(m.x - (closeFive.find((f) => f.look === m.look)?.x ?? 0)), `${w.name}, ${chip}, close: ${m.look} as Burn ends`).toBeCloseTo(step / 2, 9);
      for (const m of barRowPlaces(s.sink, VIEW, four, chip, 'kept')) expect(m.x - (five.find((f) => f.look === m.look)?.x ?? 0), `${w.name}, ${chip}, kept: ${m.look} as Burn ends`).toBe(0);
    }
  });

  it('kept with the offered strip: the strip is that of the row of five whatever is shown, so it never changes its breadth; a row of none bears none', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) {
      const s = screen(w);
      const whole = barStripBox(s.sink, VIEW, STATUS_MARK_LOOKS, chip);
      expect(whole, w.name).not.toBeNull();
      if (whole === null) continue;
      for (const shown of rows()) {
        const kept = screen(w);
        layBarRow(kept.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'kept');
        const bare = screen(w);
        layBarRow(bare.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, 'kept');
        if (shown.length === 0) {
          expect(kept.parts, `${w.name}, ${chip}: a row of none`).toEqual(bare.parts);
          continue;
        }
        expect(kept.parts.length, `${w.name}, ${chip}, ${shown.join(' ')}`).toBe(bare.parts.length + 1);
        const strip = kept.parts[BAR_PARTS]!;
        expect({ shape: strip.shape, x: strip.x, y: strip.y, sx: strip.sx, sy: strip.sy }, `${w.name}, ${chip}, ${shown.join(' ')}: the strip`).toEqual({ shape: 'box', x: whole.x, y: whole.y, sx: whole.w, sy: whole.h });
        expect([...kept.parts.slice(0, BAR_PARTS), ...kept.parts.slice(BAR_PARTS + 1)]).toEqual(bare.parts);
      }
    }
  });
});
