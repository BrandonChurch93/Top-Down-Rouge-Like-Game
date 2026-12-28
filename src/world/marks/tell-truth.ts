import type { WorldItem, WorldSink } from '../../contracts/world';
import { headSurround } from './dive';
import { chevronStep, DIVE, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

// FX6-6: three ticks, .89 to 1.18 L. Spread them around the landing
// point for convergence; the thorn train keeps the fixture's 17° step.
const STEP = 17 * Math.PI / 180;
const TURN = 2 * Math.PI;

export function truthTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.kind !== 'hazard' || it.form !== 'tell' || it.seen === 'spent' || it.line || it.edges) return false;
  if ((it.card !== 'G5' && it.card !== 'G7') || card.kind !== 'round' || card.hole !== 0) return false;
  const thorns = it.card === 'G5';
  const long = DIVE.headLongL;
  const across = thorns ? DIVE.headAcrossL : w.pale;
  const room = card.r - Math.max(0, w.dark + w.pale - n.outsetL);
  const outer = room - (thorns
    ? Math.hypot(long, across) / 2 + w.surround
    : Math.hypot(long / 2 + w.surround, across / 2 + w.surround));
  const inner = long / 2 + w.surround + across / 2;
  if (!(outer > inner)) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  for (const outline of [true, false]) {
    for (let i = 0; i < 3; i++) {
      const bearing = Math.PI / 2 + i * TURN / 3;
      // The smaller barbs trail the tip along the same inward spiral.
      // Silver Footfall instead stays on three fixed radial lines.
      for (let j = 0; j < (thorns ? 3 : 1); j++) {
        const at = p - j * STEP / TURN;
        const r = outer - (outer - inner) * Math.max(0, at);
        const a = bearing + (thorns ? at * TURN : 0);
        const x = card.x + Math.cos(a) * r;
        const y = card.y + Math.sin(a) * r;
        if (thorns) {
          const scale = 1 - j * .25;
          const way = a + Math.PI * .75;
          if (outline) headSurround(dark, x, y, way, long * scale, across * scale, w.surround);
          else sink.add('tri', x, y, long * scale, across * scale, way, n.palette.bright, 1);
        } else {
          const pad = outline ? 2 * w.surround : 0;
          sink.add('box', x, y, long + pad, across + pad, a, outline ? n.edge : n.palette.bright, 1);
        }
      }
    }
  }
  return true;
}
