import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SPOT } from '../../../src/world/marks/numbers';
import { warning } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps one low Kennel Call shadow under the neutral tell rim until release', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const item = { kind: 'warning', look: 'neutral', shape: 'circle', form: 'tell', mark: 'spot',
    card: 'Kennel Call, Houndmaster', x: 2, y: 3, size: .35, flags: 0, t: 0 } as WorldItem;
  const draw = (over: Partial<WorldItem>) => {
    const sink = { add: vi.fn(), picture: vi.fn() };
    warning({ ...item, ...over }, sink);
    return sink;
  };
  hold(pack);
  try {
    for (const t of [0, .5, 1]) {
      const sink = draw({ t });
      const rim = draw({ t, card: '' }).add.mock.calls;
      expect(rim.length).toBeGreaterThan(0);
      expect(sink.add.mock.calls.slice(1)).toEqual(rim);
      expect(sink.picture).toHaveBeenCalledTimes(1);
      const [key, x, y, w, h, angle, tint, alpha, ax, ay] = sink.picture.mock.calls[0]!;
      expect(key).toBe('body-la1-gargoyle-hound/arrival-2');
      expect([x, y, angle, tint, ax, ay]).toEqual([2, 3+.21*.35, 0, 0x494653, .5, 1]);
      expect(alpha).toBeLessThan(1);
      expect(h).toBeCloseTo((.28 + .24*t)*.35);
      expect(Math.hypot(w/2, Math.max(y-3, 3-y+h))).toBeLessThan(SPOT.close*.35);
    }
    expect(draw({ flags: REDUCE_MOTION_BIT, t: .9 }).picture.mock.calls).toEqual(draw({ t: .5 }).picture.mock.calls);
    expect(draw({ form: 'live' }).picture).not.toHaveBeenCalled();
    const cut = draw({ hole: { x: 1.9, y: 3, x2: 2.1, y2: 3, size: .04, size2: .1, angle: 0 } });
    expect(cut.picture).not.toHaveBeenCalled();
    expect(cut.add).toHaveBeenCalled();
  } finally {
    drop(pack);
  }
  const bare = draw({});
  expect(bare.picture).not.toHaveBeenCalled();
  expect(bare.add.mock.calls.some(([shape]) => shape === 'tri')).toBe(true);
});
