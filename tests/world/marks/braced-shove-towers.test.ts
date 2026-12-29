import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { bracedShove } from '../../../src/world/marks/braced-shove';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it.each([
  ['LA5', 'icebound_huskarl', [[136,38,189,54], [123,54,189,138]]],
  ['LA6', 'obsidian_knight', [[121,34,168,142]]],
  ['LA8', 'marble_praetor', [[94,68,132,143]]],
] as const)('keeps the %s shield on its four locked poses in either facing', (land, body, crops) => {
  const id = land.toLowerCase();
  const pack: PackJson = JSON.parse(readFileSync('public/assets/'+id+'/pack.json', 'utf8'));
  const key = 'field-'+id+'/enemy_'+id+'_'+body+'_strike';
  const frame = pack.frames[key]!;
  const art = { ...pack, frames: { [key]: frame } };
  const hit = item('hazard', { card: 'Braced Shove, elite Heavy Shieldbearer', contactLand: land,
    liveAt: 10, endAt: 18, form: 'live' });
  const fan = { kind: 'wedge' as const, x: 0, y: 0, r: 1, hole: 0, dir: 0, half: Math.PI/4 };
  function draw(now: number, flags = 0, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const out = Object.assign(sink, { part: vi.fn() });
    bracedShove({ ...hit, flags }, fan, wall ? cutSink(out, lessOf([[-1,0,-.74]]), .001) : out);
    return { parts, faces: out.part.mock.calls };
  }
  const cold = draw(14);
  expect(cold.faces).toHaveLength(0);
  expect(cold.parts.length).toBeGreaterThan(6);
  hold(art);
  try {
    expect(draw(18).faces).toHaveLength(0);
    const cut = draw(14, 0, true);
    expect(cut.faces).toHaveLength(0);
    expect(cut.parts.length).toBeGreaterThan(0);
    for (const dir of [.3, .3 + Math.PI]) {
      fan.dir = dir;
      const poses = [10,12,14,16].map(now => {
        const { parts, faces } = draw(now);
        expect(faces).toHaveLength(crops.length);
        faces.forEach(([name,x,y,w,h,a,,,ax,ay,,l,t,r,b], i) => {
          expect(name).toBe(key);
          expect([x,y,a]).toEqual([parts[0]!.x,parts[0]!.y,parts[0]!.rot]);
          expect(Math.sign(h)).toBe(Math.sign(Math.cos(dir)));
          const X = (u: number) => Math.round(frame.w*(ax+(u-x)/w));
          const Y = (v: number) => Math.round(frame.h*(ay+(v-y)/h));
          expect([X(l), Math.min(Y(t),Y(b)), X(r), Math.max(Y(t),Y(b))]).toEqual(crops[i]);
          for (const u of [l-x,r-x]) for (const v of [t-y,b-y])
            expect(outside(fan,x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a))).toBeLessThan(1e-7);
        });
        return faces;
      });
      expect(new Set(poses.map(p => p[0]![5])).size).toBe(4);
      expect(draw(10, REDUCE_MOTION_BIT).faces).toEqual(poses[2]);
    }
  } finally { drop(art); }
});
