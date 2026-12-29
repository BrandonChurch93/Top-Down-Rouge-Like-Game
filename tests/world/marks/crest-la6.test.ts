import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('keeps Ashen basalt on the live band, clear of the opening and behind the cooling cut', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'arena-la6/rim_8';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const { sink, parts } = recorder(.001, 10);
  const wave = item('hazard', { form: 'live', crestLand: 'LA6', card: 'B3', liveAt: 10, endAt: 16 });
  const piece = { kind: 'wedge', x: 0, y: 0, dir: 0, half: .54, hole: 1.1, r: 1.7 } as const;
  sink.picture = (name, x, y, w, h, angle, tint, alpha, ax, ay) => {
    expect([name, ax, ay]).toEqual([key, .5, .5]);
    sink.add('box', x, y, w, h, angle, tint, alpha);
  };
  contact(wave, piece, sink);
  const fallback = parts.slice();
  expect(fallback.some(p => p.colour === 0x574945)).toBe(true);
  hold(sheet);
  try {
    parts.length = 0;
    contact(wave, piece, cutSink(sink, lessOf([[1, 0, 1.4]]), .001));
    expect(parts.some(p => p.colour === 0x574945)).toBe(true);
    expect(parts.some(p => p.colour === 0xffffff)).toBe(false);
    for (const [hole, r] of [[0, .04], [1.1, 1.7]] as const) {
      for (const card of ['B3', 'G1'] as const) {
        const band = card === 'B3' ? { ...piece, hole, r } : { kind: 'round' as const, x: 0, y: 0, hole, r };
        for (const now of [10, 15, 16]) {
          parts.length = 0;
          contact({ ...wave, card }, band, { ...sink, now });
          const count = now === 16 ? 0 : card === 'B3' ? 1 : 8;
          expect(parts).toHaveLength(3 * count);
          for (let i = 0; i < parts.length; i += 3) {
            const group = parts.slice(i, i + 3);
            expect(group.map(p => p.colour)).toEqual([0xffffff, 0xe66924, 0xffcd75]);
            for (const p of group) for (const point of outline(p, 4)) {
              expect(outside(band, point.x, point.y)).toBeLessThan(1e-7);
            }
            if (card === 'B3' && hole > 0) {
              if (now === 10) expect(group.slice(1)).toEqual(fallback.slice(-2));
              else expect(group[2]!.sy).toBeLessThan(fallback.at(-1)!.sy);
            }
          }
        }
      }
    }
  } finally { drop(sheet); }
});
