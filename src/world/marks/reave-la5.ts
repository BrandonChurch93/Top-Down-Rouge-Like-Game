import type { WorldSink } from '../../contracts/world';

// The contact runs across the radius. A dark furrow under a broken lip
// of packed snow leaves the iron-banded tusks to the Mammoth's own pose.
export function reaveLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const rake = angle + Math.PI / 2;
  const lift = Math.max(0, Math.min(1, t));
  sink.add('disc', x, y, .45 * span, .126 * span, rake, 0x293344, .9);
  sink.add('disc', x - .023 * u, y - .023 * v, .35 * span, .061 * span, rake, 0x697e95, .95);
  sink.add('disc', x + .087 * u - .044 * v, y + .087 * v + .044 * u,
    .348 * span, .06 * span, rake - .055, 0xe1edf4, 1);
  const out = .17 + .115 * lift;
  sink.add('tri', x + out * u + .155 * v, y + out * v - .155 * u,
    .145 * span, .11 * span, angle - .44, 0xc0d6e5, .94);
  sink.add('tri', x + out * .8 * u - .11 * v, y + out * .8 * v + .11 * u,
    .087 * span, .095 * span, angle + .66, 0xf1f5f6, .9);
}
