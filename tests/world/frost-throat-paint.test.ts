import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../src/contracts/world';
import { frostThroat } from '../../src/world/frost-throat';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { FLAG } from '../../src/world/sheets/words';

it('pins the painted S3 sac to the mirrored head without changing brightness layers or interrupt scales', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json','utf8'));
  const look = 'enemy_la5_crag_wyvern_matriarch';
  const draw = (state: string, facing: number, now: number, flags = 0) => {
    const row = { look, form: 'boss', card: 'S3', state, facing, flags, stateSince: 0, until: 60,
      breathFlank: true } as WorldItem;
    const sink = { now, add: vi.fn(), picture: vi.fn(), part: vi.fn() };
    const key = (facing < 0 ? 'field-la5-dread/' : 'field-la5/') + look + '_' + state;
    frostThroat(row, sink, key, 1, 2, facing*320, 179, .24, .5, 1);
    return sink;
  };
  const cases = [['tell',1,0], ['tell',-1,59], ['strike',1,1], ['strike',-1,47]] as const;
  const bare = cases.map(([state,side,tick]) => draw(state,side,tick).add.mock.calls);
  hold(pack);
  try {
    for (const [i,[state,side,tick]] of cases.entries()) {
      const flat = bare[i]!, out = draw(state,side,tick);
      expect(flat[2]![0]).toBe('diamond');
      expect(out.add.mock.calls).toEqual([...flat.slice(0,2), ...flat.slice(3)]);
      expect(out.part).toHaveBeenCalledTimes(5);
      const [,x,y,r,,angle,,alpha] = flat[2]!;
      let edge = y-11*r/18;
      for (const [key,cx,cy,w,h,rot,tint,a,ax,ay,,left,top,right,bottom] of out.part.mock.calls) {
        expect(key).toBe((side < 0 ? 'field-la5-dread/' : 'field-la5/')+look+'_tell');
        expect([cx,cy,rot,tint,a]).toEqual([x,y,angle,0xffffff,alpha]);
        expect(w/320).toBeCloseTo(side*r/18);
        expect(h/179).toBeCloseTo(r/18);
        expect(ax*320).toBeCloseTo(201);
        expect(ay*179).toBeCloseTo(40);
        expect(top).toBeCloseTo(edge);
        expect(right-left).toBeLessThanOrEqual(r+1e-8);
        edge = bottom;
      }
      expect(edge).toBeCloseTo(y+11*r/18);
    }
    expect(draw('tell',1,59).part.mock.calls[0]![4]).toBeGreaterThan(draw('tell',1,0).part.mock.calls[0]![4]);
    expect(draw('strike',1,59).part.mock.calls[0]![4]).toBeLessThan(draw('strike',1,0).part.mock.calls[0]![4]);
    expect(draw('tell',1,0,FLAG.reduceMotion).part.mock.calls).toEqual(draw('tell',1,59,FLAG.reduceMotion).part.mock.calls);
    expect(draw('tell',1,30,FLAG.open).part).not.toHaveBeenCalled();
    expect(draw('recovery',1,30).part).not.toHaveBeenCalled();
  } finally {
    drop(pack);
  }
});
