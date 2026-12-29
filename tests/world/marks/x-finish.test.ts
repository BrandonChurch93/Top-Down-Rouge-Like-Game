import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { outside, recorder } from './raster';

it('fits a single molten edge inside each simultaneous Champion lock without filling the nose notch', () => {
  const bed = makeEliteBed('Dread Champion');
  const name = 'X-Cleave Finish, Dread Champion';
  bed.rider(2, 0);
  start(bed, name);
  const locks = bed.hazards().filter(h => h.card === name);
  expect(locks).toHaveLength(2);
  const { liveAt, endAt } = locks[0]!;
  bed.step(liveAt - bed.state.clock.tick);
  const scene = new SceneModel().list(bed.state, .5);
  const key = 'field-la6/enemy_la6_dread_champion';
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  for (const h of locks) {
    const row = scene.find(it => it.kind === 'hazard' && it.id === h.id && !it.line && !it.edges)!;
    const fan = cardOf(row);
    if (fan.kind !== 'wedge') throw Error('Expected the live X-Cleave sector');
    const draw = (now: number, flags = 0, wall = false) => {
      const { sink, parts } = recorder(.01, now);
      const cuts: number[][] = [];
      const drawSink: PictureSink = { ...sink, part(frame, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, l, t, r, b) {
        expect(frame).toBe(key);
        expect(Math.round(320 * (ax! + (l - x) / sx))).toBe(224 + 19 * cuts.length);
        expect(Math.round(320 * (r - l) / sx)).toBe(19);
        for (const u of [l - x, r - x]) for (const v of [t - y, b - y]) {
          const px = x + u * Math.cos(rot) - v * Math.sin(rot);
          const py = y + u * Math.sin(rot) + v * Math.cos(rot);
          expect(outside(fan, px, py)).toBeLessThan(1e-7);
          expect(Math.hypot(px - fan.x, py - fan.y)).toBeLessThan(.88 * fan.r);
        }
        cuts.push([x, y, rot, sy, alpha, ay!]);
      } };
      const clip = lessOf([[1, 0, fan.x + .45 * fan.r]]);
      eliteContact({ ...row, flags }, fan, wall ? cutSink(drawSink, clip, .001) : drawSink);
      return { cuts, parts };
    };
    expect(draw(liveAt).parts).toHaveLength(4);
    hold(cut);
    try {
      expect(draw(liveAt - 1).cuts).toHaveLength(0);
      expect(draw(endAt).cuts).toHaveLength(0);
      for (let now = liveAt; now < endAt; now++) {
        const { cuts, parts } = draw(now);
        expect(parts).toHaveLength(0);
        expect(cuts).toHaveLength(5);
        expect(cuts[0]![4]).toBeCloseTo(Math.min(1, 4 * (endAt - now) / (endAt - liveAt)));
      }
      expect(draw(liveAt, REDUCE_MOTION_BIT)).toEqual(draw((liveAt + endAt) / 2));
      const clipped = draw(liveAt, 0, true);
      expect(clipped.cuts).toHaveLength(0);
      expect(clipped.parts.length).toBeGreaterThan(0);
    } finally { drop(cut); }
  }
});
