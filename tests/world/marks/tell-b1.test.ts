import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { anchorTell } from '../../../src/world/marks/tell-b1';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const disk = { kind: 'round', x: 3, y: -1, r: 1.35, hole: 0 } as const;
const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);

function draw(t: number, flags = 0) {
  const { sink, parts } = recorder();
  expect(anchorTell(item('hazard', { card: 'B1', form: 'tell', flags, t }), disk, sink, n, w)).toBe(true);
  for (const p of parts) expect(Math.hypot(p.x - disk.x, p.y - disk.y) + p.sx).toBeLessThanOrEqual(disk.r + 1e-8);
  return parts.filter(p => p.colour === n.palette.bright);
}

it('closes one bubble rim straight into the locked anchor point without orbiting', () => {
  const start = draw(0), halfway = draw(.5);
  expect(start.length).toBeGreaterThan(3);
  expect(halfway).toHaveLength(start.length);
  start.forEach((p, i) => {
    expect(Math.hypot(p.x - disk.x, p.y - disk.y)).toBeGreaterThan(1);
    expect(halfway[i]!.x).toBeCloseTo((p.x + disk.x) / 2);
    expect(halfway[i]!.y).toBeCloseTo((p.y + disk.y) / 2);
  });
  expect(draw(.8, REDUCE_MOTION_BIT)).toEqual(halfway);
  expect(draw(1)).toMatchObject([{ x: disk.x, y: disk.y, shape: 'disc' }]);
});

it('never adds the converging rim to Mire Breath or a live strike', () => {
  const { sink, parts } = recorder();
  for (const row of [item('hazard', { card: 'B3', form: 'tell' }), item('hazard', { card: 'B1', form: 'live' })]) {
    expect(anchorTell(row, disk, sink, n, w)).toBe(false);
  }
  expect(parts).toEqual([]);
});

it('holds both packed flukes at their landing seats beneath the beads unless obstructed', () => {
  const key = 'field-la3/enemy_la3_the_drowned_baron_strike';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  const reach = disk.r - w.dark - w.surround;
  function warning(t: number, flags = 0, rider = false, cut = false) {
    const { sink, parts } = recorder();
    const sides: number[] = [];
    const out: PictureSink = { ...sink,
      riderBox: () => rider ? { x0: disk.x, x1: disk.x + disk.r, y0: disk.y - .1, y1: disk.y + .1 } : null,
      part(name, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(parts).toHaveLength(0);
        expect(name).toBe(key);
        const side = Math.sign(sx);
        expect(x).toBeCloseTo(disk.x + side * .47 * reach);
        expect(y).toBe(disk.y);
        expect(y1 - y0).toBeCloseTo(.42 * reach);
        expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual(side > 0 ? [278, 320] : [320, 278]);
        expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([150, 210]);
        expect(Math.abs(x - disk.x) + Math.hypot(x1 - x, y1 - y)).toBeLessThan(disk.r - w.dark - w.pale);
        sides.push(side);
      },
    };
    const it = item('hazard', { card: 'B1', lordMark: true, form: 'tell', flags, t });
    anchorTell(it, disk, cut ? cutSink(out, lessOf([[1, 0, disk.x]]), .001) : out, n, w);
    if (!cut) {
      const bare = recorder();
      anchorTell(it, disk, bare.sink, n, w);
      expect(parts).toEqual(bare.parts);
    }
    return sides;
  }
  expect(warning(0)).toEqual([]);
  hold(loaded);
  try {
    for (const t of [0, .5, 1]) expect(warning(t)).toEqual([-1, 1]);
    expect(warning(.8, REDUCE_MOTION_BIT)).toEqual([-1, 1]);
    expect(warning(.5, 0, true)).toEqual([-1]);
    expect(warning(.5, 0, false, true)).toHaveLength(1);
  } finally { drop(loaded); }
});
