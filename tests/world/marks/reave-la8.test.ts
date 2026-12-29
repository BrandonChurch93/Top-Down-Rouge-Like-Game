import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { reave } from '../../../src/world/marks/reave';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('keeps Highdawn grit and gold inside the moving Mace Reave impact and clips at cover', () => {
  function subset(group: string, keys: string[]) {
    const pack = JSON.parse(readFileSync('public/assets/' + group + '/pack.json', 'utf8')) as PackJson;
    return { ...pack, frames: Object.fromEntries(keys.map(key => [key, pack.frames[key]!])) };
  }
  const common = subset('common', ['fx-steel/grit', 'fx-steel/dust-2']);
  const dawn = subset('la8', ['floor-la8/leaf']);
  const cone = { kind: 'wedge', x: 0, y: 0, r: 2, dir: 0, half: .82, hole: 0 } as const;
  const n = paintNumbers();
  function paint(now: number, flags = 0, wall = false) {
    const hit = item('hazard', { reaveLand: 'LA8', card: 'W3', form: 'live', flags, liveAt: 30, endAt: 50 });
    const { sink, parts } = recorder(.01, now);
    const pictures: { key: string; x: number; y: number; alpha: number }[] = [];
    sink.picture = (key, x, y, sx, sy, rot, _tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      pictures.push({ key, x, y, alpha });
      const centre = pictures[0]!;
      for (const u of [-sx/2, sx/2]) for (const v of [-sy/2, sy/2]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(outside(cone, px, py)).toBeLessThan(1e-7);
        expect(Math.hypot(px-centre.x, py-centre.y)).toBeLessThan(.19 * cone.r);
      }
    };
    reave(hit, cone, wall ? cutSink(sink, lessOf([[0, 1, 0]]), .001) : sink, n);
    return { pictures, parts };
  }
  expect(paint(40).parts.some(p => p.shape === 'diamond')).toBe(true);
  hold(common);
  hold(dawn);
  try {
    for (let now = 30; now < 50; now++) {
      const { pictures } = paint(now);
      expect(pictures.map(p => p.key)).toEqual(['fx-steel/dust-2', 'fx-steel/grit',
        'floor-la8/leaf', 'floor-la8/leaf', 'floor-la8/leaf']);
    }
    expect(paint(49).pictures[1]!.alpha).toBeLessThan(paint(30).pictures[1]!.alpha);
    expect(paint(30, REDUCE_MOTION_BIT)).toEqual(paint(40));
    expect(paint(50)).toEqual({ pictures: [], parts: [] });
    const clipped = paint(40, 0, true);
    expect(clipped.pictures).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
  } finally { drop(dawn); drop(common); }
});
