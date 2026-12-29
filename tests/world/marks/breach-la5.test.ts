import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('breaks painted snow from both Glacial Ram horn marks only inside live, uncovered G3', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const spray = 'fx-frost/breath-55', ice = 'fx-frost/fall-45';
  const cut = { ...pack, frames: { [spray]: pack.frames[spray]!, [ice]: pack.frames[ice]! } };
  const circle = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
  const attack = item('hazard', { form: 'live', contactLand: 'LA5', card: 'G3', liveAt: 30, endAt: 50 });
  function paint(now: number, wall = false, tell = false) {
    const { sink, parts } = recorder(.01, now);
    const pictures: string[] = [];
    sink.picture = (name, x, y, w, h, turn, tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      pictures.push(name);
      sink.add('box', x, y, Math.abs(w), h, turn, tint, alpha);
    };
    contact(tell ? { ...attack, form: 'tell' } : attack, circle,
      wall ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink);
    return { parts, pictures };
  }
  const times = [30, 40, 49.99];
  const plain = times.map(t => paint(t).parts);
  const clipped = paint(40, true);
  expect(clipped.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    for (const [i, t] of times.entries()) {
      const { parts, pictures } = paint(t);
      expect(pictures).toEqual([spray, ice, ice, ice, spray, ice, ice, ice]);
      for (const side of [0, 1]) {
        const before = plain[i]!.slice(side * 9), after = parts.slice(side * 7);
        expect(after.slice(0, 3)).toEqual(before.slice(0, 3));
        // Two fading banks and both moving fragments follow the same paths.
        for (const [j, original] of [3, 4, 5, 7].entries()) {
          const { x, y, alpha, rot } = before[original]!;
          const picture = after[3 + j]!;
          expect(picture).toMatchObject({ x, y, alpha, rot });
          for (const p of outline(picture)) expect(outside(circle, p.x, p.y)).toBeLessThan(1e-7);
        }
      }
    }
    expect(paint(40, true)).toEqual(clipped);
    expect(paint(40, false, true).parts).toEqual([]);
    expect(paint(50).parts).toEqual([]);
  } finally { drop(cut); }
});
