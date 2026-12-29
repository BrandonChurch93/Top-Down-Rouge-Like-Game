import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { rakeSouth } from '../../../src/world/marks/rake-south';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { item, outline, outside, recorder, type Part } from './raster';

function rim(p: Part) {
  if (p.shape === 'box' || p.shape === 'disc') return outline(p);
  const at = (u: number, v: number) => ({
    x: p.x + u*p.sx*Math.cos(p.rot) - v*p.sy*Math.sin(p.rot),
    y: p.y + u*p.sx*Math.sin(p.rot) + v*p.sy*Math.cos(p.rot),
  });
  if (p.shape === 'tri') return [at(.5, 0), at(-.5, -.5), at(-.5, .5)];
  return Array.from({ length: 33 }, (_, i) => {
    const a = (i / 16 - 1) * p.p0;
    return at(Math.cos(a), Math.sin(a));
  });
}

it('mirrors only the Mire crook within the moving fan and falls back across a wall', ({ onTestFinished }) => {
  const key = 'body-la3-giant-bog-drowned/hook-strike-1';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  hold(sheet);
  onTestFinished(() => drop(sheet));
  const hands = new Set<number>();
  for (const dir of [.21, 2.9]) {
    const fan = { kind: 'wedge', x: 3, y: -4, dir, r: .75, hole: 0, half: 55*Math.PI/360 } as const;
    function draw(age: number, flags = 0) {
      const mark = item('hazard', { card: 'Raking Pair, elite Swarmer', form: 'live',
        contactLand: 'LA3', liveAt: 30, endAt: 36, flags });
      const { sink, parts } = recorder(.01, 30 + age);
      const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
        part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
          expect([name, tint, alpha]).toEqual([key, 0xffffff, 1]);
          expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([143, 207]);
          expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([26, 62]);
          hands.add(Math.sign(sy));
          expect(rot - Math.sign(sy)*.17).toBeCloseTo(Math.atan2(y-fan.y, x-fan.x));
          sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
        },
      };
      rakeSouth(mark, fan, out);
      if (!parts.length) return [];
      const full = parts.splice(0);
      expect(full).toHaveLength(1);
      expect(full[0]!.colour).toBe(0xffffff);
      expect(Math.max(...rim(full[0]!).map(p => outside(fan, p.x, p.y)))).toBeLessThan(1e-7);
      rakeSouth(mark, fan, cutSink(out, keepOf([[1, 0, full[0]!.x]]), .001));
      expect(parts.some(p => p.colour === 0xffffff)).toBe(false);
      expect(parts.some(p => p.colour === 0x180f0c)).toBe(true);
      return full;
    }
    expect(draw(-1)).toEqual([]);
    expect(draw(6)).toEqual([]);
    for (let age = 0; age < 6; age++) expect(draw(age)).toHaveLength(1);
    expect(draw(0)).not.toEqual(draw(5));
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(5, REDUCE_MOTION_BIT));
  }
  expect(hands.size).toBe(2);
});

it('keeps the hook and pincers inside each newly locked Raking Pair fan', () => {
  for (const contactLand of ['LA3', 'LA4']) for (const lock of [0, 1]) {
    const liveAt = 30 + lock * 71;
    const fan = { kind: 'wedge', x: 3, y: -4, dir: 2.9 + lock * 35*Math.PI/180,
      r: .75, hole: 0, half: 55*Math.PI/360 } as const;
    function draw(age: number, flags = 0) {
      const { sink, parts } = recorder(.01, liveAt + age);
      rakeSouth(item('hazard', { card: 'Raking Pair, elite Swarmer', form: 'live',
        contactLand, liveAt, endAt: liveAt + 6, flags }), fan, sink);
      return parts;
    }
    expect(draw(-1)).toEqual([]);
    expect(draw(6)).toEqual([]);
    expect(draw(0)).not.toEqual(draw(5));
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(5, REDUCE_MOTION_BIT));
    for (let tick = 0; tick < 6; tick++) {
      const parts = draw(tick);
      expect(parts.some(p => p.shape === (contactLand === 'LA3' ? 'sector' : 'tri'))).toBe(true);
      expect(Math.max(...parts.flatMap(rim).map(p => outside(fan, p.x, p.y)))).toBeLessThan(1e-7);
    }
  }
});
