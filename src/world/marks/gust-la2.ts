import type { WorldSink } from '../../contracts/world';

// Bright oak cuts from Blackwood's floor sheet, turned stem-first toward the howl.
const blades = ['floor-la2/leaf_1', 'floor-la2/leaf_2', 'floor-la2/leaf_5', 'floor-la2/leaf_7'] as const;
const turns = [0.58, 0.24, Math.PI + 0.56, -0.64] as const;

/** One Counting Howl puff. The front owns all travel, fading and wall clearance. */
export function gustLA2(sink: WorldSink, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0)) return;
  const i = seed & 3;
  const side = seed & 4 ? 1 : -1;
  const dx = span * Math.cos(angle), dy = span * Math.sin(angle);
  // Offset plus half-diagonal stays below half the span even when the leaves turn.
  sink.picture('floor-la2/leaf_6', x - 0.31 * dx - side * 0.06 * dy, y - 0.31 * dy + side * 0.06 * dx,
    0.30 * span, 0.18 * span, angle + side * 0.68, 0xffd69d, alpha * 0.85, 0.5, 0.5);
  sink.picture(blades[i]!, x + 0.10 * dx, y + 0.10 * dy,
    0.68 * span, 0.40 * span, angle + turns[i]! + side * 0.18, 0xffffff, alpha, 0.5, 0.5);
}
