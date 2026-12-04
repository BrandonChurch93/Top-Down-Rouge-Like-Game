// The field's pictures of the interface kit (pipeline/art/ui_kit.field.py): the ten digits of a number and an
// enemy's health mark, as a part of the sheets' pack. Held here without Python: the files are those field.json
// names by sha256; the pack's reader takes the part; the unit, the groove and the fill are the data's and the
// scene's, read by name; the digits are of one cell, white with the scene's dark edge; and the largest number
// of the four judged windows is not enlarged.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { ROOT, SRC } from '../../../pipeline/art/ui_kit.mjs';
import { fieldNumbersPt } from '../../../src/app/field-numbers';
import { COLOUR, RATIO } from '../../../src/scenes/level/standin-style';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Frame = { name: string; file: string; anchor: [number, number]; from?: string };
type Part = { part: string; pack: string; size: { px: number; setting: string }; alpha: string; made: string; frames: Frame[] };
type Img = { width: number; height: number; data: Uint8Array };

const dir = join(ROOT, SRC);
const json = (p: string) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const part = json(`${SRC}/part.json`) as Part;
const field = json(`${SRC}/field.json`);
const kit = json(`${SRC}/kit.json`);
const settings = json('src/data/settings.json');
const picture = (file: string) => decodePng(readFileSync(join(dir, file)), file) as Img;
const at = (img: Img, x: number, y: number) => Array.from(img.data.subarray((y * img.width + x) * 4, (y * img.width + x) * 4 + 4));
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const groove = kit.rows['bar.groove.track'] as { size: [number, number]; caps: [number, number]; well: [number, number, number, number]; original: string };
const [left, top, right, bottom] = groove.well;
const wellTall = groove.size[1] - top - bottom;

