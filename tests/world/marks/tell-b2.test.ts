import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { gatesTell } from '../../../src/world/marks/tell-b2';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

it('B2 foam closes toward the inner circle without touching the locked 70° causeway', () => {
  const n = paintNumbers();
  const w = widths(n, 1 / 64, true, 1 / 96);
  const card = { kind: 'wedge', x: 4, y: -3, r: 5.5, hole: 2, dir: Math.PI / 2, half: 145 * Math.PI / 180 } as const;
  function draw(t: number, flags = 0) {
    const { sink, parts } = recorder();
    expect(gatesTell(item('hazard', { form: 'tell', t, flags }), card, sink, n, w)).toBe(true);
    let clearance = Infinity;
    let nearest = Infinity;
    let farthest = 0;
    let facing = Infinity;
    let left = false, right = false;
    for (const p of parts) {
      const x = p.x - card.x, y = p.y - card.y;
      if (p.shape === 'tri' && p.colour === n.palette.bright) {
        const r = Math.hypot(x, y);
        nearest = Math.min(nearest, r);
        farthest = Math.max(farthest, r);
        facing = Math.min(facing, -(x * Math.cos(p.rot) + y * Math.sin(p.rot)) / r);
        left ||= x < 0 && y < 0;
        right ||= x > 0 && y < 0;
      }
      // The opening points down the negative y axis. Include every edge
      // endpoint and the complete round caps, not just the tooth centres.
      function check(dx: number, dy: number, pad: number) {
        const r = Math.hypot(dx, dy);
        const side = Math.abs(dx) * Math.cos(35 * Math.PI / 180) + dy * Math.sin(35 * Math.PI / 180);
        clearance = Math.min(clearance, side - pad, r - 2 - pad, 5.5 - r - pad);
      }
      if (p.shape === 'disc') check(x, y, p.sx);
      else for (const edge of sidesOf(p).sides) check(edge.ax - card.x, edge.ay - card.y, 0);
    }
    expect(left && right).toBe(true);
    expect(facing).toBeCloseTo(1);
    expect(clearance).toBeGreaterThanOrEqual(-1e-8);
    expect(parts.some(p => p.colour === n.edge)).toBe(true);
    return { nearest, farthest };
  }
  const start = draw(0), mid = draw(.5), end = draw(1);
  expect(start.farthest).toBeGreaterThan(5);
  expect(end.nearest).toBeLessThan(2.5);
  expect(mid.nearest).toBeCloseTo((start.nearest + end.nearest) / 2);
  expect(draw(.8, REDUCE_MOTION_BIT)).toEqual(mid);
});

it('carries the strike foam between the moving rows, behind every sign and clear of both banks', () => {
  const key = 'finale-la3/enemy_la3_the_drowned_baron_k6';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers(), w = widths(n, 1 / 64, true, 1 / 96);
  const card = { kind: 'wedge', x: 4, y: -3, r: 5.5, hole: 2, dir: Math.PI / 2, half: 145 * Math.PI / 180 } as const;
  const margin = Math.max(w.pale, w.dark + w.pale - n.outsetL);
  function draw(t: number, flags = 0) {
    const it = item('hazard', { form: 'tell', card: 'B2', lordMark: true, t, flags });
    const { sink, parts } = recorder();
    const radii: number[] = [];
    const out: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(parts).toHaveLength(0);
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([148, 248]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([160, 182]);
      const dx = x - card.x, dy = y - card.y, r = Math.hypot(dx, dy);
      expect(dx * Math.cos(rot) + dy * Math.sin(rot)).toBeCloseTo(0);
      const side = Math.abs(dx) * Math.cos(35 * Math.PI / 180) + dy * Math.sin(35 * Math.PI / 180);
      expect(Math.min(side, r - card.hole, card.r - r) - Math.hypot(x1 - x, y1 - y)).toBeGreaterThanOrEqual(margin - 1e-8);
      radii.push(r);
    } };
    gatesTell(it, card, out, n, w);
    const bare = recorder();
    gatesTell(it, card, bare.sink, n, w);
    expect(parts).toEqual(bare.parts);
    return radii;
  }
  expect(draw(0)).toHaveLength(0);
  hold(loaded);
  try {
    const start = draw(0), mid = draw(.5), end = draw(1);
    for (const row of [start, mid, end]) expect(row).toHaveLength(38);
    expect(Math.max(...start)).toBeGreaterThan(Math.max(...end));
    mid.forEach((r, i) => expect(r).toBeCloseTo((start[i]! + end[i]!) / 2));
    expect(draw(.8, REDUCE_MOTION_BIT)).toEqual(mid);
  } finally { drop(loaded); }
});
