// MARKS 151: TWO WAYS MORE FOR THE ROW UNDER A BOSS'S BAR, on the marks' dev page alone: THE GAPS EVEN, AND THE
// GAPS EVEN WITH THE TOPS LEVEL (the painter's own row, named to the lead in the mail of MARKS 149; his YES of
// Dec 8, 2026, 2:35 AM MT: "the marks tops level and the gaps even under the bar, red first on your page, a
// held sheet a window").
// THE FAULTS THEY ARE OFFERED FOR (seen on the sheets of MARKS 149, by the lead too: "Bleeds narrow drop
// leaves more bare room beside it than the others; the flames top stands higher than the drops"): the marks
// are set a chip's step apart by their middles and each stands on the middle of its chip, but they are not as
// broad nor as high as each other; so the bare room between two differs with the pair, and their tops stand
// at different depths under the bar's straight foot.
// `even`: the row of `flush` (what is drawn of the first mark at the bar's left edge) with the bare room
// between the ROOMS of two neighbours one length for every pair. A mark's ROOM is the box about its picture
// (or the mark by code) and the most pips it may carry, so that a mark's breadth in the row is one, whatever
// stacks it bears. The length is the least room the chip's row leaves between two different marks of the
// five: no two stand nearer than the nearest two do in the row as it is laid now.
// `level`: `even`, and each mark lifted so that the top of what is drawn of it stands at the top of its chip:
// one line under the bar, the row's own gap below the bar's foot.
// WHAT MOVES: a staying mark moves at the very moments it moves with `flush`: when a mark to its left begins
// or ends; by that mark's room and the one length. Never up or down: a mark's lift is its own.
// No strip goes with them. Over a foe nothing changes: src/world/marks/status.ts is not touched. Nothing of
// the game asks a way.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_ROW_WAYS, barEvenGap, barMarkBox, barMarkRoom, barOfWindow, barRowLift, barRowPlace, barRowPlaces, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP_LOOKS, statusPipCount, statusPipMost, type StatusMarkLook, type StatusStacks } from '../../../src/world/marks/status';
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

const WAYS = ['close', 'kept', 'left', 'edge', 'flush', 'even', 'level'];
/** The stacks handed: none, one, and the lay's two. */
const HANDED: StatusStacks[] = [{}, { chill: 1 }, STACKS];
/** A sink that also keeps the pictures laid: each about its middle, so long and so high. */
function picturing(w: { name: string; width: number; height: number }, zoom?: number): ReturnType<typeof screen> & { pictures: { x: number; y: number; sx: number; sy: number }[] } {
  const s = screen(w, zoom);
  const pictures: { x: number; y: number; sx: number; sy: number }[] = [];
  return { ...s, pictures, sink: { ...s.sink, picture(_name, x, y, sx, sy) { pictures.push({ x, y, sx, sy }); } } };
}

