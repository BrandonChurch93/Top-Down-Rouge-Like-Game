import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { lordTell } from '../../../src/world/marks/lord-tells';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { shardsStrike } from '../../../src/world/marks/strike-shards';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('closes one painted F2 needle on the live shaft axis without shifting the fixed sight', () => {
  const key = 'field-la5/enemy_la5_the_winter_sovereign_phase3_strike';
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json','utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const card = { kind: 'round', x: 2, y: -1, r: .85, hole: 0 } as const;
  const n = paintNumbers(), w = widths(n, 1/48, true, 1/48);
  const draw = (t: number, flags = 0, mode = '') => {
    const row = item('hazard', { card: 'F2', lordMark: true, form: mode === 'live' ? 'live' : 'tell', flags, t });
    const { sink, parts } = recorder(1/48);
    const ice: { tip: number; height: number }[] = [];
    const paint: PictureSink = { ...sink,
      riderBox: () => mode === 'rider' ? { x0: 1, y0: -2, x1: 3, y1: 0 } : null,
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect(rot).toBe(0);
        expect([x0,x1].map(p => Math.round(frame.w*(ax!+(p-x)/sx)))).toEqual([181,201]);
        expect([y0,y1].map(p => Math.round(frame.h*(ay!+(p-y)/sy)))).toEqual([23,82]);
        for (const u of [x0,x1]) for (const v of [y0,y1])
          expect(Math.hypot(u-card.x,v-card.y)).toBeLessThan(card.r);
        ice.push({ tip: x + sx*(188/frame.w-ax!), height: y1-y0 });
      },
    };
    const into = mode === 'wall' ? cutSink(paint, keepOf([[1,0,card.x]]), .001) : paint;
    if (!lordTell(row, card, into, n, w)) shardsStrike(row, card, into, n, w);
    return { ice, parts };
  };
  const fallback = draw(0);
  expect(fallback.parts.filter(p => p.shape === 'diamond')).toHaveLength(3);
  hold(cut);
  try {
    const start = draw(0);
    expect(start.parts).toEqual(fallback.parts.filter(p => p.shape !== 'diamond'));
    expect(start.ice).toHaveLength(1);
    expect(start.ice[0]!.tip).toBeCloseTo(card.x);
    expect(draw(.5).ice[0]!.height).toBeLessThan(start.ice[0]!.height);
    expect(draw(.01, REDUCE_MOTION_BIT)).toEqual(draw(.02, REDUCE_MOTION_BIT));
    expect(draw(0,0,'rider').ice).toHaveLength(0);
    expect(draw(0,0,'wall').ice).toHaveLength(0);
    expect(draw(1).ice).toHaveLength(0);
    const impact = draw(1,0,'live').ice;
    expect(impact).toHaveLength(3);
    expect(impact.filter(i => Math.abs(i.tip-card.x)<1e-6)).toHaveLength(1);
  } finally { drop(cut); }
});
