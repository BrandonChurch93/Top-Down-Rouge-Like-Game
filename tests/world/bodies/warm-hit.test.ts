// THE HIT'S COLOUR, A SHEET AND NOTHING WIRED (the lead's ruling of Dec 6, 2026, 8:33 PM MT: game-plan/GAME-PLAN-settings.md
// l.96 says with Flashing on "0.05 s local warm-white hit pulse"; the shape laid today is plain white: "A SHEET FIRST,
// nothing wired: the hit pulse on a regular, an elite and a giant, plain white as today beside two or three warm whites
// that the palette of the game already holds (name each by its key and its value), on the palest and the darkest floor of
// land 1, computer and upright phone, at true size and 300 percent, with the share of near white measured for each").
// The measure is a browser's (src/world/bodies/dev/warm-hit-still.mjs, assets-src/body-common/warm-hit-proof.py), kept in
// assets-src/body-common/proof/warm-hit.json. This file holds what the sheets say of it: that each colour shown is the
// game's own by its name, that the capped pulse and the veil of reduced are one lay, and the order of the figures.
// It holds NO colour of the game to the hit: the game lays plain until the lead rules (boss-hit-cap.test.ts, frozen.test.ts).
// MADE ANEW WITH THE WIRING (kit/addenda/047-a-hits-pulse-is-warm-white.md; the lead's mails of Dec 6, 2026, 10:42, 10:50 and
// 10:52 PM MT): the game lays the hit's shape in the setting HitFlash_rgb (hit-colour.test.ts holds that). The record's
// column `pulse` is the game's own lay; `plain` is the white of before, by the page's lever. The share of white is measured
// by lightness (blown out: L* at least the record's `blownFromL`), since the count of before reads 0 for a warm white.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../../src/data/index';
import { DEAD_FUSE } from '../../../src/world/effects/deadfuse';
import { edgeAndShadow, hitCapped, reducedHitTint, veteranRing } from '../../../src/world/bodies/plan';

type Cell = { blownPct: number; meanL: number; meanB: number; hitLays?: number; fromNoHitPx?: { differ: number; seen: number }; fromPlainPx?: { differ: number; seen: number } };
type Floor = { floorMeanL: number; none: Cell; on: Record<string, Cell>; reduced: Record<string, Cell>; onFromReducedPx: { differ: number; seen: number } };
const PROOF = 'assets-src/body-common/proof';
const M = JSON.parse(readFileSync(resolve(PROOF, 'warm-hit.json'), 'utf8')) as {
  tree: string; colours: { name: string; rgb: number; key: string }[]; capped: { rgb: number; alpha: number; ticks: number }; deadFuse: number; blownFromL: number;
  windows: Record<string, Record<string, { look: string; form: string; bodyPx: number; floors: Record<string, Floor> }>>;
  sheets: { window: string; word: string; floor: string; file: string; bytes: number }[];
};
/** The proof sheets' limit in bytes, read by its name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB", the lead's rule), as ring-zoom.test.ts reads it. A number of the kit, not of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const SHEET_LIMIT = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
const WARM = ['pulse', 'ringLight', 'edgeIvory'];
/** No tint (the contract's `picture`: 0xffffff for none): the white the painters laid before addendum 047. Not a number of the game. */
const NO_TINT = 0xffffff;
/** The setting of addendum 047, as 0xRRGGBB, read by its name here and not from the painter. */
const PULSE = parseInt(settingWord('HitFlash_rgb').slice(1), 16);
const cells = (): { at: string; form: string; f: Floor }[] => Object.entries(M.windows).flatMap(([w, bodies]) => Object.entries(bodies).flatMap(([b, body]) => Object.entries(body.floors).map(([floor, f]) => ({ at: `${w}, ${b}, ${floor}`, form: body.form, f }))));
/** A body whose own painter caps the pulse with Flashing on (plan.ts, hitCapped): its still under on is its still under reduced. */
const capped = (form: string): boolean => hitCapped(form);