describe('dev: the offers of a row under the bar with even gaps, and with the tops level', () => {
  it('the ways are seven by name; `even` and `level` lay as many marks as the row holds and a row of none the bar alone', { timeout: LIMIT_MS }, () => {
    expect([...BAR_ROW_WAYS]).toEqual(WAYS);
    for (const way of ['even', 'level']) for (const w of windows()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      const s = screen(w);
      expect(layBarRow(s.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, way), `${way}, ${w.name}, ${chip}, ${shown.join(' ')}`).toEqual({ bar: true, marks: shown.length });
      if (shown.length === 0) expect(s.parts.length, `${way}, ${w.name}, ${chip}`).toBe(BAR_PARTS);
    }
  });

  it('the room of a mark: the box about what is drawn of it and the most pips it may carry; Chill\'s is broader than its picture, a mark that carries none has the box it is drawn in', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) for (const pip of STATUS_PIP_LOOKS) for (const look of STATUS_MARK_LOOKS) {
      expect(barMarkRoom(look, pictured, pip), `${look}, ${pictured}, ${pip}`).toEqual(barMarkBox(look, pictured, statusPipMost(look), pip));
      if (statusPipMost(look) === 0) expect(barMarkRoom(look, pictured, pip), `${look}, ${pictured}, ${pip}`).toEqual(barMarkBox(look, pictured));
    }
    expect(barMarkRoom('chill', true).x0).toBeLessThan(barMarkBox('chill', true).x0);
    expect(barMarkRoom('chill', true).x1).toBeGreaterThan(barMarkBox('chill', true).x1);
  });

  it('the one length: the least room the chip\'s row leaves between the rooms of two different marks of the five, in shares of the chip; more than none and less than the room beside Bleed', { timeout: LIMIT_MS }, () => {
    for (const pictured of [false, true]) {
      if (pictured) holdCut();
      let least = Infinity;
      for (const a of STATUS_MARK_LOOKS) for (const b of STATUS_MARK_LOOKS) if (a !== b) least = Math.min(least, 1 + STATUS_MARK.gap - barMarkRoom(a, pictured).x1 + barMarkRoom(b, pictured).x0);
      expect(barEvenGap(pictured), `${pictured}`).toBeCloseTo(least, 12);
      expect(barEvenGap(pictured), `${pictured}`).toBeGreaterThan(0);
      // The fault: the chip's row leaves more room than that beside the narrow drop.
      expect(1 + STATUS_MARK.gap - barMarkRoom('bleed', pictured).x1 + barMarkRoom('burn', pictured).x0, `${pictured}`).toBeGreaterThan(barEvenGap(pictured));
    }
  });

  it('the places of `even` and of `level`: what is drawn of the first mark begins at the bar\'s left edge; between the rooms of two neighbours lies the one length, whatever the row, the stacks and the order; the row of five ends within the bar and sooner than with `flush`', { timeout: LIMIT_MS }, () => {
    for (const pictured of [false, true]) {
      if (pictured) holdCut();
      const gap = barEvenGap(pictured);
      for (const way of ['even', 'level']) for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) {
        const s = screen(w, zoom);
        const place = barRowPlace(s.sink, VIEW, chip);
        expect(place, w.name).not.toBeNull();
        if (place === null) continue;
        const ends = barEnds(w, s.pixelL);
        for (const stacks of HANDED) for (const order of [undefined, 'calm']) for (const shown of rows()) {
          const at = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, order, stacks);
          const said = `${way}, ${w.name}, ${zoom}, ${chip}, ${pictured}, ${stacks.chill}, ${order}, ${shown.join(' ')}`;
          expect(at.map((m) => m.look).sort(), said).toEqual([...shown].sort());
          if (order === undefined) expect(at.map((m) => m.look), said).toEqual(shown);
          if (at.length === 0) continue;
          const first = at[0]!;
          expect(first.x + barMarkBox(first.look, pictured, statusPipCount(first.look, stacks[first.look])).x0 * place.size, `${said}: the first mark's drawn left edge`).toBeCloseTo(ends.left, 9);
          for (let i = 1; i < at.length; i += 1) {
            const room = at[i]!.x + barMarkRoom(at[i]!.look, pictured).x0 * place.size - (at[i - 1]!.x + barMarkRoom(at[i - 1]!.look, pictured).x1 * place.size);
            expect(room, `${said}: between ${at[i - 1]!.look} and ${at[i]!.look}`).toBeCloseTo(gap * place.size, 9);
          }
        }
        const five = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, way, pictured, undefined, STACKS);
        const flush = barRowPlaces(s.sink, VIEW, STATUS_MARK_LOOKS, chip, 'flush', pictured, undefined, STACKS);
        const last = five[five.length - 1]!;
        expect(last.x + barMarkRoom(last.look, pictured).x1 * place.size, `${way}, ${w.name}, ${zoom}, ${chip}, ${pictured}: the right edge of the fifth`).toBeLessThan(ends.right);
        expect(last.x, `${way}, ${w.name}, ${zoom}, ${chip}, ${pictured}: the fifth stands sooner than with flush`).toBeLessThan(flush[flush.length - 1]!.x);
      }
    }
  });

  it('`level` from the pictures: the top of every picture laid stands at the top of its chip, the row\'s own gap under the bar\'s foot; `even` leaves each mark where `flush` has it up and down, and their tops are not one line', { timeout: LIMIT_MS }, () => {
    holdCut();
    let uneven = 0;
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const stacks of HANDED) for (const shown of rows()) {
      if (shown.length === 0) continue;
      const said = `${w.name}, ${zoom}, ${chip}, ${stacks.chill}, ${shown.join(' ')}`;
      const laid = (way: string): { x: number; y: number; sx: number; sy: number }[] => {
        const s = picturing(w, zoom);
        expect(layBarRow(s.sink, VIEW, shown, stacks, true, undefined, chip, false, undefined, way), `${said}, ${way}`).toEqual({ bar: true, marks: shown.length });
        expect(s.pictures.length, `${said}, ${way}`).toBe(shown.length);
        return s.pictures;
      };
      const place = barRowPlace(screen(w, zoom).sink, VIEW, chip)!;
      const top = place.bottom + place.size * STATUS_MARK.gap;
      expect(top, said).toBeCloseTo(place.foot - place.size, 9);
      const [flush, even, level] = [laid('flush'), laid('even'), laid('level')];
      level.forEach((p, i) => {
        expect(p.y - Math.abs(p.sy) / 2, `${said}: the top of ${shown[i]}`).toBeCloseTo(top, 9);
        expect(p.x, `${said}: ${shown[i]} stands where even has it`).toBeCloseTo(even[i]!.x, 9);
        expect(even[i]!.y - p.y, `${said}: the lift of ${shown[i]}`).toBeCloseTo(barRowLift(shown[i] as StatusMarkLook, true) * place.size, 9);
        expect(barRowLift(shown[i] as StatusMarkLook, true), `${said}: ${shown[i]} is lifted, never lowered`).toBeGreaterThanOrEqual(0);
      });
      even.forEach((p, i) => expect(p.y, `${said}: ${shown[i]} up and down as with flush`).toBeCloseTo(flush[i]!.y, 9));
      const tops = even.map((p) => p.y - Math.abs(p.sy) / 2);
      if (Math.max(...tops) - Math.min(...tops) > 1e-6) uneven += 1;
    }
    // The clause bites: with `even` (and so as laid now) the tops of a row are not one line.
    expect(uneven).toBeGreaterThan(0);
  });

  it('`level` by code: a mark alone is laid as with `even`, part for part, lifted by its own lift: the top of its box by code at the top of its chip', { timeout: LIMIT_MS }, () => {
    let lifted = 0;
    for (const w of windows()) for (const chip of BAR_CHIPS) for (const look of STATUS_MARK_LOOKS) {
      const place = barRowPlace(screen(w).sink, VIEW, chip)!;
      const lift = barRowLift(look, false);
      expect(lift, look).toBeCloseTo(barMarkBox(look, false).y0 + 1 / 2, 12);
      const [even, level] = [screen(w), screen(w)];
      layBarRow(even.sink, VIEW, [look], STACKS, false, undefined, chip, false, undefined, 'even');
      layBarRow(level.sink, VIEW, [look], STACKS, false, undefined, chip, false, undefined, 'level');
      expect(level.parts.length, `${w.name}, ${chip}, ${look}`).toBe(even.parts.length);
      level.parts.forEach((p, i) => {
        const e = even.parts[i]!;
        // The stand-in's bar is not lifted; every part of the mark and of its pips is, by the mark's lift.
        expect(e.y - p.y, `${w.name}, ${chip}, ${look}: part ${i}`).toBeCloseTo(i < BAR_PARTS ? 0 : lift * place.size, 9);
        expect({ ...p, y: 0 }, `${w.name}, ${chip}, ${look}: part ${i}`).toEqual({ ...e, y: 0 });
      });
      if (lift > 1e-6) lifted += 1;
    }
    expect(lifted).toBeGreaterThan(0);
  });

  it('a staying mark moves with `even` and with `level` at the very changes it moves with `flush`: as a mark to its left begins or ends, and by that mark\'s room and the one length where the first stays the first', { timeout: LIMIT_MS }, () => {
    holdCut();
    const w = windows()[0]!;
    let moved = 0;
    for (const way of ['even', 'level']) for (const pictured of [false, true]) for (const chip of BAR_CHIPS) {
      const s = screen(w);
      const place = barRowPlace(s.sink, VIEW, chip)!;
      const at = (name: string, shown: readonly string[]): Map<StatusMarkLook, number> => new Map(barRowPlaces(s.sink, VIEW, shown, chip, name, pictured, undefined, STACKS).map((m) => [m.look, m.x]));
      for (const before of rows()) for (const gone of before) {
        const after = before.filter((look) => look !== gone);
        const [e0, e1, f0, f1] = [at(way, before), at(way, after), at('flush', before), at('flush', after)];
        for (const look of after as StatusMarkLook[]) {
          const by = e1.get(look)! - e0.get(look)!;
          const said = `${way}, ${chip}, ${pictured}, ${before.join(' ')} less ${gone}: ${look}`;
          expect(Math.abs(by) > 1e-9, said).toBe(Math.abs(f1.get(look)! - f0.get(look)!) > 1e-9);
          if (Math.abs(by) <= 1e-9 || before[0] !== after[0]) continue;
          moved += 1;
          const room = barMarkRoom(gone as StatusMarkLook, pictured);
          expect(by, `${said}, the first stays`).toBeCloseTo(-(room.x1 - room.x0 + barEvenGap(pictured)) * place.size, 9);
        }
      }
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('as Chill\'s stacks grow from one to the most, no mark of the row moves, with `even` and with `level`', { timeout: LIMIT_MS }, () => {
    holdCut();
    const most = statusPipMost('chill');
    expect(most).toBeGreaterThan(1);
    let own = 0;
    for (const way of ['even', 'level']) for (const w of windows()) for (const chip of BAR_CHIPS) for (const pictured of [false, true]) for (const shown of rows()) {
      const s = screen(w);
      const one = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, { chill: 1 });
      for (let n = 2; n <= most; n += 1) expect(barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, { chill: n }), `${way}, ${w.name}, ${chip}, ${pictured}, ${n}, ${shown.join(' ')}`).toEqual(one);
      // The clause bites: these are the way's own places, not those of the row as it is laid now.
      if (shown.length > 0) {
        expect(one.map((m) => m.x), `${way}, ${w.name}, ${chip}, ${pictured}, ${shown.join(' ')}`).not.toEqual(barRowPlaces(s.sink, VIEW, shown, chip, 'close', pictured, undefined, { chill: 1 }).map((m) => m.x));
        own += 1;
      }
    }
    expect(own).toBeGreaterThan(0);
  });

  it('no strip goes with `even` nor with `level`: with the offered strip asked the bar and the row are laid as without it, part for part', { timeout: LIMIT_MS }, () => {
    for (const way of ['even', 'level']) for (const w of windows()) for (const chip of BAR_CHIPS) for (const shown of rows()) {
      const asked = screen(w);
      layBarRow(asked.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, way);
      const bare = screen(w);
      layBarRow(bare.sink, VIEW, shown, STACKS, false, undefined, chip, false, undefined, way);
      expect(asked.parts, `${way}, ${w.name}, ${chip}, ${shown.join(' ')}`).toEqual(bare.parts);
      // The clause bites: the same asked of `left` lays one part more for a row that shows a mark.
      const left = screen(w);
      layBarRow(left.sink, VIEW, shown, STACKS, false, undefined, chip, true, undefined, 'left');
      expect(left.parts.length - bare.parts.length, `${way}, ${w.name}, ${chip}, ${shown.join(' ')}: left`).toBe(shown.length === 0 ? 0 : 1);
    }
  });
});
