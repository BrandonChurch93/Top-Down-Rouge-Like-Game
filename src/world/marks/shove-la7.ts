import type { WorldSink } from '../../contracts/world';

// The Blackthorn Knight braces the single-spiral slab upright after the
// stamp. Translation belongs to the cone; only the face turns into view.
export function shoveLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const turn = angle - .21 * (1 - p) ** 2 + .035 * p;
  const u = span * Math.cos(turn), v = span * Math.sin(turn);
  const ink = 0x131217;
  function slab(offset: number, width: number, cap: number, colour: number): void {
    const cx = x + offset * u, cy = y + offset * v;
    sink.add('box', cx, cy, width * span, .646 * span, turn, colour, 1);
    for (const end of [-.32, .32]) {
      sink.add('disc', cx - end * v, cy + end * u, width * span / 2, cap * span, turn, colour, 1);
    }
  }
  slab(0, .35, .135, ink);
  slab(0, .282, .099, 0x64584f);
  const face = .037 - .018 * p;
  slab(face, .20 + .035 * p, .085, 0xb8ac98);

  // One continuous incised spiral, foreshortened across the narrow face.
  let a = face, b = -.042;
  for (let i = 1; i <= 15; i++) {
    const q = i / 15;
    const theta = q * 3.15 * Math.PI;
    const c = face + .088 * q * Math.cos(theta);
    const d = -.042 + .236 * q * Math.sin(theta);
    sink.add('box', x + ((a + c) * u - (b + d) * v) / 2, y + ((a + c) * v + (b + d) * u) / 2,
      span * (Math.hypot(c - a, d - b) + .019), .029 * span, turn + Math.atan2(d - b, c - a), 0x372e2c, 1);
    a = c;
    b = d;
  }
}
