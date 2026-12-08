// MARKS 147: A THIRD WAY FOR THE ROW UNDER A BOSS'S BAR, on the marks' dev page alone: THE ROW GROWN FROM A
// KEPT LEFT END (the painter's own row, named to the lead Dec 8, 2026, 12:40 AM MT: "way (d) red first on the
// dev page, the moving moments of each way held by a test, this sheet's lines in three ways").
// WHY (the sheet of MARKS 146, a real stretch of a counted fight): the row as now makes every mark that stays
// step half a step sideways at most moments; kept places cure that but, bare, leave a hole where a mark never
// stands (the Ogre's row: Bleed, Burn, a hole, Rot, Shock) and a lone mark off the bar's middle.
// THE OFFER, `left`: the row's first mark stands where the first of the row of five stands and the others
// follow a step apart in the row's order, with no hole. A mark that begins or ends moves only the marks to
// its right, each by one whole step; the last of the row moves none. `close` is the row as it is laid now.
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

describe('dev: the offer of a row grown from a kept left end under the bar', () => {
  it('the ways are seven by name (the last two, `even` and `level`, are held by status-bar-level.test.ts) (the fourth, `edge`, is held by status-bar-edge.test.ts, the fifth, `flush`, by status-bar-flush.test.ts); `left` lays as many marks as the row holds and a row of none the bar alone; the row of five is the row as it is laid now, part for part', { timeout: LIMIT_MS }, () => {
    expect([...BAR_ROW_WAYS]).toEqual(['close', 'kept', 'left', 'edge', 'flush', 'even', 'level']);
    for (const w of windows()) {
      for (const shown of rows()) {
        const left = screen(w);
        expect(layBarRow(left.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, 'left').marks, `${w.name}, ${shown.join(' ')}, left`).toBe(shown.length);
        if (shown.length === 0) expect(left.parts.length, `${w.name}: a row of none, left`).toBe(BAR_PARTS);
      }
      for (const chip of BAR_CHIPS) expect(rowParts(w, STATUS_MARK_LOOKS, 'left', chip), `${w.name}, ${chip}: five`).toEqual(rowParts(w, STATUS_MARK_LOOKS, 'kept', chip));
    }
  });

  it('the places: the first mark of any row stands where the first of the row of five stands and the others follow a step apart in the row\'s order; a row that is the first marks of the five lies as it lies with kept places, part for part, and no other row does', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) {
      const s = screen(w, zoom);
      const place = barRowPlace(s.sink, VIEW, chip);
      expect(place, w.name).not.toBeNull();
      if (place === null) continue;
      const step = place.size * (1 + STATUS_MARK.gap);
      const five = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'kept');
      for (const shown of rows()) {
        const left = barRowPlaces(s.sink, VIEW, shown, chip, 'left');
        expect(left.map((m) => m.look)).toEqual(shown);
        left.forEach((m, i) => expect(m.x, `${w.name}, ${zoom}, ${chip}, left ${shown.join(' ')}: ${m.look}`).toBeCloseTo(five[0]!.x + step * i, 9));
      }
    }
    for (const w of windows()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      const first = shown.every((look, i) => look === STATUS_MARK_LOOKS[i]);
      const same = JSON.stringify(rowParts(w, shown, 'left', chip)) === JSON.stringify(rowParts(w, shown, 'kept', chip));
      expect(same, `${w.name}, ${chip}, ${shown.join(' ')}: left and kept are ${same ? 'one' : 'two'}`).toBe(first);
    }
  });

  it('what moves: as a mark ends, every mark to its left stands where it stood and every mark to its right goes one whole step to the left; as the last of a row ends no mark moves', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) {
      const s = screen(w);
      const place = barRowPlace(s.sink, VIEW, chip);
      if (place === null) continue;
      const step = place.size * (1 + STATUS_MARK.gap);
      let moved = 0;
      for (const shown of rows()) for (const gone of shown) {
        const was = barRowPlaces(s.sink, VIEW, shown, chip, 'left');
        const now = barRowPlaces(s.sink, VIEW, shown.filter((look) => look !== gone), chip, 'left');
        expect(now.length).toBe(shown.length - 1);
        for (const m of now) {
          const by = m.x - (was.find((f) => f.look === m.look)?.x ?? Number.NaN);
          if (shown.indexOf(m.look) < shown.indexOf(gone)) expect(by, `${w.name}, ${chip}, ${shown.join(' ')} less ${gone}: ${m.look}, to its left`).toBe(0);
          else { expect(by, `${w.name}, ${chip}, ${shown.join(' ')} less ${gone}: ${m.look}, to its right`).toBeCloseTo(-step, 9); moved += 1; }
        }
        if (gone === shown[shown.length - 1]) expect(now).toEqual(was.slice(0, -1));
      }
      expect(moved).toBeGreaterThan(0);
    }
  });

  it('left with the offered strip: the strip is that of the row of five whatever is shown, as with kept places; a row of none bears none', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) {
      const s = screen(w);
      const whole = barStripBox(s.sink, VIEW, STATUS_MARK_LOOKS, chip);
      expect(whole, w.name).not.toBeNull();
      if (whole === null) continue;
      for (const shown of rows()) {
        const left = screen(w);
        layBarRow(left.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'left');
        const bare = screen(w);
        layBarRow(bare.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, 'left');
        if (shown.length === 0) {
          expect(left.parts, `${w.name}, ${chip}: a row of none`).toEqual(bare.parts);
          continue;
        }
        expect(left.parts.length, `${w.name}, ${chip}, ${shown.join(' ')}`).toBe(bare.parts.length + 1);
        const strip = left.parts[BAR_PARTS]!;
        expect({ shape: strip.shape, x: strip.x, y: strip.y, sx: strip.sx, sy: strip.sy }, `${w.name}, ${chip}, ${shown.join(' ')}: the strip`).toEqual({ shape: 'box', x: whole.x, y: whole.y, sx: whole.w, sy: whole.h });
        expect([...left.parts.slice(0, BAR_PARTS), ...left.parts.slice(BAR_PARTS + 1)]).toEqual(bare.parts);
      }
    }
  });
});
