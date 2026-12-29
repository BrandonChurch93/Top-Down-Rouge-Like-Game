import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { paintBankBell } from '../../src/world/bank-bells';
import { NEUTRAL, REDUCE_MOTION_BIT } from '../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { item, recorder } from './marks/raster';

it('swings the painted bank bell without moving the open hit or replaying its flash', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const bell = 'field-la3/enemy_la3_drowned_colossus_strike', wood = 'floor-la3/boards_0';
  const cut = { ...pack, frames: { [bell]: pack.frames[bell]!, [wood]: pack.frames[wood]! } };
  const draw = (form: string, t = 0, flags = 0) => {
    const { sink, parts } = recorder();
    const bells: number[][] = [];
    let boards = 0;
    const painter: PictureSink = { ...sink,
      part(key, x, y, w, h, angle, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        const frame = pack.frames[key]!;
        const crop = [ax!+(x0-x)/w, ay!+(y0-y)/h, ax!+(x1-x)/w, ay!+(y1-y)/h]
          .map((v,i) => Math.round(v*(i%2 ? frame.h : frame.w)));
        if (key === wood) {
          expect(crop).toEqual([101,6,125,110]);
          boards++;
        } else {
          expect(key).toBe(bell);
          expect(crop).toEqual([182,202,254,286]);
          bells.push([x + w*(218/frame.w-ax!), y + h*(267/frame.h-ay!), angle]);
        }
      },
    };
    paintBankBell(item('prop', { form, t, flags, x: -4, y: 1, size: .5 }), painter);
    const ring = parts.filter(p => p.shape === 'sector');
    const light = parts.filter(p => p.shape === 'disc' && p.colour === NEUTRAL.inner);
    return { bells, boards, ring, light };
  };
  const fallback = draw('open');
  expect(fallback.bells).toHaveLength(0);
  expect(fallback.ring.length).toBeGreaterThan(0);
  hold(cut);
  try {
    const open = draw('open');
    expect(open.boards).toBe(3);
    expect(open.bells).toHaveLength(1);
    expect(open.bells[0]!.slice(0,2)).toEqual([-4,1]);
    expect(open.light).toEqual(fallback.light);
    expect(open.light).toMatchObject([{ x: -4, y: 1 }]);
    expect(open.ring).toEqual(fallback.ring);
    expect(draw('approach').light).toHaveLength(0);
    const hit = draw('rung');
    expect(hit.ring).toHaveLength(0);
    expect(hit.bells[0]![0]).toBeGreaterThan(-4);
    expect(hit.light[0]!.x).toBe(hit.bells[0]![0]);
    expect(draw('rung', .4).light).toHaveLength(0);
    expect(draw('rung', 0, REDUCE_MOTION_BIT).light).toHaveLength(0);
    expect(draw('toll').bells).not.toEqual(draw('toll', .5).bells);
    expect(draw('toll', 0, REDUCE_MOTION_BIT)).toEqual(draw('toll', .5, REDUCE_MOTION_BIT));
  } finally { drop(cut); }
});
