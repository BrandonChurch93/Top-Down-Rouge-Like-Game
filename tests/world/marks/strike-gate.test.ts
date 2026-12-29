import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { gateStrike } from '../../../src/world/marks/strike-gate';
import { enter, lordFixture, rideRound, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 0.03);

it.each(['V2', 'V4'])('%s projects steel only inside the moving contact, behind its bright crest', code => {
  const f = lordFixture({ land: 1 });
  enter(f);
  if (code === 'V4') toPhase(f, 3);
  rideRound(f, 2, code === 'V2' ? 0.65 : -2.2);
  untilStep(f, 'tell', code);
  const scene = new SceneModel();
  const mark = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).find(i => i.kind === 'hazard' && i.card === code && !i.line && !i.edges);
  };
  const lock = mark()!;
  const { sink, parts } = recorder();
  gateStrike(lock, cardOf(lock), sink, n, w);
  expect(parts).toHaveLength(0);
  const stop = lock.endAt!;
  untilStep(f, 'strike', code);
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const key = code === 'V2' ? 'body-la1-castellan-vane/p1-v2-strike-2' : 'body-la1-castellan-vane/p3-v4-strike-2';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const depths = new Set<number>();
  while (f.state.clock.tick < stop) {
    const item = mark()!;
    const card = cardOf(item);
    const { x, y, hx, hy, w: across } = item.liveBox!;
    const half = Math.hypot(hx, hy);
    depths.add(Math.round(half * 1000));
    const { sink, parts } = recorder();
    gateStrike({ ...item, seen: 'spent' }, card, sink, n, w);
    gateStrike({ ...item, liveBox: undefined }, card, sink, n, w);
    gateStrike({ ...item, lordMark: undefined }, card, sink, n, w);
    expect(parts).toHaveLength(0);
    gateStrike(item, card, sink, n, w);
    const point = parts.find(p => p.shape === 'tri')!;
    expect(Math.cos(point.rot) * hx + Math.sin(point.rot) * hy).toBeCloseTo(half);
    expect(parts.some(p => p.shape === 'sector')).toBe(true);
    for (const p of parts) {
      const u = ((p.x - x) * hx + (p.y - y) * hy) / half;
      const v = ((p.y - y) * hx - (p.x - x) * hy) / half;
      // The hooked edge is a partial arc; check both endpoints and the outer bow.
      const samples = p.shape === 'sector'
        ? Array.from({ length: 33 }, (_, i) => {
          const angle = p.rot - Math.atan2(hy, hx) + p.p0 * (i / 16 - 1);
          return [u + p.sx * Math.cos(angle), v + p.sy * Math.sin(angle)] as const;
        })
        : [[u - p.sx / 2, v - p.sy / 2], [u + p.sx / 2, v + p.sy / 2]] as const;
      for (const [along, side] of samples) {
        expect(along).toBeGreaterThan(-half);
        expect(along).toBeLessThan(half - Math.min(w.pale, half / 2));
        expect(Math.abs(side)).toBeLessThan(across);
      }
    }
    const tipX = point.x + .5 * point.sx * hx / half;
    const tipY = point.y + .5 * point.sx * hy / half;
    let heads = 0;
    const draw: PictureSink = { ...sink, part(name, px, py, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      heads++;
      expect(name).toBe(key);
      expect(px).toBeCloseTo(tipX);
      expect(py).toBeCloseTo(tipY);
      expect(rot).toBeCloseTo(Math.atan2(hy, hx));
      const crop = [frame.w * (ax! + (x0 - px) / sx), frame.h * (ay! + (y0 - py) / sy),
        frame.w * (ax! + (x1 - px) / sx), frame.h * (ay! + (y1 - py) / sy)].map(Math.round);
      expect(crop).toEqual(code === 'V2' ? [291, 30, 346, 74] : [201, 38, 246, 65]);
      expect(py - y0 > y1 - py).toBe(code === 'V2');
      const along = ((px - x) * hx + (py - y) * hy) / half;
      expect(along + x0 - px).toBeGreaterThan(-half);
      expect(along + x1 - px).toBeLessThan(half - Math.min(w.pale, half / 2));
      expect(Math.max(py - y0, y1 - py)).toBeLessThan(across);
    } };
    parts.length = 0;
    hold(cut);
    try {
      gateStrike(item, card, draw, n, w);
      expect(heads).toBe(1);
      expect(parts).toHaveLength(0);
      gateStrike(item, card, cutSink(draw, lessOf([[1, 0, tipX]]), .001), n, w);
      expect(heads).toBe(1);
    } finally { drop(cut); }
    parts.length = 0;
    gateStrike(item, card, draw, n, w);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    tick(f);
  }
  expect(depths.size).toBeGreaterThan(1);
});
