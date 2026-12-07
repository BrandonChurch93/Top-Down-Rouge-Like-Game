// THE HIT'S COLOUR, A SHEET AND NOTHING WIRED (the lead's ruling of Dec 6, 2026, 8:33 PM MT: game-plan/GAME-PLAN-settings.md
// l.96 says with Flashing on "0.05 s local warm-white hit pulse"; the shape laid today is plain white: "A SHEET FIRST,
// nothing wired: the hit pulse on a regular, an elite and a giant, plain white as today beside two or three warm whites
// that the palette of the game already holds (name each by its key and its value), on the palest and the darkest floor of
// land 1, computer and upright phone, at true size and 300 percent, with the share of near white measured for each").
// The measure is a browser's (src/world/bodies/dev/warm-hit-still.mjs, assets-src/body-common/warm-hit-proof.py), kept in
// assets-src/body-common/proof/warm-hit.json. This file holds what the sheets say of it: that each colour shown is the
// game's own by its name, that the capped pulse and the veil of reduced are one lay, and the order of the figures.
// It holds NO colour of the game to the hit: the game lays plain until the lead rules (boss-hit-cap.test.ts, frozen.test.ts).
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEAD_FUSE } from '../../../src/world/effects/deadfuse';
import { edgeAndShadow, reducedHitTint, veteranRing } from '../../../src/world/bodies/plan';

type Cell = { nearWhitePct: number; meanL: number; meanB: number; hitLays?: number; fromNoHitPx?: { differ: number; seen: number }; fromPlainPx?: { differ: number; seen: number } };
type Floor = { floorMeanL: number; none: Cell; on: Record<string, Cell>; reduced: Record<string, Cell> };
const PROOF = 'assets-src/body-common/proof';
const M = JSON.parse(readFileSync(resolve(PROOF, 'warm-hit.json'), 'utf8')) as {
  tree: string; colours: { name: string; rgb: number; key: string }[]; capped: { rgb: number; alpha: number; ticks: number };
  windows: Record<string, Record<string, { look: string; form: string; bodyPx: number; floors: Record<string, Floor> }>>;
  sheets: { window: string; word: string; floor: string; file: string; bytes: number }[];
};
/** The lead's rule of Dec 3, 2026, 1:03 AM MT for a proof sheet: at most 3 MB a file. A number of the kit, not of the game. */
const SHEET_LIMIT = 3_000_000;
const WARM = ['deadFuse', 'ringLight', 'edgeIvory'];
const cells = (): { at: string; f: Floor }[] => Object.entries(M.windows).flatMap(([w, bodies]) => Object.entries(bodies).flatMap(([b, body]) => Object.entries(body.floors).map(([floor, f]) => ({ at: `${w}, ${b}, ${floor}`, f }))));

describe('THE HIT\'S COLOUR: THE SHEET\'S MEASURE (assets-src/body-common/proof/warm-hit.json), NOTHING WIRED', () => {
  it('the stills are of a tree with no uncommitted file, of the computer and the upright phone, a regular, an elite and a giant, the palest and the darkest floor', () => {
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(Object.keys(M.windows)).toEqual(['wide', 'phoneUpright']);
    for (const bodies of Object.values(M.windows)) {
      expect(Object.values(bodies).map((b) => b.form)).toEqual(['regular', 'elite', 'giant']);
      for (const b of Object.values(bodies)) { expect(Object.keys(b.floors)).toEqual(['palest', 'darkest']); expect(b.bodyPx).toBeGreaterThan(0); }
    }
  });

  it('each colour shown is the game\'s own by its name: plain the hit\'s own, the three warm whites the dead fuse\'s, the veteran ring\'s light and the edge\'s ivory', () => {
    expect(M.colours.map((c) => c.name)).toEqual(['plain', ...WARM]);
    const rgb = Object.fromEntries(M.colours.map((c) => [c.name, c.rgb]));
    expect(rgb['plain']).toBe(reducedHitTint().rgb);
    expect(rgb['deadFuse']).toBe(DEAD_FUSE.warmWhite);
    expect(rgb['ringLight']).toBe(veteranRing().lightRgb);
    expect(rgb['edgeIvory']).toBe(edgeAndShadow().ivoryRgb);
    // four colours, no two the same
    expect(new Set(M.colours.map((c) => c.rgb)).size).toBe(M.colours.length);
  });

  it('the capped pulse of a boss and the veil of reduced are one lay: the record holds plan.ts\'s reducedHitTint as it is', () => {
    const tint = reducedHitTint();
    expect(M.capped.rgb).toBe(tint.rgb);
    expect(M.capped.alpha).toBe(tint.alpha);
  });

  it('with Flashing on plain is the palest and holds the most near white, and the warm whites follow in their order; every one laid a shape and differs from no hit', () => {
    for (const { at, f } of cells()) {
      const order = ['plain', ...WARM].map((c) => f.on[c]!);
      order.forEach((c, n) => {
        expect(c.hitLays, at).toBeGreaterThan(0);
        expect(c.fromNoHitPx!.seen, at).toBeGreaterThan(0);
        expect(c.meanL, at).toBeGreaterThan(f.none.meanL);
        if (n > 0) { expect(c.meanL, at).toBeLessThan(order[n - 1]!.meanL); expect(c.nearWhitePct, at).toBeLessThan(order[0]!.nearWhitePct); expect(c.fromPlainPx!.seen, at).toBeGreaterThan(0); }
      });
      // the warmest of them by the yellow of CIE L*a*b* is the dead fuse's, the greyest the edge's ivory
      expect(f.on['deadFuse']!.meanB, at).toBeGreaterThan(f.on['ringLight']!.meanB);
      expect(f.on['ringLight']!.meanB, at).toBeGreaterThan(f.on['edgeIvory']!.meanB);
    }
  });

  it('under reduced (the capped pulse) every colour is a veil between no hit and on, and no warm white is told from plain by a pixel the measure calls seen', () => {
    for (const { at, f } of cells()) {
      for (const c of ['plain', ...WARM]) {
        expect(f.reduced[c]!.hitLays, at).toBeGreaterThan(0);
        expect(f.reduced[c]!.meanL, `${at}, ${c}`).toBeGreaterThan(f.none.meanL);
        expect(f.reduced[c]!.meanL, `${at}, ${c}`).toBeLessThan(f.on[c]!.meanL);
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
