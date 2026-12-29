import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { graftSeam } from '../../../src/world/marks/graft-seam';
import { boxHole, holedSink } from '../../../src/world/marks/hole';
import { NEUTRAL, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps Sentinel bark inside the ridden root steps, leaving cuts and hoof arrows alone', () => {
  const key = 'field-la2/enemy_la2_hollow_sentinel';
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!, cut = { ...pack, frames: { [key]: frame } };
  const seam = item('warning', { look: 'seam', x: -.8, y: 0, x2: .8, y2: 0, value: 1, state: 'crossed',
    from: { x: 4, y: 4 }, since: 0, until: 30,
    roots: [[{ x: 0, y: 0 }, { x: 0, y: -.45 }, { x: .3, y: -.75 }, { x: .31, y: -.76 }]] });
  const draw = (row = seam, hole = false) => {
    const { sink, parts } = recorder(.01, 15);
    const grain: number[][] = [];
    const view: PictureSink = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([286, 302]);
        expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([192, 230]);
        const step = parts.at(-1)!;
        expect(step).toMatchObject({ shape: 'box', x, y, colour: NEUTRAL.inner });
        expect(y1 - y0).toBeCloseTo(step.sx);
        expect(x1 - x0).toBeCloseTo(step.sy);
        expect(rot + Math.PI / 2).toBeCloseTo(step.rot);
        expect(alpha).toBeGreaterThan(0);
        grain.push([x, y, rot]);
      },
    };
    graftSeam(row, hole ? holedSink(view, boxHole(-.1, -.3, .1, -.2)!, .001) : view);
    return { parts, grain };
  };
  const original = draw(), clipped = draw(seam, true);
  expect(original.parts.some(p => p.shape === 'tri')).toBe(true);
  hold(cut);
  try {
    expect(draw({ ...seam, roots: undefined }).grain).toEqual([]);
    const painted = draw();
    expect(painted.parts).toEqual(original.parts);
    expect(painted.grain).toHaveLength(2);
    expect(draw({ ...seam, flags: REDUCE_MOTION_BIT }).grain).toEqual(painted.grain);
    const broken = draw(seam, true);
    expect(broken.parts).toEqual(clipped.parts);
    expect(broken.grain).toEqual(painted.grain.slice(1));
  } finally { drop(cut); }
  expect(draw()).toEqual(original);
});