describe('the field pictures of the interface kit: the digits and the health mark', { timeout: READS_MS }, () => {
  it('holds the files field.json names, each by its sha256, and no other', () => {
    const names = Object.keys(field.files).sort();
    expect(names).toEqual(part.frames.map((f) => f.file).sort());
    expect(readdirSync(join(dir, 'field')).map((n) => `field/${n}`).sort()).toEqual(names);
    for (const n of names) expect(createHash('sha256').update(readFileSync(join(dir, n))).digest('hex'), n).toBe(field.files[n]);
  });

  it('is a part the pack reads with no fault, made by code, with the kit\'s groove named behind the track and the rim', () => {
    const read = readPart(dir, ROOT) as { part: unknown; faults: string[] };
    expect(read.faults).toEqual([]);
    expect(read.part).not.toBeNull();
    expect(part.part).toBe('ui-kit');
    expect(part.pack).toBe('common');
    expect(part.made).toBe('code');
    for (const f of part.frames) expect(f.from, f.name).toBe(f.name === 'health_track' || f.name === 'health_rim' ? groove.original : undefined);
  });

  it('types no size: the unit is the groove\'s height over the scene\'s share of a body\'s radius, by a setting in L', () => {
    expect(settings[part.size.setting]?.unit).toBe('L');
    expect(part.size.px).toBeCloseTo(wellTall / RATIO.hpTall, 5);
    expect(field.unit.px).toBe(part.size.px);
    expect(field.number.em_px).toBe(part.size.px);
  });

  it('draws ten digits in cells of one size, anchored at the middle, white with the scene\'s dark edge and clear of the cell\'s sides', () => {
    const [w, h] = field.number.cell_px as [number, number];
    const edge = [(COLOUR.numberEdge >> 16) & 255, (COLOUR.numberEdge >> 8) & 255, COLOUR.numberEdge & 255];
    for (let d = 0; d < 10; d++) {
      const f = part.frames.find((x) => x.name === `digit_${d}`)!;
      const img = picture(f.file);
      expect([img.width, img.height], f.name).toEqual([w, h]);
      expect(f.anchor).toEqual([w / 2, h / 2]);
      let white = 0, dark = 0, other = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const [r, g, b, a] = at(img, x, y) as [number, number, number, number];
        if (a === 0) continue;
        // No paint on the cell's own border: the edge is whole inside it.
        expect(x > 0 && y > 0 && x < w - 1 && y < h - 1, `${f.name} paints its cell's side at ${x}, ${y}`).toBe(true);
        if (a === 255 && r === 255 && g === 255 && b === 255) white++;
        else if (r === edge[0] && g === edge[1] && b === edge[2]) dark++;
        else other++;
      }
      // A face and an edge, and between them only the pixels where the two meet.
      expect(white, f.name).toBeGreaterThan(300);
      expect(dark, f.name).toBeGreaterThan(150);
      expect(other, f.name).toBeLessThan(white + dark);
    }
    expect(field.number.digit_tall_of_cell).toBeGreaterThan(0.5);
    expect(field.number.cell_wide_over_tall).toBeCloseTo(w / h, 5);
    expect(field.number.step_of_em * field.number.em_px).toBeLessThan(w);
  });

  it('keeps the largest number of the four judged windows at its own pixels or fewer', () => {
    const windows = json('config/showcase.json').windows as Record<string, { width: number; height: number }>;
    const packed = Math.min(1, sharpest(ROOT).pxPerL / (part.size.px / settings[part.size.setting].value));
    let largest = 0;
    for (const [name, w] of Object.entries(windows)) {
      if (!w || typeof w !== 'object' || !(w.width > 0)) continue;
      const win = referenceWindow(name, w);
      const pt = fieldNumbersPt(layoutWindow(win));
      largest = Math.max(largest, pt.big * win.deviceScale, pt.plain * win.deviceScale);
    }
    expect(largest).toBeGreaterThan(0);
    expect(field.number.em_px * packed).toBeGreaterThanOrEqual(largest);
  });

  it('cuts the health track from the kit\'s groove, both ends whole, its groove the scene\'s box of a body\'s radius', () => {
    const src = decodePng(readFileSync(join(dir, groove.original)), groove.original) as Img;
    const track = picture('field/health_track.png');
    const rim = picture('field/health_rim.png');
    const fill = picture('field/health_fill.png');
    const [gw, gh] = field.health.groove_px as [number, number];
    expect(gh).toBe(wellTall);
    expect(Math.abs(gw - (wellTall * RATIO.hpWide) / RATIO.hpTall)).toBeLessThanOrEqual(0.5);
    expect([track.width, track.height]).toEqual([gw + left + right, groove.size[1]]);
    expect([rim.width, rim.height]).toEqual([track.width, track.height]);
    expect([fill.width, fill.height]).toEqual([gw, gh]);
    // The ends are the kit's, pixel for pixel; nothing is stretched: every column is a column of the source.
    const half = Math.floor(track.width / 2);
    for (let y = 0; y < track.height; y++) for (let x = 0; x < track.width; x++) {
      const sx = x < half ? x : src.width - (track.width - x);
      expect(at(track, x, y), `track ${x}, ${y}`).toEqual(at(src, sx, y));
    }
    expect(half).toBeGreaterThanOrEqual(groove.caps[0]);
    expect(track.width - half).toBeGreaterThanOrEqual(groove.caps[1]);
    // The rim is the track with its well clear: clear at the groove's middle, the track's own pixel wherever it is not clear.
    expect(at(rim, half, top + Math.floor(gh / 2))[3]).toBe(0);
    let clear = 0;
    for (let y = 0; y < rim.height; y++) for (let x = 0; x < rim.width; x++) {
      const p = at(rim, x, y), t = at(track, x, y);
      // The groove's pointed ends reach a pixel past the record's box of the well: that pixel is the well's too.
      if (p[3] === 0 && t[3] !== 0) { clear++; expect(x >= left - 1 && x <= left + gw && y >= top && y < top + gh, `the rim is cleared outside the groove at ${x}, ${y}`).toBe(true); }
      else expect(p).toEqual(t);
    }
    expect(clear).toBeGreaterThan(gw * gh * 0.8);
    // The fill: the record's two flat bands, whole.
    const red = kit.rows['bar.fill.red'] as { top: string; bottom: string };
    for (let x = 0; x < fill.width; x++) {
      expect(at(fill, x, 0)).toEqual([...hex(red.top), 255]);
      expect(at(fill, x, fill.height - 1)).toEqual([...hex(red.bottom), 255]);
    }
    const anchors = Object.fromEntries(part.frames.map((f) => [f.name, f.anchor]));
    expect(anchors.health_track).toEqual([left + gw / 2, top + gh / 2]);
    expect(anchors.health_rim).toEqual(anchors.health_track);
    expect(anchors.health_fill).toEqual([0, gh / 2]);
  });
});
