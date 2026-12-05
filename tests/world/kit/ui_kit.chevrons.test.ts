// KIT 42: THE ATTACK-ENTRY CHEVRONS' ROW, `icon.chevrons.danger`.
//
// The lead's order of Dec 5, 2026, 12:32 PM MT: "the attack-entry chevrons at the windows border (BALANCE-feel.md
// l.127, pulsing danger-coloured chevrons) are to be drawn from the kits icon.chevrons, the double chevron, in the
// styles danger colour ... with a dark edge and no box"; "The painter inks only register rows with ink true and
// icon.chevrons is not one. YOURS: the row he needs, your pick how (the row made inkable, or a danger row of its
// own with the dark edge painted in), a working look, NOT APPROVED; and the cut large enough for the largest
// place it is drawn".
// PICK: a row of its own with the dark edge painted in (an inked row is one colour, so its edge would be the
// painter's to draw by code). Held here: the row and who waits for it; that the picture is the shape of
// icon.chevrons, whole multiples of its size; that its fill is the styles' danger colour and no other; that a dark
// edge stands all round it and nothing round that (no box); and that it is as large as the largest marker the
// composed files give, in each of the four judged windows. No size and no colour of the game is typed here: the
// colour is read from src/data/ui/styles.json by name, the marker's box from the composed file the screens name
// (src/ui/edge-marker.ts `CHEVRON_SOURCE`), the windows from config/showcase.json by the window rule.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAID_BY_CODE, LAYOUTS, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { CHEVRON_SOURCE, bossMarkerForm } from '../../../src/ui/edge-marker';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceWindow } from '../../../src/ui/window-rule';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; status?: string; ink?: boolean; hold?: string; awaited_by?: string[]; asked_by?: string[]; fill_of?: string; take?: string; bound?: string };
type Img = { width: number; height: number; data: Uint8Array };

const ROW = 'icon.chevrons.danger';
/** The kit's own double chevron, whose shape the row is. */
const OF = 'icon.chevrons';
const STATUS = 'not approved';
const STYLES = 'src/data/ui/styles.json';
const SHOWCASE = 'config/showcase.json';
/** RGBA: four bytes a px; a px is whole at 255 and clear at 0. */
const BYTES = 4;
const WHOLE = 255;
/** A px counts as painted, for the shape, from half whole on. */
const HALF = WHOLE / 2;
/** How much of the icon's shape the larger cut may miss, as a share of the icon's painted px (the cut is drawn
 * anew at its size from the icon's own alpha: an edge px falls on one side or the other). */
const SHAPE_SLACK = 0.04;

const made = build(ROOT) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = made.register.parts;
const picture = (name: string): Img => decodePng(Buffer.from(made.files.get(parts[name]!.file)!), parts[name]!.file) as Img;
const at = (img: Img, x: number, y: number): [number, number, number, number] => {
  const i = (y * img.width + x) * BYTES;
  return [img.data[i]!, img.data[i + 1]!, img.data[i + 2]!, img.data[i + 3]!];
};
const hex = (c: readonly number[]): string => `#${c.slice(0, BYTES - 1).map((n) => n.toString(16).padStart(2, '0')).join('')}`;
/** The luminance of a colour, 0 to 255 (Rec. 709 weights: a name of the standard, no number of the game). */
const lum = (c: readonly number[]): number => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;

