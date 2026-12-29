import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { holedSink } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { borealStrike } from '../../../src/world/marks/strike-boreal';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('swaps only F1 live facets for painted ice inside the moving capsule, preserving stripe and contrast', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const fan = { kind: 'wedge' as const, x: 3, y: -2, r: 6.5, hole: 0, dir: 3, half: 40*Math.PI/180 };
  const wide = .75, n = paintNumbers(true, 'red_green'), w = widths(n, .018);
  const item = { kind: 'hazard', card: 'F1', mark: 'sweep.beam', lordMark: true, form: 'live',
    look: 'sector.Hit', flags: 0, t: .5, x: fan.x, y: fan.y, size: fan.r, size2: 0,
    angle: fan.dir, arc: fan.half, part: { wide, angle: fan.dir } } as WorldItem;
  const sink = () => ({ add: vi.fn(), picture: vi.fn(), part: vi.fn(), highlightAttacks: true,
    markPalette: 'red_green', pointL: .018 });
  const draw = (row: WorldItem) => {
    const out = sink();
    hazard(row, out);
    return out;
  };
  const rows = [-1,0,1].map(side => ({ ...item, flags: side ? 0 : REDUCE_MOTION_BIT,
    part: { wide, angle: fan.dir + side*fan.half } }));
  const original = rows.map(row => draw(row).add.mock.calls);
  const tell = { ...item, form: 'tell' as const, flags: REDUCE_MOTION_BIT };
  const preview = draw(tell).add.mock.calls;
  hold(pack);
  try {
    const held = draw(tell);
    expect(held.part).not.toHaveBeenCalled();
    expect(held.add.mock.calls).toEqual(preview);
    for (const [index,row] of rows.entries()) {
      const out = draw(row), a = row.part.angle;
      const bare = original[index]!;
      expect(bare.some(c => c[6] === 0x317baa)).toBe(true);
      expect(out.add.mock.calls).toEqual(bare.filter(c => ![0x04070d,0x317baa,0xe5fcff,0x82dbfa].includes(c[6])));
      expect(out.add.mock.calls.some(c => c[6] === n.palette.bright)).toBe(true);
      expect(out.part).toHaveBeenCalledTimes(5);
      for (const [i,call] of out.part.mock.calls.entries()) {
        const [key,x,y,sx,sy,rot,,,ax,ay,,l,top,r,bottom] = call;
        expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase' + (i ? 3 : 2) + '_strike');
        expect(ax*320).toBeCloseTo(i ? 191 : 278);
        expect(ay*272).toBeCloseTo(i ? 52.5 : 131.5);
        expect(sx/320).toBeCloseTo(sy/272, 8);
        for (const u of [l-x,r-x]) for (const v of [top-y,bottom-y]) {
          const dx = x-fan.x + u*Math.cos(rot) - v*Math.sin(rot);
          const dy = y-fan.y + u*Math.sin(rot) + v*Math.cos(rot);
          const along = dx*Math.cos(a) + dy*Math.sin(a);
          expect(along).toBeGreaterThan(wide/2);
          expect(along).toBeLessThan(fan.r-wide/2);
          expect(Math.abs(dy*Math.cos(a)-dx*Math.sin(a))).toBeLessThan(wide/2-w.pale-w.surround);
        }
      }
    }
    const hidden = sink();
    borealStrike(item, fan, { ...hidden, riderBox: () => ({ x0: -10, x1: 10, y0: -10, y1: 10 }) }, n, w);
    expect(hidden.part).not.toHaveBeenCalled();
    expect(hidden.add).not.toHaveBeenCalled();
    const cut = sink();
    const [,x,y] = draw(item).part.mock.calls[0]!;
    borealStrike(item, fan, holedSink(cut, { x,y, ux: 1, uy: 0, half: .04, wide: .04 }, .001), n, w);
    expect(cut.part).toHaveBeenCalledTimes(4);
    expect(cut.add).toHaveBeenCalled();
  } finally {
    drop(pack);
  }
});
