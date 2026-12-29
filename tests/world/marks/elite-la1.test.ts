import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { eliteContact } from '../../../src/world/marks/elite';
import { holedSink } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('runs the single painted Houndmaster collar ahead of the taut chain inside the live box', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const lane = { kind: 'lane' as const, x: 0, y: 0, x2: 1.92, y2: 2.56, r: .275, square: true, reach: 0 };
  const box = { x: 0, y: 0, hx: .195, hy: .26, w: .275 };
  const item = { kind: 'hazard', form: 'live', card: 'Chain-Collar Lash, Houndmaster',
    liveAt: 10, endAt: 23, flags: 0, liveBox: box } as WorldItem;
  const sink = { now: 10, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
  hold(pack);
  try {
    for (const now of [9, 23]) eliteContact(item, lane, { ...sink, now });
    expect(sink.add).not.toHaveBeenCalled();
    expect(sink.part).not.toHaveBeenCalled();
    for (const [now, distance] of [[13, .8], [22, 2.875]]) {
      box.x = .6*distance;
      box.y = .8*distance;
      eliteContact(item, lane, { ...sink, now });
      expect(sink.part).toHaveBeenCalledTimes(1);
      const [key, x, y, sx, sy, angle, , , ax, ay, , l, top, r, bottom] = sink.part.mock.calls[0]!;
      expect(key).toBe('body-la1-houndmaster/lash-strike-3');
      expect([x,y]).toEqual([box.x,box.y]);
      const px = sx/143;
      expect(px).toBeCloseTo(sy/144, 8);
      expect(ax*143).toBeCloseTo(103.5);
      expect(ay*144).toBeCloseTo(9.5);
      expect((r-l)/px).toBeCloseTo(23);
      expect((bottom-top)/px).toBeCloseTo(19);
      const a = angle - Math.atan2(.8,.6);
      expect(a).toBeCloseTo(Math.PI/2 + .12 + .14*(now-10)/13);
      for (const u of [l-x,r-x]) for (const v of [top-y,bottom-y]) {
        expect(Math.abs(u*Math.cos(a)-v*Math.sin(a))).toBeLessThan(.325);
        expect(Math.abs(u*Math.sin(a)+v*Math.cos(a))).toBeLessThan(box.w);
      }
      const links = sink.add.mock.calls.slice(0,-2);
      const ends = links.map(([shape, cx, cy, w]) => .6*cx + .8*cy + (shape === 'box' ? w/2 : w));
      expect(Math.max(...ends)).toBeCloseTo(distance-.325);
      expect(sink.add.mock.calls.at(-2)![6]).toBe(0x100c0a);
      sink.add.mockClear();
      sink.part.mockClear();
    }
    eliteContact({ ...item, liveBox: { ...box, x: .03, y: .04, hx: .03, hy: .04 } }, lane, sink);
    expect(sink.add).toHaveBeenCalledTimes(11);
    sink.add.mockClear();
    eliteContact(item, lane, holedSink(sink, { x: box.x, y: box.y, ux: 1, uy: 0, half: .05, wide: .05 }, .001));
    expect(sink.add).toHaveBeenCalled();
    expect(sink.part).not.toHaveBeenCalled();
  } finally {
    drop(pack);
  }
  sink.add.mockClear();
  eliteContact(item, lane, sink);
  expect(sink.part).not.toHaveBeenCalled();
  expect(sink.add.mock.calls.at(-1)![0]).toBe('sector');
});
