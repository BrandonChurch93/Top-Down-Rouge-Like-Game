import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { beamHolds, beamPart } from './sweep';

// F1, Boreal Sweep: the blue glass and split white points of the Sovereign's
// staff turn with the one live capsule. No clock, previous ray or fan fill.
export function borealStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'F1' || it.mark !== 'sweep.beam' ||
      it.form !== 'live' || it.seen === 'spent' || card.kind !== 'wedge') return;
  const beam = beamPart(it);
  if (!beam || beam.angle === null || !beamHolds(card, beam, true)) return;

  // Work between the two cap centres. Keep the live pale stroke clear
  // even when the beam lies directly along a side of the printed fan.
  const radius = beam.wide / 2;
  const room = radius - w.pale - w.surround - Math.max(0, w.dark + w.pale - n.outsetL);
  const run = card.r - beam.wide;
  if (!(room > 2 * w.surround && run > beam.wide)) return;
  const ux = Math.cos(beam.angle), uy = Math.sin(beam.angle);
  const count = Math.min(8, Math.max(1, Math.round(run / (1.5 * beam.wide))));
  const pitch = run / count;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1;
    const along = radius + (i + .5) * pitch;
    const offset = side * room * .13;
    const x = card.x + ux * along - uy * offset;
    const y = card.y + uy * along + ux * offset;
    const size = i % 2 ? .66 : .84;
    const half = room * size;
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
