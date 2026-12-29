import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { lordTell } from '../../../src/world/marks/lord-tells';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('carries the live Furnace point inside the bright arrow from lock without marking the rear fan', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_the_ashen_monarch_strike';
  const n = paintNumbers(true), w = widths(n, .025, true, .0125);
  const lane = { kind: 'lane', square: true, x: 3, y: 2, x2: 3, y2: 5.4, r: .8 } as const;
  const fan = { kind: 'wedge', x: 3, y: 5.6, r: 1.65, dir: -Math.PI/2, half: 55*Math.PI/180, hole: 0 } as const;
  function draw(card: Card, t: number, mode = '') {
    const row = item('hazard', { card: 'A1', form: 'tell', lordMark: true, t,
      flags: mode === 'quiet' ? REDUCE_MOTION_BIT : 0 });
    const { sink, parts } = recorder();
    const points: number[] = [];
    const paint: PictureSink = { ...sink,
      riderBox: () => mode === 'rider' ? { x0: 2, x1: 4, y0: 1, y1: 7 } : null,
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        const frame = pack.frames[key]!;
        expect([x0,x1].map(u => Math.round(frame.w*(ax!+(u-x)/sx)))).toEqual([284,320]);
        expect([y0,y1].map(v => Math.round(frame.h*(ay!+(v-y)/sy)))).toEqual([84,104]);
        const tip = parts.find(p => p.shape === 'tri' && p.colour === n.palette.bright)!;
        expect(rot).toBeCloseTo(tip.rot);
        const along = (x-tip.x)*Math.cos(rot) + (y-tip.y)*Math.sin(rot);
        const side = (y-tip.y)*Math.cos(rot) - (x-tip.x)*Math.sin(rot);
        expect(along + x0-x).toBeGreaterThan(-tip.sx/2);
        expect(along + x1-x + Math.abs(side) + y1-y).toBeLessThan(tip.sx/2);
        points.push(y);
      },
    };
    lordTell(row, card, mode === 'wall' ? cutSink(paint, keepOf([[1,0,3]]), .001) : paint, n, w);
    return { points, parts };
  }
  const lock = draw(lane, 0), rear = draw(fan, 0);
  hold(pack);
  onTestFinished(() => drop(pack));
  const early = draw(lane, 0), mid = draw(lane, .5);
  expect(early.parts).toEqual(lock.parts);
  expect(early.points).toHaveLength(1);
  expect(early.points[0]).toBeLessThan(mid.points[0]!);
  expect(mid.points[0]).toBeLessThan(draw(lane, 1).points[0]!);
  expect(draw(lane, .7, 'quiet')).toEqual(mid);
  expect(draw(lane, 0, 'rider')).toEqual(lock);
  expect(draw(lane, 0, 'wall').points).toHaveLength(0);
  expect(draw(fan, 0)).toEqual(rear);
});
