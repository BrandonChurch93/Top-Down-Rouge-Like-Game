import type { WorldSink } from '../../contracts/world';

/** One of the Dread Champion's two simultaneous X-Cleave sectors.
 * Work from the locked apex and half-angle, never the body's later facing. */
export function xFinish(sink: WorldSink, x: number, y: number, angle: number, r: number, half: number, t: number): void {
  if (!(r > 0 && half > 0 && t >= 0 && t < 1)) return;
  // Both swords bite at impact. The bevel flares to full breadth on the
  // second key, then thins on the overshoot without sweeping a new front.
  const flare = Math.min(1, .65 + 1.4 * t, 1.6 - 1.2 * t);
  const opacity = Math.min(1, 4 * (1 - t));
  const edge = (reach: number, inner: number, arc: number, colour: number): void => {
    const outer = r * reach;
    sink.add('sector', x, y, outer, outer, angle, colour, opacity, half * arc, inner / reach);
  };
  edge(.88, .78 - .106 * flare, .95, 0x000000);
  edge(.85, .79 - .084 * flare, .91, 0xb22c18);
  edge(.84, .79 - .04 * flare, .87, 0xff7227);
  edge(.83, .805 - .012 * flare, .79, 0xffe2a0);
}
