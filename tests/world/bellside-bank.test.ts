import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { paintBellside } from '../../src/world/bellside';
import { sinkhole } from '../../src/world/floors/raised';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { item, recorder } from './marks/raster';

it('keeps the sinkhole surface inside its rim with only the LA3 sheet, including until the rider clears it', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const size = 2, ring = { x: 0, y: 0, r: 8 };
  hold(pack);
  try {
    for (const state of ['', 'passing']) {
      const alpha = state === 'passing' ? .45 : 1;
      const { parts, sink } = recorder();
      const keys = new Set<string>();
      sinkhole(item('solid', { what: 'disk', x: 0, y: 0, size, state, paintCut: { ring } }), {
        ...sink, picture(key, x, y, w, h, angle, _tint, opacity) {
          keys.add(key);
          expect(opacity).toBe(alpha);
          if (!key.startsWith('floor-la3/pool_')) return;
          for (const u of [-w/2, w/2]) for (const v of [-h/2, h/2]) {
            expect(Math.hypot(x + u*Math.cos(angle) - v*Math.sin(angle),
              y + u*Math.sin(angle) + v*Math.cos(angle))).toBeLessThan(size);
          }
        },
      });
      expect(keys).toEqual(new Set(['floor-la3/pool_0', 'floor-la3/rush_3']));
      expect(parts.find(p => p.shape === 'disc')).toMatchObject({ sx: size, sy: size, alpha });
      expect(parts.find(p => p.shape === 'sector')).toMatchObject({ sx: size, sy: size, alpha });
    }
  } finally { drop(pack); }
});

it('keeps the planted bell inside the disk without changing the approach or doubling a covered bell', () => {
  const key = 'field-la3/enemy_la3_drowned_colossus_strike';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const angle = 2.3, arc = .375, size = 2;
  const draw = (state: string, cover = '') => {
    const { parts, sink } = recorder();
    const box = { x0: -1.3, y0: 1, x1: -.9, y1: 1.5 };
    let bells = 0;
    const paint: PictureSink = { ...sink,
      laidBox: id => id === 1 && cover === 'boss' ? box : null,
      riderBox: () => cover === 'rider' ? box : null,
      part(name, x, y, w, h, turn, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        bells++;
        expect(name).toBe(key);
        expect([x0,x1].map(p => Math.round(281*(ax!+(p-x)/w)))).toEqual([183,253]);
        expect([y0,y1].map(p => Math.round(320*(ay!+(p-y)/h)))).toEqual([240,286]);
        for (const u of [x0-x,x1-x]) for (const v of [y0-y,y1-y]) {
          const px = x + u*Math.cos(turn) - v*Math.sin(turn);
          const py = y + u*Math.sin(turn) + v*Math.cos(turn);
          expect(Math.hypot(px,py)).toBeLessThan(size);
          expect(Math.abs(Math.atan2(py,px)-angle)).toBeLessThan(arc);
        }
      },
    };
    const ring = { x: 1, y: -1, r: cover === 'wall' ? 3.3 : 8 };
    paintBellside(item('burst', { state, angle, arc, size, paintCut: { ring } }), paint);
    return { parts, bells };
  };
  const baseline = ['preview','ready','caught'].map(s => draw(s));
  expect(baseline.map(b => b.bells)).toEqual([0,0,0]);
  hold(cut);
  try {
    expect(draw('preview')).toEqual(baseline[0]);
    expect(draw('ready')).toEqual({ ...baseline[1], bells: 1 });
    expect(draw('caught')).toEqual({ ...baseline[2], bells: 1 });
    for (const cover of ['wall','boss','rider']) expect(draw('ready', cover)).toEqual(baseline[1]);
  } finally { drop(cut); }
});
