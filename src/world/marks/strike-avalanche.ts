import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const drift = 'floor-la5/drift';

/** F6: the print stays put. Only this bank's live snow front moves. */
export function avalancheStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'F6' || it.form !== 'live' || it.seen === 'spent'
    || card.kind !== 'wedge' || !it.part) return;
  const { angle, arc, inner, outer } = it.part;
  if (angle === undefined || arc === undefined || inner === undefined || outer === undefined
    || !(arc > 0 && arc < Math.PI / 2 && outer > inner && inner > 0)) return;

  // Keep the same lobes along the arc as the front rolls in. At the stop
  // they crowd together and flatten, rather than spilling into the gate.
  const inset = w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
  const depth = outer - inner - 2 * inset;
  const count = Math.max(1, Math.round(2 * arc * card.r / 0.52));
  const step = 2 * arc / count;
  const rider = sink.riderBox?.();
  // The first damaging sliver at the wall is too shallow for a curl.
  // Fit broken ice lips tangent to the live arc, not the wider printed bank.
  // Reserve the outer corners' radial rise and stop short of both gate edges.
  if (depth * .44 <= w.surround) {
    const r = (inner + outer) / 2, half = (outer - inner) * .4;
    const span = Math.min((r - half) * Math.tan(step * .42),
      Math.sqrt((outer - r - half) * (outer + r + half)) * .95);
    const reach = Math.hypot(span, half);
    for (let i = 0; i < count; i++) {
      const a = angle - arc + (i + .5) * step;
      const x = card.x + r * Math.cos(a), y = card.y + r * Math.sin(a);
      if (rider && x + reach >= rider.x0 && x - reach <= rider.x1 && y + reach >= rider.y0 && y - reach <= rider.y1) continue;
      sink.add('box', x, y, 2*half, 2*span, a, 0x192839, 1);
      sink.add('box', x, y, 1.35*half, 1.7*span, a, 0xc4d6e5, 1);
    }
    return;
  }
  const snow = frameInfo(drift);
  for (let i = 0; i < count; i++) {
    const a = angle - arc + (i + 0.5) * step;
    const r = inner + inset + depth * (i % 2 ? 0.56 : 0.44);
    // Every curl fits its enclosing circle, including both end caps.
    const reach = Math.min(0.26, depth * 0.44, r * Math.sin(arc - Math.abs(a - angle)) - inset);
    if (reach <= w.surround) continue;
    const u = Math.cos(a), v = Math.sin(a);
    const x = card.x + r * u, y = card.y + r * v;
    if (rider && x + reach >= rider.x0 && x - reach <= rider.x1 && y + reach >= rider.y0 && y - reach <= rider.y1) continue;

    const h = reach * (i % 3 === 1 ? 0.62 : 0.78);
    const lip = reach * 0.18;
    sink.add('disc', x, y, h, reach, a, 0x192839, 1);
    if (snow && !cutting(sink, x, y, reach)) {
      // Lay the drift along the bank. Even the lip's displaced corners
      // stay inside the dark ellipse when the curl flattens at the gate.
      const along = a + Math.PI / 2;
      sink.picture(drift, x, y, 1.54 * reach, 1.2 * h, along, 0x8ea5c0, 1, .5, .5);
      sink.picture(drift, x - u * lip, y - v * lip, 1.36 * reach, .84 * h, along, 0xffffff, 1, .5, .5);
    } else {
      sink.add('disc', x, y, h * 0.78, reach * 0.87, a, 0x6985a0, 1);
      sink.add('disc', x - u * lip, y - v * lip, h * 0.49, reach * 0.74, a, 0xc4d6e5, 1);
    }
    // A broken shelf of ice behind the inward-facing white lip.
    if (i % 2 === 0) {
      sink.add('diamond', x + u * lip, y + v * lip, reach, reach * 1.35, a + 0.48, 0x304b63, 1);
      sink.add('diamond', x + u * lip, y + v * lip, reach * 0.58, reach, a + 0.48, 0xacc8db, 1);
    }
  }
}
