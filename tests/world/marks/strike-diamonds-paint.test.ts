import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { holedSink } from '../../../src/world/marks/hole';
import { lordStrike } from '../../../src/world/marks/lord-strikes';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('fits each live Crown of Rime and its two rails inside its own band, splitting only on beat two', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const n = paintNumbers(false, 'red_green'), w = widths(n, 1/24, true, 1/48);
  const card = { kind: 'wedge' as const, x: -1, y: 2, dir: 2.91, half: Math.PI*285/360, r: 6.25, hole: 4.05 };
  const item = { kind: 'hazard', lordMark: true, card: 'F7', form: 'live', flags: 0,
    liveAt: 10, endAt: 30, strikeBeat: 1 } as WorldItem;
  const draw = (now: number, flags = 0) => {
    const sink = { now, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
    lordStrike({ ...item, flags }, card, sink, n, w);
    return sink;
  };
  hold(pack);
  try {
    for (const beat of [1, 2]) {
      const start = beat === 1 ? 10 : 40;
      if (beat === 2) {
        card.r = 4.05;
        card.hole = 1.8;
        card.dir += 1.2;
      }
      Object.assign(item, { liveAt: start, endAt: start+20, strikeBeat: beat });
      for (const tick of [start-1, start+20]) expect(draw(tick).part).not.toHaveBeenCalled();
      const count = draw(start+10).part.mock.calls.length;
      expect(count).toBeGreaterThan(2);
      for (const tick of [start, start+10, start+19]) {
        const sink = draw(tick);
        expect(sink.add).not.toHaveBeenCalled();
        expect(sink.part).toHaveBeenCalledTimes(beat === 2 && tick === start+19 ? 2*(count-2)+2 : count);
        for (const [key,x,y,sx,sy,a,tint,,ax,ay,,l,top,r,bottom] of sink.part.mock.calls) {
          expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase3_strike');
          expect(tint).toBe(0xffffff);
          expect(ax*320).toBeCloseTo(191);
          expect(ay*272).toBeCloseTo(52.5);
          expect(sx/320).toBeCloseTo(sy/272, 8);
          expect((r-l)*320/sx).toBeCloseTo(20);
          expect((bottom-top)*272/sy).toBeCloseTo(59);
          for (const u of [l-x,r-x]) for (const v of [top-y,bottom-y]) {
            const dx = x-card.x + u*Math.cos(a) - v*Math.sin(a);
            const dy = y-card.y + u*Math.sin(a) + v*Math.cos(a);
            const delta = Math.atan2(dy,dx)-card.dir;
            expect(Math.hypot(dx,dy)).toBeGreaterThan(card.hole+w.surround);
            expect(Math.hypot(dx,dy)).toBeLessThan(card.r-w.surround);
            expect(Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)))).toBeLessThan(card.half);
          }
        }
      }
      expect(draw(start, REDUCE_MOTION_BIT).part.mock.calls).toEqual(draw(start+19, REDUCE_MOTION_BIT).part.mock.calls);
    }
    const sink = { now: 50, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
    const [,x,y] = draw(50).part.mock.calls[0]!;
    lordStrike(item, card, holedSink(sink, { x, y, ux: 1, uy: 0, half: .03, wide: .03 }, .001), n, w);
    expect(sink.add).toHaveBeenCalled();
    expect(sink.part.mock.calls.some(call => call[1] === x && call[2] === y)).toBe(false);
    sink.part.mockClear();
    lordStrike(item, card, { ...sink, riderBox: () => ({ x0: -10, y0: -10, x1: 10, y1: 10 }) }, n, w);
    expect(sink.part).not.toHaveBeenCalled();
  } finally {
    drop(pack);
  }
  const bare = draw(50);
  expect(bare.part).not.toHaveBeenCalled();
  expect(bare.add).toHaveBeenCalled();
});
