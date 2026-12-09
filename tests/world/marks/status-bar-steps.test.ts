// MARKS 154: A ROW UNDER A BOSS'S BAR ON WHOLE PIXELS WHOSE GAPS STAY EVEN (the painter's own next row, named
// to the lead in the mail of MARKS 153, 3:58 AM MT Dec 8, 2026).
// THE FAULT OF `whole` AS HANDED IN MARKS 153, read from the drawn pictures: each mark is set on the nearest
// whole pixel from its place alone BY ITSELF, so two neighbours may each go half a pixel, one to the left and
// one to the right, and the gap between them is as much as a pixel off: at the plan's 16 px on the computer a
// gap of 2 px stood beside gaps of 3 and 4.
// THE MENDING, AN OFFER (`whole` handed as the word `steps`; left out, nothing changes; `true` or `places`,
// MARKS 153 as it was): the STEP from each mark to the next is made a whole number of pixels, the nearest to
// the way's own step, so every mark is still a whole number of pixels from its place alone (what is drawn of
// it is what is drawn of it alone) and every gap is within HALF a pixel of the way's.
// THE PRICE, said by the test: the roundings add up along the row, so a mark may stand as far from its place
// in the way as half a pixel for each mark before it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_CHIPS, BAR_ROW_WHOLES, barRowPlaces, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK_LOOKS, type StatusStacks } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 30000;
const ROOT = join(__dirname, '../../..');
const VIEW = { x: 31, y: -17 };
/** The ways mended: flush and the two ways of MARKS 151 (level the working way, the lead's ruling of Dec 8, 2026, 3:31 AM MT). */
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

