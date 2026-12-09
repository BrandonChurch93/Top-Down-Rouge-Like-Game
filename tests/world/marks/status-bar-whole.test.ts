// MARKS 153: A MARK UNDER A BOSS'S BAR IS DRAWN THE SAME WHEREVER IT STANDS IN THE ROW (the painter's own next
// row, named to the lead in the mail of MARKS 152, 3:26 AM MT Dec 8, 2026).
// THE FAULT, read from the pixels of the sheet of MARKS 152: a mark is not drawn as broad in every row (Rot
// 21 px alone and 20 px as the second mark; Chill 22 and 21). A place across is no whole pixel, and the
// picture is drawn where it falls: its edge is softer in one row than in the other.
// THE MENDING, AN OFFER (`whole`, a word of barRowPlaces and of layBarRow; left out, nothing changes): each
// mark stands a WHOLE NUMBER OF PIXELS from where it stands as a row of one, the nearest such place. A row
// of one is flush as before, so the first mark is not moved, and no mark is moved more than half a pixel.
// What is drawn of a mark is then what is drawn of it alone, set a whole number of pixels aside.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, barRowPlaces, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK_LOOKS, type StatusStacks } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 30000;
const ROOT = join(__dirname, '../../..');
const VIEW = { x: 31, y: -17 };
/** The ways mended: the working way and the two offers of MARKS 151. */
const WAYS = ['flush', 'even', 'level'] as const;
/** The stacks handed to a row: none, one, and the lay's own. */
const HANDED: StatusStacks[] = [{}, { chill: 1 }, { chill: 2 }];
/** The parts the stand-in's bar lays before the row: its plate, its track and its fill. */
const BAR_PARTS = 3;
/** How near a length in pixels is to a whole number to be one: the places are sums of floats. */
const NEAR = 1e-6;

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}

interface Laid { x: number; y: number; sx: number; sy: number }
/** A sink that keeps what is laid, the pictures apart, for a judged window at a row of the field's zoom. */
function screen(w: { name: string; width: number; height: number }, zoom: number): { sink: Parameters<typeof layBarRow>[0]; parts: Part[]; pictures: Laid[]; pixelL: number } {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const pxPerL = visibleArea(w.width, w.height, rule).pxPerL / zoom;
  const parts: Part[] = [];
  const pictures: Laid[] = [];
  return { parts, pictures, pixelL: 1 / pxPerL, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, picture(_name, x, y, sx, sy) { pictures.push({ x, y, sx, sy }); }, pointL: referenceWindow(w.name, w).deviceScale / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

/** Every row of one mark and more, in the row's order. */
function rows(): string[][] {
  const out: string[][] = [];
  for (let bits = 1; bits < 1 << STATUS_MARK_LOOKS.length; bits += 1) out.push(STATUS_MARK_LOOKS.filter((_, i) => (bits >> i) & 1));
  return out;
}
/** How far a length in pixels is from a whole number. */
const off = (px: number): number => Math.abs(px - Math.round(px));

/** The cut's list of the five pictures, in the packs' own form: entered by hand, as the dev page enters it. */
const LIST = 'assets-src/marks/status/pack.json';
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): void { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); }

