// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 11 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts, of those both bosses of the first land run, that a change
// stood on through the lists, held here by a scene that turns red with that change (MEASURED, see the
// record). Tests alone; no line of src.
//
// THE INNER EDGE OF THE WARCRY'S BAND (game-plan/ENEMIES-bosses.md l.630, card G1: "Strike, 0.5 s: the band
// grows to 2.5 L. Hit"; l.157: "Travelling bands are 0.6 L thick unless the card says otherwise, and hurt
// only where they are at that moment"; src/sim/boss/index.ts, `warcryShape`: the ring's inner edge is its
// outer edge less the band). The sweep's change laid the inner edge OUTSIDE the outer one (`outer - w.bandL`
// to `+`): a ring whose inner edge lies beyond its outer edge holds no point at all, so the cry hurt nobody
// for the whole of its strike. The older scene asks that the band is no thicker than the plan's, and a band
// of less than no thickness is not thicker; it asks the outer edge alone by its place. The scenes here: on
// every tick of the strike the inner edge is the outer edge less the plan's band, never under nothing and
// never beyond the outer edge; a point in the middle of the band lies in the shape that hurts; and the
// giant's own middle lies in it no longer once the band has left it.
//
// No number of the game is typed: the band, the radius and the range are read by name.
import { describe, expect, it, vi } from 'vitest';
import { bossBody, bossFixture, enter, hazard, hookMeasure, inside, planNumber, rideRound, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through one loop, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The giant in the ring with the rider standing inside the Hook's range (as tests/sim/boss/giant.test.ts has him). */
function giantInRange(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

type Ring = { kind: 'ring'; x: number; y: number; rInner: number; rOuter: number };

/** The ring of the cry on every tick of its strike, with the giant's place on that tick. */
function strikeRings(f: BossFixture): { ring: Ring; boss: { x: number; y: number } }[] {
  untilPhase(f, 'strike', 'warcry');
  const h = hazard(f);
  const seen: { ring: Ring; boss: { x: number; y: number } }[] = [];
  while (h.phase === 'live') {
    expect(h.shape.kind).toBe('ring');
    const b = bossBody(f).pos;
    seen.push({ ring: { ...(h.shape as Ring) }, boss: { x: b.x, y: b.y } });
    tick(f);
  }
  return seen;
}

describe("the Warcry's band has its inner edge behind its outer edge (ENEMIES-bosses.md l.630, l.157; sweep 11 of O3041)", () => {
  it('on every tick of the strike the inner edge is the outer edge less the plan\'s band, never under nothing, never beyond the outer edge', () => {
    const f = giantInRange();
    const band = planNumber('shared.band_L');
    const seen = strikeRings(f);
    expect(seen.length).toBeGreaterThan(1);
    for (const { ring } of seen) {
      expect(ring.rInner).toBeCloseTo(Math.max(0, ring.rOuter - band));
      expect(ring.rInner).toBeGreaterThanOrEqual(0);
      expect(ring.rInner).toBeLessThan(ring.rOuter);
    }
    // The band is whole by the strike's end: its full thickness stands behind the outer edge.
    const last = seen[seen.length - 1]!.ring;
    expect(last.rOuter).toBeCloseTo(planNumber('giant.warcry.radius_L'));
    expect(last.rOuter - last.rInner).toBeCloseTo(band);
  });

  it('a point in the middle of the band lies in the shape that hurts, on every tick of the strike', () => {
    const f = giantInRange();
    const seen = strikeRings(f);
    for (const { ring, boss } of seen) {
      const mid = (ring.rInner + ring.rOuter) / 2;
      expect(inside(ring, { x: boss.x + mid, y: boss.y })).toBe(true);
      expect(inside(ring, { x: boss.x, y: boss.y - mid })).toBe(true);
    }
  });

  it('the band travels: once its inner edge has left the giant, the giant\'s own middle is hurt no longer', () => {
    const f = giantInRange();
    const seen = strikeRings(f);
    const left = seen.filter(({ ring }) => ring.rInner > 0);
    expect(left.length).toBeGreaterThan(0);
    for (const { ring, boss } of left) expect(inside(ring, boss)).toBe(false);
  });
});
