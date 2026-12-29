import type { WorldItem, WorldSink } from '../../contracts/world';
import { TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';
import { tollRoom, tollSigns } from './toll';

// The printed card keeps its full wash and border. Only the core follows
// the damage shape, including a shortened first tick and a reversing crest.
export function liveBandFront(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' || !it.part) return false;
  const { inner, outer, angle, arc } = it.part;
  if (inner === undefined || outer === undefined || !(inner >= 0 && outer > inner && outer <= card.r + 1e-8)) return false;
  if (it.mark === 'ring.front' && card.kind === 'round') {
    sink.add('annulus', card.x, card.y, outer, outer, 0, n.palette.core, n.coreStrength, inner / outer);
    return true;
  }
  if (it.mark !== 'cone.front' || card.kind !== 'wedge') return false;
  if (angle === undefined || !Number.isFinite(angle) || arc === undefined || !(arc > 0 && arc <= Math.PI)) return false;
  const crest = () => sink.add('sector', card.x, card.y, outer, outer, angle,
    n.palette.core, n.coreStrength, arc, inner / outer);

  // The return stripes stay at the printed rim, not on the moving band.
  if (it.card === TOLL_SIGNS.card) {
    const room = tollRoom(card, n.outsetL, w);
    if (room) {
      const ink = (colour: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) =>
        sink.add(shape, x, y, sx, sy, rot, colour, 1, p0, p1);
      tollSigns(card, { run: null }, room, ink(n.edge), ink(n.palette.bright),
        n.outsetL - w.dark - w.pale / 2, w, crest);
      return true;
    }
  }
  crest();
  if (it.lordMark && it.card === 'G1') {
    // Thorn Courtesy: the printed rim stays at full reach. Key the advancing
    // edge in light and the spent side in ink, both inside the moving thorns.
    const depth = outer - inner;
    const light = Math.min(w.pale, depth / 3);
    const ink = Math.min(w.surround, depth / 4);
    sink.add('sector', card.x, card.y, outer, outer, angle, n.edge, 1, arc, (outer - light - ink) / outer);
    sink.add('sector', card.x, card.y, outer, outer, angle, n.palette.bright, 1, arc, (outer - light) / outer);
    if (inner > 0) {
      const back = inner + ink;
      sink.add('sector', card.x, card.y, back, back, angle, n.edge, 1, arc, inner / back);
    }
  }
  return true;
}
