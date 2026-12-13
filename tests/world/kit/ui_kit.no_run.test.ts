// A PLATE DRAWN WITH NO RUN LEFT, AND THE KIT'S OWN CAPS (the lead's yes of Dec 5, 2026, 5:12 AM MT: "THE PILLS:
// YES, equal caps (44 and 44, 98 and 98), the kit's word over the record's, said in the register, WITH the test
// that lists every place where a plate of the kit is drawn with no run left; red first").
//
// The fault: the record gives the two plain dark pills a short left cap and a long right one, so a box narrower
// than 2.9 times its height leaves the run nothing; the painter then draws both caps smaller across and they
// meet, a step in the gold band and the right end drawn steeper than the left. FOUND on the Level up's tags, the
// first hand's lesson, the Banish prompt, the World map's BACK plate and Fusion's note (pipeline/art/ui_kit.no_run.mjs).
//
// No size is typed here: the caps are the record's own left cap, read from the kit's copy of the record; the
// places are read by the game's own composer on every carried layout in every window (ui_kit.base_draws.mjs),
// in a process of its own, since the composer is loaded through vite.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { OWN_CAPS, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { KNOWN } from '../../../pipeline/art/ui_kit.no_run.mjs';
import * as TRIM from '../../../pipeline/art/ui_kit.trim.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The one test that composes every carried layout in every window, in a process of its own (the same rule: "at
 * least 240,000 for a test that rides the real loop"; it rides the game's composer, not the loop, and is given as much). */
const COMPOSES_ALL_MS = 240_000;
const SCRIPT = 'pipeline/art/ui_kit.no_run.mjs';
/** Half of a whole alpha: a pixel at or over it is of the picture's shape. */
const HALF = 128;

type Part = { file: string; kind: string; size: [number, number]; caps?: [number, number]; caps_record?: [number, number]; caps_says?: string; run?: number; trimmed?: unknown; narrowed?: unknown; redrawn?: { from: [number, number]; scale: number; short?: number; before: { caps: [number, number] } } };
type Place = { part: string; file: string; window: string; kind: string; layout: string; rect: [number, number, number, number] };
type Got = { places: Place[]; byPart: Record<string, { screens: Record<string, number> }>; unknown: Place[]; faults: string[] };

/** The parts painted again larger, and those of them with a short run, as the plan names them (KIT 165). */
const REDRAWN = Object.keys((TRIM as unknown as { REDRAW: Record<string, string> }).REDRAW);
const REDRAW_SHORT = (TRIM as unknown as { REDRAW_SHORT: Record<string, { run: number }> }).REDRAW_SHORT;

const made = build(ROOT);
const parts = (made.register as { parts: Record<string, Part> }).parts;
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { caps?: [number, number]; size?: [number, number]; run?: number }> }).rows;

