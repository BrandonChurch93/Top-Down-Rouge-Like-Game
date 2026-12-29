import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { NEUTRAL } from './numbers';

// F3 Glacier Draws In: the prop spans the future wall (size2) to the
// current one (size). Only the latter may be closed. Keep the runs fixed;
// during the close, cut a doorway in the future line under the mount.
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
  // When only the mount's flank is out, the strip can be thinner than
  // the wall art. Let just the two guiding brackets point onto open
  // snow. Keep a full stroke and enough depth to read the inward bend.
  const doorwayRoom = Math.max(room, 6.5 * stroke);
  const spanFor = (depth: number) => Math.min(r * Math.sin(step / 3),
    Math.max(depth * .36, Math.min(1.5 * stroke, Math.sqrt(.065 * r * depth))));
  const clearance = 2.5 * spanFor(doorwayRoom) / r;

  const bracket = (a: number, doorway: boolean): void => {
    const depth = doorway ? doorwayRoom : room;
    const ink = Math.min(stroke, depth * .2);
    const reach = depth * .36, span = spanFor(depth);
    const middle = it.size - depth * .44;
    const length = Math.hypot(reach, span);
    const tilt = Math.atan2(span, reach);
    const c = Math.cos(a), s = Math.sin(a);
    // The arms meet at their inward ends. Lay both ink strokes before the
    // pale strokes so the join reads as one open bracket against the ice.
    for (let pass = 0; pass < 2; pass++) {
      const broad = pass === 0 ? ink * 1.65 : ink * 0.85;
      const colour = pass === 0 ? NEUTRAL.outer : NEUTRAL.inner;
      for (let side = -1; side <= 1; side += 2) {
        const offset = side * span / 2;
        sink.add('box', it.x + c * middle - s * offset, it.y + s * middle + c * offset,
          length + (pass === 0 ? ink * 0.85 : 0), broad, a + side * tilt, colour, doorway ? 1 : alpha);
      }
    }
  };

  const closing = it.state === 'inward';
  const gate = step * .57;
  for (let i = 0; i < 12; i++) {
    const a = i * step;
    const offset = closing ? Math.atan2(Math.sin(a - it.angle), Math.cos(a - it.angle)) : Math.PI;
    // Trim only the end facing the rider, even across the angle wrap.
    const cut = Math.max(0, gate + half - Math.abs(offset));
    const run = half - cut / 2;
    if (run > width / r) {
      const centre = a + Math.sign(offset) * cut / 2;
      const outer = r + width;
      sink.add('sector', it.x, it.y, outer, outer, centre, NEUTRAL.outer, alpha, run, r / outer);
      const pale = outer - width * 0.24;
      sink.add('sector', it.x, it.y, pale, pale, centre, NEUTRAL.inner, alpha, run - width * 0.24 / pale, (r + width * 0.24) / pale);
      // A single low ice foot inside an intact dash, never the upright
      // spires of the closed wall. Leave the doorway's cut ends bare.
      if (!cut && width >= .5 * stroke) {
        const key = 'arena-la5/rim_' + (8 + i % 3);
        const ice = frameInfo(key);
        const h = .78 * width, w = h * 40 / 22;
        const near = r + (width-h)/2, mid = r + width/2;
        const x = it.x + mid*Math.cos(a), y = it.y + mid*Math.sin(a);
        if (ice && Math.hypot(near+h, w/2) < outer && w/2 < near*Math.tan(run) &&
            !cutting(sink, x, y, Math.hypot(w,h)/2)) {
          sink.picture(key, x, y, w, h, a+Math.PI/2, 0xffffff, alpha, .5, .5);
        }
      }
    }
    if (Math.abs(offset) > gate + clearance) bracket(a, false);
  }
  // The ordinary bracket directly under the sprite disappears behind
  // the horse. Keep both shoulders of its route legible instead.
  if (closing) {
    bracket(it.angle - gate, true);
    bracket(it.angle + gate, true);
  }
}
