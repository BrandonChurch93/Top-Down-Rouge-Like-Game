// An edge's bands among the fading grounds of a composed file (src/ui/compose.ts `edgeBands`; O1624, the lead's
// order of Dec 5, 2026, 11:40 AM MT: "the fade drawn AS a fade"). Each band of an edge is told to the painter
// as a fade of its own, laid in the band's own box, so the tests that walk every fading ground of the carried
// files (the moved grounds, the rules) meet them: here a band is known for what it is by the file's own fill.
// No number of the game is typed.
import { edgeBands } from '../../../src/ui/compose';
import type { Wash } from '../../../src/ui/compose';
import type { Rect } from '../../../src/ui/window-rule';

/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;

/** Every number of a ground, in its order. */
const numbers = (of: unknown): number[] => typeof of === 'number' ? [of] : of !== null && typeof of === 'object' ? Object.values(of).flatMap(numbers) : [];
const near = (a: unknown, b: unknown): boolean => {
  const [x, y] = [numbers(a), numbers(b)];
  return x.length === y.length && x.every((n, i) => Math.abs(n - y[i]!) < NEAR);
};

/**
 * True where `wash`, in the box `rect`, is a band of the edge one of `fills` says: that fill's fade from a side
 * to nothing, as deep as `rect` is across it, lying on `rect` itself (so a band moved off its box is not one).
 */
export function isEdgeBand(fills: readonly string[], rect: Rect, wash: Wash): boolean {
  for (const fill of fills) {
    // The fill's bands at one px a unit say each side's depth; the window's own scale is what brings it to `rect`.
    const unit = edgeBands(fill, rect, 1);
    if (unit === null) continue;
    for (const band of unit) {
      const across = band.rect.height === rect.height ? [rect.width, band.rect.width] : [rect.height, band.rect.height];
      const scaled = edgeBands(fill, rect, across[0]! / across[1]!) ?? [];
      if (scaled.some((b) => near(b.rect, rect) && near(b.wash, wash))) return true;
    }
  }
  return false;
}
