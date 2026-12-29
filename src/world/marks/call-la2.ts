import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { SPOT } from './numbers';

// EN13-2: the two torn ends of a root meet under each coming Thrall.
// The neutral rim still owns the full tell and its release peak.
export function hexerRoots(sink: WorldSink, x: number, y: number, r: number, t: number, release?: number): void {
  const radius = r * (1 - (1 - SPOT.close) * (release ?? t));
  // Pictures bypass shape cuts. Never put a root past a wall.
  if (!frameInfo('arena-la2/rim_0') || cutting(sink, x, y, radius)) {
    if (release === undefined) callLA2(sink, x, y, radius, t);
    return;
  }
  const angle = t * SPOT.turn * 2 * Math.PI;
  // S1 tears the same two roots apart under the new feet. Hold the
  // final tell bearing rather than winding the cast backwards.
  const burst = release === undefined ? 0 : 1 - (1 - release) ** 2;
  const d = release === undefined ? (.38 - .18*t) * radius : (.36 + .18*burst) * radius;
  const size = radius * (1 - .42*burst);
  for (const side of [-1, 1]) {
    const key = side < 0 ? 'arena-la2/rim_0' : 'arena-la2/rim_3';
    sink.picture(key, x + side*d*Math.cos(angle), y + side*d*Math.sin(angle),
      size*.57, size*.76, angle - side*(Math.PI/2 + .58*burst), 0xffe2b4, .85*(1-burst), .5, .5);
  }
}

// Briar Ring Call: two dry roots stay planted at the outside while their
// pale ends curl down into the spot. The caller owns the broken spawn rim.
export function callLA2(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0)) return;
  // Unlike the Hexer's spinning pair, each fork hinges at its mossy foot.
  // Follow the contracting birth rim; leave wall cuts to the clipped lines.
  const radius = r * (1 - (1 - SPOT.close) * t);
  if (frameInfo('arena-la2/rim_1') && frameInfo('arena-la2/rim_4') && !cutting(sink, x, y, radius)) {
    for (const side of [-1, 1]) {
      const angle = -side * Math.PI / 2 - .92 * (1 - t);
      sink.picture(side < 0 ? 'arena-la2/rim_1' : 'arena-la2/rim_4',
        x + side * .68 * radius, y, .54 * radius, .72 * radius, angle, 0xffe2b4, 1, .5, 1);
    }
    return;
  }
  const ink = 0x24190f;
  for (const side of [-1, 1]) {
    const turn = side < 0 ? Math.PI : 0;
    const bend = .9 + .49 * t;
    const tip = 1.34 + 1.16 * t;
    const end = .47 - .39 * t;
    for (const edge of [true, false]) {
      function twig(u: number, v: number, a: number, b: number, colour: number, leaf = false): void {
        sink.add(leaf ? 'tri' : 'box', x + side * r * (u + a) / 2, y + side * r * (v + b) / 2,
          r * (Math.hypot(a - u, b - v) + (edge ? .066 : .014)), r * (edge ? .163 : .081),
          turn + Math.atan2(b - v, a - u), edge ? ink : colour, 1);
      }
      const u = (.55 - .17 * t) * Math.cos(bend), v = (.55 - .17 * t) * Math.sin(bend);
      twig(.66, -.18, .51, .20, 0x997041);
      twig(.51, .20, u, v, 0xc1945e);
      twig(u, v, end * Math.cos(tip), end * Math.sin(tip), 0xe5c28c);
      twig(.50, .19, .57, .43, 0xb17b2e, true);
    }
  }
}
