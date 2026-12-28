import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { monarchSwing } from './monarch-swing';

/** The same grilled iron weight at the foot of the swing and on the rake.
 * Keep the bowl upright; only its contact point follows the weapon. */
function bowl(sink: WorldSink, x: number, y: number, r: number, edge: number): void {
  if (!(r > 0 && Number.isFinite(x + y + r))) return;
  sink.add('disc', x, y, r, r, 0, edge, 1);
  sink.add('disc', x, y, r * .83, r * .83, 0, 0x494142, 1);
  sink.add('disc', x, y + .11 * r, r * .68, r * .68, 0, 0x241d1c, 1);
  sink.add('box', x, y - .41 * r, 1.52 * r, .26 * r, 0, edge, 1);
  sink.add('box', x, y - .44 * r, 1.36 * r, .13 * r, 0, 0xba8762, 1);
  for (let i = -1; i <= 1; i++) {
    const at = x + .39 * r * i;
    sink.add('box', at, y + .12 * r, .21 * r, (i ? .51 : .75) * r, i * .13, 0xd95319, 1);
    sink.add('box', at, y + .06 * r, .12 * r, (i ? .29 : .49) * r, i * .13, 0xffc164, 1);
  }
}

export function ironStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent') return;
  const pad = Math.max(.015, w.dark + w.pale - n.outsetL);
  if (it.card === 'A2' && it.mark === 'cone.front' && card.kind === 'wedge' && it.part) {
    const { angle, arc, inner, outer } = it.part;
    if (angle === undefined || arc === undefined || inner === undefined || outer === undefined) return;
    const away = angle - card.dir;
    const side = card.half - Math.abs(Math.atan2(Math.sin(away), Math.cos(away)));
    const half = Math.min(arc, side);
    if (!(half > 0 && half < Math.PI / 2)) return;
    // Inscribe the ball between the two moving rays and the outside arc.
    const reach = Math.min(card.r, outer);
    const at = reach / (1 + Math.sin(half));
    const radius = Math.min(reach - at, at - Math.max(inner, card.hole)) - pad;
    if (monarchSwing(it, card, sink, at, radius)) return;
    bowl(sink, card.x + at * Math.cos(angle), card.y + at * Math.sin(angle), radius, n.edge);
  } else if (it.card === 'A4' && it.mark === 'boltLine' && card.kind === 'lane' && it.liveBox) {
    // The first contact is shorter than the full head. Never stretch it
    // backwards across the starting edge or paint ahead of the scrape.
    const { x, y, hx, hy, w: width } = it.liveBox;
    bowl(sink, x, y, Math.min(width, Math.hypot(hx, hy)) - pad, n.edge);
  }
}
