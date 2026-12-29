import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { flier, ringOf } from '../../../src/sim/enemies/flier';
import { echoTalons } from '../../../src/world/marks/echo-talons';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeHandBed } from '../../sim/enemies/handbed';
import { item, recorder } from './raster';

it.each([
  ['la1', 'body-la1-rookery-gargoyle/strike-1'],
  ['la2', 'field-la2/enemy_la2_night_owlkin_strike'],
] as const)('mirrors the loaded %s nails on the live tines without changing the initial fans', (land, key) => {
  const pack = JSON.parse(readFileSync('public/assets/' + land + '/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  function paint(now: number, flags = 0, wall = false) {
    const { sink, parts } = recorder(0, now);
    const nails: number[][] = [];
    const part: PictureSink['part'] = (frame, x, y, sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      expect(Math.sign(sx)).toBe(Math.sign(x));
      const reach = Math.hypot(x1-x0, y1-y0)/2;
      expect(Math.hypot(x,y) + reach).toBeLessThan(1);
      if (wall) expect(x-reach).toBeGreaterThan(0);
      nails.push([x, y, rot, y1-y0]);
    };
    const into = Object.assign(sink, { part });
    const row = item('hazard', { card: 'Dive, Flier', mark: 'dive', form: 'live', liveAt: 10, endAt: 20, flags });
    echoTalons(row, { kind: 'round', x: 0, y: 0, r: 1, hole: 0 },
      wall ? cutSink(into, lessOf([[1, 0, 0]]), .001) : into);
    return { parts, nails };
  }
  const fallback = paint(10);
  expect(fallback.nails).toHaveLength(0);
  hold(art);
  try {
    const first = paint(10);
    expect(first.parts).toEqual(fallback.parts);
    expect(first.nails).toHaveLength(6);
    expect(first.nails).not.toEqual(paint(19).nails);
    expect(paint(10, REDUCE_MOTION_BIT)).toEqual(paint(15));
    expect(paint(10, 0, true).nails.length).toBeGreaterThan(0);
    for (const tick of [9, 20]) expect(paint(tick).nails).toHaveLength(0);
  } finally { drop(art); }
});

it('rakes only the live landing disk and holds the downbeat under reduced motion', () => {
  const bed = makeHandBed([flier]);
  bed.rider({ x: 2, y: 0 });
  const bird = bed.put('LA2', 'Night Owlkin', 'regular', { x: 0, y: 0 });
  bed.step();
  const h = ringOf(bed.state, bird)!;
  const s = h.shape;
  if (s.kind !== 'circle') throw Error('Expected landing disk');
  const disk = { ...s, kind: 'round', hole: 0 } as const;
  const paint = (now: number, flags = 0, seen?: 'spent') => {
    const cuts: number[][] = [];
    echoTalons({ kind: 'hazard', form: 'live', card: flier.card!(bed.ctx, bird), mark: h.mark?.kind,
      liveAt: h.liveAt, endAt: h.endAt, flags, seen } as WorldItem, disk, {
      now, picture() { throw Error('Unexpected body copy'); },
      add(shape, x, y, w, height, a) {
        expect(shape).toBe('tri');
        for (const [u, v] of [[w/2, 0], [-w/2, height/2], [-w/2, -height/2]] as const) {
          expect(Math.hypot(x - s.x + u*Math.cos(a) - v*Math.sin(a),
            y - s.y + u*Math.sin(a) + v*Math.cos(a))).toBeLessThan(s.r);
        }
        cuts.push([x, y, w, height, a]);
      },
    });
    return cuts;
  };
  expect(paint(h.liveAt - 1)).toEqual([]);
  expect(paint(h.liveAt).length).toBeGreaterThan(0);
  expect(paint(h.liveAt)).not.toEqual(paint(h.endAt - 1));
  expect(paint(h.liveAt, REDUCE_MOTION_BIT)).toEqual(paint(h.endAt - 1, REDUCE_MOTION_BIT));
  expect(paint(h.liveAt, 0, 'spent')).toEqual([]);
  expect(paint(h.endAt)).toEqual([]);
});
