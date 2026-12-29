import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { callLA3 } from '../../../src/world/marks/call-la3';
import { eliteCall } from '../../../src/world/marks/elite-calls';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT, SPOT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { tellOf } from '../../sim/enemies/elites/looks';
import { inPart, item, recorder } from './raster';

it('turns Mire water only in the neutral tell, holding both eddies under Reduce Motion', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const keys = ['floor-la3/pool_1', 'floor-la3/pool_2'];
  const sheet = { ...pack, frames: Object.fromEntries(keys.map(k => [k, pack.frames[k]!])) };
  const spot = item('hazard', { form: 'tell', mark: 'spot', size: 1, card: 'Drowned Toll, Coven Mire-Witch' });
  function draw(t: number, flags = 0, form = 'tell') {
    const { sink } = recorder();
    const pools: string[] = [], turns: number[] = [];
    sink.picture = (key, x, y, w, h, rot) => {
      pools.push(key);
      turns.push(rot);
      const c = Math.cos(rot), s = Math.sin(rot);
      expect(Math.abs(y*c - x*s)).toBeGreaterThan(h/2);
      for (const u of [-w/2, w/2]) for (const v of [-h/2, h/2]) {
        expect(Math.hypot(x + u*c - v*s, y + u*s + v*c)).toBeLessThan(SPOT.close);
      }
    };
    eliteCall({ ...spot, t, flags, form }, sink);
    return { pools, turns };
  }
  hold(sheet);
  try {
    expect(draw(0).pools).toEqual(keys);
    expect(draw(1).turns).not.toEqual(draw(0).turns);
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(.5));
    expect(draw(1, 0, 'live').pools).toEqual([]);
    const { sink, parts } = recorder();
    eliteCall({ ...spot, t: 0 }, cutSink(sink, lessOf([[1, 0, 0]]), .001));
    expect(parts.some(p => p.colour === 0x846640)).toBe(true);
  } finally { drop(sheet); }
});

it('Drowned Toll mud curls inward without filling the centre or reaching the closing summon rim', () => {
  const spots = tellOf('Drowned Toll, Coven Mire-Witch').marks.filter(h => h.mark?.kind === 'spot');
  expect(spots.length).toBeGreaterThan(0);
  for (const h of spots) {
    if (h.shape.kind !== 'circle') throw new Error('Expected a round summon spot');
    const { x, y, r } = h.shape;
    const draw = (t: number) => {
      const { sink, parts } = recorder();
      callLA3(sink, x, y, r, t);
      expect(parts.some(p => inPart(p, x, y))).toBe(false);
      const reach = Math.max(...parts.map(p => Math.hypot(p.x - x, p.y - y) + Math.max(p.sx, p.sy)));
      expect(reach).toBeLessThan(r * SPOT.close);
      const curl = parts.find(p => p.shape === 'sector');
      if (!curl) throw new Error('Missing mud ripple');
      return { reach, angle: curl.rot };
    };
    const start = draw(0), held = draw(.5), last = draw(1);
    expect(held.reach).toBeLessThan(start.reach);
    expect(last.reach).toBeLessThan(held.reach);
    expect(last.angle).not.toBe(held.angle);
  }
});
