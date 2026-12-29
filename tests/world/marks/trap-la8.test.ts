import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('paints Arbiter inlay grains only on the live patch and its own side of a cast', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const star = 'floor-la8/star', leaf = 'floor-la8/leaf';
  const loaded = { ...pack, frames: { [star]: pack.frames[star]!, [leaf]: pack.frames[leaf]! } };
  const patch = { kind: 'round', x: 0, y: 1, r: .8, hole: 0 } as const;
  function paint(now: number, flags = 0, clip = false) {
    const hit = item('hazard', { spillLand: 'LA8', card: 'M3', form: 'live', flags, liveAt: 10, endAt: 70 });
    const { sink, parts } = recorder(.01, now);
    const pictures: { key: string; x: number; y: number; sx: number }[] = [];
    sink.picture = (key, x, y, sx, sy, rot, _tint, _alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      for (const u of [-sx/2, sx/2]) for (const v of [-sy/2, sy/2]) {
        const dx = x - patch.x + u*Math.cos(rot) - v*Math.sin(rot);
        const dy = y - patch.y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(dx, dy)).toBeLessThan(.6 * patch.r);
        if (clip) expect(dx).toBeGreaterThanOrEqual(0);
      }
      pictures.push({ key, x, y, sx });
    };
    spill(hit, patch, clip ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink, (now - 10) / 60);
    return { pictures, parts };
  }
  const absent = paint(10);
  expect(absent.pictures).toHaveLength(0);
  expect(absent.parts.length).toBeGreaterThan(0);
  hold(loaded);
  try {
    const start = paint(10), middle = paint(40);
    expect(start.pictures.filter(p => p.key === star)).toHaveLength(3);
    expect(start.pictures.filter(p => p.key === leaf)).toHaveLength(2);
    expect(start.pictures).not.toEqual(middle.pictures);
    expect(paint(10, REDUCE_MOTION_BIT)).toEqual(middle);
    expect(paint(40, 0, true).pictures.filter(p => p.key === leaf)).toHaveLength(1);
    expect(paint(70)).toEqual({ pictures: [], parts: [] });
  } finally { drop(loaded); }
});
