import { expect, it } from 'vitest';
import { burstLA7 } from '../../../src/world/bodies/burst-la7';

it('breaks three Glade bells into six lit flanks within the old body reach', () => {
  const paint = (t: number, fade: number, tough: boolean) => {
    const pieces: number[][] = [];
    burstLA7({
      picture() { throw Error('No standing body'); },
      add(shape, x, y, w, h, a, colour, alpha) {
        const reach = shape === 'disc' ? Math.max(w, h) : Math.hypot(w, h)/2;
        expect(Math.hypot(x - 3, y + 2) + reach).toBeLessThan(.7*2);
        expect(alpha).toBe(fade);
        if (shape === 'tri' && colour !== 0x100c12) pieces.push([x, y, a, colour]);
      },
    }, 3, -2, 2, t, fade, tough);
    return pieces;
  };
  const first = paint(0, 1, false);
  expect(first).toHaveLength(6);
  for (let i = 1; i <= 20; i++) paint(i/20, 1, false);
  const rest = paint(1, 1, false);
  expect(rest).not.toEqual(first);
  expect(paint(1, .4, false)).toEqual(rest);
  expect(paint(1, 1, true)).not.toEqual(rest);
  expect(paint(1, 0, true)).toEqual([]);
});
