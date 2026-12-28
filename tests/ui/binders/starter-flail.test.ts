import { expect, it } from 'vitest';
import { starterFlail } from '../../../src/ui/binders/g2/starter-flail';

// Follow the canvas transforms to the two painted landmarks. A cut can
// stay inside the painting and still detach the chain from the haft.
type Point = [number, number];
type MapPoint = (x: number, y: number) => Point;
function paint(mount: string) {
  const source = {} as CanvasImageSource;
  const stack: MapPoint[] = [];
  const draws: MapPoint[] = [];
  let map: MapPoint = (x, y) => [x, y];
  const ctx = {
    save() { stack.push(map); },
    restore() { map = stack.pop()!; },
    translate(x: number, y: number) {
      const prev = map;
      map = (u, v) => prev(x + u, y + v);
    },
    scale(x: number, y: number) {
      const prev = map;
      map = (u, v) => prev(x * u, y * v);
    },
    rotate(angle: number) {
      const prev = map, c = Math.cos(angle), s = Math.sin(angle);
      map = (u, v) => prev(c * u - s * v, s * u + c * v);
    },
    beginPath() {}, rect() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {},
    drawImage(image: CanvasImageSource, x: number, y: number, w: number, h: number) {
      expect(image).toBe(source);
      const at = map;
      draws.push((u, v) => at(x + u * w / 339, y + v * h / 432));
    },
  };
  starterFlail(ctx as unknown as CanvasRenderingContext2D, mount, source);
  expect(stack).toHaveLength(0);
  return draws;
}

it('joins the chain to the painted eye and keeps the spikes inside the tightest forward seats', () => {
  for (const [mount, width, gloveX, gloveY] of [
    ['mount_wingless_drake', 539, 363, 109],
    ['mount_sabre_cat', 495, 311, 121],
    ['mount_ninth', 539, 343, 125],
  ] as const) {
    const [haft, chain] = paint(mount);
    expect(haft(224, 22)).toEqual(chain(224, 22));
    const [x, y] = haft(163, 145);
    expect(Math.hypot(x - gloveX, y - gloveY)).toBeLessThan(2);
    const [cx, cy] = chain(251, 325);
    expect(cx + 31).toBeLessThan(width);
    expect(cy - 31).toBeGreaterThan(0);
  }
});
