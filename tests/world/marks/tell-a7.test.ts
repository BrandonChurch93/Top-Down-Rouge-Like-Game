import { describe, expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { draughtTell } from '../../../src/world/marks/tell-a7';
import { item, recorder } from './raster';

const funnel = {
  kind: 'wedge', x: -1.1, y: 2, r: 8.32, hole: 3.12, dir: 2.9, half: Math.atan2(.75, 5.2),
} as const;
const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);

function draw(t: number, strikeBeat: number, half: number = funnel.half, flags = 0) {
  const { sink, parts } = recorder();
  const row = item('hazard', { card: 'A7', form: 'tell', t, strikeBeat, flags });
  const painted = draughtTell(row, { ...funnel, half }, sink, n, w);
  return { painted, parts };
}

describe('Last Draught', () => {
  it.each([1, 2])('keeps beat %i at the mouth while the tapered fill advances into the throat', beat => {
    const frames = [0, .5, 1].map(t => draw(t, beat));
    const fronts: number[] = [];
    for (const { painted, parts } of frames) {
      expect(painted).toBe(true);
      const core = parts.find(p => p.colour === n.palette.core)!;
      expect(core.alpha).toBe(n.coreStrength);
      expect(core.sx).toBe(frames[0]!.parts[0]!.sx);
      fronts.push(core.sx * core.p1);
      const pale = parts.filter(p => p.colour === n.palette.bright);
      expect(pale).toHaveLength(beat + 1);
      expect(pale.slice(1)).toEqual(frames[0]!.parts.filter(p => p.colour === n.palette.bright).slice(1));
      if (beat === 2) expect(pale[1]!.rot + pale[1]!.p0).toBeLessThan(pale[2]!.rot - pale[2]!.p0);
    }
    expect(fronts[0]! - fronts[1]!).toBeGreaterThan(2);
    expect(fronts[1]! - fronts[2]!).toBeGreaterThan(2);
    expect(fronts[2]!).toBeCloseTo(funnel.hole + w.pale / 2 + w.surround + Math.max(0, w.dark + w.pale - n.outsetL));
  });

  it('fits both notches and surrounds inside a narrow rotated sector without wetting the hub', () => {
    const half = .046;
    for (const t of [0, .3, .95, 1]) {
      const { painted, parts } = draw(t, 2, half);
      expect(painted).toBe(true);
      for (const p of parts) {
        expect([p.shape, p.x, p.y]).toEqual(['sector', funnel.x, funnel.y]);
        expect(p.sx * p.p1).toBeGreaterThanOrEqual(funnel.hole - 1e-10);
        expect(p.sx).toBeLessThanOrEqual(funnel.r);
        expect(p.p0).toBeGreaterThan(0);
        expect(Math.abs(p.rot - funnel.dir) + p.p0).toBeLessThanOrEqual(half + 1e-10);
      }
    }
    expect(draw(.5, 2, .001)).toEqual({ painted: false, parts: [] });
  });

  it('uses the lock frame for an invalid clock and never guesses a beat', () => {
    expect(draw(NaN, 1)).toEqual(draw(0, 1));
    expect(draw(.4, 0)).toEqual({ painted: false, parts: [] });
  });

  it('steps motion but still reaches the same release and holds both order marks', () => {
    const reduced = (t: number) => draw(t, 2, funnel.half, REDUCE_MOTION_BIT);
    expect(reduced(.2)).toEqual(draw(0, 2));
    expect(reduced(.8)).toEqual(draw(.5, 2));
    expect(reduced(.99)).toEqual(draw(.9, 2));
    expect(reduced(1)).toEqual(draw(1, 2));
  });
});
