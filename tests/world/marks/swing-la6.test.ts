import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, outline, recorder } from './raster';

it('rolls the painted tithe chest on the last link and switches to cuttable plates at a wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'field-loot/chest_war';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const rear = { kind: 'wedge', x: 0, y: 0, dir: 0, half: Math.PI / 3, r: 3, hole: 0 } as const;
  const attack = item('hazard', { form: 'live', swingLand: 'LA6', card: 'R4', liveAt: 30, endAt: 50 });
  hold(cut);
  try {
    for (const now of [30, 40, 49.99]) {
      const { sink, parts } = recorder(.01, now);
      const pictures: string[] = [];
      sink.picture = (name, x, y, w, h, rot, tint, alpha, ax, ay) => {
        pictures.push(name);
        expect([ax, ay]).toEqual([.5, .5]);
        expect(Math.hypot(x, y)).toBeCloseTo(3 * (.68 + .15 * .52));
        expect(rot - Math.atan2(y, x)).toBeCloseTo(Math.PI / 2 + .34 * ((now - 30) / 20 - .5));
        sink.add('box', x, y, w, h, rot, tint, alpha);
      };
      contact(attack, rear, sink);
      expect(pictures).toEqual([key]);
      expect(parts.some(p => p.shape === 'disc')).toBe(true);
      for (const p of parts) for (const v of outline(p, 16)) expect(outside(rear, v.x, v.y)).toBeLessThan(1e-7);
    }
    const { sink, parts } = recorder(.01, 40);
    sink.picture = () => { throw new Error('uncuttable chest at wall'); };
    contact(attack, rear, cutSink(sink, lessOf([[-1, 0, -2.3]]), .001));
    const edge = Math.max(...parts.flatMap(p => outline(p, 16).map(v => v.x)));
    expect(edge).toBeCloseTo(2.3);
  } finally { drop(cut); }
  const { sink, parts } = recorder(.01, 40);
  contact(attack, rear, sink);
  expect(parts.some(p => p.shape === 'box')).toBe(true);
});
