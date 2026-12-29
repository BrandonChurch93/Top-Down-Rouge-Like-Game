import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { burstLA6 } from '../../../src/world/bodies/burst-la6';
import { recorder } from '../marks/raster';

it('throws the packed chimney and both riveted straps on the old debris paths, then cools the scrap', ({ onTestFinished }) => {
  const { sink, parts } = recorder();
  burstLA6(sink, 0, 0, 1, .5, 1, true);
  const roots = parts.filter(p => p.shape === 'box' && (p.sx === .18 || p.sx === .29));
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const scrap = (t: number, fade: number) => {
    const pieces: { x: number; y: number; alpha: number }[] = [];
    sink.picture = (key, x, y, _w, _h, _a, _tint, alpha, _ax, _ay, _add, _cut, bend) => {
      expect(key).toBe('field-la6-tough/enemy_la6_magma_imp_strike');
      expect(bend?.pins).toBeDefined();
      pieces.push({ x, y, alpha });
    };
    burstLA6(sink, 0, 0, 1, t, fade, true);
    return pieces;
  };
  const air = scrap(.5, 1);
  expect(air.filter(p => p.alpha === 1)).toEqual(roots.map(({x, y}) => ({ x, y, alpha: 1 })));
  expect(air.filter(p => p.alpha === .5)).toHaveLength(2);
  expect(scrap(1, .4).map(p => p.alpha)).toEqual([.4, .4, .4]);
  expect(scrap(1, 0)).toEqual([]);
});

it('keeps the broken boiler local and fades the landed scrap without relighting it', () => {
  const h = .67;
  function draw(t: number, fade = 1, tough = false) {
    const { sink, parts } = recorder();
    burstLA6(sink, 3, -2, h, t, fade, tough);
    return parts;
  }
  expect(draw(0)).not.toEqual(draw(.5));
  expect(draw(.5)).not.toEqual(draw(.5, 1, true));
  for (let i = 0; i <= 60; i++) {
    for (const p of draw(i/60)) {
      const bound = Math.hypot(p.sx, p.sy) * (p.shape === 'disc' ? 1 : .5);
      expect(Math.hypot(p.x - 3, p.y + 2) + bound).toBeLessThanOrEqual(.7*h);
    }
  }
  const cold = draw(1);
  expect(cold.length).toBeGreaterThan(0);
  expect(cold.some(p => p.shape === 'diamond')).toBe(false);
  expect(draw(1, .4)).toEqual(cold.map(p => ({ ...p, alpha: .4*p.alpha })));
  expect(draw(1, 0)).toEqual([]);
});
