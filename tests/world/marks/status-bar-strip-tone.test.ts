// MARKS 141: THE OFFERED STRIP IN TWO TONES, on the marks' dev page alone (the lead's word of Dec 7, 2026,
// 11:04 PM MT: "the strip in TWO tones, the tracks dark as now and ONE tone of your choice that is not the
// tracks (name it and say where it comes from)").
// THE FAULT IT IS OFFERED FOR (MARKS 140, by eye): the strip in the track's dark runs into a bar that has lost
// health over the row, and the marks' dark outlines are lost in it.
// THE SECOND TONE, `ring`: the dark brown of the boss ring's line in the UI's own layout of a giant's bar
// (src/ui/layouts/boss_bar/bar_giant_computer.json, the element "boss ring (stand-in line; ...)", its stroke
// rgba(60,40,20,.55)): a tone the UI already lays on that screen beside the bar, lighter and warmer than the
// track. Laid at the track's own strength, so that the two offers differ in tone alone. The layout is READ.
// A PICK of mine, the lead's to refuse; the look of a strip of the game is the UI's.
// Nothing of the game asks a tone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { BAR_STRIPS, barStripPaint, layBarRow } from '../../../src/world/marks/dev/status-bar';
import { STATUS_MARK, STATUS_MARK_LOOKS } from '../../../src/world/marks/status';
import type { Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
const VIEW = { x: 31, y: -17 };
const STACKS = { chill: 2 };

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}

/** A sink that keeps what is laid, for a judged window at the widest view of the field. */
function screen(w: { name: string; width: number; height: number }): { sink: Parameters<typeof layBarRow>[0]; parts: Part[] } {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const pxPerL = visibleArea(w.width, w.height, rule).pxPerL;
  const parts: Part[] = [];
  return { parts, sink: { add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, pointL: referenceWindow(w.name, w).deviceScale / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height } };
}

/** A colour's lightness, nought to 255 (the test's own weights of red, green and blue). */
const light = (c: number): number => ((c >> 16) & 0xff) * 0.299 + ((c >> 8) & 0xff) * 0.587 + (c & 0xff) * 0.114;

/** The strokes of the UI's layout of a giant's bar on the computer, as colours and strengths: read from the file. */
function strokes(): { name: string; colour: number; alpha: number }[] {
  const layout = JSON.parse(readFileSync(join(ROOT, 'src/ui/layouts/boss_bar/bar_giant_computer.json'), 'utf8')) as { elements: { name?: string; stroke?: string; children?: { name?: string; stroke?: string }[] }[] };
  const out: { name: string; colour: number; alpha: number }[] = [];
  for (const e of layout.elements.flatMap((x) => [x, ...(x.children ?? [])])) {
    const m = /^rgba\((\d+),(\d+),(\d+),([.\d]+)\)$/.exec(e.stroke ?? '');
    if (m) out.push({ name: e.name ?? '', colour: (Number(m[1]) << 16) | (Number(m[2]) << 8) | Number(m[3]), alpha: Number(m[4]) });
  }
  return out;
}

describe('dev: the offered strip\'s two tones', () => {
  it('are two by name; the first is the track\'s dark as the strip was, and no tone asked, a yes or a word that is none lay that one', { timeout: LIMIT_MS }, () => {
    expect([...BAR_STRIPS]).toEqual(['track', 'ring']);
    for (const w of windows()) {
      const was = screen(w);
      layBarRow(was.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'plan', true);
      const track = was.parts[1]!;
      expect(barStripPaint('track')).toEqual({ colour: track.colour, alpha: track.alpha });
      expect(barStripPaint()).toEqual(barStripPaint('track'));
      expect(barStripPaint('none of these')).toEqual(barStripPaint('track'));
      const named = screen(w);
      layBarRow(named.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'plan', 'track');
      expect(named.parts, w.name).toEqual(was.parts);
    }
  });

  it('the second is the dark brown of the boss ring\'s line in the UI\'s own layout of a giant\'s bar, at the track\'s strength: not the track\'s tone, lighter than it, darker than the marks\' pale middles', { timeout: LIMIT_MS }, () => {
    const ring = strokes().find((s) => s.name.startsWith('boss ring (stand-in line'));
    expect(ring, 'the layout names the ring\'s line').toBeDefined();
    if (!ring) return;
    const paint = barStripPaint('ring');
    expect(paint.colour).toBe(ring.colour);
    expect(paint.alpha).toBe(barStripPaint('track').alpha);
    expect(paint.colour).not.toBe(barStripPaint('track').colour);
    expect(light(paint.colour)).toBeGreaterThan(light(barStripPaint('track').colour));
    expect(light(paint.colour)).toBeGreaterThan(light(STATUS_MARK.outline));
    for (const look of STATUS_MARK_LOOKS) expect(light(paint.colour), look).toBeLessThan(light(STATUS_MARK[look].mid));
  });

  it('asked by name, the strip is laid in that tone and nothing else moves: its box, the bar and the row part for part', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) {
      const track = screen(w);
      const laid = layBarRow(track.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'between', 'track');
      const ring = screen(w);
      expect(layBarRow(ring.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'between', 'ring')).toEqual(laid);
      expect(ring.parts.length).toBe(track.parts.length);
      ring.parts.forEach((part, i) => {
        if (i !== 3) expect(part, `${w.name}, part ${i}`).toEqual(track.parts[i]);
      });
      expect({ ...ring.parts[3]!, colour: 0, alpha: 0 }).toEqual({ ...track.parts[3]!, colour: 0, alpha: 0 });
      expect([ring.parts[3]!.colour, ring.parts[3]!.alpha]).toEqual([barStripPaint('ring').colour, barStripPaint('ring').alpha]);
      const none = screen(w);
      layBarRow(none.sink, VIEW, STATUS_MARK_LOOKS, STACKS, false, undefined, 'between', false);
      expect(none.parts.length, `${w.name}: no strip where none is asked`).toBe(track.parts.length - 1);
    }
  });
});
