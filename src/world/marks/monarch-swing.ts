import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { cutting } from './hole';
import type { Card } from './shapes';

// The cage is isolated from the cloak and boots in this 320 x 166 cut.
const cage = 'field-la6/enemy_la6_the_ashen_monarch_phase3_open';

/** Replace ironStrike's A2 bowl at its inscribed centre. False keeps its
 * cuttable fallback where a wall crosses the cage or no crop is available. */
export function monarchSwing(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>,
  at: number, radius: number): boolean {
  if (it.card !== 'A2' || !it.lordMark || it.kind !== 'hazard' || it.mark !== 'cone.front' ||
      it.form !== 'live' || it.seen === 'spent' || it.line || it.edges || card.kind !== 'wedge' ||
      !sink.part || !(radius > 0 && at > radius)) return false;
  const { angle, arc, inner } = it.part ?? {};
  if (angle === undefined || arc === undefined || inner === undefined || !(arc > 0)) return false;
  const c = Math.cos(angle), s = Math.sin(angle);
  const x = card.x + at*c, y = card.y + at*s;
  // The simulation's damaging wedge starts at the locked front foot.
  // Run links back from the moving weight, tapering before the rays meet.
  const root = Math.max(inner, card.hole);
  const pitch = Math.max(radius*.68, (at - root)/18);
  for (let i = 0; i < 18; i++) {
    const d = at - radius*.57 - (i + .5)*pitch;
    const near = d - pitch*.55;
    if (near <= root) break;
    const width = Math.min(radius*(i%2 ? .19 : .35), near*Math.sin(arc));
    const px = card.x + d*c, py = card.y + d*s;
    sink.add('box', px, py, pitch*1.1, width, angle, 0x20181a, 1);
    sink.add('box', px, py, pitch*.81, width*.57, angle, i%2 ? 0x836452 : 0xcb975d, 1);
    if (!(i%2)) sink.add('box', px, py, pitch*.46, width*.29, angle, 0x291e1c, 1);
  }
  // Shapes obey the sink's wall cuts, but a rectangular sprite crop does
  // not. Leave the links and let the clipped bowl finish the chain there.
  if (cutting(sink, x, y, radius)) return false;
  const scale = radius / 32; // even the crop corners stay inside the ball
  sink.part(cage, x, y, 320*scale, 166*scale, 0, 0xffffff, 1, 262/320, 139/166, false,
    x - 20*scale, y - 24*scale, x + 20*scale, y + 24*scale);
  return true;
}
