import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { mirrorStrike } from '../../../src/world/marks/strike-mirror';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf, type Part } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
const disk = { kind: 'round', x: 3, y: -4, r: 1.1, hole: 0 } as const;
const radius = (p: Part) => Math.hypot(p.x - disk.x, p.y - disk.y);

it('fits the matching silver bark to each true blade, keeping the rim and wall clear', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  for (const card of ['G5', 'G7']) {
    const key = 'field-la7/enemy_la7_the_gloaming_queen_phase' + (card === 'G5' ? 2 : 3) + '_strike';
    const art = { ...pack, frames: { [key]: pack.frames[key]! } };
    const start = card === 'G5' ? .28 : 0;
    const target = { ...disk, r: card === 'G5' ? 1.15 : 1.1 };
    function paint(seconds: number, change: Partial<WorldItem> = {}, wall = false) {
      const { sink, parts } = recorder(0, 100 + ticksOf(seconds));
      const blades: number[][] = [];
      const part: PictureSink['part'] = (frame, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, add, x0, y0, x1, y1) => {
        expect(frame).toBe(key);
        expect(add).toBe(false);
        const reach = Math.hypot(x1-x0, y1-y0)/2;
        expect(Math.hypot(x-disk.x, y-disk.y) + reach).toBeLessThan(target.r - Math.max(0, w.dark + w.pale - n.outsetL));
        if (wall) expect(x-reach).toBeGreaterThan(disk.x);
        blades.push([x, y, rot]);
      };
      const into = Object.assign(sink, { part });
      mirrorStrike(item('hazard', { lordMark: true, card, form: 'live', liveAt: 100, ...change }),
        target, wall ? cutSink(into, lessOf([[1, 0, disk.x]]), .001) : into, n, w);
      return { parts, blades };
    }
    const original = paint(.6).parts.filter(p => p.colour !== n.edge);
    hold(art);
    try {
      const full = paint(.6);
      expect(full.blades).toHaveLength(6);
      expect(full.parts.every(p => p.colour === n.edge)).toBe(true);
      expect(full.blades).toEqual(original.map(p => [p.x, p.y, p.rot + Math.PI/2]));
      expect(paint(start).blades).not.toEqual(full.blades);
      expect(paint(start, { flags: REDUCE_MOTION_BIT })).toEqual(full);
      expect(paint(.6, { pale: .4 }).blades).toHaveLength(0);
      const clipped = paint(.6, {}, true);
      expect(clipped.blades.length).toBeGreaterThan(0);
      expect(clipped.blades.length).toBeLessThan(6);
    } finally { drop(art); }
  }
});

function draw(card: string, seconds: number, change: Partial<WorldItem> = {}) {
  const { sink, parts } = recorder(0, 100 + ticksOf(seconds));
  const row = item('hazard', { lordMark: true, card, form: 'live', liveAt: 100, ...change });
  const target = { ...disk, r: card === 'G5' ? 1.15 : 1.1 };
  mirrorStrike(row, target, sink, n, w);
  const limit = target.r - Math.max(0, w.dark + w.pale - n.outsetL);
  for (const p of parts) {
    if (p.shape === 'disc') expect(radius(p) + p.sx).toBeLessThan(limit);
    else for (const s of sidesOf(p).sides) {
      expect(Math.hypot(s.ax - disk.x, s.ay - disk.y)).toBeLessThan(limit);
    }
  }
  return parts;
}

it('closes G5 thorns and splinters G7 outward once, holding through the live extension', () => {
  for (const code of ['G5', 'G7']) {
    const first = draw(code, code === 'G5' ? .28 : 0);
    const hold = draw(code, .6);
    const tip = (parts: Part[]) => radius(parts.find(p => p.shape === 'tri' && p.colour !== n.edge)!);
    expect(hold.some(p => p.colour === n.edge)).toBe(true);
    expect(Math.sign(tip(hold) - tip(first))).toBe(code === 'G5' ? -1 : 1);
    expect(draw(code, code === 'G5' ? .9 : 2)).toEqual(hold);
    expect(draw(code, .28, { flags: REDUCE_MOTION_BIT })).toEqual(hold);
  }
});

it('never decorates a copy, a reused card, a tell, a spent disk or its edge pass', () => {
  for (const code of ['G5', 'G7']) {
    for (const change of [{ kind: 'enemy' }, { pale: .4 }, { lordMark: undefined },
      { form: 'tell' }, { seen: 'spent' }, { edges: true }] as const) {
      expect(draw(code, .5, change)).toEqual([]);
    }
  }
  expect(draw('G3', .5)).toEqual([]);
});
