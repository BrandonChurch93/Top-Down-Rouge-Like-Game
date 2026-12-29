import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeFixture } from '../../../src/sim/contract/index';
import { layTeeth, teethCardOf } from '../../../src/world/marks/dev/teeth-lay';
import { hazard } from '../../../src/world/marks/paint';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, inPart } from './raster';

it('keeps the central Vane iron inside each rising tell tooth on both sides of the gap', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  function draw(share: number, reduce = false, live = false) {
    const { state, data } = makeFixture();
    const { rows } = layTeeth(state, data, 1, teethCardOf(),
      { middle: state.rider.pos, tick: state.clock.tick, live, share }, 'teeth');
    const model = new SceneModel();
    model.setReduceMotion(reduce);
    model.tick(state, []);
    const list = model.list(state, 0);
    return rows.map(row => {
      const { sink, parts } = recorder(1/96);
      const out = { ...sink, part: vi.fn(), pixelL: 1/96 };
      for (const item of list) if (item.kind === 'hazard' && item.id === row.id)
        hazard(item as WorldItem, out);
      return { parts, cuts: out.part.mock.calls };
    });
  }
  const bare = draw(.75);
  expect(bare).toHaveLength(2);
  expect(bare.every(row => !row.cuts.length)).toBe(true);
  hold(pack);
  try {
    const half = draw(.5, true);
    expect(draw(.8, true).map(r => r.cuts)).toEqual(half.map(r => r.cuts));
    for (const [i,row] of draw(.75).entries()) {
      expect(row.parts).toEqual(bare[i]!.parts);
      expect(row.cuts.length).toBeGreaterThan(0);
      expect(new Set(row.cuts.map(c => c[1])).size).toBe(row.cuts.length/2);
      for (let j=0; j<row.cuts.length; j+=2) expect(row.cuts[j]![14]).toBe(row.cuts[j+1]![12]);
      const teeth = row.parts.filter(p => p.shape === 'tri');
      for (const [key,x,,w,h,rot,,,ax,ay,,l,t,r,b] of row.cuts) {
        expect(key).toBe('body-la1-castellan-vane-pikes/stand-1');
        expect(rot).toBe(0);
        expect(w/51).toBeCloseTo(h/123,8);
        expect(ax*51).toBeCloseTo(25);
        expect(ay*123).toBeCloseTo(10);
        const pale = teeth.filter(p => Math.abs(p.x-x)<1e-6).at(-1)!;
        for (const u of [l,r]) for (const v of [t,b]) expect(inPart(pale,u,v)).toBe(true);
      }
      expect(half[i]!.cuts.length).toBeGreaterThan(0);
      expect(half[i]!.cuts.length).toBeLessThan(row.cuts.length);
    }
    for (const row of [...draw(0), ...draw(1,false,true)]) expect(row.cuts).toHaveLength(0);
  } finally { drop(pack); }
});
