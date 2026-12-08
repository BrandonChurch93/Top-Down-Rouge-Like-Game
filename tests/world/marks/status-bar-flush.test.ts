// MARKS 149: A FIFTH WAY FOR THE ROW UNDER A BOSS'S BAR, on the marks' dev page alone: THE ROW AT THE BAR'S OWN
// LEFT END, FLUSH (the painter's own row, named to the lead in the mail of MARKS 148, Dec 8, 2026, 1:48 AM
// MT, under his rule "if I have given you no next row, name yours in one line and build it").
// THE FAULT IT IS OFFERED FOR (MARKS 148, read back from the drawn stills of three windows): with `edge` the
// left edge of the first mark's CHIP is the bar's, and a mark does not fill its chip, so the first drawn
// pixel stood in from the bar's edge, by another breadth for another first mark: almost flush, not flush.
// THE OFFER, `flush`: the left edge of what is DRAWN of the first mark (its picture's fitted box where the
// register holds its frame and pictures are asked, else the box of the mark by code: barMarkBox) is the left
// edge of the stand-in's bar; the others follow a step apart in the row's order, as with `edge`.
// WHAT MOVES: a staying mark moves at the very moments it moves with `edge`: when a mark to its left begins
// or ends. Where that mark was or becomes the first, the step is a whole step more or less the difference
// of the two firsts' bare edges; else it is the whole step.
// No strip goes with it. Over a foe nothing changes: src/world/marks/status.ts is not touched. Nothing of
// the game asks a way.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_ROW_WAYS, barMarkBox, barOfWindow, barRowPlace, barRowPlaces, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, STATUS_PIP_LOOKS, statusFrame, statusMarkBox, statusPictureBox, statusPipMost, statusPipParts, type StatusMarkLook } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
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

/** The cut's list of the five pictures, in the packs' own form: entered by hand, as the dev page enters it. */
const LIST = 'assets-src/marks/status/pack.json';
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): PackJson { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); return held; }

