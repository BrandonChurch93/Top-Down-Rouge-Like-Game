import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder, sidesOf } from './raster';

it('sprays five painted splinters inside the Jarl’s live Frost-Wake cone and clips at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const a = 'body-ice/pane-1', b = 'body-ice/pane-2';
  const cut = { ...pack, frames: { [a]: pack.frames[a]!, [b]: pack.frames[b]! } };
  const cone = { kind: 'wedge', x: 0, y: 0, hole: 0, r: 2.5, dir: 2.95, half: 65 * Math.PI / 360 } as const;
  function paint(now: number, flags = 0, wall = false) {
    const hit = item('hazard', { form: 'live', card: 'Frost-Wake Drag, Frost Giant Jarl', liveAt: 20, endAt: 30, flags });
    const { sink, parts } = recorder(.01, now);
    const keys: string[] = [];
    sink.picture = (key, x, y, sx, sy, rot, tint, alpha, ax, ay) => {
      keys.push(key);
      expect([ax, ay]).toEqual([.5, .5]);
      sink.add('box', x, y, sx, sy, rot, tint, alpha);
    };
    eliteContact(hit, cone, wall ? cutSink(sink, lessOf([[1, 0, -1.2]]), .001) : sink);
    return { keys, parts };
  }
  const unloaded = paint(20);
  expect(unloaded.keys).toHaveLength(0);
  expect(unloaded.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    expect(paint(19).parts).toHaveLength(0);
    for (let now = 20; now < 30; now++) {
      const { keys, parts } = paint(now);
      expect(keys).toEqual([a,b,a,b,a]);
      expect(parts).toHaveLength(5);
      for (const p of parts) {
        expect(p.alpha).toBeCloseTo(1 - .65 * ((now - 20) / 10) ** 4);
        for (const v of outline(p, 4)) expect(outside(cone, v.x, v.y)).toBeLessThan(1e-7);
      }
    }
    const reach = (now: number) => paint(now).parts.map(p => Math.hypot(p.x, p.y));
    const start = reach(20);
    reach(29).forEach((r, i) => expect(r).toBeGreaterThan(start[i]!));
    expect(paint(29, REDUCE_MOTION_BIT)).toEqual(paint(25));
    expect(paint(30).parts).toHaveLength(0);
    const clipped = paint(23, 0, true);
    expect(clipped.keys).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
    for (const p of clipped.parts) for (const edge of sidesOf(p).sides) {
      expect(Math.min(edge.ax, edge.bx)).toBeGreaterThanOrEqual(-1.2 - 1e-7);
    }
  } finally { drop(cut); }
});