describe('dev: a row under the bar on whole pixels whose gaps stay even (MARKS 154)', () => {
  it('the words of `whole`: `places` is MARKS 153 (a yes is `places`), `steps` is another, and a word that is none lays the row as without', { timeout: LIMIT_MS }, () => {
    holdCut();
    expect([...BAR_ROW_WHOLES]).toEqual(['places', 'steps']);
    let other = 0;
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const pictured of [false, true]) {
      const s = screen(w, zoom);
      for (const shown of rows()) {
        const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${pictured}, ${shown.join(' ')}`;
        const plain = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured);
        const places = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, {}, undefined, true);
        expect(barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, {}, undefined, 'places'), said).toEqual(places);
        expect(barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, {}, undefined, 'no word of it'), said).toEqual(plain);
        expect(barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, {}, undefined, false), said).toEqual(plain);
        const steps = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, {}, undefined, 'steps');
        if (steps.some((m, i) => Math.abs(m.x - places[i]!.x) / s.pixelL > NEAR)) other += 1;
      }
    }
    // `steps` is no other name of `places`: some row stands elsewhere.
    expect(other).toBeGreaterThan(0);
  });

  it('with `steps`, every mark of every row stands a whole number of pixels from where it stands as a row of one, in every judged window, at every zoom, chip and way, by code and from the pictures, with and without stacks', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const pictured of [false, true]) for (const stacks of HANDED) {
      const s = screen(w, zoom);
      const alone = new Map(STATUS_MARK_LOOKS.map((look) => [look as string, barRowPlaces(s.sink, VIEW, [look], chip, way, pictured, undefined, stacks, undefined, 'steps')[0]!.x]));
      for (const look of STATUS_MARK_LOOKS) expect(alone.get(look), `${w.name}, ${zoom}, ${chip}, ${way}: ${look} alone`).toBe(barRowPlaces(s.sink, VIEW, [look], chip, way, pictured, undefined, stacks)[0]!.x);
      for (const shown of rows()) {
        const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${pictured}, ${stacks.chill}, ${shown.join(' ')}`;
        const steps = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks, undefined, 'steps');
        expect(steps.map((m) => m.look), said).toEqual(shown);
        for (const m of steps) expect(off((m.x - alone.get(m.look)!) / s.pixelL), `${said}: ${m.look}`).toBeLessThan(NEAR);
      }
    }
  });

  it('with `steps` the step from each mark to the next is within half a pixel of the way\'s own, in every window; with `places` some step is further off, in every window; the first mark is not moved, the order is kept, and no mark stands further from its place in the way than half a pixel for each mark before it', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const w of windows()) {
      let wide = 0;
      let moved = 0;
      for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const pictured of [false, true]) for (const stacks of HANDED) {
        const s = screen(w, zoom);
        for (const shown of rows()) {
          const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${pictured}, ${stacks.chill}, ${shown.join(' ')}`;
          const plain = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks);
          const places = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks, undefined, 'places');
          const steps = barRowPlaces(s.sink, VIEW, shown, chip, way, pictured, undefined, stacks, undefined, 'steps');
          expect(steps.length, said).toBe(plain.length);
          expect(steps[0]!.x, `${said}: the first`).toBe(plain[0]!.x);
          steps.forEach((m, i) => {
            const far = Math.abs(m.x - plain[i]!.x) / s.pixelL;
            expect(far, `${said}: ${m.look}`).toBeLessThanOrEqual(i / 2 + NEAR);
            if (far > NEAR) moved += 1;
            if (i === 0) return;
            const own = (plain[i]!.x - plain[i - 1]!.x) / s.pixelL;
            expect(m.x, `${said}: ${m.look} after ${steps[i - 1]!.look}`).toBeGreaterThan(steps[i - 1]!.x);
            expect(Math.abs((m.x - steps[i - 1]!.x) / s.pixelL - own), `${said}: the step to ${m.look}`).toBeLessThanOrEqual(1 / 2 + NEAR);
            if (Math.abs((places[i]!.x - places[i - 1]!.x) / s.pixelL - own) > 1 / 2 + NEAR) wide += 1;
          });
        }
      }
      // The fault of `places` is there to mend in every window, and `steps` moves some mark.
      expect(wide, w.name).toBeGreaterThan(0);
      expect(moved, w.name).toBeGreaterThan(0);
    }
  });

  it('WHAT IS LAID with `steps`, from the pictures: each picture as broad and as high as alone, at its height, a whole number of pixels aside, where barRowPlaces says; the pips of Chill go with their mark', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const w of windows()) for (const zoom of settingNumbers('field_zoom_start_choices')) for (const chip of BAR_CHIPS) for (const way of WAYS) for (const stacks of HANDED) {
      const alone = new Map(STATUS_MARK_LOOKS.map((look) => {
        const s = screen(w, zoom);
        expect(layBarRow(s.sink, VIEW, [look], stacks, true, undefined, chip, false, undefined, way, undefined, 'steps')).toEqual({ bar: true, marks: 1 });
        expect(s.pictures.length, `${look} alone`).toBe(1);
        return [look as string, { picture: s.pictures[0]!, pips: s.parts.slice(BAR_PARTS), at: barRowPlaces(s.sink, VIEW, [look], chip, way, true, undefined, stacks)[0]!.x }];
      }));
      for (const shown of rows()) {
        const said = `${w.name}, ${zoom}, ${chip}, ${way}, ${stacks.chill}, ${shown.join(' ')}`;
        const s = screen(w, zoom);
        expect(layBarRow(s.sink, VIEW, shown, stacks, true, undefined, chip, false, undefined, way, undefined, 'steps'), said).toEqual({ bar: true, marks: shown.length });
        expect(s.pictures.length, said).toBe(shown.length);
        const places = barRowPlaces(s.sink, VIEW, shown, chip, way, true, undefined, stacks, undefined, 'steps');
        shown.forEach((look, i) => {
          const own = alone.get(look)!;
          const p = s.pictures[i]!;
          expect(off((p.x - own.picture.x) / s.pixelL), `${said}: ${look}`).toBeLessThan(NEAR);
          // The picture goes as far aside as the place barRowPlaces says for it.
          expect(p.x - own.picture.x, `${said}: ${look}`).toBeCloseTo(places[i]!.x - own.at, 9);
          expect({ y: p.y, sx: p.sx, sy: p.sy }, `${said}: ${look}`).toEqual({ y: own.picture.y, sx: own.picture.sx, sy: own.picture.sy });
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
      }
    }
  });
});
