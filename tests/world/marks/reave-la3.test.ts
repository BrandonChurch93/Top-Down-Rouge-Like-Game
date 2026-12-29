import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('sweeps only the Captain’s hook inside W3 without replacing the full danger sector', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'field-la3/enemy_la3_drowned_bell_captain_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const cone = { kind: 'wedge', x: 0, y: 0, r: 3, dir: 0, half: Math.PI/3, hole: 0 } as const;
  const row = item('hazard', { look: 'sector.Heavy', form: 'live', card: 'W3', reaveLand: 'LA3',
    size: cone.r, arc: cone.half, liveAt: 10, endAt: 22 });
  function paint(now: number, flags = 0, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const hooks: { rot: number; alpha: number }[] = [];
    const draw: PictureSink = { ...sink, highlightAttacks: true,
      picture() { throw Error('whole Captain on the sweep'); },
      part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([231, 279]);
        expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual([126, 184]);
        expect(Math.hypot(x1-x0, y1-y0)).toBeLessThan(.38*cone.r);
        for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
          expect(outside(cone, x + u*Math.cos(rot) - v*Math.sin(rot),
            y + u*Math.sin(rot) + v*Math.cos(rot))).toBeLessThan(1e-7);
        }
        hooks.push({ rot, alpha });
      },
    };
    hazard({ ...row, flags }, wall ? cutSink(draw, keepOf([[1, 0, 2.5]]), .001) : draw);
    return { hooks, parts };
  }
  hold(cut);
  try {
    const first = paint(10), mid = paint(16), last = paint(21.99);
    expect(first.parts.some(p => p.shape === 'sector' && p.p0 === cone.half && p.sx >= cone.r)).toBe(true);
    expect(first.hooks).toHaveLength(1);
    expect(first.hooks[0]!.rot).toBeLessThan(0);
    expect(last.hooks[0]!.rot).toBeGreaterThan(0);
    expect(last.hooks[0]!.alpha).toBeLessThan(first.hooks[0]!.alpha);
    expect(paint(10, REDUCE_MOTION_BIT).hooks).toEqual(mid.hooks);
    expect(paint(9).hooks).toHaveLength(0);
    expect(paint(22).hooks).toHaveLength(0);
    const clipped = paint(16, 0, true);
    expect(clipped.hooks).toHaveLength(0);
    expect(clipped.parts.some(p => p.colour === 0x273b38)).toBe(true);
  } finally { drop(cut); }
  expect(paint(16).parts.some(p => p.colour === 0x273b38)).toBe(true);
});
