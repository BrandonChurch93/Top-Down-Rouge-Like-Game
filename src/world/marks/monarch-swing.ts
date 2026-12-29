import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { lordNumber } from '../../data/index';
import { cutting } from './hole';
import type { Card } from './shapes';

// The cage is isolated from the cloak and boots in this 320 x 166 cut.
const cage = 'field-la6/enemy_la6_the_ashen_monarch_phase3_open';
const rakeDepth = lordNumber('A4. Rake the Furnace, The Ashen Monarch', 'depth_L');

/** A4 scores the basalt with the head, not the whole printed bolt. The
 * first slice is too shallow for a round bowl: uncover the iron at its
 * working size, then draw out the attached chain as the heel clears. */
export function monarchRake(box: NonNullable<WorldItem['liveBox']>,
  sink: WorldSink & Pick<PictureSink, 'part'>, pale: number, pad: number): boolean {
  const { x, y, hx, hy, w } = box;
  const half = Math.hypot(hx, hy);
  // Leave liveBoxFront's bright leading stripe uncovered, even on impact.
  const stripe = Math.min(pale, half / 2);
  const length = 2 * half - stripe;
  const scale = Math.min((w - pad) / 24, (rakeDepth - pale) / 62);
  if (!sink.part || !(length > 0 && scale > 0) || cutting(sink, x, y, Math.hypot(half, w))) return false;
  const angle = Math.atan2(hy, hx);
  const offset = (half - stripe) / half;
  const tipX = x + hx * offset, tipY = y + hy * offset;
  // part clips before rotation. Anchor the right edge of the grille;
  // cols 220–242 contain the links, but also cloak above those links.
  function strip(start: number, end: number, top: number, bottom: number): void {
    const back = Math.min(length, end * scale);
    if (back <= start * scale) return;
    sink.part!(cage, tipX, tipY, 320 * scale, 166 * scale, angle, 0xffffff, 1, 282/320, 139/166, false,
      tipX - back, tipY + top * scale, tipX - start * scale, tipY + bottom * scale);
  }
  strip(0, 40, -24, 24);
  strip(40, 62, -16, -8);
  return true;
}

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
