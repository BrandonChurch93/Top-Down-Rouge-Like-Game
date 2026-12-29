import type { WorldSink } from '../../contracts/world';

// Landing x/y, lift and tumble in standing-height units. Blunt fractured
// faces stay close to the mine; the long flying crystals are separate shots.
const ice = [
  [-.48, -.08, .15, 1.8, .106], [.42, -.21, .13, -2.2, .093],
  [-.22, .26, .08, -1.3, .088], [.32, .19, .19, 2.4, .118],
  [-.13, -.32, .14, -2.6, .077], [.06, .07, .06, 1.1, .083],
] as const;

export function burstLA5(sink: WorldSink, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  if (!(h > 0 && fade > 0) || !Number.isFinite(x + y + h + t + fade)) return;
  const p = Math.max(0, Math.min(1, t));
  const spread = 1 - (1 - p) ** 3;
  const fall = .29 * (1 - p);
  for (const [dx, dy, lift, spin, size] of ice) {
    const px = x + h * dx * spread;
    const py = y + h * (dy * spread - fall - lift * 4 * p * (1 - p));
    const a = spin * (.35 + p), u = size * h;
    sink.picture('body-ice/chunk', px, py, 1.65 * u, 1.65 * u * 68/92, a,
      tough ? 0xd9dfda : 0xffffff, fade, .5, .5);
  }
}
