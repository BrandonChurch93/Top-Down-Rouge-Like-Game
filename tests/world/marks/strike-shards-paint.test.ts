import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { holedSink } from '../../../src/world/marks/hole';
import { lordStrike } from '../../../src/world/marks/lord-strikes';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { faultsTell } from '../../../src/world/marks/tell-f5';

import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('plants painted F2 shards inside the landing and F5 staff peaks below both live dot rails', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const n = paintNumbers(), w = widths(n, 1/24, true, 1/48);
  const disk = { kind: 'round' as const, x: 0, y: 0, r: .85, hole: 0 };
  const item = { kind: 'hazard', lordMark: true, card: 'F2', form: 'live', flags: 0,
    liveAt: 10, endAt: 30 } as WorldItem;
  const sink = (now: number) => ({ now, add: vi.fn(), picture: vi.fn(), part: vi.fn() });
  const impact = (now: number, flags = 0) => {
    const out = sink(now);
    lordStrike({ ...item, flags }, disk, out, n, w);
    return out;
  };
  hold(pack);
  try {
    for (const t of [9,30]) expect(impact(t).part).not.toHaveBeenCalled();
    const start = impact(10), late = impact(29);
    expect(start.part).toHaveBeenCalledTimes(3);
    expect(start.add.mock.calls.map(c => c[0])).toEqual(['disc','disc','disc']);
    expect(impact(29, REDUCE_MOTION_BIT).part.mock.calls).toEqual(start.part.mock.calls);
    for (const [i, call] of start.part.mock.calls.entries()) {
      const [key,,,sx,sy,,,,,,,l,top,r,bottom] = call;
      expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase3_strike');
      expect(sx/320).toBeCloseTo(sy/272, 8);
      expect(l + 7*sx/320).toBeCloseTo(start.add.mock.calls[i]![1]);
      expect(late.part.mock.calls[i]![14]).toBeCloseTo(bottom);
      expect(late.part.mock.calls[i]![12]).toBeGreaterThan(top);
      for (const x of [l,r]) for (const y of [top,bottom])
        expect(Math.hypot(x,y)).toBeLessThan(Math.min(disk.r, disk.r+n.outsetL-w.dark-w.pale));
    }
    for (const sign of [-1,1] as const) {
      const a = .41 + sign*Math.PI/2, u = Math.cos(a), v = Math.sin(a);
      const arm = { ...item, card: 'F5', mark: 'boltLine' as const, faultSide: sign };
      const lane = { kind: 'lane' as const, x: 0, y: 0, x2: 2*u, y2: 2*v, r: .45, square: true };
      const dots = sink(10), out = sink(10);
      faultsTell(arm, lane, dots, n, w);
      const edge = Math.min(...dots.add.mock.calls.map(([,x,y,r]) => sign*(y*u-x*v)-r));
      expect(edge).toBeLessThan(lane.r);
      lordStrike(arm, lane, out, n, w);
      expect(out.add).not.toHaveBeenCalled();
      expect(out.part.mock.calls.length).toBeGreaterThan(1);
      for (const [key,x,y,sx,sy,angle,,,,,,l,top,r,bottom] of out.part.mock.calls) {
        expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase2_strike');
        expect(sx/320).toBeCloseTo(sy/272, 8);
        for (const p of [l-x,r-x]) for (const q of [top-y,bottom-y]) {
          const px = x+p*Math.cos(angle)-q*Math.sin(angle);
          const py = y+p*Math.sin(angle)+q*Math.cos(angle);
          expect(Math.abs(py*u-px*v)).toBeLessThan(edge);
          expect(px*u+py*v).toBeGreaterThanOrEqual(-1e-8);
          expect(px*u+py*v).toBeLessThanOrEqual(2+1e-8);
        }
      }
      const cut = sink(10);
      lordStrike(arm, lane, holedSink(cut, { x: u, y: v, ux: u, uy: v, half: 3, wide: 1 }, .001), n, w);
      expect(cut.part).not.toHaveBeenCalled();
      expect(cut.add).not.toHaveBeenCalled();
    }
    const hidden = sink(10);
    lordStrike(item, disk, { ...hidden, riderBox: () => ({ x0: -1, x1: 1, y0: -1, y1: 1 }) }, n, w);
    expect(hidden.add).not.toHaveBeenCalled();
    expect(hidden.part).not.toHaveBeenCalled();
  } finally {
    drop(pack);
  }
  const bare = impact(10);
  expect(bare.part).not.toHaveBeenCalled();
  expect(bare.add.mock.calls.filter(c => c[0] === 'tri')).toHaveLength(24);
});
