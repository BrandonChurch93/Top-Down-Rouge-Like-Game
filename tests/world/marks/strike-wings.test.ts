import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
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

it('replaces each live vane with one Archon primary, leaving the dotted rim and cut edges clear', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'field-la8/enemy_la8_the_dawn_archon_phase3';
  const f = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: f } };
  const wave = (card: typeof first, fields: Partial<WorldItem>, now = 0, wall = false) => {
    const { sink, parts } = recorder();
    const paint: PictureSink = { ...sink, now, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, l, t, r, b) {
      expect([name, tint, alpha, add]).toEqual([key, 0xffffff, 1, false]);
      expect([l, r].map(u => Math.round(f.w * (ax! + (u - x) / sx)))).toEqual([345, 387]);
      expect([t, b].map(v => Math.round(f.h * (ay! + (v - y) / sy)))).toEqual([151, 172]);
      const c = Math.cos(rot), s = Math.sin(rot);
      for (const u of [l - x, r - x]) for (const v of [t - y, b - y]) {
        const dx = x - card.x + c * u - s * v, dy = y - card.y + s * u + c * v;
        expect(Math.hypot(dx, dy)).toBeLessThan(fields.part?.outer ?? card.r);
        expect(Math.hypot(dx, dy)).toBeGreaterThan(card.hole + (fields.card === 'R8' ? .5 : 0));
        expect(Math.cos(Math.atan2(dy, dx) - card.dir)).toBeGreaterThan(Math.cos(card.half));
        if (wall) expect(y + s * u + c * v).toBeGreaterThan(3);
      }
      sink.add('box', x, y, r - l, b - t, rot, tint, alpha);
    } };
    wingsStrike(item('hazard', { form: 'live', lordMark: true, card: 'R6', ...fields }), card,
      wall ? cutSink(paint, lessOf([[0, 1, 3]]), .001) : paint, n, w);
    return parts;
  };
  expect(wave(first, {})).toEqual(draw(first, {}));
  hold(sheet);
  try {
    for (const outer of [1.86, 4.5, 9]) {
      const live = wave(first, { strikeBeat: 2, mark: 'cone', part: { outer } });
      expect(live).toEqual(wave({ ...first, r: outer }, { strikeBeat: 1 }));
      expect(live.map(p => p.colour)).toEqual(Array(9).fill(0xffffff));
    }
    const held = { card: 'R8', lingeringSector: true, liveAt: 0, endAt: 600 } as const;
    const full = wave(terrace, held);
    expect(full.map(p => p.colour)).toEqual(Array(7).fill(0xffffff));
    expect(wave(terrace, held, 599)[3]!.sx).toBeLessThan(full[3]!.sx);
    expect(wave(terrace, held, 600)).toEqual([]);
    expect(wave(terrace, { ...held, flags: REDUCE_MOTION_BIT }, 599)).toEqual(full);
    const cut = wave({ ...first, dir: Math.PI }, {}, 0, true);
    expect(cut.some(p => p.colour === 0)).toBe(true);
    expect(cut.some(p => p.colour === 0xffffff)).toBe(true);
  } finally { drop(sheet); }
});
