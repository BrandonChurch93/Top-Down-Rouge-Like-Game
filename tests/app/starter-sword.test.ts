import { expect, it } from 'vitest';
import { starterSword } from '../../src/ui/binders/g2/starter-sword';

it('keeps the painted grip, clips the extra pommel and raises the tip inside each mount cut', () => {
  const sword = {} as CanvasImageSource;
  // Forward gauntlet centre and available painting width.
  const mounts = {
    aurochs: [345, 115, 539], destrier: [334, 110, 515], giant_boar: [325, 121, 522],
    gryphon: [335, 114, 523], ninth: [344, 125, 539], sabre_cat: [310, 122, 495],
    war_bear: [310, 131, 506], war_wolf: [332, 117, 514], wingless_drake: [362, 109, 539],
  };
  for (const [id, [hand, y, width]] of Object.entries(mounts)) {
    let x0 = 0, y0 = 0, angle = 0, scale = 1, edge = 0, draws = 0, depth = 0;
    const point = (x: number, y: number) => [
      x0 + scale * (x * Math.cos(angle) - y * Math.sin(angle)),
      y0 + scale * (x * Math.sin(angle) + y * Math.cos(angle)),
    ];
    const ctx = {
      save() { depth++; }, restore() { depth--; },
      translate(x: number, y: number) { [x0, y0] = point(x, y); },
      rotate(a: number) { angle += a; }, scale(s: number) { scale *= s; },
      beginPath() {}, rect(x: number) { edge = point(x, 0)[0]; },
      clip() { expect(edge).toBeGreaterThan(hand); },
      drawImage(image: CanvasImageSource, x: number, top: number) {
        draws++;
        expect(image).toBe(sword);
        expect(point(x + 27, top + 405)[0]).toBeLessThan(edge);
        const [guard, gy] = point(x + 105, top + 290);
        const [tip, ty] = point(x + 319, top + 1);
        expect(guard - hand).toBeGreaterThan(10);
        expect(guard - hand).toBeLessThan(24);
        expect(Math.abs(gy - y)).toBeLessThan(5);
        expect(tip).toBeGreaterThan(guard + 140);
        expect(tip).toBeLessThan(width);
        expect(ty).toBeGreaterThan(0);
        expect(ty).toBeLessThan(gy - 20);
      },
    };
    starterSword(ctx as unknown as CanvasRenderingContext2D, 'mount_' + id, sword);
    expect([draws, depth]).toEqual([1, 0]);
  }
});
