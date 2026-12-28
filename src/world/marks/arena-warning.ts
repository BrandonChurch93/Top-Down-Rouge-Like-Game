import type { WorldItem, WorldSink } from '../../contracts/world';
import { NEUTRAL } from './numbers';

// F3 Glacier Draws In: the prop spans the future wall (size2) to the
// current one (size). Only the latter may be closed. Static even in motion:
// the rider needs to read direction, not chase a moving safe sector.
export function glacierWarning(it: WorldItem, sink: WorldSink): void {
  const r = it.size2;
  const room = it.size - r;
  if (!(r > 0 && room > 0)) return;
  const step = Math.PI / 6;
  const half = step * 0.38;
  const stroke = Math.max(0.16, 5 * (sink.pointL ?? 0), 5 * (sink.pixelL ?? 0));
  const width = Math.min(stroke, room * 0.2);
  // The wall can wait indefinitely even with the rider's pivot inside.
  // Fade only partway: the sign clears when the two radii actually meet.
  const alpha = Math.max(.72, Math.min(1, room / (stroke * 5)));
  const reach = room * 0.36;
  // Keep the V broad along the tangent as its radial depth collapses.
  // Limit the chord's outward drift to leave room for the dark corners.
  const arm = Math.min(1.5 * stroke, Math.sqrt(.065 * r * room));
  const span = Math.min(Math.max(reach, arm), r * Math.sin(step / 3));
  const length = Math.hypot(reach, span);
  const tilt = Math.atan2(span, reach);
  const middle = r + room * 0.56;

  for (let i = 0; i < 12; i++) {
    const a = i * step;
    const c = Math.cos(a), s = Math.sin(a);
    // Two narrow annular sectors per run. The dark inner edge sits exactly
    // on the future boundary; neither stroke spills into the safe centre.
    const outer = r + width;
    sink.add('sector', it.x, it.y, outer, outer, a, NEUTRAL.outer, alpha, half, r / outer);
    const pale = outer - width * 0.24;
    sink.add('sector', it.x, it.y, pale, pale, a, NEUTRAL.inner, alpha, half - width * 0.24 / pale, (r + width * 0.24) / pale);

    // The arms meet at their inward ends. Lay both ink strokes before the
    // pale strokes so the join reads as one open bracket against the ice.
    for (let pass = 0; pass < 2; pass++) {
      const broad = pass === 0 ? width * 1.65 : width * 0.85;
      const colour = pass === 0 ? NEUTRAL.outer : NEUTRAL.inner;
      for (let side = -1; side <= 1; side += 2) {
        const offset = side * span / 2;
        sink.add('box', it.x + c * middle - s * offset, it.y + s * middle + c * offset,
          length + (pass === 0 ? width * 0.85 : 0), broad, a + side * tilt, colour, alpha);
      }
    }
  }
}
