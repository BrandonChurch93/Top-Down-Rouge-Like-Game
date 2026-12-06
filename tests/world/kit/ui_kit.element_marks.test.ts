// THE ELEMENTS' MARKS ARE HELD WHERE THE RESULTS' LIST DRAWS THEM (KIT 64).
//
// The lead's row of Dec 6, 2026, 7:25 AM MT: "A carry row so that icon.element.<line> (held for "menus" today) is
// also held where the results list draws: the second screens helper lays the element's mark in the picture's place
// of a mutation line's row." The second screens helper, by mail of 7:34 AM MT: the mark is laid on the screens
// `victory` and `defeat` and no other (src/ui/binders/results.ts, `screens`), by `bindResults`, in the rows of the
// list "Damage by weapon"; the name laid is `icon.element.<line>`.
//
// No carried layout of those two screens names the marks: the binder lays them by code. So the kit says who waits
// for them (pipeline/art/ui_kit.mjs, LAID_BY_CODE), the register's rows say `awaited_by` with those screens beside
// the screen whose layouts already ask them, and the pictures' hold follows as it is worked out for every row
// (HOLDS): `over`, awaited before the first frame of Victory or Defeat, let go while a ride goes. Held here: the
// rows, their screens as the binder's own list has them, and the hold. No name of an element and no screen is typed
// here: the rows are the register's by their name's head, the screens are the binder's export.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOLDS, LAID_BY_CODE, ROOT, build } from '../../../pipeline/art/ui_kit.mjs';
import { screens as RESULTS_SCREENS } from '../../../src/ui/binders/results';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The head of the rows' names: one row an element (the kit's binds, assets-src/ui-kit/binds.json). */
const HEAD = 'icon.element.';
/** The word of a picture drawn only by screens that stand over a land when its ride is over (HOLDS, KIT 26). */
const OVER = (HOLDS as string[])[1]!;
type Row = { file: string; hold?: string; asked_by?: string[]; awaited_by?: string[] };
type Laid = Record<string, { screens: string[]; by: string } | undefined>;
const made = build(ROOT) as { register: { parts: Record<string, Row> }; faults: string[] };
const marks = (parts: Record<string, Row>): [string, Row][] => Object.entries(parts).filter(([name]) => name.startsWith(HEAD));
const sorted = (list: readonly string[]): string[] => [...list].sort();

describe('the elements\' marks are held where the results\' list draws them', { timeout: READS_MS }, () => {
  it('the kit says which binder lays each mark by code, on the binder\'s own screens', () => {
    expect(marks(made.register.parts).length).toBeGreaterThan(0);
    for (const [name] of marks(made.register.parts)) {
      const laid = (LAID_BY_CODE as Laid)[name];
      expect(laid, `LAID_BY_CODE: ${name}`).toBeDefined();
      expect(sorted(laid!.screens), name).toEqual(sorted(RESULTS_SCREENS));
      expect(laid!.by, name).toContain('src/ui/binders/results.ts');
    }
  });

  it('builds with no fault; each mark\'s row is awaited by those screens beside the screens that ask it, and held over a land', () => {
    expect(made.faults).toEqual([]);
    for (const [name, row] of marks(made.register.parts)) {
      expect((row.asked_by ?? []).length, `${name}: the screens whose layouts name it stay`).toBeGreaterThan(0);
      for (const screen of RESULTS_SCREENS) expect(row.asked_by ?? [], `${name}: no carried layout of ${screen} names it`).not.toContain(screen);
      expect(sorted(row.awaited_by ?? []), name).toEqual(sorted(RESULTS_SCREENS));
      expect(row.hold, name).toBe(OVER);
    }
  });

  it('the register as it ships under public/ says the same', () => {
    const shipped = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, Row> }).parts;
    expect(marks(shipped).map(([name]) => name)).toEqual(marks(made.register.parts).map(([name]) => name));
    for (const [name, row] of marks(shipped)) {
      expect(sorted(row.awaited_by ?? []), `${name} (run pipeline/art/ui_kit.mjs)`).toEqual(sorted(RESULTS_SCREENS));
      expect(row.hold, name).toBe(OVER);
    }
  });
});
