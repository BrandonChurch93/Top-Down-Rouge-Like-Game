import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { gust } from '../../../src/world/marks/gust';
import { gustLA5 } from '../../../src/world/marks/gust-la5';
import { holedSink } from '../../../src/world/marks/hole';
import { GUST, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('carries Frostpeak powder on the same separated Bull’s Trumpet puffs, clipped and fading in place', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const draw = (size: number, flags: number) => {
    const sink = { add: vi.fn(), picture: vi.fn() };
    gust({ kind: 'warning', look: 'gust', gustLand: 'LA5', form: 'live', x: 0, y: 0,
      size, size2: 3, x2: 0, y2: 0, flags } as WorldItem, sink);
    return sink;
  };
  const steps = [[1.5, 0], [2.9, REDUCE_MOTION_BIT]] as const;
  const bare = steps.map(([front, flags]) => draw(front, flags).add.mock.calls);
  hold(pack);
  try {
    for (const [i, [front, flags]] of steps.entries()) {
      const sink = draw(front, flags);
      expect(sink.add).not.toHaveBeenCalled();
      expect(sink.picture.mock.calls.length).toBeGreaterThan(0);
      expect(sink.picture.mock.calls.map(call => [call[0], ...call.slice(1,3), ...call.slice(5,8)]))
        .toEqual(bare[i]!.map(call => ['floor-la5/drift', ...call.slice(1,3), ...call.slice(5,8)]));
    }
    const span = GUST.puffL[1], angle = .84;
    const puff = (alpha: number) => {
      const sink = { add: vi.fn(), picture: vi.fn() };
      gustLA5(sink, 0, 0, angle, span, alpha, 3);
      return sink.picture.mock.calls;
    };
    const full = puff(1);
    expect(full).toHaveLength(4);
    expect(puff(.25)).toEqual(full.map(call => [...call.slice(0,7), call[7]/4, ...call.slice(8)]));
    expect(puff(0)).toEqual([]);
    for (const [,x,y,w,h,a] of full) {
      const along = x*Math.cos(a) + y*Math.sin(a);
      const across = y*Math.cos(a) - x*Math.sin(a);
      expect(Math.hypot(Math.abs(along)+w/2, Math.abs(across)+h/2)).toBeLessThan(span/2);
      expect(Math.abs(across)+h/2).toBeLessThan(span*GUST.broadOf[0]/2);
    }
    const sink = { add: vi.fn(), picture: vi.fn() };
    gustLA5(holedSink(sink, { x: 0, y: 0, ux: 1, uy: 0, half: .02, wide: .02 }, .001),
      0, 0, angle, span, 1, 3);
    expect(sink.picture).not.toHaveBeenCalled();
    expect(sink.add).toHaveBeenCalled();
  } finally {
    drop(pack);
  }
});
