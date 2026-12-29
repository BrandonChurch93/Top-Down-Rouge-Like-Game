import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { gust } from '../../../src/world/marks/gust';
import { gustLA6 } from '../../../src/world/marks/gust-la6';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { GUST, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

const key = 'field-la6/enemy_la6_magma_imp';
const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
const frame = pack.frames[key]!;
const sheet = { ...pack, frames: { [key]: frame } };

function ash() {
  const { sink, parts } = recorder();
  const paint: PictureSink = { ...sink, part(name, x, y, w, h, rot, tint, alpha, ax, ay, add, l, t, r, b) {
    expect(name).toBe(key);
    expect(add).toBe(false);
    const crop = [frame.w * (ax! + (l - x) / w), frame.h * (ay! + (t - y) / h),
      frame.w * (ax! + (r - x) / w), frame.h * (ay! + (b - y) / h)];
    const expected = parts.length % 4 === 0 ? [26, 0, 78, 30] : [54, 14, 88, 34];
    expect(crop).toEqual(expected.map(n => expect.closeTo(n, 6)));
    sink.add('box', x, y, r - l, b - t, rot, tint, alpha);
  } };
  return { paint, parts };
}

it('fits both plume crops and seeded scale inside the moving puff and fades them together', () => {
  hold(sheet);
  try {
    for (const span of GUST.puffL) for (const seed of [0, 1, 2, 3]) {
      const angle = .7 + seed * 1.5;
      const draw = (alpha: number) => {
        const { paint, parts } = ash();
        gustLA6(paint, -2, 3, angle, span, alpha, seed);
        return parts;
      };
      const full = draw(1);
      expect(full.map(p => p.colour)).toEqual([0xffffff, 0xffffff, 0xefe5dc, seed & 6 ? 0xf4ede3 : 0xf6c18c]);
      expect(draw(.25)).toEqual(full.map(p => ({ ...p, alpha: p.alpha / 4 })));
      expect(draw(0)).toEqual([]);
      for (const p of full) for (const { x, y } of outline(p)) {
        expect(Math.hypot(x + 2, y - 3)).toBeLessThan(span / 2);
        const across = (y - 3) * Math.cos(angle) - (x + 2) * Math.sin(angle);
        expect(Math.abs(across)).toBeLessThan(span * GUST.broadOf[0] / 2);
      }
    }
  } finally { drop(sheet); }
});

it('follows the caller even in Reduce Motion and leaves intersecting ash to the wall cutter', () => {
  function tell(t: number) {
    const { paint, parts } = ash();
    gust(item('warning', { gustLand: 'LA6', form: 'tell', t, flags: REDUCE_MOTION_BIT }), paint);
    return parts.map(({ x, y, rot, alpha }) => ({ x, y, rot, alpha }));
  }
  function wall() {
    const { paint, parts } = ash();
    gustLA6(cutSink(paint, lessOf([[1, 0, 0]]), .001), .06, 0, 0, .3, 1, 1);
    return parts;
  }
  const start = tell(0), later = tell(.5), clipped = wall();
  expect(start).not.toEqual(later);
  expect(clipped.length).toBeGreaterThan(0);
  hold(sheet);
  try {
    expect(tell(0)).toEqual(start);
    expect(tell(.5)).toEqual(later);
    expect(wall()).toEqual(clipped);
  } finally { drop(sheet); }
});
