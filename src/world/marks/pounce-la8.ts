import type { WorldSink } from '../../contracts/world';

/** Brazen Eye-Wheel: just the teeth biting into the charge, never the hub. */
export function pounceLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const ink = 0x000000, fade = Math.min(1, (1 - t) * 5);
  // A short turn through the bite, settling as the wheel skids.
  const a = angle + 0.46 * (t * (2 - t) - 0.65);
  const dx = Math.cos(a) * span, dy = Math.sin(a) * span;
  for (let i = -1; i <= 1; i++) {
    const reach = i === 0 ? 0.56 : 0.39;
    const rake = a + 0.24 * i - 0.24;
    const u = Math.cos(rake) * span, v = Math.sin(rake) * span;
    const bx = x - 0.12 * dx - i * 0.22 * dy, by = y - 0.12 * dy + i * 0.22 * dx;
    const cx = bx + reach * 0.5 * u, cy = by + reach * 0.5 * v;
    sink.add('tri', cx, cy, reach * span, 0.22 * span, rake, ink, fade);
    sink.add('tri', cx - 0.035 * u, cy - 0.035 * v, (reach - 0.11) * span, 0.156 * span, rake, 0xffdb83, fade);
    // Offset the dark bronze face to leave one broad gilt bevel.
    sink.add('tri', cx - 0.065 * u - 0.016 * v, cy - 0.065 * v + 0.016 * u,
      (reach - 0.16) * span, 0.093 * span, rake, 0x9b5924, fade);
  }
  sink.add('box', x - 0.12 * dx, y - 0.12 * dy, 0.15 * span, 0.71 * span, a, ink, fade);
  sink.add('box', x - 0.12 * dx, y - 0.12 * dy, 0.087 * span, 0.64 * span, a, 0xc68132, fade);
}
