import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps the painted Keep forepaw inside the live G2 capsule tip and falls back without its sheet', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const item = { kind: 'hazard', form: 'live', card: 'G2', rushLand: 'LA1', flags: 0,
    liveAt: 10, endAt: 20, pounceAngle: 1.2, liveCapsule: { x0: 0, y0: 0, x1: 3, y1: 4, r: .5 } } as WorldItem;
  const sink = { now: 15, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
  hold(pack);
  try {
    rush(item, sink);
    expect(sink.add).not.toHaveBeenCalled();
    expect(sink.part).toHaveBeenCalledTimes(1);
    const [key, x, y, w, h, turn, , , ax, ay, , left, top, right, bottom] = sink.part.mock.calls[0]!;
    expect(key).toBe('body-la1-giant-gargoyle-hound/pounce-strike-1');
    expect([x, y]).toEqual([3, 4]);
    expect(turn).toBeCloseTo(1.2 - .73);
    const px = w / 190;
    expect(h / 106).toBeCloseTo(px);
    expect([left - x, top - y, right - x, bottom - y].map((d, i) =>
      Math.round((d + (i % 2 ? ay * h : ax * w)) / px))).toEqual([144, 86, 172, 106]);
    expect(Math.hypot(right - left, bottom - top)).toBeLessThan(2 * item.liveCapsule!.r);
  } finally {
    drop(pack);
  }
  rush(item, sink);
  expect(sink.part).toHaveBeenCalledTimes(1);
  expect(sink.add.mock.calls.map(call => call[0])).toEqual(Array(7).fill('tri'));
});
