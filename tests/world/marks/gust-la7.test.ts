import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { gustLA7 } from '../../../src/world/marks/gust-la7';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { GUST } from '../../../src/world/marks/numbers';
import { outline, recorder } from './raster';

it('keeps each Glade petal inside its separated puff and fades in place', () => {
  for (const span of GUST.puffL) for (const seed of [0, 1, 2, 3]) {
    const angle = .8 + seed * 1.6;
    function draw(alpha: number) {
      const { sink, parts } = recorder();
      gustLA7(sink, -2, 3, angle, span, alpha, seed);
      return parts;
    }
    const full = draw(1);
    expect(full.length).toBeGreaterThanOrEqual(2);
    expect(full.length).toBeLessThanOrEqual(5);
    expect(draw(.25)).toEqual(full.map(p => ({ ...p, alpha: p.alpha / 4 })));
    expect(draw(0)).toEqual([]);
    for (const p of full) {
      expect(p.shape).toBe('disc');
      for (const { x, y } of outline(p)) {
        expect(Math.hypot(x + 2, y - 3)).toBeLessThan(span / 2);
        const across = (y - 3) * Math.cos(angle) - (x + 2) * Math.sin(angle);
        expect(Math.abs(across)).toBeLessThan(span * GUST.broadOf[0] / 2);
      }
    }
  }
});

it('carries Glade bell petals hem-first inside the original gust puff and fades without rotating', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'arena-la7/rim_0';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const { sink, parts } = recorder();
  const angle = 2.3;
  const lobes: number[][] = [];
  const alphas: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, _sx, _sy, rot, _tint, alpha, _ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect(Math.cos(rot + Math.PI / 2 - angle)).toBeGreaterThan(.98);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x + u*Math.cos(rot) - v*Math.sin(rot), dy = y + u*Math.sin(rot) + v*Math.cos(rot);
      expect(Math.hypot(dx, dy)).toBeLessThan(.5);
      expect(Math.abs(dy*Math.cos(angle) - dx*Math.sin(angle))).toBeLessThan(GUST.broadOf[0] / 2);
    }
    lobes.push([x, y, rot, ay! * 64]);
    alphas.push(alpha);
  } };
  hold(cut);
  try {
    for (const seed of [0, 3]) {
      gustLA7(draw, 0, 0, angle, 1, 1, seed);
      const full = lobes.splice(0);
      expect(full.map(l => l[3])).toEqual(seed ? [13.5, 13.5] : [31.5, 31.5]);
      gustLA7(draw, 0, 0, angle, 1, .5, seed);
      expect(lobes.splice(0)).toEqual(full);
      expect(alphas.splice(0)).toEqual([.69, .86, .345, .43]);
      expect(parts.pop()?.alpha).toBe(.26);
    }
    parts.length = 0;
    gustLA7(draw, 0, 0, angle, 1, 0, 3);
    expect(parts).toHaveLength(0);
    gustLA7(cutSink(draw, lessOf([[1, 0, 0]]), .001), 0, 0, angle, 1, 1, 3);
    expect(lobes).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  parts.length = 0;
  gustLA7(draw, 0, 0, angle, 1, 1, 3);
  expect(parts.map(p => p.shape)).toEqual(['disc', 'disc', 'disc']);
});
