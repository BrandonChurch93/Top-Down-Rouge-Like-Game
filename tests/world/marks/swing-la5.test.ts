import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('keeps the Dread sled frost behind the bolted rail, inside R4 and off clipped ground', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'fx-frost/breath-60';
  const frost = { ...pack, frames: { [key]: pack.frames[key]! } };
  const rear = { kind: 'wedge', x: 0, y: 0, r: 1.6, hole: 0, dir: 0, half: Math.PI / 3 } as const;
  const attack = item('hazard', { form: 'live', swingLand: 'LA5', card: 'R4', liveAt: 30, endAt: 50 });
  function paint(now: number, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const pictures: string[] = [];
    sink.picture = (name, x, y, w, h, rot, tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      pictures.push(name);
      sink.add('box', x, y, w, h, rot, tint, alpha);
    };
    contact(attack, rear, wall ? cutSink(sink, lessOf([[1, 0, 1]]), .001) : sink);
    return { pictures, parts };
  }
  const ticks = [30, 40, 49.99];
  const plain = ticks.map(t => paint(t));
  const clipped = paint(40, true);
  expect(clipped.parts.length).toBeGreaterThan(0);
  hold(frost);
  try {
    for (const [i, tick] of ticks.entries()) {
      const { pictures, parts } = paint(tick);
      expect(pictures).toEqual([key]);
      // Only the two crest strokes change. Both sliding chips and the rail stay exact.
      expect(parts.slice(1)).toEqual(plain[i]!.parts.slice(2));
      for (const p of outline(parts[0]!)) expect(outside(rear, p.x, p.y)).toBeLessThan(1e-7);
    }
    expect(paint(40, true)).toEqual(clipped);
    expect(paint(50).pictures).toEqual([]);
  } finally { drop(frost); }
});
