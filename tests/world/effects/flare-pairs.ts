// WHAT THE TESTS OF THE PAINTERS SHARE OF THE RULE OF src/world/effects/flare.ts (Dec 11, 2026; the lead's ruling of
// 1:12 PM MT: the weapons' added light at a share of itself with Flashing on, the paint under it raised). A weapon's
// piece is laid as paint and then as light, the same frame at the same place. With Flashing on the light is laid at
// FLARE.share of itself and the paint raised by what the light gave up, held at 1; under `reduced` and `off` the
// light is not laid and the paint stays at its strength. No test file: it holds no clause of its own
// (tests/world/effects/flare-share.test.ts holds the rule of every line).
import { expect } from 'vitest';
import { FLARE, paintUnder } from '../../../src/world/effects/flare';

/** What a test's sink keeps of a picture laid, as far as this file reads it. */
export type LaidPicture = { frame: string; x: number; y: number; alpha: number; add: boolean };

/** The light laid over the paint at `i`: the next picture, added, of the same frame at the same place; none where the paint stands alone. */
export function lightOver<T extends LaidPicture>(pics: readonly T[], i: number): T | null {
  const p = pics[i], l = pics[i + 1];
  return p && l && !p.add && l.add && l.frame === p.frame && l.x === p.x && l.y === p.y ? l : null;
}

/** The whole strength of a light laid with Flashing on: it is laid at FLARE.share of it. */
export const wholeLight = (laid: number): number => laid / FLARE.share;

/** The strength of a paint of `body` under a light of `glow` (the two whole strengths), with Flashing on. */
export const raised = (body: number, glow: number): number => paintUnder(body, glow, FLARE.share);

/**
 * THE PAINT STAYS: what is laid over with Flashing on (`on`: all its pictures, in the order laid) is what is laid
 * where the light is not laid (`alone`: under `reduced` or `off`), call for call, in everything but its strength;
 * a paint with its own light over it is raised from its strength alone by what that light gave up, held at 1, and
 * a paint with no light over it is as strong as alone. `aloneOver`: by how much a line's paint is laid stronger
 * where it stands alone (the Static Charge's sparks; 1 for every other).
 */
export function expectPaintStays<T extends LaidPicture>(on: readonly T[], alone: readonly T[], what = '', digits = 9, aloneOver = 1): void {
  const paint = on.map((p, i) => ({ p, light: lightOver(on, i) })).filter((x) => !x.p.add);
  const stays = alone.filter((p) => !p.add);
  expect(stays.length, what).toBe(paint.length);
  paint.forEach(({ p, light }, i) => {
    const a = stays[i]!;
    expect({ ...p, alpha: 0 }, `${what}, paint ${i}`).toEqual({ ...a, alpha: 0 });
    const want = light ? paintUnder(a.alpha / aloneOver, wholeLight(light.alpha), FLARE.share) : a.alpha;
    expect(p.alpha, `${what}, paint ${i} (${p.frame})`).toBeCloseTo(want, digits);
  });
}
