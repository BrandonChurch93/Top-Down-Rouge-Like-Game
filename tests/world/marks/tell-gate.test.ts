import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { holedSink } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { laneFrame } from '../../../src/world/marks/shapes';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, rideRound, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it.each(['V2', 'V4'])('%s seats Vane’s steel inside each running chevron and keeps the bare warning when covered', code => {
  const f = lordFixture({ land: 1 }), scene = new SceneModel();
  enter(f);
  const pair = code === 'V4';
  if (pair) toPhase(f, 3);
  rideRound(f, 2, pair ? -2.2 : .65);
  untilStep(f, 'tell', code);
  scene.tick(f.state, []);
  const row = scene.list(f.state, 0).find(i => i.kind === 'hazard' && i.card === code && !i.line && !i.edges)!;
  const card = cardOf(row);
  if (card.kind !== 'lane' || !card.square) throw Error('Expected the locked Gate lane');
  const { len, reach, turn } = laneFrame(card);
  const u = Math.cos(turn), v = Math.sin(turn);
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const key = pair ? 'body-la1-castellan-vane/p3-v4-strike-2' : 'body-la1-castellan-vane/p1-v2-strike-2';
  const frame = pack.frames[key]!;
  const draw = (t: number, flags = 0, blocked?: 'rider' | 'clip') => {
    const { sink, parts } = recorder(1/48, f.state.clock.tick);
    const part = vi.fn(), out = { ...sink, part };
    if (blocked === 'rider') out.riderBox = () => ({ x0: -100, y0: -100, x1: 100, y1: 100 });
    hazard({ ...row, t, flags }, blocked === 'clip'
      ? holedSink(out, { x: card.x, y: card.y, ux: u, uy: v, half: len + 2*reach, wide: card.r }, .001) : out);
    return { parts, heads: part.mock.calls };
  };
  const bare = draw(.5);
  expect(bare.parts.length).toBeGreaterThan(0);
  hold(pack);
  try {
    expect(draw(.5, 0, 'rider')).toEqual(bare);
    expect(draw(.5, 0, 'clip').heads).toHaveLength(0);
    expect(draw(.01, REDUCE_MOTION_BIT).heads).toEqual(draw(.02, REDUCE_MOTION_BIT).heads);
    // Last Gate here ends on the ring. Only the forward cut meets
    // the rim at the stop; its clipped schematic wings must remain.
    if (pair) {
      expect(draw(1).heads).toHaveLength(1);
      expect(draw(1).parts).toEqual(draw(1, 0, 'rider').parts);
    }
    const stop = pair ? .8 : 1;
    const positions = [0, stop/2, stop].map(t => {
      const { heads, parts } = draw(t);
      expect(heads).toHaveLength(pair ? 2 : 1);
      expect(parts).toEqual(draw(t, 0, 'rider').parts);
      return heads.map(([name, x, y, sx, sy, angle, , , ax, ay, , left, top, right, bottom]) => {
        expect(name).toBe(key);
        expect(angle).toBeCloseTo(turn);
        const crop = [ax + (left-x)/sx, ay + (top-y)/sy, ax + (right-x)/sx, ay + (bottom-y)/sy]
          .map((q, i) => Math.round(q * (i % 2 ? frame.h : frame.w)));
        expect(crop).toEqual(pair ? [201, 38, 246, 65] : [291, 30, 346, 74]);
        const along = (x-card.x)*u + (y-card.y)*v + reach;
        expect(along + left-x).toBeGreaterThan(0);
        expect(along).toBeLessThan(len + 2*reach);
        expect((y-card.y)*u - (x-card.x)*v).toBeCloseTo(0);
        expect(Math.max(y-top, bottom-y)).toBeLessThan(card.r);
        return along;
      });
    });
    positions[0]!.forEach((start, i) => {
      const end = positions[2]![i]!;
      expect(end).toBeGreaterThan(start);
      expect(positions[1]![i]).toBeCloseTo(start + (end-start) * (pair ? .25 : .5));
    });
  } finally { drop(pack); }
});
