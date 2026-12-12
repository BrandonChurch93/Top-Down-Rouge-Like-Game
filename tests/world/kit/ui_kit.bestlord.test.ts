// THE TRACK OF THE BEST LORD'S BAR ON THE LAND VIEW, A ROW OF THE KIT (KIT 152; work/OWED.md row O2012).
//
// The second screens helper, by mail of Dec 10, 2026, 8:38 PM MT and by his record (work/reports/
// screens_helper_2.md, "STAND-IN (K): the bar is laid on `bar.boss.track`, the track the lord wears in his fight.
// The planning's module names `bar.bestlord.track` (pointed steel ends, kit entry 3.27) and the build's register
// holds no row of that name ...: ASKED of the kit's builder; when the row stands, LORD_TRACK goes from the moments'
// file and the 12 files are laid again"). Asked of the lead with my pick at 9:47 PM MT: one row of the kit, of the
// sort of the boss's track, from the record's own redraw, no new take.
//
// The record's layout of the Land view names the part (research/round7/compose/layouts/land_view/
// lord_level_best_bar_computer.json, "best lord fight bar"), so the name is taken ahead of the carried layouts that
// will name it (pipeline/art/ui_kit.mjs, AWAITED), as the seven of the boss's bar were (KIT 23). Held here: that
// the kit says so; that the row is the record's own, a plate with its two caps, its run and its well, read by
// name; that its picture ships no wider than the most a side may be; and that the register under public/ says
// the same. No size and no name of a screen is typed here: the name of the part and of the record's screen are
// the two words of this file, and everything else is read.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AWAITED, HOLDS, ROOT, SIDE_MOST, awaitedScreen, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The part, by the name the record's layout and the second screens helper's binder give it. */
const TRACK = 'bar.bestlord.track';
/** The row whose sort it is: the track the lord wears in his fight, which stands in for it today. */
const LIKE = 'bar.boss.track';
/** The word of a picture a screen of the menus holds (HOLDS; the Land view is of the menus' half). */
const MENUS = (HOLDS as string[])[2]!;
type Row = {
  file: string; size: [number, number]; kind: string; caps?: number[]; run?: number; well?: number[]; status?: string;
  from?: string; hold?: string; asked_by?: string[]; awaited_by?: string[];
};
type Made = { register: { parts: Record<string, Row> }; faults: string[] };
const made = build(ROOT) as Made;
const layout = (AWAITED as Record<string, string | undefined>)[TRACK];
const shipped = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, Row> }).parts;
/** The most a side of a shipped picture may be: the data's setting, read by the kit's script by its name (addendum 028). */
const side = SIDE_MOST as number;

describe('the track of the best lord\'s bar is a row of the kit', { timeout: READS_MS }, () => {
  it('the kit takes the name ahead of the carried layouts, from a layout of the record that names it', () => {
    expect(layout, `AWAITED: ${TRACK}`).toBeDefined();
    expect(layout!).toContain('research/round7/compose/layouts/');
  });

  it('builds with no fault; the row is a plate of the boss\'s track\'s sort, with two caps, a run and a well, from the record\'s redraw', () => {
    expect(made.faults).toEqual([]);
    const row = made.register.parts[TRACK];
    const like = made.register.parts[LIKE];
    expect(like, LIKE).toBeDefined();
    expect(row, TRACK).toBeDefined();
    expect(row!.kind).toBe(like!.kind);
    expect(row!.caps?.length).toBe(like!.caps!.length);
    expect(row!.well?.length).toBe(like!.well!.length);
    expect(row!.run).toBeGreaterThan(0);
    for (const cap of row!.caps!) expect(cap).toBeGreaterThan(0);
    // The two caps and the run are the picture's whole width.
    expect(row!.caps![0]! + row!.run! + row!.caps![1]!).toBe(row!.size[0]);
    expect(row!.from).toContain(`redraw/${TRACK}`);
    expect(existsSync(join(ROOT, row!.from!)), row!.from).toBe(true);
  });

  it('its picture ships, no wider than the most a side may be, and is held by the screen that waits for it or asks it', () => {
    const row = made.register.parts[TRACK];
    expect(row, TRACK).toBeDefined();
    expect(side).toBeGreaterThan(0);
    expect(row!.size[0]).toBeLessThanOrEqual(side);
    expect(existsSync(join(ROOT, 'public/assets/ui', row!.file)), row!.file).toBe(true);
    const waits = [...(row!.asked_by ?? []), ...(row!.awaited_by ?? [])];
    expect(waits).toContain(awaitedScreen(layout ?? '/'));
    expect(row!.hold).toBe(MENUS);
  });

  it('the register as it ships under public/ says the same', () => {
    expect(shipped[TRACK], `${TRACK} (run pipeline/art/ui_kit.mjs)`).toEqual(made.register.parts[TRACK]);
    expect(shipped[TRACK]).toBeDefined();
  });
});