describe('dev: the offer of a row at the bar\'s own left end, flush', () => {
  it('the ways are seven by name (the last two are held by status-bar-level.test.ts); `flush` lays as many marks as the row holds and a row of none the bar alone', { timeout: LIMIT_MS }, () => {
    expect([...BAR_ROW_WAYS]).toEqual(['close', 'kept', 'left', 'edge', 'flush', 'even', 'level']);
    for (const w of windows()) for (const shown of rows()) {
      const s = screen(w);
      expect(layBarRow(s.sink, VIEW, shown, STACKS, false, undefined, 'plan', false, undefined, 'flush').marks, `${w.name}, ${shown.join(' ')}, flush`).toBe(shown.length);
      if (shown.length === 0) expect(s.parts.length, `${w.name}: a row of none, flush`).toBe(BAR_PARTS);
    }
  });

  it('the box a mark is drawn in: its picture\'s fitted box where the register holds its frame and pictures are asked, else the box of the mark by code; a picture is narrower than its chip', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      expect(barMarkBox(look, false), `${look}, by code`).toEqual(statusMarkBox(look));
      expect(barMarkBox(look, true), `${look}, pictures asked and none held`).toEqual(statusMarkBox(look));
    }
    const cut = holdCut();
    for (const look of STATUS_MARK_LOOKS) {
      const f = cut.frames[statusFrame(look)];
      expect(f, look).toBeDefined();
      if (!f) continue;
      expect(barMarkBox(look, true), `${look}, its picture`).toEqual(statusPictureBox(look, f.w, f.h));
      expect(barMarkBox(look, false), `${look}, by code with the pictures held`).toEqual(statusMarkBox(look));
      // The fault of `edge`: the picture's left edge stands inside the chip's.
      expect(barMarkBox(look, true).x0, `${look}: the picture's left edge inside its chip`).toBeGreaterThan(-0.5);
    }
  });

  it('the places: the left edge of what is drawn of the first mark is the left edge of the bar, whatever the row, by code and from the pictures; the others follow a step apart in the row\'s order; the row of five ends within the bar\'s breadth', { timeout: LIMIT_MS }, () => {
    for (const pictured of [false, true]) {
      if (pictured) holdCut();
      for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) {
        const s = screen(w, zoom);
        const place = barRowPlace(s.sink, VIEW, chip);
        expect(place, w.name).not.toBeNull();
        if (place === null) continue;
        const step = place.size * (1 + STATUS_MARK.gap);
        const ends = barEnds(w, s.pixelL);
        for (const shown of rows()) {
          const flush = barRowPlaces(s.sink, VIEW, shown, chip, 'flush', pictured);
          expect(flush.map((m) => m.look)).toEqual(shown);
          if (flush.length === 0) continue;
          const first = flush[0]!;
          expect(first.x + barMarkBox(first.look, pictured).x0 * place.size, `${w.name}, ${zoom}, ${chip}, ${pictured}, ${shown.join(' ')}: the first mark's drawn left edge`).toBeCloseTo(ends.left, 9);
          flush.forEach((m, i) => expect(m.x - first.x, `${w.name}, ${zoom}, ${chip}, ${pictured}, ${shown.join(' ')}: ${m.look}`).toBeCloseTo(step * i, 9));
        }
        const five = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'flush', pictured);
        const last = five[five.length - 1]!;
        expect(last.x + barMarkBox(last.look, pictured).x1 * place.size, `${w.name}, ${zoom}, ${chip}, ${pictured}: the drawn right edge of the fifth`).toBeLessThan(ends.right);
      }
    }
  });

  it('a staying mark moves with `flush` at the very changes it moves with `edge`: as one mark begins or ends, the marks to its right and no other; by the whole step where the first mark stays the first', { timeout: LIMIT_MS }, () => {
    holdCut();
    const w = windows()[0]!;
    let moved = 0;
    let other = 0;
    for (const pictured of [false, true]) for (const chip of BAR_CHIPS) {
      const s = screen(w);
      const place = barRowPlace(s.sink, VIEW, chip)!;
      const step = place.size * (1 + STATUS_MARK.gap);
      const at = (way: string, shown: readonly string[]): Map<StatusMarkLook, number> => new Map(barRowPlaces(s.sink, VIEW, shown, chip, way, pictured).map((m) => [m.look, m.x]));
      for (const before of rows()) for (const gone of before) {
        const after = before.filter((look) => look !== gone);
        const [f0, f1, e0, e1] = [at('flush', before), at('flush', after), at('edge', before), at('edge', after)];
        for (const look of after as StatusMarkLook[]) {
          const by = f1.get(look)! - f0.get(look)!;
          const edge = e1.get(look)! - e0.get(look)!;
          expect(Math.abs(by) > 1e-9, `${chip}, ${pictured}, ${before.join(' ')} less ${gone}: ${look}`).toBe(Math.abs(edge) > 1e-9);
          if (Math.abs(by) <= 1e-9) continue;
          moved += 1;
          if (before[0] === after[0]) expect(by, `${chip}, ${pictured}, ${before.join(' ')} less ${gone}: ${look}, the first stays`).toBeCloseTo(-step, 9);
          else {
            // The first mark went: the step is the whole step and the difference of the two firsts' bare edges.
            const bare = (barMarkBox(before[0] as StatusMarkLook, pictured).x0 - barMarkBox(after[0] as StatusMarkLook, pictured).x0) * place.size;
            expect(by, `${chip}, ${pictured}, ${before.join(' ')} less ${gone}: ${look}, a new first`).toBeCloseTo(-step + bare, 9);
            if (Math.abs(bare) > 1e-9) other += 1;
          }
        }
      }
    }
    // The clause bites: marks did move, and some by another length than the whole step.
    expect(moved).toBeGreaterThan(0);
    expect(other).toBeGreaterThan(0);
  });

  it('no strip goes with `flush`: with the offered strip asked the bar and the row are laid as without it, part for part', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      const asked = screen(w);
      layBarRow(asked.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'flush');
      const bare = screen(w);
      layBarRow(bare.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, 'flush');
      expect(asked.parts, `${w.name}, ${chip}, ${shown.join(' ')}`).toEqual(bare.parts);
      // The clause bites: the same asked of `left` lays one part more for a row that shows a mark.
      const left = screen(w);
      layBarRow(left.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'left');
      expect(left.parts.length - bare.parts.length, `${w.name}, ${chip}, ${shown.join(' ')}: left`).toBe(shown.length === 0 ? 0 : 1);
    }
  });

  // MARKS 150, A FAULT OF `flush` AS HANDED IN MARKS 149, found by reading the boxes: a mark that carries pips
  // (Chill's stacks) is drawn broader than its picture, the pips standing in the corners of the mark's box by
  // code; so with Chill the first of the row and a stack handed, its first pip stood LEFT of the bar's edge.
  it('a mark that carries pips is drawn in the box about its picture and its pips: Chill with a stack reaches left of its picture; with no stack, and a mark that carries none, the box is as before', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) for (const look of STATUS_MARK_LOOKS) {
      const bare = barMarkBox(look, pictured);
      expect(barMarkBox(look, pictured, 0), `${look}, ${pictured}: no stack`).toEqual(bare);
      const most = statusPipMost(look);
      for (const pip of STATUS_PIP_LOOKS) for (let n = 1; n <= most + 1; n += 1) {
        const parts = statusPipParts(look, n, STATUS_PIP.way, pip);
        const box = barMarkBox(look, pictured, n, pip);
        const said = `${look}, ${pictured}, ${pip}, ${n}`;
        if (most === 0) { expect(parts.length, said).toBe(0); expect(box, said).toEqual(bare); continue; }
        expect(parts.length, said).toBeGreaterThan(0);
        // A pip is a round: its radius each way.
        const r = (p: { sx: number; sy: number }): number => Math.max(Math.abs(p.sx), Math.abs(p.sy));
        expect(box.x0, `${said}: left`).toBeCloseTo(Math.min(bare.x0, ...parts.map((p) => p.x - r(p))), 12);
        expect(box.x1, `${said}: right`).toBeCloseTo(Math.max(bare.x1, ...parts.map((p) => p.x + r(p))), 12);
        expect(box.y0, `${said}: top`).toBeCloseTo(Math.min(bare.y0, ...parts.map((p) => p.y - r(p))), 12);
        expect(box.y1, `${said}: foot`).toBeCloseTo(Math.max(bare.y1, ...parts.map((p) => p.y + r(p))), 12);
      }
    }
    // The fault: from its picture, Chill with a stack reaches left of the picture's own edge.
    expect(statusPipMost('chill')).toBeGreaterThan(0);
    expect(barMarkBox('chill', true, 1).x0).toBeLessThan(barMarkBox('chill', true).x0);
  });

  it('with Chill\'s stacks handed, `flush` from the pictures lays nothing left of the bar\'s left edge, and the leftmost thing laid of the row begins at it, whatever the row, in the row\'s order and in the offered one', { timeout: LIMIT_MS }, () => {
    holdCut();
    let chillFirst = 0;
    let pipped = 0;
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const stacks of [{ chill: 1 }, STACKS]) for (const order of [undefined, 'calm']) for (const shown of rows()) {
      if (shown.length === 0) continue;
      const s = screen(w, zoom);
      const pictures: { x: number; sx: number }[] = [];
      const sink: Parameters<typeof layBarRow>[0] = { ...s.sink, picture(_name, x, _y, sx) { pictures.push({ x, sx }); } };
      const laid = layBarRow(sink, VIEW, shown, stacks, true, undefined, chip, false, undefined, 'flush', order);
      const said = `${w.name}, ${zoom}, ${chip}, ${stacks.chill}, ${order}, ${shown.join(' ')}`;
      expect(laid, said).toEqual({ bar: true, marks: shown.length });
      // Every mark its picture, laid about its middle; what else is laid of the row is a pip's round.
      expect(pictures.length, said).toBe(shown.length);
      const pips = s.parts.slice(BAR_PARTS);
      for (const p of pips) expect(p.shape, said).toBe('disc');
      expect(pips.length > 0, said).toBe(shown.includes('chill'));
      const left = Math.min(...pictures.map((p) => p.x - Math.abs(p.sx) / 2), ...pips.map((p) => p.x - Math.max(Math.abs(p.sx), Math.abs(p.sy))));
      expect(left, `${said}: the leftmost thing laid`).toBeCloseTo(barEnds(w, s.pixelL).left, 9);
      if (pips.length > 0) pipped += 1;
      // The first of the row as it is drawn: Chill where no mark of the order stands before it.
      if (Math.min(...pips.map((p) => p.x - Math.max(Math.abs(p.sx), Math.abs(p.sy)))) < Math.min(...pictures.map((p) => p.x - Math.abs(p.sx) / 2))) chillFirst += 1;
    }
    // The clause bites: rows bore pips, and in some a pip was the leftmost thing of the row.
    expect(pipped).toBeGreaterThan(0);
    expect(chillFirst).toBeGreaterThan(0);
  });

  it('pictures asked of a sink that lays none: the marks are laid by code, and `flush` sets the row by the box of the first mark by code', { timeout: LIMIT_MS }, () => {
    holdCut();
    let narrower = 0;
    for (const w of windows()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      if (shown.length === 0) continue;
      const asked = screen(w);
      layBarRow(asked.sink, VIEW, shown, STACKS, true, undefined, chip, false, undefined, 'flush');
      const code = screen(w);
      layBarRow(code.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, 'flush');
      expect(asked.parts, `${w.name}, ${chip}, ${shown.join(' ')}`).toEqual(code.parts);
      if (barMarkBox(shown[0] as StatusMarkLook, true).x0 > statusMarkBox(shown[0] as StatusMarkLook).x0) narrower += 1;
    }
    // The clause bites: for some first marks the picture is narrower than the mark by code.
    expect(narrower).toBeGreaterThan(0);
  });
});
