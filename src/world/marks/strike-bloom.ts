import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// The Queen's dark thornwood, mossy underside and the worn bronze of her wand.
const bark = 0x171a23;
const moss = 0x718269;
const bronze = 0xc8ac79;
const wand = 'field-la7/enemy_la7_the_gloaming_queen_strike';

/** G1 ground detail only. No clock: the live leading edge unfurls the bloom. */
export function bloomStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.card !== 'G1' || it.kind !== 'hazard' || it.form !== 'live' ||
      it.seen === 'spent' || it.mark !== 'cone.front' || card.kind !== 'wedge') return;
  const { inner, outer, angle, arc } = it.part ?? {};
  if (inner === undefined || outer === undefined || angle === undefined || arc === undefined ||
      !(inner >= card.hole && outer > inner && outer <= card.r + 1e-8 && arc > 0 && arc < Math.PI / 2) ||
      !Number.isFinite(angle + card.x + card.y + card.r)) return;

  // Each entire hook, including its dark outline, fits a disc inside the band.
  // Keep a gutter for the parent's fixed rim and a sliver of core on each side.
  const gutter = Math.max(w.point, w.dark + w.pale - n.outsetL, .015);
  const mid = (inner + outer) / 2;
  const step = arc / 4.6;
  const room = Math.min((outer - inner) / 2, mid * Math.sin(arc)) - gutter;
  if (!(room > 0)) return;

  const art = sink.part && frameInfo(wand);
  for (let i = -4; i <= 4; i++) {
    const rank = Math.abs(i);
    const growth = rank === 0 ? 1 : Math.min(1, 5 * outer / card.r - rank);
    const clearance = mid * Math.sin(arc - rank * step) - gutter;
    const size = Math.min(room * growth, clearance, rank ? mid * Math.sin(step / 2) : room);
    if (!(size > Math.max(w.point * 2, .045))) continue;
    const a = angle + i * step;
    const ux = Math.cos(a), uy = Math.sin(a);
    const x = card.x + ux * mid;
    const y = card.y + uy * mid;
    const side = i < 0 ? -1 : 1;
    if (sink.part && art && art.w === 206 && art.h === 320 && !cutting(sink, x, y, size)) {
      // Only the hooked bud below the glove. Its 32 x 58 window has
      // half-diagonal < 34px; mirror the lean away from the centre.
      const px = size / 34;
      sink.part(wand, x, y, side * art.w * px, art.h * px, a - Math.PI/2 + side*.28,
        rank ? 0xa5b9a3 : 0xd2c39e, 1, 188/art.w, 281/art.h, false,
        x - 16*px, y - 29*px, x + 16*px, y + 29*px);
      continue;
    }
    // Local coordinates in units of the enclosing disc. Bend back at the
    // point and leave one hooked spur low on the stem.
    const thorn = (along: number, across: number, length: number, width: number, tilt: number, colour: number) => {
      const u = along * size, v = across * size * side;
      sink.add('tri', x + u * ux - v * uy, y + u * uy + v * ux,
        length * size, width * size, a + side * tilt, colour, 1);
    };
    thorn(-.12, .02, 1.38, .86, .32, bark);
    thorn(.53, .13, .82, .55, -.48, bark);
    thorn(-.27, -.32, .86, .46, -1.12, bark);
    thorn(-.13, .02, .99, .51, .32, moss);
    thorn(.48, .14, .56, .25, -.48, bronze);
    thorn(-.25, -.30, .50, .19, -1.12, bronze);
  }
}
