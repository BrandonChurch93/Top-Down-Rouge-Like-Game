import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('hinges the Alpha’s jaws inside Triple Briar Lunge and holds the midpoint under Reduce Motion', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'field-la2/enemy_la2_alpha_dire_wolf_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const lane = { kind: 'lane', x: 4, y: 4, x2: -4, y2: -4, r: .7 } as const;
  const attack = item('hazard', { form: 'live', card: 'Triple Briar Lunge, Alpha Dire Wolf', liveAt: 30, endAt: 50 });
  function bite(now: number, flags = 0, half = .25, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const c = Math.cos(-2.37), s = Math.sin(-2.37);
    const liveBox = { x: 0, y: 0, hx: c * half, hy: s * half, w: lane.r };
    const jaws: number[][] = [];
    const draw: PictureSink = { ...sink,
      picture() { throw Error('whole Alpha on the bite'); },
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)));
        const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)));
        expect([...xs, ...ys]).toEqual(jaws.length ? [274, 291, 108, 129] : [274, 320, 83, 108]);
        for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
          const px = x + u*Math.cos(rot) - v*Math.sin(rot);
          const py = y + u*Math.sin(rot) + v*Math.cos(rot);
          expect(Math.abs(px*c + py*s)).toBeLessThan(half);
          expect(Math.abs(py*c - px*s)).toBeLessThan(lane.r);
        }
        jaws.push([rot, x, y]);
      },
    };
    eliteContact({ ...attack, flags, liveBox }, lane, wall ? cutSink(draw, lessOf([[1, 0, 0]]), .001) : draw);
    return { jaws, parts };
  }
  hold(cut);
  try {
    expect(bite(29).jaws).toHaveLength(0);
    expect(bite(50).jaws).toHaveLength(0);
    const first = bite(30).jaws, last = bite(49).jaws;
    expect(first).toHaveLength(2);
    expect(first[0]!.slice(1)).toEqual(first[1]!.slice(1));
    expect(last[0]![0]!).toBeGreaterThan(first[0]![0]!);
    expect(last[1]![0]!).toBeLessThan(first[1]![0]!);
    for (const now of [30, 49]) expect(bite(now, REDUCE_MOTION_BIT, 1).jaws).toEqual(bite(40, 0, 1).jaws);
    for (const fallback of [bite(35, 0, .025), bite(35, 0, 1, true)]) {
      expect(fallback.jaws).toHaveLength(0);
      expect(fallback.parts.length).toBeGreaterThan(0);
    }
  } finally { drop(cut); }
  expect(bite(35).parts.some(p => p.shape === 'tri')).toBe(true);
});