describe('THE HIT\'S COLOUR: THE SHEET\'S MEASURE (assets-src/body-common/proof/warm-hit.json), MADE ANEW WITH THE WIRING OF ADDENDUM 047', () => {
  it('the stills are of a tree with no uncommitted file, of the computer and the upright phone, a regular, an elite and a giant, the palest and the darkest floor', () => {
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(Object.keys(M.windows)).toEqual(['wide', 'phoneUpright']);
    for (const bodies of Object.values(M.windows)) {
      expect(Object.values(bodies).map((b) => b.form)).toEqual(['regular', 'elite', 'giant']);
      for (const b of Object.values(bodies)) { expect(Object.keys(b.floors)).toEqual(['palest', 'darkest']); expect(b.bodyPx).toBeGreaterThan(0); }
    }
  });

  it('each colour shown is read by its name: plain the white of before, pulse the setting HitFlash_rgb that the game lays, the veteran ring\'s light and the edge\'s ivory; the dead fuse\'s own is written beside', () => {
    expect(M.colours.map((c) => c.name)).toEqual(['plain', ...WARM]);
    const rgb = Object.fromEntries(M.colours.map((c) => [c.name, c.rgb]));
    expect(rgb['plain']).toBe(NO_TINT);
    expect(rgb['pulse']).toBe(PULSE);
    expect(rgb['pulse']).toBe(reducedHitTint().rgb);
    expect(M.deadFuse).toBe(DEAD_FUSE.warmWhite);
    expect(rgb['ringLight']).toBe(veteranRing().lightRgb);
    expect(rgb['edgeIvory']).toBe(edgeAndShadow().ivoryRgb);
    // four colours, no two the same
    expect(new Set(M.colours.map((c) => c.rgb)).size).toBe(M.colours.length);
  });

  it('the capped pulse of a boss and the veil of reduced are one lay: the record holds plan.ts\'s reducedHitTint as it is, in the pulse\'s colour', () => {
    const tint = reducedHitTint();
    expect(M.capped.rgb).toBe(tint.rgb);
    expect(M.capped.rgb).toBe(PULSE);
    expect(M.capped.alpha).toBe(tint.alpha);
  });

  it('with Flashing on a regular and an elite stand the whole shape: plain the palest, the pulse next and the other warm whites after it, each blown out over most of the body; a giant stands the capped pulse', () => {
    expect(M.blownFromL).toBeGreaterThan(0);
    for (const { at, form, f } of cells()) {
      const order = ['plain', ...WARM].map((c) => f.on[c]!);
      // the giant's own painter caps the pulse with Flashing on: its still is that of reduced, to the pixel
      expect(f.onFromReducedPx.differ === 0, at).toBe(capped(form));
      order.forEach((c, n) => {
        expect(c.hitLays, at).toBeGreaterThan(0);
        expect(c.fromNoHitPx!.seen, at).toBeGreaterThan(0);
        expect(c.meanL, at).toBeGreaterThan(f.none.meanL);
        if (n > 0) expect(c.meanL, at).toBeLessThan(order[n - 1]!.meanL);
        if (capped(form)) {
          // a veil: the body is not blown out, and no warm white is told from plain by a pixel the measure calls seen
          expect(c.blownPct, at).toBeLessThan(1);
          if (n > 0) expect(c.fromPlainPx!.seen, at).toBe(0);
        } else {
          // the whole shape: more than half of the body's pixels blown out, where no hit blows out under 1 percent
          expect(c.blownPct, at).toBeGreaterThan(50);
          expect(f.none.blownPct, at).toBeLessThan(1);
          if (n > 0) { expect(c.blownPct, at).toBeLessThanOrEqual(order[n - 1]!.blownPct); expect(c.fromPlainPx!.seen, at).toBeGreaterThan(0); }
        }
      });
      // the warmest of them by the yellow of CIE L*a*b* is the pulse, the greyest of the warm whites the edge's ivory
      expect(f.on['pulse']!.meanB, at).toBeGreaterThan(f.on['ringLight']!.meanB);
      expect(f.on['ringLight']!.meanB, at).toBeGreaterThan(f.on['edgeIvory']!.meanB);
    }
  });

  it('under reduced (the capped pulse) every colour is a veil between no hit and on\'s whole shape, blows out under 1 percent of the body, and no warm white is told from plain by a pixel the measure calls seen', () => {
    for (const { at, form, f } of cells()) {
      for (const c of ['plain', ...WARM]) {
        expect(f.reduced[c]!.hitLays, at).toBeGreaterThan(0);
        expect(f.reduced[c]!.meanL, `${at}, ${c}`).toBeGreaterThan(f.none.meanL);
        if (capped(form)) expect(f.reduced[c]!.meanL, `${at}, ${c}`).toBe(f.on[c]!.meanL);
        else expect(f.reduced[c]!.meanL, `${at}, ${c}`).toBeLessThan(f.on[c]!.meanL);
        expect(f.reduced[c]!.blownPct, `${at}, ${c}`).toBeLessThan(1);
      }
      for (const c of WARM) expect(f.reduced[c]!.fromPlainPx!.seen, `${at}, ${c}`).toBe(0);
    }
  });

  it('the sheets are there, one a window, a word of Flashing and a floor, each under the limit of a proof sheet and of the size its name says', () => {
    expect(M.sheets.map((s) => `${s.window} ${s.word} ${s.floor}`)).toEqual(Object.keys(M.windows).flatMap((w) => ['on', 'reduced'].flatMap((word) => ['palest', 'darkest'].map((floor) => `${w} ${word} ${floor}`))));
    for (const s of M.sheets) {
      const path = resolve(PROOF, s.file);
      expect(existsSync(path), s.file).toBe(true);
      expect(statSync(path).size, s.file).toBe(s.bytes);
      expect(s.bytes, s.file).toBeLessThanOrEqual(SHEET_LIMIT);
      expect(s.file).toMatch(/^Dusk Knight - .*, main [0-9a-f]{8} - \d+x\d+\.jpg$/);
    }
  });
});
