// A PACK OF THE LEVEL HALF FROZEN, BESIDE THE SAME PACK FREE (the keeper's row O1216; work/manager/BUILD-53.md point 6
// (d): "OWED with the build, on one sheet: a pack of a level's own size, half of it frozen, in the upright phone and the
// wide window on the palest and the darkest floor at 100 percent"; work/manager/BUILD-56.md point 2: "It is measured on
// the sheet BUILD-53 6 (d) owes, the pack half frozen, with a mark laid under it."). The stills are a browser's
// (src/world/bodies/dev/ice-half-still.mjs), the sheet and its record a script's (assets-src/body-ice/half-proof.py,
// proof/half-measures.json). This file holds that the record is whole, that the sheet it names is there and under the
// limit, that the faults a fresh eye would name lie beside it, and that nothing the measure stands on has changed
// since: a change of the ice or of the bodies' painter after the measure is red here until the sheet is made again.
// NO FIGURE OF THE LOOK IS HELD AS A PASS: the ice as built is a working look (the lead's b5, Dec 9, 1:51 PM MT).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type Square = { changedShare: number; luminanceFree: number; luminanceHeld: number; blueLessRedFree: number; blueLessRedHeld: number };
type Place = { step: number; held: { id: number; part: string; form: string }; free: { id: number; part: string; form: string }; apartL: number; floorLuminance: number; heldBody: Square; freeBodyBeside: Square; bodiesInCut: number; heldInCut: number };
type Case = { step: number; tick: number; inView: number; heldInView: number; heldByTheRules: number; pairs: number; under?: { attack: string; phase: string; livingBodiesInside: number }; marks?: { markPx: number; seenInTheFreePack: number; stillSeenHalfHeld: number; keptShare: number } };
type Window = { width: number; height: number; ride: string; seed: number; cases: Record<'full' | 'mark', Case>; places: Record<'palest' | 'darkest' | 'mark', Place> };
const FILE = 'assets-src/body-ice/proof/half-measures.json';
const read = (): { tree: string; freeze: string; nearL: number; sources: Record<string, string>; windows: Record<string, Window>; sheet: string } => JSON.parse(readFileSync(resolve(FILE), 'utf8'));
/** The proof sheets' limit in bytes, read by its name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB", the lead's rule), as ring-zoom.test.ts reads it. A number of the kit, not of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const LIMIT = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
/** The two windows the order names. */
const WINDOWS = ['wide', 'phoneUpright'] as const;
/** The house's own windows and seed, by their names (config/showcase.json, as hold-end.test.ts reads its windows): no size and no seed is typed here. */
const SHOW = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { seed: number; windows: Record<string, { width: number; height: number }> };
/**
 * THE LOWEST SEED OF THE RIDES THE JUDGED FOLDER HOLDS FOR A LEVEL AND A WINDOW (PICK: the lead's pr412 (3), Dec 16,
 * 2026, 12:09 AM MT: "in place of the top setting of the house list it holds each window of the record to the lowest
 * setting of the rides the judged folder holds for that level and window, read from the house files, not typed"; why:
 * the folder's README says the house's top seed was passed over in every window, so no ride the folder holds can meet
 * it). The level and the rider are the record's own ride's (the rider as the maker finds its rides: ice-half-still.mjs,
 * judgedRide) and the window the record's own, each by its word in a judged file's name (tools/lib/judged-ride.mjs,
 * replayName: level, rider, seed, window); the seed is read out of each ride itself. Where the folder holds none it
 * is Infinity, and red. To undo: SHOW.seed again at the one line that asks this.
 */
