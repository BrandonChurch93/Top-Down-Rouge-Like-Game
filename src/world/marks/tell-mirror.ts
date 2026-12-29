import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { headSurround } from './dive';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, trackGhost, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card, type Lay } from './shapes';

/** The real Queen's printed rectangle is the only source of a track. */
export function mirrorTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.kind !== 'hazard' || it.form !== 'tell' || it.seen === 'spent' ||
      (it.card !== 'G2' && it.card !== 'G6') || card.kind !== 'lane' || !card.square) return false;
  const { turn, len, reach } = laneFrame(card);
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const border = w.surround;
  const start = -reach + inset + border;
  const end = len + reach - inset - border;
  const room = card.r - inset - border;
  if (!Number.isFinite(card.x + card.y + turn + end + room) ||
      !(room > w.pale && end - start > 4 * w.pale && border > 0)) return false;

  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const spear = it.card === 'G2';
  const length = Math.min((end - start) / 2, card.r * (spear ? 1.55 : .8));
  const shaft = Math.min(room, length, Math.max(w.pale, card.r * .22));
  const width = Math.min(room * 1.6, card.r * (spear ? 1.2 : .9));
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const base = start + (end - start - length) * run;
  const x = card.x + ux * (base + length / 2);
  const y = card.y + uy * (base + length / 2);
  const dark: Lay = (shape, a, b, sx, sy, rot) => sink.add(shape, a, b, sx, sy, rot, n.edge, 1);
  const rail = (to: number, pad: number, colour: number, alpha: number) => {
    const mid = (start + to) / 2;
    sink.add('box', card.x + ux * mid, card.y + uy * mid,
      to - start + 2 * pad, shaft + 2 * pad, turn, colour, alpha);
  };
  // Both paths are readable immediately. The long spear leaves a lit shaft
  // behind it like G2's advancing ribbon; only the tip travels on G6.
  rail(end, 0, n.palette.bright, trackGhost('LA7'));
  if (spear) rail(base + shaft / 2, border, n.edge, 1);
  headSurround(dark, x, y, turn, length, width, border);
  if (spear) rail(base + shaft / 2, 0, n.palette.bright, 1);
  sink.add('tri', x, y, length, width, turn, n.palette.bright, 1);
  // The same pointed mirror as the live glass. Seat its diagonal in the
  // wide end of the running tip, keeping a bright point ahead of it.
  if (sink.part && it.lordMark && !it.line && !it.edges && it.pale === undefined) {
    const glass = 'field-la7/enemy_la7_the_gloaming_queen_phase2_strike';
    const art = frameInfo(glass);
    const cx = x - ux*.18*length, cy = y - uy*.18*length;
    const span = Math.min(.6*length, .51*width);
    if (art?.w === 206 && art.h === 320 && !cutting(sink, cx, cy, span/2)) {
      const scale = span / Math.hypot(24, 38);
      sink.part(glass, cx, cy, art.w*scale, art.h*scale, turn + 1.11, 0xffffff, 1,
        194/art.w, 57/art.h, false, cx-12*scale, cy-19*scale, cx+12*scale, cy+19*scale);
    }
  }
  return true;
}
