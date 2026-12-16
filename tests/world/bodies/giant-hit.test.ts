// THE GIANT AT A HIT, BEFORE AND AFTER THE WIRING OF ADDENDUM 047 (the lead's order of Dec 6, 2026, 11:13 PM MT: "does a
// giant take the capped pulse (my ruling of 9:13 PM, your sha of 10:36 PM) in the settings colour, with his painters
// under your plan? One still of the Giant Boar Raider at a hit, 300 percent, before and after"). The measure is a
// browser's (src/world/bodies/dev/warm-hit-still.mjs, assets-src/body-common/giant-hit-proof.py), kept in
// assets-src/body-common/proof/giant-hit.json. This file holds what the sheet says of it: that the colour laid is the
// setting's, that the giant under Flashing on is the giant under reduced to the pixel (the cap), and that the still of
// before and the still of after are two pictures no pixel of which an eye tells apart. No number of the game is typed.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../../src/data/index';
import { reducedHitTint } from '../../../src/world/bodies/plan';

type Facts = { blownPct: number; meanL: number; meanB: number };
type Floor = { none: Facts; before: Facts; after: Facts; beforeFromAfterPx: { differ: number; seen: number; mostOf255: number }; onFromReducedPx: { differ: number; seen: number }; hitLaysAfter: number };
const PROOF = 'assets-src/body-common/proof';
const M = JSON.parse(readFileSync(resolve(PROOF, 'giant-hit.json'), 'utf8')) as {
  tree: string; colours: Record<string, string>; capped: { rgb: number; alpha: number; ticks: number }; blownFromL: number; seenOver: number; bodyPx: number;
  floors: Record<string, Floor>; sheet: { file: string; bytes: number };
};
/** The proof sheets' limit in bytes, read by its name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB", the lead's rule), as ring-zoom.test.ts reads it. A number of the kit, not of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const SHEET_LIMIT = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
const PULSE = settingWord('HitFlash_rgb');

describe('THE GIANT AT A HIT, BEFORE AND AFTER THE WIRING: THE SHEET\'S MEASURE (assets-src/body-common/proof/giant-hit.json)', () => {
  it('the stills are of a tree with no uncommitted file, and the colour laid is the setting HitFlash_rgb at the plan\'s capped share and ticks', () => {
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M.colours.pulse!.toUpperCase()).toBe(PULSE.toUpperCase());
    expect(M.colours.plain).not.toBe(M.colours.pulse);
    const tint = reducedHitTint();
    expect(M.capped).toEqual({ rgb: parseInt(PULSE.slice(1), 16), alpha: tint.alpha, ticks: tint.ticks });
  });

  it('on each floor the giant with Flashing on is the giant under reduced to the pixel: the capped pulse, never the whole shape', () => {
    expect(Object.keys(M.floors).length).toBeGreaterThan(1);
    for (const [floor, f] of Object.entries(M.floors)) {
      expect(f.onFromReducedPx.differ, floor).toBe(0);
      expect(f.hitLaysAfter, floor).toBeGreaterThan(0);
      // lifted toward the light, and not blown out
      expect(f.after.meanL, floor).toBeGreaterThan(f.none.meanL);
      expect(f.after.blownPct, floor).toBeLessThan(1);
    }
  });

  it('before and after are two pictures, the one of after the warmer, and no pixel of the two is told apart by an eye', () => {
    for (const [floor, f] of Object.entries(M.floors)) {
      expect(f.beforeFromAfterPx.differ, floor).toBeGreaterThan(M.bodyPx / 2);
      expect(f.beforeFromAfterPx.seen, floor).toBe(0);
      expect(f.beforeFromAfterPx.mostOf255, floor).toBeLessThanOrEqual(M.seenOver);
      expect(f.after.meanB, floor).toBeGreaterThan(f.before.meanB);
    }
  });

  it('the sheet is there, a JPEG under the limit, its name saying the size', () => {
    const at = resolve(PROOF, M.sheet.file);
    expect(existsSync(at)).toBe(true);
    expect(statSync(at).size).toBe(M.sheet.bytes);
    expect(M.sheet.bytes).toBeLessThanOrEqual(SHEET_LIMIT);
    expect(M.sheet.file).toMatch(/ - \d+x\d+\.jpg$/);
  });
});
