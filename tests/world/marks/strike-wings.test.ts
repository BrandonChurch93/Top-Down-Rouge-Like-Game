import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { wingsStrike } from '../../../src/world/marks/strike-wings';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);
const first = { kind: 'wedge' as const, x: -2, y: 3, dir: -2.8, half: Math.PI / 4, hole: 1.5, r: 9 };
const terrace = { ...first, half: 37.5 * Math.PI / 180, hole: 2.1, r: 7.8 };

function draw(card: typeof first, fields: Partial<WorldItem>) {
  const { sink, parts } = recorder();
  wingsStrike(item('hazard', { form: 'live', lordMark: true, card: 'R6', ...fields }), card, sink, n, w);
  return parts;
}

function check(card: typeof first, fields: Partial<WorldItem>, outer: number) {
  const parts = draw(card, fields);
  expect(parts.some(p => p.colour === 0)).toBe(true);
  expect(parts.some(p => p.colour !== 0)).toBe(true);
  let far = 0;
  for (const p of parts) {
    const c = Math.cos(p.rot), s = Math.sin(p.rot);
    const half = p.sx * (p.shape === 'diamond' ? 0.36 : 0.5);
    for (const u of [-half, half]) for (const v of [-p.sy / 2, p.sy / 2]) {
      const x = p.x - card.x + u * c - v * s, y = p.y - card.y + u * s + v * c;
      expect(x * c + y * s).toBeGreaterThan(card.hole);
      expect(Math.cos(Math.atan2(y, x) - card.dir)).toBeGreaterThan(Math.cos(card.half));
      far = Math.max(far, Math.hypot(x, y));
    }
  }
  expect(far).toBeLessThan(outer);
  return far;
}

it('carries both First Light pairs with the live radius rather than the full preview', () => {
  for (const r of [1.86, 4.5, 9]) {
    const tip = check({ ...first, r }, { strikeBeat: 1 }, r);
    expect(tip).toBeGreaterThan(r - 0.15);
    expect(check(first, { strikeBeat: 2, mark: 'cone', part: { outer: r } }, r)).toBeCloseTo(tip);
  }
});

it('holds the Terrace veneer away from the dotted handover rim until the sector is spent', () => {
  const held = { card: 'R8', lingeringSector: true } as const;
  check(terrace, held, terrace.r);
  expect(draw(terrace, held)).toEqual(draw(terrace, { card: 'R8' }));
  expect(draw(terrace, held).every(p => Math.hypot(p.x - terrace.x, p.y - terrace.y) - p.sx / 2 > terrace.hole + 0.5)).toBe(true);
  expect(draw(terrace, { ...held, seen: 'spent' })).toEqual([]);
});

it('skips previews, handover, uncertain contact and other cards', () => {
  for (const t of [0, 0.5, 1]) expect(draw(first, { strikeBeat: 2, mark: 'cone', form: 'tell', t })).toEqual([]);
  expect(draw(first, { strikeBeat: 2, mark: 'cone' })).toEqual([]);
  expect(draw(first, { seen: 'spent' })).toEqual([]);
  expect(draw(first, { lordMark: undefined })).toEqual([]);
  expect(draw(first, { card: 'R7' })).toEqual([]);
});
