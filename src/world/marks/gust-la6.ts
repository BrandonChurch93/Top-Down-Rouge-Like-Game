import type { WorldSink } from '../../contracts/world';

/** W2: one windblown flake of furnace ash. The caller owns lift, drift and settling. */
export function gustLA6(sink: WorldSink, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0)) return;
  const a = Math.min(1, alpha);
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  const side = seed & 1 ? 1 : -1;

  // Thin soot tail and a chalky leading tuft, both within the caller's half-span.
  sink.add('disc', x, y, span * 0.5, span * 0.065, angle, 0xb8aaa7, a * 0.55);
  sink.add('disc', x + dx * 0.16, y + dy * 0.16, span * 0.31, span * 0.135, angle, 0xd8cfca, a * 0.65);
  // Broken edges of scale; only an occasional chip still has a warm face.
  sink.add('box', x - dx * 0.23 - dy * side * 0.075, y - dy * 0.23 + dx * side * 0.075,
    span * 0.16, span * 0.07, angle + side * 0.38, 0xefe5dc, a * 0.76);
  sink.add('box', x + dx * 0.25 + dy * side * 0.04, y + dy * 0.25 - dx * side * 0.04,
    span * 0.19, span * 0.105, angle - side * 0.31, seed & 6 ? 0xf4ede3 : 0xf6c18c, a * 0.9);
}
