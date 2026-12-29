import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// The two arms are already printed as fissures by crownInTheOak. Only the
// round at the front hoof needs a joint. It carries no bearing, so use a
// radial knot rather than guessing a direction into the safe notch.
export function oakTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'W6' || it.form !== 'tell' || it.seen === 'spent' ||
      card.kind !== 'round' || card.hole !== 0) return false;

  const { x, y, r } = card;
  const room = Math.min(r, r + n.outsetL - w.dark - w.pale);
  const outer = w.pale + 2 * w.surround;
  if (!(room > 2.5 * outer) || !Number.isFinite(x + y + room)) return false;
  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const progress = it.flags & REDUCE_MOTION_BIT ? chevronStep(t) : t;
  const reach = room - outer;

  // One continuous fill from lock to launch, no repeated damage pulses.
  const radius = reach * (.24 + .76 * progress);
  sink.add('disc', x, y, radius, radius, 0, n.palette.core, n.coreStrength);

  // Only the trailing rootlets of the Blackwood cut, (0,74)..(52,130).
  // Grow under the warning strokes, wholly within the advancing core.
  const key = 'field-la2/enemy_la2_root_creeper';
  const roots = sink.part && frameInfo(key);
  if (sink.part && roots?.w === 192 && roots.h === 131 && !cutting(sink, x, y, radius)) {
    const scale = .49 * radius / Math.hypot(26, 28);
    for (let i = 0; i < 3; i++) {
      const a = i * 2 * Math.PI / 3 - Math.PI / 2;
      const px = x + .5 * radius * Math.cos(a), py = y + .5 * radius * Math.sin(a);
      sink.part(key, px, py, roots.w * scale, roots.h * scale, a - Math.atan2(56, -52),
        0xffffff, 1, 26/roots.w, 102/roots.h, false,
        px - 26*scale, py - 28*scale, px + 26*scale, py + 28*scale);
    }
  }

  // Three curled roots join at the same eye. All ends stay a whole stroke
  // inside the rim, including the square corners of the bar surrounds.
  for (const dark of [true, false]) {
    const colour = dark ? n.edge : n.palette.bright;
    const width = dark ? outer : w.pale;
    const pad = dark ? w.surround : 0;
    function stroke(ax: number, ay: number, bx: number, by: number): void {
      sink.add('box', x + (ax + bx) / 2, y + (ay + by) / 2,
        Math.hypot(bx - ax, by - ay) + 2 * pad, width, Math.atan2(by - ay, bx - ax), colour, 1);
    }
    for (let k = 0; k < 3; k++) {
      const angle = k * (2 * Math.PI / 3) - Math.PI / 2;
      const u = reach * Math.cos(angle);
      const v = reach * Math.sin(angle);
      const ax = .48 * u - .18 * v;
      const ay = .48 * v + .18 * u;
      stroke(0, 0, ax, ay);
      stroke(ax, ay, u, v);
      stroke(ax, ay, .61 * u - .52 * v, .61 * v + .52 * u);
    }
    const eye = .19 * reach + pad;
    sink.add('disc', x, y, eye, eye, 0, colour, 1);
  }
  return true;
}
