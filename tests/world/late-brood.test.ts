import { expect, it } from 'vitest';
import { lateBrood } from '../../src/world/late-brood';
import { recorder } from '../scenes/level/run';

it('grows four local shadow keys, holds the rise and leaves no late brood after the fade', () => {
  const paint = (t: number, fade = 1, still = false) => {
    const rec = recorder();
    lateBrood(rec.sink, 2, -1, .2, t, fade, still);
    expect(rec.pictures).toHaveLength(0);
    for (const p of rec.parts) {
      expect(Math.hypot(p.x - 2, p.y + 1) + Math.hypot(p.sx, p.sy)).toBeLessThan(.2);
    }
    return rec.parts;
  };
  let width = 0;
  for (const t of [.0625, .3125, .5625, .8125]) {
    const widest = Math.max(...paint(t).map(p => p.sx));
    expect(widest).toBeGreaterThan(width);
    width = widest;
  }
  expect(paint(.8, 1, true)).toEqual(paint(.95, 1, true));
  expect(paint(1)).toEqual(paint(1.1));
  const opacity = (f: number) => paint(1, f).reduce((sum, p) => sum + p.alpha, 0);
  expect(opacity(.5)).toBeLessThan(opacity(1));
  expect(paint(1, 0)).toHaveLength(0);
});
