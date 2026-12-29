import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { hingeTell } from '../../../src/world/marks/tell-r7';
import { enter, hazards, lordFixture, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);

it('carries the gate pins inside the bright tip unless the rider or a cut crosses it', () => {
  const key = 'walls-la8/gate';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const lane = { kind: 'lane', square: true, x: 1, y: -1, x2: -1, y2: 1, r: .35, reach: .35 } as const;
  function draw(t: number, flags = 0, cover?: 'rider' | 'wall') {
    const { sink, parts } = recorder();
    const pins: number[] = [];
    const part: PictureSink['part'] = (name, x, y, _w, _h, rot, _tint, _alpha, ax, ay, _add, l, top, right, bottom) => {
      const tip = parts.at(-1)!;
      expect([name, x, y, tip.colour]).toEqual([key, tip.x, tip.y, n.palette.bright]);
      expect(ax! * 386).toBeCloseTo(116);
      expect(ay! * 138).toBeCloseTo(111.5);
      expect(rot + Math.PI/2).toBeCloseTo(tip.rot);
      expect(right-l).toBeLessThan(tip.sy);
      expect(bottom-top).toBeLessThan(tip.sx);
      pins.push(x);
    };
    if (cover === 'rider') sink.riderBox = () => ({ x0: .02, y0: .02, x1: .5, y1: .5 });
    const into = cover === 'wall' ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink;
    hingeTell(item('hazard', { form: 'tell', card: 'R7', mark: 'boltLine', t, flags }),
      lane, Object.assign(into, { part }), n, w);
    return { pins, parts };
  }
  const unpainted = draw(.5);
  hold(cut);
  try {
    expect(draw(0).pins[0]).toBeGreaterThan(1);
    expect(draw(1).pins[0]).toBeLessThan(-1);
    expect(draw(.5).pins).toHaveLength(1);
    expect(draw(.89, REDUCE_MOTION_BIT)).toEqual(draw(.5));
    expect(draw(.5, 0, 'rider')).toEqual(unpainted);
    expect(draw(.5, 0, 'wall').pins).toEqual([]);
  } finally { drop(cut); }
});

it('seats the pivot on the real R7 lock and runs one rectangular tip all the way to its stop', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  untilStep(f, 'tell', 'R7');
  const hazard = hazards(f).find(h => h.card === 'R7')!;
  const lane = hazard.shape;
  if (lane.kind !== 'box') throw new Error('expected a locked Hinge Line box');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const row = scene.list(f.state, .5).find(i => i.kind === 'hazard' && i.id === hazard.id && !i.line && !i.edges)!;
  expect(row.lordMark).toBe(true);
  const card = cardOf(row);
  const half = Math.hypot(lane.hx, lane.hy);
  for (const t of [0, .5, 1]) {
    const { sink, parts } = recorder();
    expect(hingeTell({ ...row, t }, card, sink, n, w)).toBe(true);
    const pin = parts.find(p => p.shape === 'disc' && p.colour === n.palette.bright)!;
    expect(pin.x).toBeCloseTo(lane.x - lane.hx);
    expect(pin.y).toBeCloseTo(lane.y - lane.hy);
    const tip = parts.find(p => p.shape === 'box' && p.sx < p.sy && p.colour === n.palette.bright)!;
    const ux = Math.cos(tip.rot), uy = Math.sin(tip.rot);
    expect(ux).toBeCloseTo(lane.hx / half);
    expect(uy).toBeCloseTo(lane.hy / half);
    const at = (2 * t - 1) * (half - tip.sx / 2 - w.surround);
    expect(tip.x).toBeCloseTo(lane.x + ux * at);
    expect(tip.y).toBeCloseTo(lane.y + uy * at);
    expect(tip.sy / 2 + w.surround).toBeLessThanOrEqual(lane.w);
  }
});

it('honours a shortened reversed lane, stepped motion and the live handoff', () => {
  const lane = { kind: 'lane', square: true, x: 2, y: 1, x2: 1, y2: 1, r: .35, reach: .35 } as const;
  const row = item('hazard', { form: 'tell', card: 'R7', mark: 'boltLine' });
  function draw(t: number, flags = 0) {
    const { sink, parts } = recorder();
    expect(hingeTell({ ...row, t, flags }, lane, sink, n, w)).toBe(true);
    return parts;
  }
  expect(draw(.89, REDUCE_MOTION_BIT)).toEqual(draw(.5));
  const end = draw(1, REDUCE_MOTION_BIT);
  expect(end.find(p => p.shape === 'disc')!.x).toBeCloseTo(2.35);
  const tip = end.at(-1)!;
  expect(tip.x - tip.sx / 2 - w.surround).toBeCloseTo(.65);
  const { sink, parts } = recorder();
  for (const patch of [{ form: 'live' }, { seen: 'spent' }, { card: 'R1' }] as const)
    expect(hingeTell({ ...row, ...patch }, lane, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
