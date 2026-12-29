import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { hailTell } from '../../../src/world/marks/hail-tell';
import { holedSink } from '../../../src/world/marks/hole';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('replaces only the Hail Fan needle inside each accepted Bolt, preserving palettes, front and gaps', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const draw = (angle: number, markPalette: string, t = .75, form = 'tell') => {
    const sink = { add: vi.fn(), part: vi.fn(), picture: vi.fn(), markPalette, pointL: .018 };
    hazard({ kind: 'hazard', card: 'Crystal Hail Fan, Blizzard Caller', look: 'capsule.Hit',
      x: 0, y: 0, x2: 5.2*Math.cos(angle), y2: 5.2*Math.sin(angle), size: .09,
      angle, form, t, flags: 0 } as WorldItem, sink);
    return sink;
  };
  const rays = [-2,-1,0,1,2].map(i => i*Math.PI/4);
  const names = ['default','red_green','blue_yellow'];
  const bare = names.map(name => rays.map(a => draw(a,name).add.mock.calls));
  hold(pack);
  try {
    for (const [p,name] of names.entries()) {
      const palette = paintNumbers(false,name).palette;
      for (const [i,a] of rays.entries()) {
        const out = draw(a,name), flat = bare[p]![i]!;
        expect(flat.some(c => c[0] === 'tri' && c[6] === 0xfff7fa)).toBe(true);
        expect(out.add.mock.calls).toEqual(flat.filter(c => c[0] !== 'tri' || c[6] !== 0xfff7fa));
        for (const colour of [palette.core,palette.bright])
          expect(out.add.mock.calls.some(c => c[0] === 'diamond' && c[6] === colour)).toBe(true);
        expect(out.part).toHaveBeenCalledTimes(1);
        const [key,x,y,w,h,angle,,,ax,ay,,l,top,r,bottom] = out.part.mock.calls[0]!;
        expect(key).toBe('field-la5/enemy_la5_blizzard_caller_tell');
        expect(angle).toBeCloseTo(a+Math.PI/2);
        expect(ax*268).toBeCloseTo(200);
        expect(ay*320).toBeCloseTo(32.5);
        expect(w/268).toBeCloseTo(h/320,8);
        const ink = flat.find(c => c[0] === 'diamond' && c[6] === 0x111626)!;
        expect([x,y]).toEqual(ink.slice(1,3));
        expect((bottom-top)/ink[3]+(r-l)/ink[4]).toBeLessThan(1);
        expect(x*Math.cos(a)+y*Math.sin(a)-(bottom-top)/2).toBeGreaterThan(.65);
        expect(y*Math.cos(a)-x*Math.sin(a)).toBeCloseTo(0);
      }
    }
    expect(draw(0,'default',0).part).not.toHaveBeenCalled();
    expect(draw(0,'default',1,'live').part).not.toHaveBeenCalled();
    const cut = { add: vi.fn(), picture: vi.fn(), part: vi.fn() };
    hailTell(holedSink(cut, { x: 3-1.6*.16, y: 0, ux: 1, uy: 0, half: .01, wide: .01 }, .001),
      0,0,0,3,.5,paintNumbers().palette);
    expect(cut.part).not.toHaveBeenCalled();
    expect(cut.add.mock.calls.some(c => c[6] === 0xfff7fa)).toBe(true);
  } finally {
    drop(pack);
  }
});
