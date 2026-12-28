import type { WorldSink } from '../../contracts/world';

// Three frost-pale claws reach together, then rake down and spread at contact.
export function pounceLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const land = Math.max(0, Math.min(1, (t - .55) / .45));
  const hook = angle + .32 + .34 * land;
  const hx = Math.cos(hook) * span, hy = Math.sin(hook) * span;
  const ink = 0x0b0c13;
  for (let toe = -1; toe <= 1; toe++) {
    const reach = (toe === 0 ? .17 : .075) - .065 * land;
    const side = toe * (.195 + .038 * land) - .04;
    const bx = x + reach * u - side * v, by = y + reach * v + side * u;
    // Overlap the taper and hooked point so their black edges join at the bend.
    sink.add('tri', bx - .17 * u, by - .17 * v, .45 * span, .178 * span, angle + Math.PI, ink, 1);
    sink.add('tri', bx + .107 * hx, by + .107 * hy, .31 * span, .175 * span, hook, ink, 1);
    sink.add('tri', bx - .128 * u, by - .128 * v, .335 * span, .098 * span, angle + Math.PI, 0x9da7bc, 1);
    sink.add('tri', bx + .071 * hx, by + .071 * hy, .205 * span, .095 * span, hook, 0xe1ebf4, 1);
  }
}
