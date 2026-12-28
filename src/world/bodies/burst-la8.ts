import type { WorldSink } from '../../contracts/world';

// Votive Censer: snapped bows of the cage, with a little of the gilt
// collar still riveted to each. The charred tier has bone-white bands.
const ribs = [
  // bearing, throw, loft, roll, half arc
  [-2.54, .43, .13, -1.4, .78],
  [-.71, .37, .19, 1.75, .59],
  [.28, .46, .08, -.93, .84],
  [2.83, .32, .11, 1.12, .53],
] as const;

export function burstLA8(sink: WorldSink, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  if (!(h > 0 && fade > 0 && t >= 0 && t <= 1)) return;
  const flight = t * (2 - t), lift = 4*t*(1 - t);
  const ink = 0x100d11, iron = tough ? 0x373237 : 0x735342;
  const trim = tough ? 0xffefd5 : 0xe6ac58;
  for (const [a, reach, loft, roll, half] of ribs) {
    const d = .09 + (reach - .09)*flight;
    const cx = x + h*d*Math.cos(a);
    const cy = y + h*(.62*d*Math.sin(a) - .28*(1 - flight) - loft*lift);
    const r = .16*h, angle = a + roll*flight;
    sink.add('sector', cx, cy, r, r, angle, ink, fade, half, .51);
    sink.add('sector', cx, cy, r*.88, r*.88, angle, iron, fade, half - .1, .71);
    sink.add('sector', cx, cy, r*.93, r*.93, angle - half*.45, trim, fade, .115, .64);
  }

  // A split coal drops out of the cage. Its white fracture shrinks to a
  // sliver, leaving three black-edged pieces rather than a relit globe.
  for (const a of [-1.9, .28, 2.53]) {
    const d = h*(.05 + .083*flight);
    const cx = x + d*Math.cos(a), cy = y + .63*d*Math.sin(a) - .3*h*(1 - t*t);
    const angle = a + .61*t;
    sink.add('tri', cx, cy, .196*h, .178*h, angle, ink, fade);
    sink.add('tri', cx, cy, .133*h, .116*h, angle, tough ? 0xa18b73 : 0xb9631d, fade);
    sink.add('tri', cx, cy, (.115 - .07*t)*h, (.094 - .069*t)*h, angle,
      tough ? 0xffffff : 0xffedaf, fade);
  }
}
