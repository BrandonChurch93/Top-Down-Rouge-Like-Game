import type { WorldSink } from '../../contracts/world';

// B2 plants the actual double-spiral pillar on the first live tick.
// Seat its foot in split peat; only the sod moves, never the standing prop.
export function smashLA7(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const out = p * (2 - p);
  const lift = 4 * p * (1 - p);
  const fade = 1 - p * p;
  if (!fade) return;

  // A broad, torn socket across the base, not a circular ground mark.
  sink.add('disc', x, y + .074 * r, .45 * r, .126 * r, -.055, 0x201b1c, .93 * fade);
  for (const side of [-1, 1]) {
    sink.add('tri', x + side * .34 * r, y + .14 * r, .43 * r, .15 * r,
      side > 0 ? .29 : Math.PI - .42, 0x37291e, fade);

    // Two clods per side. The taller one turns the cut moss edge up.
    for (const high of [true, false]) {
      const reach = high ? .32 + .29 * out : .18 + .25 * out;
      const down = high ? -.055 - .19 * lift : .21 + .18 * out - .10 * lift;
      const cx = x + side * reach * r;
      const cy = y + (down + .025 * side) * r;
      const turn = side * (high ? -.68 + 1.9 * p : .36 - 1.4 * p);
      const size = (high ? .086 : .068) * r;
      sink.add('box', cx, cy, 1.8 * size, 1.1 * size, turn, 0x493322, fade);
      sink.add('disc', cx + .44 * size * Math.sin(turn), cy - .44 * size * Math.cos(turn),
        size, .38 * size, turn, high ? 0x9ba44e : 0x647d42, fade);
    }
  }
}