describe('dev: a mark under the bar is drawn the same wherever it stands in the row (MARKS 153)', () => {
  it('with `whole`, every mark of every row stands a whole number of pixels from where it stands as a row of one, in every judged window, at every zoom, chip and way, by code and from the pictures, with and without stacks; without it not every mark does', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const w of windows()) {
      let loose = 0;
      for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const pictured of [false, true]) for (const stacks of HANDED) {
        const s = screen(w, zoom);
        const alone = new Map(STATUS_MARK_LOOKS.map((look) => [look as string, barRowPlaces(s.sink, VIEW, [look], chip, way, pictured, undefined, stacks, undefined, true)[0]!.x]));
        for (const shown of rows()) {
          const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${pictured}, ${stacks.chill}, ${shown.join(' ')}`;
          const whole = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks, undefined, true);
          expect(whole.map((m) => m.look), said).toEqual(shown);
          for (const m of whole) expect(off((m.x - alone.get(m.look)!) / s.pixelL), `${said}: ${m.look}`).toBeLessThan(NEAR);
          for (const m of barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks)) if (off((m.x - alone.get(m.look)!) / s.pixelL) > NEAR) loose += 1;
        }
      }
      // The fault is there to mend in every window.
      expect(loose, w.name).toBeGreaterThan(0);
    }
  });

  it('`whole` moves no mark more than half a pixel, the first of a row not at all, and some; the marks stay in their order, and a row of one stands where it stood', { timeout: LIMIT_MS }, () => {
    holdCut();
    let moved = 0;
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const pictured of [false, true]) for (const stacks of HANDED) {
      const s = screen(w, zoom);
      for (const shown of rows()) {
        const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${pictured}, ${stacks.chill}, ${shown.join(' ')}`;
        const plain = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks);
        const whole = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks, undefined, true);
        expect(whole.length, said).toBe(plain.length);
        expect(whole[0]!.x, `${said}: the first`).toBe(plain[0]!.x);
        whole.forEach((m, i) => {
          const far = Math.abs(m.x - plain[i]!.x) / s.pixelL;
          expect(far, `${said}: ${m.look}`).toBeLessThanOrEqual(1 / 2 + NEAR);
          if (far > NEAR) moved += 1;
          if (i > 0) expect(m.x, `${said}: ${m.look} after ${whole[i - 1]!.look}`).toBeGreaterThan(whole[i - 1]!.x);
        });
      }
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('WHAT IS LAID with `whole`, from the pictures: each picture as broad and as high as alone, at its height, a whole number of pixels aside; the pips of Chill go with their mark; without `whole` the row is laid as before', { timeout: LIMIT_MS }, () => {
    holdCut();
    let loose = 0;
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const stacks of HANDED) {
      const alone = new Map(STATUS_MARK_LOOKS.map((look) => {
        const s = screen(w, zoom);
        expect(layBarRow(s.sink, VIEW, [look], stacks, true, undefined, chip, false, undefined, way, undefined, true)).toEqual({ bar: true, marks: 1 });
        expect(s.pictures.length, `${look} alone`).toBe(1);
        return [look as string, { picture: s.pictures[0]!, pips: s.parts.slice(BAR_PARTS) }];
      }));
      for (const shown of rows()) {
        const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${stacks.chill}, ${shown.join(' ')}`;
        const s = screen(w, zoom);
        expect(layBarRow(s.sink, VIEW, shown, stacks, true, undefined, chip, false, undefined, way, undefined, true), said).toEqual({ bar: true, marks: shown.length });
        expect(s.pictures.length, said).toBe(shown.length);
        shown.forEach((look, i) => {
          const own = alone.get(look)!.picture;
          const p = s.pictures[i]!;
          expect(off((p.x - own.x) / s.pixelL), `${said}: ${look}`).toBeLessThan(NEAR);
          expect({ y: p.y, sx: p.sx, sy: p.sy }, `${said}: ${look}`).toEqual({ y: own.y, sx: own.sx, sy: own.sy });
        });
        // The pips are Chill's alone: as many as alone, each as far aside as the picture.
        const pips = s.parts.slice(BAR_PARTS);
        const at = shown.indexOf('chill');
        const own = at < 0 ? [] : alone.get('chill')!.pips;
        expect(pips.length, `${said}: the pips`).toBe(own.length);
        pips.forEach((pip, i) => {
          expect(pip.x - own[i]!.x, `${said}: a pip`).toBeCloseTo(s.pictures[at]!.x - alone.get('chill')!.picture.x, 9);
          expect({ y: pip.y, sx: pip.sx, sy: pip.sy, colour: pip.colour }, `${said}: a pip`).toEqual({ y: own[i]!.y, sx: own[i]!.sx, sy: own[i]!.sy, colour: own[i]!.colour });
        });
        // Without `whole`: the row as before, and not every picture a whole number of pixels from its own alone.
        const before = screen(w, zoom);
        const plain = screen(w, zoom);
        layBarRow(before.sink, VIEW, shown, stacks, true, undefined, chip, false, undefined, way);
        layBarRow(plain.sink, VIEW, shown, stacks, true, undefined, chip, false, undefined, way, undefined, false);
        expect(plain.pictures, said).toEqual(before.pictures);
        expect(plain.parts, said).toEqual(before.parts);
        shown.forEach((look, i) => { if (off((plain.pictures[i]!.x - alone.get(look)!.picture.x) / s.pixelL) > NEAR) loose += 1; });
      }
    }
    expect(loose).toBeGreaterThan(0);
  });
});
