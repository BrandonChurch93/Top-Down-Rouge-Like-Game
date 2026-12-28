import type { WorldSink } from '../../contracts/world';

// Both strikes face down the live box. Keep every taper on its local axes:
// at the start of a run even the black edge must fit the first sliver.
function points(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (tip: number, side: number, length: number, breadth: number, colour: number): void => {
    const u = tip - length / 2;
    sink.add('tri', x + c*u - s*side, y + s*u + c*side, length, breadth, angle, colour, 1);
  };
}

/** Ember Wyrm S1/S4. The shorter outside talons spread at the braking rake. */
export function swoopLA6(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const point = points(sink, x, y, angle, depth, width);
  const reach = Math.min(.55 * depth, .32 * width);
  const flare = Math.max(0, 4 * t - 3);
  for (const side of [-1, 1]) {
    for (const outer of [false, true]) {
      const v = side * width * (outer ? .408 + .03 * flare : .30);
      const length = reach * (outer ? .74 : 1);
      const tip = .45 * depth - (reach - length);
      point(tip, v, length, .107 * width, 0x000000);
      point(tip - .15 * length, v, .77 * length, .063 * width, 0xb45a32);
      point(tip - .21 * length, v - side * .009 * width, .68 * length, .028 * width, 0xffd593);
    }
  }
}

/** Ashen Tithe-Rider R3. The hound's ember jaws close around two bone fangs. */
export function goreLA6(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const point = points(sink, x, y, angle, depth, width);
  const bite = Math.max(0, 3 * t - 2);
  const length = Math.min(.67 * depth, .37 * width);
  const tip = .46 * depth;
  for (const side of [-1, 1]) {
    const v = side * width * (.385 - .072 * bite);
    point(tip, v, length, .19 * width, 0x000000);
    point(tip - .11 * length, v, .82 * length, .119 * width, 0xef741b);
    point(tip - .15 * length, v, .57 * length, .069 * width, 0xfff0cc);
  }
}
