import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lateBrood } from '../../src/world/late-brood';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from './marks/raster';

it('lifts grit away from the four late-brood shadows without painting past the footfall', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const dust = 'fx-steel/dust-2', grit = 'fx-steel/grit';
  const cut = { ...pack, frames: { [dust]: pack.frames[dust]!, [grit]: pack.frames[grit]! } };
  function paint(t: number, fade = 1, still = false) {
    const { sink, parts } = recorder();
    const flecks: { name: string; x: number; y: number; height: number; alpha: number }[] = [];
    sink.picture = (name, x, y, width, height, _rot, _tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      expect(Math.sign(width)).toBe(Math.sign(x));
      expect(Math.hypot(x, y) + Math.hypot(width, height)/2).toBeLessThan(.2);
      flecks.push({ name, x, y, height, alpha });
    };
    lateBrood(sink, 0, 0, .2, t, fade, still);
    return { parts, flecks };
  }
  const keys = [.0625, .3125, .5625, .8125];
  const fallback = keys.map(t => paint(t));
  hold(cut);
  try {
    for (const [i, t] of keys.entries()) {
      const { parts, flecks } = paint(t);
      expect(parts).toEqual(fallback[i]!.parts.filter(p => p.colour === 0x17151c));
      expect(flecks.map(p => p.name)).toEqual(i ? [dust, grit, dust, grit] : [dust, dust]);
    }
    expect(paint(.8, 1, true)).toEqual(paint(.95, 1, true));
    expect(paint(1)).toEqual(paint(1.1));
    const full = paint(1).flecks;
    for (const [i, p] of paint(1, .5).flecks.entries()) {
      expect(p.alpha).toBeCloseTo(full[i]!.alpha / 2);
      expect(p.height).toBeCloseTo(full[i]!.height / 2);
    }
    expect(paint(1, 0)).toEqual({ parts: [], flecks: [] });
  } finally { drop(cut); }
  expect(paint(keys[3]!)).toEqual(fallback[3]);
});