describe('the attack-entry chevrons\' row, the kit\'s double chevron in the danger colour', { timeout: READS_MS }, () => {
  it('builds with no fault; the row is a piece of its own, not inked, a working picture the HUD waits for, held through a ride', () => {
    expect(made.faults).toEqual([]);
    const row = parts[ROW]!;
    expect(row, ROW).toBeDefined();
    expect(row.kind).toBe('piece');
    expect(row.ink).toBeUndefined();
    expect(row.status).toBe(STATUS);
    expect(Object.keys(LAID_BY_CODE as Record<string, { screens: string[] }>)).toContain(ROW);
    expect(row.awaited_by ?? row.asked_by).toEqual((LAID_BY_CODE as Record<string, { screens: string[] }>)[ROW]!.screens);
    expect(row.hold).toBe('run');
    expect(typeof row.bound).toBe('string');
    // Its take is the kit's own picture of the double chevron, the file the row `icon.chevrons` ships.
    expect(row.take).toBe((parts[OF] as Row & { from?: string }).from!.slice(`${SRC}/`.length));
  });

  it('is the shape of icon.chevrons at a whole multiple of its size', () => {
    const small = picture(OF);
    const large = picture(ROW);
    const times = large.width / small.width;
    expect(Number.isInteger(times) && times >= 1, `${large.width} px over ${small.width} px`).toBe(true);
    expect(large.height).toBe(small.height * times);
    expect(parts[ROW]!.size).toEqual([large.width, large.height]);
    // Each px of the icon against the px of the larger cut that lie on it: painted where most of them are.
    let painted = 0;
    let missed = 0;
    for (let y = 0; y < small.height; y++) {
      for (let x = 0; x < small.width; x++) {
        let sum = 0;
        for (let dy = 0; dy < times; dy++) for (let dx = 0; dx < times; dx++) sum += at(large, x * times + dx, y * times + dy)[BYTES - 1]!;
        const is = at(small, x, y)[BYTES - 1]! >= HALF;
        if (is) painted++;
        if (is !== sum / (times * times) >= HALF) missed++;
      }
    }
    expect(painted).toBeGreaterThan(0);
    expect(missed / painted, `${missed} px of the icon's ${painted} painted`).toBeLessThan(SHAPE_SLACK);
  });

  it('is filled with the styles\' danger colour and no other, a dark edge all round it and nothing round that', () => {
    const styles = JSON.parse(readFileSync(join(ROOT, STYLES), 'utf8')) as { treatments: Record<string, { color: string }> };
    const row = parts[ROW]!;
    expect(typeof row.fill_of).toBe('string');
    const fill = styles.treatments[row.fill_of!]!.color.toLowerCase();
    expect(fill, `${STYLES}: treatments.${row.fill_of}.color`).toMatch(/^#[0-9a-f]{6}$/);
    const img = picture(ROW);
    const whole: string[] = [];
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const c = at(img, x, y); if (c[BYTES - 1] === WHOLE) whole.push(hex(c)); }
    const count = new Map<string, number>();
    for (const c of whole) count.set(c, (count.get(c) ?? 0) + 1);
    const byCount = [...count.entries()].sort((a, b) => b[1] - a[1]);
    // The fill: the colour most of the whole px have, and it is the style's.
    expect(byCount[0]![0]).toBe(fill);
    expect(byCount[0]![1]).toBeGreaterThan(whole.length / 2);
    // The edge: the second colour, darker than the fill by more than half the fill's own light.
    const edge = byCount[1]![0];
    const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    expect(lum(rgb(edge))).toBeLessThan(lum(rgb(fill)) / 2);
    // All round: no px of the fill touches a clear px; between them stands the edge.
    const clear = (x: number, y: number): boolean => x < 0 || y < 0 || x >= img.width || y >= img.height || at(img, x, y)[BYTES - 1] === 0;
    let bare = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const c = at(img, x, y);
      if (c[BYTES - 1] !== WHOLE || hex(c) !== fill) continue;
      if (clear(x - 1, y) || clear(x + 1, y) || clear(x, y - 1) || clear(x, y + 1)) bare++;
    }
    expect(bare, 'px of the fill that touch a clear px').toBe(0);
    // No box: the four corners are clear, and as much of the picture is clear as of the icon it is the shape of.
    for (const [x, y] of [[0, 0], [img.width - 1, 0], [0, img.height - 1], [img.width - 1, img.height - 1]] as const) expect(at(img, x, y)[BYTES - 1]).toBe(0);
    const share = (p: Img): number => { let n = 0; for (let i = BYTES - 1; i < p.data.length; i += BYTES) if (p.data[i]! >= HALF) n++; return n / (p.width * p.height); };
    expect(Math.abs(share(img) - share(picture(OF)))).toBeLessThan(SHAPE_SLACK);
  });

  it('is as large as the largest marker the composed files give in each of the four judged windows, and no whole multiple less would be', () => {
    const windows = (JSON.parse(readFileSync(join(ROOT, SHOWCASE), 'utf8')) as { windows: Record<string, { width: number; height: number } | string> }).windows;
    const [wide] = parts[ROW]!.size;
    const [own] = parts[OF]!.size;
    let largest = 0;
    let read = 0;
    for (const [key, w] of Object.entries(windows)) {
      if (w === null || typeof w !== 'object') continue;
      const lay = layoutWindow(referenceWindow(key, { width: w.width, height: w.height }));
      const file = JSON.parse(readFileSync(join(ROOT, LAYOUTS, CHEVRON_SOURCE.id, `${CHEVRON_SOURCE.moment}_${lay.family}.json`), 'utf8')) as LayoutFile;
      const form = bossMarkerForm(file);
      expect(form, `${CHEVRON_SOURCE.moment}_${lay.family}: its marker`).not.toBeNull();
      const [, , w0, h0] = form!.box as [number, number, number, number];
      const side = Math.max(w0, h0) * lay.pxPerUnit;
      expect(wide, `${key}: the marker's box is ${side} px, the cut ${wide} px`).toBeGreaterThanOrEqual(side);
      largest = Math.max(largest, side);
      read++;
    }
    // (Every family of the window rule has its judged window.)
    expect(read).toBe(FAMILIES.length);
    expect(wide - own, `the largest marker is ${largest} px`).toBeLessThan(largest);
  });
});
