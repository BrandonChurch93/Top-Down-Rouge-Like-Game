import { expect, it } from 'vitest';
import { courtTell } from '../../../src/world/marks/tell-g8';
import { chevronStep, paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);
const wedge = { kind: 'wedge' as const, x: 3, y: -2, dir: 2.9, half: 55 * Math.PI / 180, hole: 1.65, r: 5.5 };

function draw(strikeBeat: number | undefined, t: number, flags = 0, card = wedge) {
  const { sink, parts } = recorder();
  const used = courtTell(item('hazard', { strikeBeat, t, flags }), card, sink, n, w);
  return { used, parts };
}

it.each([1, 2])('keeps beat %i distinct and inside the locked sector including its surround', beat => {
  const card = { ...wedge, dir: wedge.dir + (beat - 1) * 145 * Math.PI / 180 };
  for (const t of [0, 0.5, 1]) {
    const { used, parts } = draw(beat, t, 0, card);
    expect(used).toBe(true);
    for (const colour of [n.edge, n.palette.bright]) {
      const radii = parts.filter(p => p.colour === colour).map(p => Math.hypot(p.x - card.x, p.y - card.y));
      expect(new Set(radii.map(r => r.toFixed(6))).size).toBe(beat);
      if (beat === 2) expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(w.pale + 2 * w.surround);
    }
    for (const p of parts) {
      expect(p.shape).toBe('box');
      for (const { ax, ay } of sidesOf(p).sides) {
        const x = ax - card.x;
        const y = ay - card.y;
        const a = Math.atan2(y, x) - card.dir;
        expect(Math.cos(a)).toBeGreaterThan(Math.cos(card.half));
        expect(Math.hypot(x, y)).toBeGreaterThan(card.hole);
        expect(Math.hypot(x, y)).toBeLessThan(card.r);
      }
    }
  }
});

it('steps both crescents together under reduced motion and finishes at the same radius', () => {
  for (const t of [0, 0.35, 0.7, 0.99, 1]) {
    expect(draw(2, t, REDUCE_MOTION_BIT)).toEqual(draw(2, t === 1 ? t : chevronStep(t)));
  }
  expect(draw(2, 0)).not.toEqual(draw(2, 1));
});

it('leaves the standard front untouched without a valid beat or room for the signs', () => {
  const fallback = { used: false, parts: [] };
  for (const beat of [undefined, 0, 1.5, 3]) expect(draw(beat, 0)).toEqual(fallback);
  expect(draw(2, 0, 0, { ...wedge, r: 1.7 })).toEqual(fallback);
  expect(draw(1, 0, 0, { ...wedge, half: 0 })).toEqual(fallback);
});
