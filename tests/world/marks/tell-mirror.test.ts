import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { mirrorTell } from '../../../src/world/marks/tell-mirror';
import { inPart, item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);
const way = 2.4;
const ux = Math.cos(way);
const uy = Math.sin(way);

function draw(code: string, t: number, flags = 0, copy = false, form = 'tell', part?: PictureSink['part'], wall?: number) {
  const { sink, parts } = recorder();
  const mark = item(copy ? 'prop' : 'hazard', { card: code, form, t, flags, lordMark: copy ? undefined : true });
  const r = code === 'G2' ? .45 : .5;
  const len = (code === 'G2' ? 12 : 6) - 2 * r;
  const card = { kind: 'lane' as const, square: true, way, reach: r, r,
    x: 2, y: -4, x2: 2 + ux * len, y2: -4 + uy * len };
  const into = part ? Object.assign(sink, { part }) : sink;
  const used = mirrorTell(mark, card, wall === undefined ? into : cutSink(into, lessOf([[1, 0, wall]]), .001), n, w);
  return { parts, used };
}

it('seats the live glass inside the real running tip without replacing either track', () => {
  const key = 'field-la7/enemy_la7_the_gloaming_queen_phase2_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const plain = draw('G2', .5, 0, false, 'tell', () => { throw Error('missing sheet'); });
  expect(plain).toEqual(draw('G2', .5));
  hold(cut);
  try {
    for (const code of ['G2', 'G6']) {
      for (const [t, flags] of [[0, 0], [.5, 0], [.81, REDUCE_MOTION_BIT], [1, 0]] as const) {
        const track = draw(code, t, flags);
        const tip = track.parts.find(p => p.shape === 'tri')!;
        const centres: number[] = [];
        const paint: PictureSink['part'] = (frame, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, left, top, right, bottom) => {
          expect(frame).toBe(key);
          expect([left, right].map(u => Math.round(206*(ax! + (u-x)/sx)))).toEqual([182, 206]);
          expect([top, bottom].map(v => Math.round(320*(ay! + (v-y)/sy)))).toEqual([38, 76]);
          for (const u of [left-x, right-x]) for (const v of [top-y, bottom-y]) {
            expect(inPart(tip, x + u*Math.cos(rot) - v*Math.sin(rot), y + u*Math.sin(rot) + v*Math.cos(rot))).toBe(true);
          }
          centres.push(x);
        };
        expect(draw(code, t, flags, false, 'tell', paint)).toEqual(track);
        expect(centres).toHaveLength(1);
        draw(code, t, flags, true, 'tell', paint);
        draw(code, t, flags, false, 'live', paint);
        draw(code, t, flags, false, 'tell', paint, centres[0]!);
        expect(centres).toHaveLength(1);
      }
    }
  } finally { drop(cut); }
});

it.each(['G2', 'G6'])('%s keeps one moving point inside the real rotated rectangle', code => {
  const half = code === 'G2' ? .45 : .5;
  const end = (code === 'G2' ? 12 : 6) - half;
  let last = -Infinity;
  for (const t of [0, .5, 1]) {
    const { used, parts } = draw(code, t);
    expect(used).toBe(true);
    const heads = parts.filter(p => p.shape === 'tri');
    expect(heads).toHaveLength(1);
    const head = heads[0]!;
    expect(head.rot).toBe(way);
    expect(head.colour).toBe(n.palette.bright);
    const along = (head.x - 2) * ux + (head.y + 4) * uy;
    expect(along).toBeGreaterThan(last);
    last = along;
    const corners = parts.filter(p => p.shape === 'disc');
    expect(corners).toHaveLength(3);
    for (const p of corners) {
      const d = (p.x - 2) * ux + (p.y + 4) * uy;
      const side = (p.y + 4) * ux - (p.x - 2) * uy;
      expect(p.colour).toBe(n.edge);
      expect(d - p.sx).toBeGreaterThanOrEqual(-half - 1e-10);
      expect(d + p.sx).toBeLessThanOrEqual(end + 1e-10);
      expect(Math.abs(side) + p.sx).toBeLessThan(half);
    }
  }
  expect(draw(code, .01, REDUCE_MOTION_BIT)).toEqual(draw(code, .02, REDUCE_MOTION_BIT));
  expect(draw(code, 1, REDUCE_MOTION_BIT)).toEqual(draw(code, 1));
  expect(draw(code, .5, 0, true)).toEqual({ used: false, parts: [] });
  expect(draw(code, 1, 0, false, 'live')).toEqual({ used: false, parts: [] });
});

it('leaves a growing bright shaft only behind the Mirror Court spear', () => {
  const shaft = (code: string, t: number) => draw(code, t).parts.find(p =>
    p.shape === 'box' && p.colour === n.palette.bright && p.alpha === 1);
  expect(shaft('G2', .75)!.sx).toBeGreaterThan(shaft('G2', .25)!.sx);
  expect(shaft('G6', .75)).toBeUndefined();
});
