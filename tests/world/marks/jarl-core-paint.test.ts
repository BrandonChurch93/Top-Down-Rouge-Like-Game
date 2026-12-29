import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { eliteContact } from '../../../src/world/marks/elite';
import { holedSink } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('replaces only the five Glacial Cleave impact plates, never the tell or later shockwave', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const item = { kind: 'hazard', card: 'Glacial Cleave, Frost Giant Jarl', form: 'live',
    flags: 0, liveAt: 10, endAt: 16 } as WorldItem;
  const core = { kind: 'round' as const, x: 2, y: -1, r: .9, hole: 0 };
  const draw = (now: number, flags = 0) => {
    const sink = { add: vi.fn(), picture: vi.fn(), now };
    eliteContact({ ...item, flags }, core, sink);
    return sink;
  };
  const bare = draw(13);
  expect(bare.picture).not.toHaveBeenCalled();
  const plates = bare.add.mock.calls.filter(c => c[0] === 'tri' && c[6] === 0x0f1825);
  expect(plates).toHaveLength(5);
  hold(pack);
  try {
    const mid = draw(13);
    expect(mid.add.mock.calls).toEqual(bare.add.mock.calls.filter(c => c[0] !== 'tri'));
    expect(mid.picture).toHaveBeenCalledTimes(5);
    for (const [i,[,x,y,size,,turn]] of plates.entries()) {
      expect(mid.picture.mock.calls[i]).toEqual(['body-ice/chunk', x, y, size, size*68/92, turn, 0xffffff, 1, .5, .5]);
    }
    for (const now of [10,13,15]) {
      for (const [,x,y,w,h] of draw(now).picture.mock.calls)
        expect(Math.hypot(x-core.x,y-core.y)+Math.hypot(w,h)/2).toBeLessThan(core.r);
      expect(draw(now, REDUCE_MOTION_BIT).picture.mock.calls).toEqual(mid.picture.mock.calls);
    }
    for (const now of [9,16]) expect(draw(now).picture).not.toHaveBeenCalled();
    const cut = { add: vi.fn(), picture: vi.fn(), now: 13 };
    eliteContact({ ...item, form: 'tell' }, core, cut);
    expect(cut.picture).not.toHaveBeenCalled();
    const [,x,y] = plates[0]!;
    eliteContact(item, core, holedSink(cut, { x,y, ux: 1, uy: 0, half: .01, wide: .01 }, .001));
    expect(cut.picture).toHaveBeenCalledTimes(4);
    expect(cut.add.mock.calls.some(c => c[0] === 'tri')).toBe(true);
  } finally {
    drop(pack);
  }
});
