import type { WorldSink } from '../../contracts/world';

/** Ashen Citadel: the Hellhound's bared fangs close on the last third of
 * each lunge. Only the tips turn in; the roots stay at the painted muzzle. */
export function pounceLA6(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const snap = Math.max(0, 3 * t - 2);
  for (const side of [-1, 1]) {
    const a = angle - side * (.13 + .32 * snap);
    const u = Math.cos(a) * span, v = Math.sin(a) * span;
    const bx = x - .205 * c - side * .252 * s;
    const by = y - .205 * s + side * .252 * c;
    const fang = (at: number, length: number, width: number, colour: number): void =>
      sink.add('tri', bx + at*u, by + at*v, length*span, width*span, a, colour, 1);
    fang(.28, .56, .215, 0x000000);
    fang(.226, .407, .128, 0xe86a27);
    fang(.27, .35, .105, 0xfff1d9);
  }
}
