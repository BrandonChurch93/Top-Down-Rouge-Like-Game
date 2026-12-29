import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { cindersStrike } from '../../../src/world/marks/strike-cinders';
import { item, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
const disk = { kind: 'round', x: 3, y: -2, r: .95, hole: 0 } as const;

it('paints only the landing embers and cage, leaving the rider and held A5 rim clear', () => {
  const ember = 'fx-steel/embers', cage = 'field-la6/enemy_la6_the_ashen_monarch_phase3_open';
  const load = (land: string, key: string) => {
    const pack = JSON.parse(readFileSync('public/assets/' + land + '/pack.json', 'utf8')) as PackJson;
    return { ...pack, frames: { [key]: pack.frames[key]! } };
  };
  const sparks = load('common', ember), bowl = load('la6', cage);
  const { sink, parts } = recorder(0, 100);
  const crops: string[] = [];
  let cy = 0;
  const paint: PictureSink = { ...sink, part(key, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, add, x0, y0, x1, y1) {
    const f = (key === cage ? bowl : sparks).frames[key]!;
    expect(add).toBe(false);
    expect([x0, x1].map(u => Math.round(f.w*(ax! + (u-x)/sx)))).toEqual(key === cage ? [242,282] : [39,69]);
    expect([y0, y1].map(v => Math.round(f.h*(ay! + (v-y)/sy)))).toEqual(key === cage ? [115,163] : [14,40]);
    const r = key === cage ? 1.4 : disk.r;
    expect(Math.hypot(x-disk.x, y-disk.y) + Math.hypot(x1-x, y1-y)).toBeLessThan(r + n.outsetL - w.dark - w.pale);
    if (key === cage) cy = y;
    crops.push(key);
  } };
  const first = item('hazard', { lordMark: true, card: 'A5', strikeBeat: 1, form: 'live', liveAt: 100 });
  const held = { ...first, strikeBeat: 2, lingeringSector: true, endAt: 100 + ticksOf(2.37) } as const;
  const chain = { ...first, card: 'A6' };
  const landing = { ...disk, r: 1.4 };
  hold(sparks);
  hold(bowl);
  try {
    cindersStrike(first, disk, paint, n, w);
    expect(crops.splice(0)).toEqual(Array(7).fill(ember));
    cindersStrike(held, disk, { ...paint, now: 100 + ticksOf(.75) }, n, w);
    expect(crops.splice(0)).toEqual(Array(7).fill(ember));
    parts.length = 0;
    cindersStrike(held, disk, { ...paint, now: 100 + ticksOf(1.2) }, n, w);
    expect(parts.some(p => p.shape === 'disc')).toBe(true);
    cindersStrike({ ...first, card: 'A4' }, disk, paint, n, w);
    cindersStrike(chain, landing, { ...paint, riderBox: () => ({ x0: 1, y0: -4, x1: 5, y1: 0 }) }, n, w);
    expect(crops).toHaveLength(0);
    const end = { ...paint, now: 100 + ticksOf(.4) - 1 };
    cindersStrike(chain, landing, end, n, w);
    expect(cy).toBeLessThan(disk.y);
    cindersStrike({ ...chain, flags: REDUCE_MOTION_BIT }, landing, end, n, w);
    expect(cy).toBe(disk.y);
    expect(crops.splice(0)).toEqual([cage, cage]);
    parts.length = 0;
    cindersStrike(chain, landing, cutSink(paint, lessOf([[1, 0, disk.x]]), .001), n, w);
    expect(crops).not.toContain(cage);
    expect(parts.some(p => p.shape === 'box')).toBe(true);
  } finally { drop(bowl); drop(sparks); }
});

function draw(age: number, more: Partial<WorldItem> = {}, shape: Card = disk, covered = false) {
  const { sink, parts } = recorder(0, 100 + age);
  if (covered) sink.riderBox = () => ({ x0: 2, y0: -3, x1: 4, y1: -1 });
  cindersStrike(item('hazard', { lordMark: true, card: 'A5', strikeBeat: 1, form: 'live',
    liveAt: 100, ...more }), shape, sink, n, w);
  return parts;
}

it('starts a single short spray on each Litany landing, never on the held tail', () => {
  const second = { strikeBeat: 2 };
  const onset = ticksOf(.75);
  expect(draw(0).some(p => p.shape === 'diamond')).toBe(true);
  expect(draw(ticksOf(.3) - 1)).toEqual([]);
  expect(draw(onset - 1, second)).toEqual([]);
  expect(draw(onset, second).some(p => p.shape === 'diamond')).toBe(true);
  expect(draw(ticksOf(1.05), second)).toEqual([]);
});

it('rebounds the censer at disk cutoff and leaves the delayed lance untouched', () => {
  const chain = { card: 'A6' };
  const landing = { ...disk, r: 1.4 };
  expect(draw(ticksOf(.4) - 1, chain, landing).some(p => p.shape === 'box')).toBe(true);
  expect(draw(ticksOf(.4), chain, landing)).toEqual([]);
  expect(draw(0, { ...chain, strikeBeat: 2 })).toEqual([]);
  expect(draw(0, chain, { ...landing, kind: 'wedge', dir: 1, half: .1 })).toEqual([]);
});

it('keeps both impacts inside the rim and off the rider, spent shells and holes', () => {
  for (const card of ['A5', 'A6']) {
    const parts = draw(6, { card });
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const pad = p.shape === 'box' || p.shape === 'diamond' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
      expect(Math.hypot(p.x - disk.x, p.y - disk.y) + pad).toBeLessThan(disk.r + n.outsetL - w.dark - w.pale);
    }
    expect(draw(6, { card }, disk, true)).toEqual([]);
    expect(draw(6, { card, seen: 'spent' })).toEqual([]);
    expect(draw(6, { card, form: 'tell' })).toEqual([]);
    expect(draw(6, { card, lordMark: undefined })).toEqual([]);
    expect(draw(6, { card }, { ...disk, hole: .3 })).toEqual([]);
  }
});
