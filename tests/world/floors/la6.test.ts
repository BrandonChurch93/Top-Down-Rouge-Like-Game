import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { buildAll } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { paintAshGround } from '../../../src/world/floors/la6';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

let pack: PackJson;
beforeAll(() => {
  const src = join(import.meta.dirname, '../../../assets-src');
  const passed = readdirSync(src).filter(part => part !== 'floor-la6').map(part => ({ part, why: 'isolated floor test' }));
  const result = buildAll({ src, passed });
  expect(result.faults).toEqual([]);
  pack = result.packs.get('la6').json;
  hold(pack);
});
afterAll(() => { if (pack) drop(pack); });

function view(x = 0, quality = 'high', lordRing?: WorldItem['lordRing']) {
  const pictures: Parameters<WorldSink['picture']>[] = [];
  const sink = { quality, add: () => {}, picture: (...args: Parameters<WorldSink['picture']>) => pictures.push(args) } as WorldSink;
  paintAshGround({ kind: 'ground', id: 0, x, y: 0, x2: 24, y2: 16, size: 0, size2: 0, angle: 0,
    arc: 0, facing: 1, look: 'LA6', form: '', t: 0, value: 0, flags: 0, lordRing }, sink);
  return pictures;
}

it('abuts packed rectangles across negative coordinates without stretching', () => {
  const base = view().filter(([name]) => name === 'floor-la6/base');
  const [, x, y, w, h] = base[0];
  expect(w / h).toBeCloseTo(760 / 328, 5);
  expect(x - w / 2).toBeLessThanOrEqual(-12);
  expect(y - h / 2).toBeLessThanOrEqual(-8);
  const cols = base.filter(p => p[2] === y).length;
  base.forEach((p, i) => {
    expect(p[1]).toBeCloseTo(x + i % cols * w);
    expect(p[2]).toBeCloseTo(y + Math.floor(i / cols) * h);
  });
  expect(base.at(-1)![1] + w / 2).toBeGreaterThanOrEqual(12);
  expect(base.at(-1)![2] + h / 2).toBeGreaterThanOrEqual(8);
});

it('keeps placements fixed while panning and thins only the dressing', () => {
  const middle = (x: number) => view(x).filter(p => Math.abs(p[1]) < 8);
  expect(middle(-2)).toEqual(middle(2));
  const high = view(), low = view(0, 'low');
  expect(low.length).toBeLessThan(high.length);
  expect(high).toEqual(expect.arrayContaining(low));
  expect(low.filter(p => p[0].endsWith('/base'))).toEqual(high.filter(p => p[0].endsWith('/base')));
});

it('keeps the entire molten fragment outside an offset locked ring', () => {
  const ring = { x: -1, y: 1, r: 5 };
  expect(view().some(p => p[0].endsWith('/fissure'))).toBe(false);
  const cracks = view(0, 'high', ring).filter(p => p[0].endsWith('/fissure'));
  expect(cracks.length).toBeGreaterThan(0);
  for (const [, x, y, w, h] of cracks)
    expect(Math.hypot(x - ring.x, y - ring.y) - Math.hypot(w, h) / 2).toBeGreaterThan(ring.r);
});
