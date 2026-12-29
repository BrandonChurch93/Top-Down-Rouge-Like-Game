import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it('gathers five LA7 curls inside the real Raise tell without painting either birth spot', () => {
  const bed = makeBed(undefined, undefined, 'LA7.5');
  const { x, y } = bed.state.rider.pos;
  bed.put(bodyId(bed.data, 'LA7', 'Ring-Weaver'), 'regular', { x: x+4, y });
  for (let i = 0; i < 600 && !bed.state.hazards.length; ++i) bed.step();
  const rows = new SceneModel().list(bed.state, .5);
  const spots = rows.filter(row => row.mark === 'spot');
  expect(spots).toHaveLength(2);
  const disk = rows.find(row => row.card === 'Fairy-ring Raise, LA7 Ring-Weaver' && row.kind === 'hazard')!;
  const key = 'walls-la7/corner_lr_foot';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const draw = (t: number, flags = 0, row = disk, wall = false) => {
    const { sink, parts } = recorder(.02);
    const tips = new Set<string>();
    const paint: PictureSink = { ...sink,
      part(name, px, py, _w, _h, _a, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        const pad = Math.hypot(Math.max(px-x0,x1-px),Math.max(py-y0,y1-py));
        expect(Math.hypot(px-disk.x,py-disk.y)+pad).toBeLessThan(.4*disk.size);
        for (const spot of spots) expect(Math.hypot(px-spot.x,py-spot.y)-pad).toBeGreaterThan(spot.size);
        if (wall) expect(px+pad).toBeLessThan(disk.x);
        tips.add(px+':'+py);
      },
    };
    hazard({ ...row, t, flags }, wall ? cutSink(paint, keepOf([[1,0,disk.x]]), .001) : paint);
    return { tips, parts: parts.filter(p => p.colour !== 0xa8efd8), bare: parts.filter(p => p.colour === 0xa8efd8) };
  };
  const fallback = draw(0);
  expect(fallback.bare).toHaveLength(5);
  hold(pack);
  try {
    const start = draw(0);
    expect(start.tips.size).toBe(5);
    expect(start.bare).toHaveLength(0);
    expect(start.parts).toEqual(fallback.parts);
    expect(draw(.9).tips).not.toEqual(start.tips);
    expect(draw(.9, REDUCE_MOTION_BIT).tips).toEqual(draw(0, REDUCE_MOTION_BIT).tips);
    for (const spot of spots) expect(draw(.5,0,spot).tips.size).toBe(0);
    expect(draw(.5,0,{ ...disk, form: 'live' }).tips.size).toBe(0);
    const clipped = draw(0,0,disk,true);
    expect(clipped.tips.size).toBeGreaterThan(0);
    expect(clipped.tips.size).toBeLessThan(5);
  } finally { drop(pack); }
});
