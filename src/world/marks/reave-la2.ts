import type { WorldSink } from '../../contracts/world';

/** Wolfmother W3: the rake through the moss, not the spear or the cone. */
export function reaveLA2(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  // Local +x faces away from the Thane, +y follows the sweep. Even the
  // turning leaf's offset plus half-diagonal stays below half the span.
  const drag = 0.15 + 0.06 * t;
  sink.picture('fx-pulse/crescent-4', x - 0.11 * dx + drag * dy, y - 0.11 * dy - drag * dx,
    0.32 * span, 0.34 * span, angle, 0xb9bf79, 0.75 - 0.35 * t, 0.5, 0.5);
  sink.picture('floor-la2/leaf_1', x - drag * dx + 0.25 * dy, y - drag * dy - 0.25 * dx,
    0.25 * span, 0.16 * span, angle + 2.4 * t, 0xffffff, 0.94 - 0.3 * t, 0.5, 0.5);
  // The painted cut already curls inward at the leading tip. Keep its
  // broken iron edge in normal blend rather than adding a glint.
  sink.picture('fx-greatsword/cut-110-3', x, y, 0.40 * span, 0.88 * span,
    angle, 0xffefd1, 0.96 - 0.18 * t, 0.5, 0.5);
}
