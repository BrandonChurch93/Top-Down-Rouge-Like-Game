import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('settles two painted Hob burrs inside R1, retaining the stripe margin and clipping each case separately', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_briar_boggart_strike';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { form: 'live', card: 'R1', spillLand: 'LA7', liveAt: 20, endAt: 60 });
  const patch = { kind: 'round', x: 0, y: 0, r: 1, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 20);
  const hooks: number[][] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    hooks.push([x, y, rot]);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x + u*Math.cos(rot) - v*Math.sin(rot);
      const dy = y + u*Math.sin(rot) + v*Math.cos(rot);
      expect(Math.hypot(dx, dy)).toBeLessThan(.57);
    }
  } };
  hold(cut);
  try {
    spill(attack, patch, draw, 0);
    const landing = hooks.splice(0);
    expect(landing).toHaveLength(8);
    spill(attack, patch, { ...draw, now: 40 }, .5);
    const settled = hooks.splice(0);
    expect(settled).not.toEqual(landing);
    spill({ ...attack, flags: REDUCE_MOTION_BIT }, patch, draw, 0);
    expect(hooks.splice(0)).toEqual(settled);
    parts.length = 0;
    spill(attack, patch, { ...draw, now: 60 }, 1);
    expect(parts).toHaveLength(0);
    spill(attack, patch, cutSink(draw, lessOf([[1, 0, -.21]]), .001), .5);
    expect(hooks).toHaveLength(4);
    expect(hooks.every(([x]) => x! > 0)).toBe(true);
  } finally { drop(cut); }
  parts.length = 0;
  spill(attack, patch, draw, 0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
