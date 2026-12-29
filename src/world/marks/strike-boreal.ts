import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';
import { beamBearing, beamFront, beamHolds, beamPart, sweepAsk } from './sweep';

export function borealTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.mark !== 'sweep.beam' || it.seen === 'spent' || card.kind !== 'wedge') return false;
  const beam = beamPart(it);
  const ask = sweepAsk(it.mark, (it.flags & REDUCE_MOTION_BIT) !== 0);
  if (!beam || !ask) return false;
  const ink = (colour: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) =>
    sink.add(shape, x, y, sx, sy, rot, colour, ask.stripe, p0, p1);
  if (!beamFront(card, it.t, ink(n.edge), ink(n.palette.bright), w, ask, beam.wide)) return false;
  ice(card, sink, n, w, { wide: beam.wide, angle: beamBearing(card, it.t, ask) }, ask.turn);
  return true;
}

// F1, Boreal Sweep: the blue glass and split white points of the Sovereign's
// staff turn with the one live capsule. No clock, previous ray or fan fill.
export function borealStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'F1' || it.mark !== 'sweep.beam' ||
      it.form !== 'live' || it.seen === 'spent' || card.kind !== 'wedge') return;
  const beam = beamPart(it);
  if (!beam || beam.angle === null || !beamHolds(card, beam, true)) return;

  ice(card, sink, n, w, { wide: beam.wide, angle: beam.angle }, 0);
}

// Before release only the advancing half carries ice. At release the split
// staff head appears and the facets span the live ray on both sides.
function ice(card: Extract<Card, { kind: 'wedge' }>, sink: WorldSink, n: PaintNumbers, w: Widths,
  beam: { wide: number; angle: number }, lead: -1 | 0 | 1): void {
  // Work between the two cap centres. Keep the live pale stroke clear
  // even when the beam lies directly along a side of the printed fan.
  const radius = beam.wide / 2;
  const room = radius - w.pale - w.surround - Math.max(0, w.dark + w.pale - n.outsetL);
  const run = card.r - beam.wide;
  if (!(room > 2 * w.surround && run > beam.wide)) return;
  const ux = Math.cos(beam.angle), uy = Math.sin(beam.angle);
  const count = Math.min(8, Math.max(1, Math.round(run / (1.5 * beam.wide))));
  const pitch = run / count;
  // The first facet is the staff head. Its two short flukes frame one longer
  // point on the damage axis, including the snap back to the start at release.
  // Use the capsule's own bearing, never the sprite's left/right facing.
  if (!lead) for (const side of [-1, 1, 0]) {
    const span = pitch * (side ? .54 : .86);
    const base = radius + pitch * (side ? .11 : .05);
    const cross = side * room * .68;
    const breadth = room * (side ? .56 : 1.08);
    for (const [scale, colour] of [[1, 0x04070d], [.78, 0x317baa], [.5, side ? 0x82dbfa : 0xe5fcff]] as const) {
      const d = base + span * (.5 + (1 - scale) * .14);
      sink.add('tri', card.x + ux * d - uy * cross, card.y + uy * d + ux * cross,
        span * scale, breadth * scale, beam.angle, colour, 1);
    }
  }
  for (let i = lead ? 0 : 1; i < count; i++) {
    const side = i % 2 ? -1 : 1;
    const along = radius + (i + .5) * pitch;
    const offset = lead ? lead * room * (.55 + side * .08) : side * room * .13;
    const x = card.x + ux * along - uy * offset;
    const y = card.y + uy * along + ux * offset;
    const size = i % 2 ? .66 : .84;
    const half = room * size * (lead ? .44 : 1);
    // Two back-to-back points give each crystal its long axis. The short
    // inner face catches light on alternate sides of the central ridge.
    for (const end of [-1, 1]) {
      const angle = end === 1 ? beam.angle : beam.angle + Math.PI;
      const length = pitch * .46;
      const dx = ux * end * length / 2, dy = uy * end * length / 2;
      sink.add('tri', x + dx, y + dy, length, 2 * half, angle, 0x04070d, 1);
      sink.add('tri', x + dx * .79, y + dy * .79, length * .79, 1.44 * half, angle, 0x317baa, 1);
      const glint = side * half * .18;
      sink.add('tri', x + dx * .57 - uy * glint, y + dy * .57 + ux * glint,
        length * .57, half * .64, angle, end === 1 ? 0xe5fcff : 0x82dbfa, 1);
    }
  }
}
