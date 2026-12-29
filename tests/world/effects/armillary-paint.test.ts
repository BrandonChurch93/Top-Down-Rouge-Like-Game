import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { shotPainter } from '../../../src/world/effects/shots';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps the Countess pearl inside each independently stopped split-arc bolt without changing its trail or rim', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const shot = shotPainter(), size = .11;
  const rays = [-34,-22,22,34].map((deg,i) => {
    const angle = deg*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle), end = 2+i;
    return { kind: 'shot', form: 'live', card: 'Armillary Ring-Volley, Armillary Countess', angle, size,
      x: (end-.02)*c, y: (end-.02)*s, flown: end-.02, from: { x: 0, y: 0 },
      lineEnd: { x: end*c, y: end*s } } as WorldItem;
  });
  const draw = (ray: WorldItem) => {
    const sink = { add: vi.fn(), picture: vi.fn(), part: vi.fn(), highlightAttacks: true, markPalette: 'blue_yellow' };
    shot(ray, sink);
    return sink;
  };
  const bare = rays.map(draw);
  hold(pack);
  try {
    for (const [i,ray] of rays.entries()) {
      const out = draw(ray), flat = bare[i]!.add.mock.calls;
      expect(flat.at(-1)![0]).toBe('diamond');
      expect(out.add.mock.calls).toEqual(flat.slice(0,-1));
      expect(out.picture).not.toHaveBeenCalled();
      expect(out.part).toHaveBeenCalledTimes(3);
      const [,x,y,r] = flat.at(-2)!;
      expect(x/Math.cos(ray.angle)+size).toBeCloseTo(2+i);
      for (const [j,call] of out.part.mock.calls.entries()) {
        const [key,cx,cy,w,h,a,,,ax,ay,,l,top,right,bottom] = call;
        expect(key).toBe('field-la7/enemy_la7_armillary_countess_tell');
        expect(a).toBeCloseTo(ray.angle);
        expect(w/243).toBeCloseTo(h/320, 8);
        const px = w/243;
        expect([ax*243+(l-cx)/px, ay*320+(top-cy)/px, ax*243+(right-cx)/px,
          ay*320+(bottom-cy)/px].map(Math.round)).toEqual([[199,36,207,39],[195,39,211,51],[198,51,208,54]][j]);
        for (const u of [l-cx,right-cx]) for (const v of [top-cy,bottom-cy]) {
          const dx = cx-x + u*Math.cos(a) - v*Math.sin(a);
          const dy = cy-y + u*Math.sin(a) + v*Math.cos(a);
          expect(Math.hypot(dx,dy)).toBeLessThan(r);
        }
      }
    }
  } finally {
    drop(pack);
  }
});
