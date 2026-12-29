import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, coneShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** Thorn Courtesy: one crescent inside the locked fan. The wash, outline
 * and eventual live band belong to the parent danger painter. */
export function thornTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (!it.lordMark || it.card !== 'G1' || it.kind !== 'hazard' || it.form !== 'tell' ||
      it.mark !== 'cone.front' || it.seen === 'spent' || card.kind !== 'wedge' || card.hole !== 0 || card.ring) return false;
  const { x, y, dir, r, half } = card;
  const span = half - n.coneSideRad;
  const pale = w.pale / 2, ink = pale + w.surround;
  const stop = Math.min(r + n.outsetL - n.coneInsetL, r - ink);
  if (!Number.isFinite(x + y + dir + r) || !(span > 0 && half < Math.PI / 2 &&
      pale > 0 && ink >= pale && coneShare(0) * stop > ink)) return false;
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) ? chevronStep(t) : t;
  const radius = coneShare(p) * stop;
  const cap = w.surround / (radius - ink);
  const room = span - cap;
  if (!(room * (radius - ink) > 2 * ink)) return false;

  // Use concentric strips so the dark surround stops short of both
  // sides even at lock. The bronze of the wand runs along the same arc,
  // low to high in screen space on either facing, never a second front.
  const arc = (angle: number, sweep: number, width: number, colour: number): void => {
    const outer = radius + width;
    sink.add('sector', x, y, outer, outer, angle, colour, 1, sweep, (radius - width) / outer);
  };
  arc(dir, span, ink, n.edge);
  arc(dir, room, pale, n.palette.bright);
  const glint = room * .24;
  const facing = Math.cos(dir) < 0 ? -1 : 1;
  const along = facing * (1 - 2 * p) * (room - glint);
  arc(dir + along, glint, pale, 0xc8ac79);
  arc(dir + along, glint * .58, pale * .6, n.palette.bright);
  // Turn the live bloom's bronze bud along the glint. Reserve the outer
  // quarter of the ink for curvature, and stay between the glint's ends.
  const wand = 'field-la7/enemy_la7_the_gloaming_queen_strike';
  const art = sink.part && frameInfo(wand);
  if (sink.part && art?.w === 206 && art.h === 320 && !it.line && !it.edges && it.pale === undefined) {
    const a = dir + along;
    const cx = x + radius*Math.cos(a), cy = y + radius*Math.sin(a);
    const px = Math.min(.75*ink/16, Math.sqrt(.5*radius*ink)/29, (radius-ink)*Math.tan(glint)/29);
    if (!cutting(sink, cx, cy, 34*px)) {
      sink.part(wand, cx, cy, facing*art.w*px, art.h*px, a + (facing > 0 ? Math.PI : 0),
        0xffffff, 1, 188/art.w, 281/art.h, false, cx-16*px, cy-29*px, cx+16*px, cy+29*px);
    }
  }
  return true;
}