const NAMED = /^(.+)-([^-]+)-seed-\d+-([a-z-]+)\.json$/;
const lowestJudgedSeed = (ride: string, shape: string): number => {
  const of = NAMED.exec(ride.replace(/^judged\//, ''));
  const word = shape.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  const held = readdirSync(resolve('judged')).filter((f) => { const m = NAMED.exec(f); return m !== null && of !== null && m[1] === of[1] && m[2] === of[2] && m[3] === word; });
  return Math.min(...held.map((f) => (JSON.parse(readFileSync(resolve('judged', f), 'utf8')) as { seed: number }).seed));
};

describe('a pack of the level half frozen, beside the same pack free (O1216, BUILD-53 6 (d), BUILD-56 2)', () => {
  it('the record is of a tree with no uncommitted file, and nothing it stands on has changed since', () => {
    const m = read();
    expect(m.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(Object.keys(m.sources).sort()).toEqual(['src/world/bodies/ice.ts', 'src/world/bodies/regular.ts']);
    for (const [file, sha] of Object.entries(m.sources)) expect(createHash('sha256').update(readFileSync(resolve(file))).digest('hex'), file).toBe(sha);
  });

  it('the sheet it names is there, a JPEG under the limit, named for its main, and the faults of a fresh eye lie beside it', () => {
    const m = read();
    expect(m.sheet).toMatch(/^Dusk Knight - Ice of a Freeze, a pack of the level half frozen .*, main [0-9a-f]{8} - \d+x\d+\.jpg$/);
    const path = resolve('assets-src/body-ice/proof', m.sheet);
    expect(existsSync(path)).toBe(true);
    expect(statSync(path).size).toBeLessThanOrEqual(LIMIT);
    const faults = readFileSync(resolve('assets-src/body-ice/half-faults.txt'), 'utf8');
    expect(faults).toContain('WHAT A FRESH EYE WOULD FAULT');
    expect(faults).toContain('NOT LOOKED AT');
  });

  it('the freeze is said to be the page\'s stand-in, and the rules hold no body on either tick', () => {
    const m = read();
    expect(m.freeze).toContain('A STAND-IN OF THE PAGE');
    for (const w of WINDOWS) for (const c of Object.values(m.windows[w]!.cases)) expect(c.heldByTheRules, `${w}, step ${c.step}`).toBe(0);
  });

  it('in both windows twice the held of the living bodies in view stand no further from the bodies in view than twice their square root, at the fullest view and over the mark', () => {
    const m = read();
    expect(Object.keys(m.windows).sort()).toEqual([...WINDOWS].sort());
    for (const w of WINDOWS) {
      const win = m.windows[w]!;
      // the record is of the house's own two windows, and of the lowest seed the judged folder holds for its ride's
      // level and rider in that window (pr412 (3), lowestJudgedSeed above): their names alone hold neither
      expect([win.width, win.height], w).toEqual([SHOW.windows[w]!.width, SHOW.windows[w]!.height]);
      expect(win.seed, w).toBe(lowestJudgedSeed(win.ride, w));
      expect(Object.keys(win.cases).sort()).toEqual(['full', 'mark']);
      for (const c of Object.values(win.cases)) {
        // TURNED BY THE LEAD'S pr466 (2), Dec 16, 2026, 9:41 AM MT. The listed words ask the half of the PACK (BUILD-53
        // 6 (d)), and the stand-in gives it: every second living body of the whole level (dev.ts, halfOf), those outside
        // the view among them. THIS LINE ASKS ONE THING: twice the held in view stand no more than twice the square
        // root of the bodies in view from the bodies in view. It does not ask that the held are the half of the pack,
        // nor that the view's share of them is a fair draw; a fair draw would keep it about nineteen times in twenty
        // (the lead's pr479 (5) and (8), Dec 16, 2026, 11:26 AM MT: a red here is a stop and one line to the lead, the
        // bar is not widened). Red where the view shows the held or the free by far the more. It was "no more than
        // 1", which no listed line names.
        expect(Math.abs(2 * c.heldInView - c.inView), `${w}, step ${c.step}`).toBeLessThanOrEqual(2 * Math.sqrt(c.inView));
        expect(c.pairs).toBeGreaterThan(0);
      }
      expect(win.cases.full.inView).toBeGreaterThanOrEqual(win.cases.mark.inView);
    }
  });

  it('each window has its palest and its darkest place and a place over a mark, each a held body with a free one of its part beside it', () => {
    const m = read();
    for (const w of WINDOWS) {
      const p = m.windows[w]!.places;
      expect(Object.keys(p).sort()).toEqual(['darkest', 'mark', 'palest']);
      expect(p.palest.floorLuminance).toBeGreaterThan(p.darkest.floorLuminance);
      expect(p.palest.held.id).not.toBe(p.darkest.held.id);
      for (const [which, at] of Object.entries(p)) {
        expect(at.held.part, `${w}, ${which}`).toBe(at.free.part);
        expect(at.held.id).not.toBe(at.free.id);
        expect(at.apartL).toBeLessThanOrEqual(m.nearL);
        expect(at.heldInCut).toBeGreaterThan(0);
        expect(at.heldInCut).toBeLessThan(at.bodiesInCut);
        // the hold is seen on the held body: its square changes, and it stands bluer than itself free
        expect(at.heldBody.changedShare).toBeGreaterThan(0);
        expect(at.heldBody.blueLessRedHeld).toBeGreaterThan(at.heldBody.blueLessRedFree);
      }
    }
  });

  it('a mark lies under the pack, some of it is seen between the bodies of the free pack, and what is still seen half held is counted', () => {
    const m = read();
    for (const w of WINDOWS) {
      const c = m.windows[w]!.cases.mark;
      expect(c.under!.livingBodiesInside, w).toBeGreaterThan(0);
      const k = c.marks!;
      expect(k.markPx).toBeGreaterThan(0);
      expect(k.seenInTheFreePack).toBeGreaterThan(0);
      expect(k.seenInTheFreePack).toBeLessThanOrEqual(k.markPx);
      expect(k.stillSeenHalfHeld).toBeLessThanOrEqual(k.seenInTheFreePack);
      expect(k.keptShare).toBeCloseTo(k.stillSeenHalfHeld / k.seenInTheFreePack, 3);
    }
  });
});
