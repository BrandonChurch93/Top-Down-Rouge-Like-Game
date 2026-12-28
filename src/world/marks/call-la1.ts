import type { WorldSink } from '../../contracts/world';

// Kennel Call: the shadow stays low at the promised spot. Only the real
// hound gets to spring forward when the caller releases the chains.
export function callLA1(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t <= 1)) return;
  const rise = t * t * (3 - 2 * t);
  const ink = 0x0d0c10, iron = 0x968a79, light = 0xe1d5b9;
  const neck = .09 - .24 * rise;
  function part(shape: 'disc' | 'tri' | 'box', u: number, v: number, w: number, h: number,
    angle = 0, colour = ink, alpha = 1): void {
    sink.add(shape, x + u * r, y + v * r, w * r, h * r, angle, colour, alpha);
  }
  part('disc', 0, .21, .62, .15, 0, ink, .64);
  part('disc', -.24, .12, .24, .17);
  part('tri', -.49, .11, .41, .13, Math.PI + .2);
  part('disc', -.02, .08 - .08 * rise, .32, .16 + .04 * rise, -.22);
  part('disc', .27, .22, .17, .066, .24);
  // Swept bat wing, pointed ear and long stone muzzle in profile.
  part('tri', -.12, neck - .085, .55, .22, Math.PI + .25 * rise);
  part('tri', -.14, neck - .11, .39, .075, Math.PI + .25 * rise, 0x595658);
  part('tri', .32, neck - .16, .32, .18, -1.92);
  part('disc', .34, neck, .19, .15, .28);
  part('disc', .52, neck + .065, .16, .085, .28);
  part('disc', .41, neck - .026, .049, .028, .24, light);
  // Blackened collar with one proud spike and a brass rivet.
  part('box', .19, neck + .055, .16, .4, .36);
  part('tri', .19, neck - .18, .16, .12, -2.35, iron);
  part('box', .19, neck + .055, .09, .35, .36, iron);
  part('disc', .18, neck + .084, .048, .048, 0, light);
}
