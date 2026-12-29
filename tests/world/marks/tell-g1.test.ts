import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { boxHole, cutSink, holedSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { thornTell } from '../../../src/world/marks/tell-g1';
import { enter, hazards, lordFixture, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, item, recorder } from './raster';

it('turns the live wand bud inside the G1 crescent but never over a rider or area cut', () => {
  const key = 'field-la7/enemy_la7_the_gloaming_queen_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const n = paintNumbers(true), w = widths(n, 1/48, true, 1/96);
  function draw(dir: number, t: number, flags = 0) {
    const card = { kind: 'wedge', dir, x: 1, y: -2, half: 55*Math.PI/180, r: 2.6, hole: 0 } as const;
    const row = item('hazard', { card: 'G1', lordMark: true, form: 'tell', mark: 'cone.front', t, flags });
    const { sink, parts } = recorder();
    const buds: number[][] = [];
    const into: PictureSink = { ...sink, part(frame, x, y, sx, sy, turn, _tint, _alpha, ax, ay, _add, left, top, right, bottom) {
      expect(frame).toBe(key);
      expect([left, right].map(u => Math.round(206*(ax! + (u-x)/Math.abs(sx))))).toEqual([172, 204]);
      expect([top, bottom].map(v => Math.round(320*(ay! + (v-y)/sy)))).toEqual([252, 310]);
      const glint = parts.find(p => p.colour === 0xc8ac79)!;
      expect(inPart(glint, x, y)).toBe(true);
      for (const u of [left-x, right-x]) for (const v of [top-y, bottom-y]) {
        const px = x + u*Math.cos(turn) - v*Math.sin(turn);
        const py = y + u*Math.sin(turn) + v*Math.cos(turn);
        expect(inPart(parts[0]!, px, py)).toBe(true);
        expect(Math.cos(Math.atan2(py-card.y, px-card.x)-glint.rot)).toBeGreaterThan(Math.cos(glint.p0));
      }
      buds.push([x, y, turn]);
    } };
    thornTell(row, card, into, n, w);
    if (buds.length) {
      const [x, y] = buds[0]!;
      const rider = boxHole(x!-.1, y!-.1, x!+.1, y!+.1)!;
      thornTell(row, card, holedSink(into, rider, .001), n, w);
      thornTell(row, card, cutSink(into, lessOf([[1, 0, x!]]), .001), n, w);
      thornTell({ ...row, pale: .6 }, card, into, n, w);
      expect(buds).toHaveLength(1);
    }
    return buds;
  }
  expect(draw(0, .5)).toEqual([]);
  hold(cut);
  try {
    for (const dir of [0, Math.PI]) {
      for (const t of [0, .5, 1]) expect(draw(dir, t)).toHaveLength(1);
      expect(draw(dir, .2, REDUCE_MOTION_BIT)).toEqual(draw(dir, 0));
    }
  } finally { drop(cut); }
});

it('runs a bronze accent up the real G1 tell without crossing its locked fan or painting the live bloom', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  untilStep(f, 'tell', 'G1');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const id = hazards(f)[0]!.id;
  const row = scene.list(f.state, 0).find(v => v.kind === 'hazard' && v.id === id && !v.line && !v.edges)!;
  const card = cardOf(row);
  if (card.kind !== 'wedge') throw new Error('missing Queen fan');
  const n = paintNumbers(true), w = widths(n, 1 / 48, true, 1 / 96);
  for (const dir of [card.dir, 0, Math.PI]) {
    const draw = (t: number, flags = 0) => {
      const { sink, parts } = recorder();
      expect(thornTell({ ...row, t, flags }, { ...card, dir }, sink, n, w)).toBe(true);
      for (const p of parts) {
        expect([p.shape, p.x, p.y]).toEqual(['sector', card.x, card.y]);
        expect(p.sx).toBeLessThanOrEqual(card.r);
        expect(p.p1).toBeGreaterThan(0);
        expect(Math.abs(p.rot - dir) + p.p0).toBeLessThan(card.half);
      }
      return parts;
    };
    const start = draw(0), middle = draw(.5), end = draw(1);
    expect(start[0]!.sx).toBeLessThan(middle[0]!.sx);
    expect(middle[0]!.sx).toBeLessThan(end[0]!.sx);
    if (dir === 0 || dir === Math.PI) {
      const height = (parts: typeof start) => Math.sin(parts.find(p => p.colour === 0xc8ac79)!.rot);
      expect(height(start)).toBeGreaterThan(height(end));
    }
    expect(draw(.2, REDUCE_MOTION_BIT)).toEqual(start);
    expect(draw(1, REDUCE_MOTION_BIT)).toEqual(end);
  }
  const { sink, parts } = recorder();
  for (const patch of [{ form: 'live' }, { lordMark: undefined }, { seen: 'spent' }, { card: 'G8' }] as const) {
    expect(thornTell({ ...row, ...patch }, card, sink, n, w)).toBe(false);
  }
  expect(thornTell(row, { ...card, hole: .1 }, sink, n, w)).toBe(false);
  expect(thornTell(row, { ...card, half: .001 }, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
