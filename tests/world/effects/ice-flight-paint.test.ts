import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { shotPainter } from '../../../src/world/effects/shots';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('fits Caller hail and notched Jarl ice inside their live shells at a clipped ray end', () => {
  const pack = (name: string): PackJson => JSON.parse(readFileSync('public/assets/'+name+'/pack.json', 'utf8'));
  const common = pack('common'), frost = pack('la5');
  const shot = shotPainter(), angle = .67, c = Math.cos(angle), s = Math.sin(angle);
  const draw = (hail: boolean) => {
    const sink = { add: vi.fn(), picture: vi.fn(), part: vi.fn(), markPalette: 'red_green', highlightAttacks: true };
    shot({ kind: 'shot', form: 'live', x: c, y: s, from: { x: 0, y: 0 }, flown: 1, angle,
      lineEnd: { x: 1.02*c, y: 1.02*s }, size: .09,
      card: hail ? 'Crystal Hail Fan, Blizzard Caller' : 'Glacial Cleave, Frost Giant Jarl' } as WorldItem, sink);
    return sink;
  };
  const red = draw(true), blue = draw(false);
  expect(red.part).not.toHaveBeenCalled();
  expect(blue.picture).not.toHaveBeenCalled();
  hold(common);
  try {
    expect(draw(true).add.mock.calls).toEqual(red.add.mock.calls);
    hold(frost);
    try {
      const hail = draw(true), ice = draw(false);
      // Only the three hail faces or two ice fills give way to paint.
      expect(hail.add.mock.calls).toEqual(red.add.mock.calls.slice(0,-3));
      expect(ice.add.mock.calls).toEqual([...blue.add.mock.calls.slice(0,-4), ...blue.add.mock.calls.slice(-2)]);
      expect(hail.part).toHaveBeenCalledTimes(1);
      expect(hail.picture).not.toHaveBeenCalled();
      expect(ice.picture).toHaveBeenCalledTimes(1);
      expect(ice.part).not.toHaveBeenCalled();
      const [key,x,y,w,h,a,,,ax,ay,,l,top,r,bottom] = hail.part.mock.calls[0]!;
      expect(key).toBe('field-la5/enemy_la5_blizzard_caller_tell');
      expect(ax*268).toBeCloseTo(200);
      expect(ay*320).toBeCloseTo(32.5);
      expect(w/268).toBeCloseTo(h/320, 8);
      expect(a).toBeCloseTo(angle+Math.PI/2);
      expect((r-l+bottom-top)/2).toBeLessThan(.09*Math.SQRT2);
      expect([x,y]).toEqual(hail.add.mock.calls.at(-1)!.slice(1,3));
      expect(x/c+.09*Math.SQRT2).toBeCloseTo(1.02);
      const [chip,px,py,sx,sy,rot] = ice.picture.mock.calls[0]!;
      expect(chip).toBe('body-ice/chunk');
      expect(rot).toBeCloseTo(angle);
      expect(Math.hypot(sx,sy)/2).toBeLessThan(.09);
      expect([px,py]).toEqual(ice.add.mock.calls.at(-3)!.slice(1,3));
      expect(px/c+.09).toBeCloseTo(1.02);
    } finally {
      drop(frost);
    }
  } finally {
    drop(common);
  }
});