describe('a plate of the kit drawn with no run left between its caps', { timeout: READS_MS }, () => {
  it('gives the plain dark pills equal caps, the right as short as the left, and says the record\'s beside them', () => {
    expect(OWN_CAPS).toEqual(['pill.dark.plain', 'pill.dark.plain.h160']);
    for (const name of OWN_CAPS) {
      const row = parts[name]!;
      const was = record[name]!.caps!;
      const cap = Math.min(...was);
      expect(row.kind, name).toBe('plate');
      // (Neither is made smaller or narrower by the kit.)
      expect(row.trimmed, name).toBeUndefined();
      expect(row.narrowed, name).toBeUndefined();
      expect(row.caps_record, name).toEqual(was);
      expect(row.caps_says, name).toMatch(/the right cap as short as the left/);
      // The record's run is what its caps leave of its picture.
      expect(record[name]!.run, name).toBe(record[name]!.size![0] - was[0] - was[1]);
      const again = row.redrawn;
      if (again === undefined) {
        // As the record cut it: the px are the record's picture's own.
        expect(REDRAWN, name).not.toContain(name);
        expect(row.size, name).toEqual(record[name]!.size);
        expect(row.caps, name).toEqual([cap, cap]);
      } else {
        // PAINTED AGAIN LARGER (KIT 165; pipeline/art/ui_kit.trim.mjs `REDRAW`, `REDRAW_SHORT`): its picture is the
        // made one, of the record's picture and of the kit's own equal caps before; its two caps are still equal, each
        // the record's short cap at the plan's scale, and the box under which no run is left is the same share of its
        // height as before, to within a px of the made file.
        expect(REDRAWN, name).toContain(name);
        expect(again.from, name).toEqual(record[name]!.size);
        expect(again.before.caps, name).toEqual([cap, cap]);
        expect(row.caps, name).toEqual([Math.round(cap * again.scale), Math.round(cap * again.scale)]);
        expect(row.size[1], name).toBe(Math.round(again.from[1] * again.scale));
        expect(Math.abs((row.caps![0] + row.caps![1]) / row.size[1] - (cap + cap) / again.from[1]) * row.size[1], name).toBeLessThanOrEqual(1);
        // Its run is the plan's short one, a number of that file read by name.
        expect(again.short, name).toBe(REDRAW_SHORT[name]!.run);
        expect(row.run, name).toBe(again.short);
      }
      // The run is what the caps leave of the picture.
      expect(row.run, name).toBe(row.size[0] - row.caps![0] - row.caps![1]);
    }
  });

  it('cuts no corner of a pill by its shorter cap: between the caps the outline runs straight, and the right end is the left one mirrored', () => {
    for (const name of OWN_CAPS) {
      const row = parts[name]!;
      const img = decodePng(Buffer.from(made.files.get(row.file)!), row.file);
      const [w, h] = [img.width, img.height];
      const [l, r] = row.caps!;
      const solid = (x: number, y: number): boolean => img.data[(y * w + x) * 4 + 3]! >= HALF;
      const column = (x: number): string => Array.from({ length: h }, (_, y) => (solid(x, y) ? '1' : '0')).join('');
      // Every column of the run has the outline of the run's first: the corners lie in the caps.
      const first = column(l);
      for (let x = l; x < w - r; x++) expect(column(x), `${name}: column ${x}`).toBe(first);
      // The run's column is whole from the top to the bottom: the caps hold every cut corner.
      expect(first, name).toBe('1'.repeat(h));
      // The right cap is the left one mirrored, to within a hundredth of its pixels (a painted edge, not a ruled one).
      let differ = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) if (solid(x, y) !== solid(w - 1 - x, y)) differ++;
      expect(differ / (l * h), name).toBeLessThan(1 / 100);
    }
  });

  it('is drawn nowhere by the game but in the places known and left, each with its reason', () => {
    const run = spawnSync('node', [SCRIPT, '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, timeout: COMPOSES_ALL_MS });
    expect(run.status, run.stderr).toBe(0);
    const got = JSON.parse(run.stdout.trim().split('\n').at(-1)!) as Got;
    expect(got.faults).toEqual([]);
    // The measure reads something: the known places are of it (a list that found nothing would hold nothing).
    expect(got.places.length).toBeGreaterThan(0);
    // No pill of the kit's own caps is among them, on any screen, in any window.
    for (const name of OWN_CAPS) expect(got.byPart[name], name).toBeUndefined();
    // Every place is a known one: its part and its screen stand in KNOWN with their reason.
    for (const [part, row] of Object.entries(KNOWN)) expect(row.why.length, part).toBeGreaterThan(0);
    // And every known part is still met: a row of KNOWN whose places are cured goes (KIT 36, `badge.iron`).
    for (const part of Object.keys(KNOWN)) expect(got.byPart[part], part).toBeDefined();
    expect(got.byPart['badge.iron']).toBeUndefined();
    expect(got.unknown.map((p) => `${p.part} in ${p.layout}, window ${p.window}`)).toEqual([]);
  }, COMPOSES_ALL_MS);
});
