// KIT 125, W3: SMALLER CUTS FOR THE KIT'S PIECES DRAWN SMALL (the sandbox prober's record of the picture memory,
// his W3, STATED by him: "cap.trigger.wide (over) is 1405 by 462 and is drawn 143 by 89 px at most: 2.5 of its
// 2.6 MB ... MY PICK: cap.trigger.wide first"; the lead's kt18 of Dec 9, 2026, 8:04 PM MT: "W3: YES to your pick,
// yours alone, after KIT 122, a failing test first, the megabytes measured before and after").
//
// A picture outside the base (its hold is not `run`) is let go at a land's load and was never in the trim's plan;
// while its screen stands it is loaded whole all the same. Each picture named here is reduced ONCE, by the trim's
// own plan of its kind (pipeline/art/ui_kit.trim.mjs `BESIDE_THE_BASE`, as the square tick badge has been since
// KIT 36), to its widest draw of every window the game is shown or recorded in: never under it, and under a px
// above it. No size is typed here: what is asked is read from the plan the tool writes from the game's own
// composer (assets-src/ui-kit/trim/asked.json), and held to the kit as it is built. THE MEASURE ITSELF (that no
// window draws it larger than it is cut) is the plan's own `--check`, in the kit builder's list before every hand-in.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { ASKED, BESIDE_THE_BASE } from '../../../pipeline/art/ui_kit.trim.mjs';

type Row = { file: string; size: [number, number]; kind: string; caps?: [number, number]; run?: number; hold?: string; trimmed?: { from: [number, number]; scale: number } };
type Plan = { of: string; from: [number, number]; size: [number, number]; by: string; scale: number; rows: Record<string, { caps?: [number, number] }> };
type Picture = { width: number; height: number; data: Uint8Array };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit and decodes pictures. */
const READS_MS = 60_000;
/** The rows cut smaller by W3, in the order they were cut. */
const SMALL = ['cap.trigger.wide'];
/** The whole pictures cut smaller by W3 (no caps, no run: the plan sizes them by their longer side), in the order they were cut. */
const SMALL_WHOLE = ['pips.square.empty', 'pips.square.filled'];
/** The hold of the base, whose pictures the trim's plan takes by itself. */
const BASE = 'run';
/** How the plan sizes a plate (pipeline/art/ui_kit.trim.mjs `planOf`). */
const BY_A_PLATE = 'the height of a plate';
/** How the plan sizes a whole picture (pipeline/art/ui_kit.trim.mjs `planOf`). */
const BY_A_WHOLE_PICTURE = 'the longer side of a whole picture';
/** The bytes a decoded pixel takes (pipeline/PICTURE-MEMORY.tsv: width times height times four). */
const CHANNELS = 4;

/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels. */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
/** The kit before any trim: each picture as the record cuts it. */
const cut = build(ROOT, { trim: {} }) as typeof made;
const plans = (JSON.parse(readFileSync(join(ROOT, SRC, ASKED), 'utf8')) as { rows: Record<string, Plan> }).rows;

describe('the kit\'s pieces outside the base that are drawn small ship at their widest draw (W3)', { timeout: READS_MS }, () => {
  it('builds with no fault, with its trims and without', () => {
    expect(made.faults).toEqual([]);
    expect(cut.faults).toEqual([]);
  });

  it.each(SMALL)('%s: outside the base, named beside it, reduced once by the plan of its kind to its widest draw of every window, its cuts the plan\'s', (name) => {
    const row = made.register.parts[name]!;
    const was = cut.register.parts[name]!;
    expect(row.hold).not.toBe(BASE);
    expect(BESIDE_THE_BASE).toContain(row.file);
    const plan = plans[row.file];
    expect(plan, `${row.file}: no row of ${SRC}/${ASKED}`).toBeDefined();
    expect(plan!.from).toEqual(was.size);
    expect(plan!.by).toBe(BY_A_PLATE);
    expect(row.trimmed).toBeDefined();
    expect(row.size).toEqual(plan!.size);
    expect(row.caps).toEqual(plan!.rows[name]!.caps);
    // No smaller than its widest draw, and less than a px above it.
    expect(row.size[1]).toBeGreaterThanOrEqual(plan!.from[1] * plan!.scale);
    expect(row.size[1] - plan!.from[1] * plan!.scale).toBeLessThan(1);
    // Its two caps and a run between them, as before.
    expect(row.size[0] - row.caps![0] - row.caps![1]).toBeGreaterThan(0);
    const img = decodePng(Buffer.from(made.files.get(row.file)!), row.file) as Picture;
    expect([img.width, img.height]).toEqual(row.size);
    // What it is loaded at is less than what the record's cut was loaded at.
    expect(row.size[0] * row.size[1] * CHANNELS).toBeLessThan(was.size[0] * was.size[1] * CHANNELS);
  });

  it.each(SMALL_WHOLE)('%s: a whole picture outside the base, named beside it, reduced once by the plan of its kind to its widest draw of every window', (name) => {
    const row = made.register.parts[name]!;
    const was = cut.register.parts[name]!;
    expect(row.hold).not.toBe(BASE);
    expect(BESIDE_THE_BASE).toContain(row.file);
    const plan = plans[row.file];
    expect(plan, `${row.file}: no row of ${SRC}/${ASKED}`).toBeDefined();
    expect(plan!.from).toEqual(was.size);
    expect(plan!.by).toBe(BY_A_WHOLE_PICTURE);
    expect(row.trimmed).toBeDefined();
    expect(row.size).toEqual(plan!.size);
    // Neither side smaller than its widest draw, and each less than a px above it.
    for (const side of [0, 1] as const) {
      expect(row.size[side]).toBeGreaterThanOrEqual(plan!.from[side] * plan!.scale);
      expect(row.size[side] - plan!.from[side] * plan!.scale).toBeLessThan(1);
    }
    // The file's own header (a lossless WebP made of a WebP of the record: the kit's reader of a size, not the PNG decoder).
    expect(sizeOf(Buffer.from(made.files.get(row.file)!), row.file)).toEqual(row.size);
    expect(row.size[0] * row.size[1] * CHANNELS).toBeLessThan(was.size[0] * was.size[1] * CHANNELS);
  });
});
