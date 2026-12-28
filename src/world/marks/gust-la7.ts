import type { WorldSink } from '../../contracts/world';

// Rallying Roar: a folded bluebell or ivory petal, with a fleck of moth
// dust behind it. The fold belongs to this puff, even as it settles.
export function gustLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0) || !Number.isFinite(x + y + angle + span + alpha)) return;
  const turn = seed & 1 ? 1 : -1;
  const blue = (seed & 2) !== 0;
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  const a = Math.min(1, alpha);
  // Two lobes share a narrow base and open toward the leading end.
  sink.add('disc', x + .10 * u - turn * .043 * v, y + .10 * v + turn * .043 * u,
    .35 * span, .076 * span, angle + turn * .17, blue ? 0x9ebcea : 0xd4dcbf, .69 * a);
  sink.add('disc', x + .14 * u + turn * .047 * v, y + .14 * v - turn * .047 * u,
    .33 * span, .065 * span, angle - turn * .16, blue ? 0xe0eaff : 0xfff6db, .86 * a);
  sink.add('disc', x - .38 * u + turn * .058 * v, y - .38 * v - turn * .058 * u,
    .094 * span, .039 * span, angle + turn * .26, 0xe5e2bf, .52 * a);
}
