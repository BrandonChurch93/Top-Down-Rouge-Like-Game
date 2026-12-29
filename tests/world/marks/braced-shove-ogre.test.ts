import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { bracedShove } from '../../../src/world/marks/braced-shove';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('keeps the painted Ogre shield on its four live plate poses and cuts back to planks at a wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const key = 'body-la1-ogre-knight-elite/strike-3', frame = pack.frames[key]!;
  const art = { ...pack, frames: { [key]: frame } };
  const hit = item('hazard', { card: 'Braced Shove, elite Heavy Shieldbearer', contactLand: 'LA1',
    liveAt: 10, endAt: 18, form: 'live' });
  const fan = { kind: 'wedge' as const, x: 1, y: 2, r: 1.5, hole: 0, dir: 0, half: Math.PI/4 };
  const { sink, parts } = recorder(.01, 14);
  let faces = 0;
  const draw: typeof sink & Pick<PictureSink, 'part'> = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    faces++;
    expect(name).toBe(key);
    expect([x0,x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([132,171]);
    expect([y0,y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual(Math.cos(fan.dir) < 0 ? [110,10] : [10,110]);
    expect([x,y,rot]).toEqual([parts[0]!.x, parts[0]!.y, parts[0]!.rot]);
    for (const u of [x0-x,x1-x]) for (const v of [y0-y,y1-y]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      expect(outside(fan, x+u*c-v*s, y+u*s+v*c)).toBeLessThan(1e-7);
    }
  } };
  bracedShove(hit, fan, draw);
  expect(parts.some(p => p.colour === 0xf0b348)).toBe(true);
  expect(faces).toBe(0);
  hold(art);
  try {
    for (const dir of [.3, .3 + Math.PI]) {
      fan.dir = dir;
      const pose = (now: number, flags = 0) => {
        parts.length = faces = 0;
        bracedShove({ ...hit, flags }, fan, { ...draw, now });
        expect(faces).toBe(1);
        return parts[0]!;
      };
      const poses = [10,12,14,16].map(t => pose(t));
      expect(new Set(poses.map(p => p.rot)).size).toBe(4);
      expect(pose(10, REDUCE_MOTION_BIT)).toEqual(poses[2]);
    }
    fan.dir = 0;
    parts.length = faces = 0;
    bracedShove(hit, fan, { ...draw, now: 18 });
    expect(parts).toHaveLength(0);
    bracedShove(hit, fan, cutSink(draw, lessOf([[-1,0,-2.24]]), .001));
    expect(faces).toBe(0);
    expect(parts.some(p => p.colour === 0xf0b348)).toBe(true);
  } finally { drop(art); }
});
