import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la6/enemy_la6_marshal_of_ruin_strike';

/** Ruin Cleave contact only. The dispatcher moves the cut around the Marshal. */
export function reaveLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  const tangent = angle + Math.PI / 2;

  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 214 && art.h === 320 && !cutting(sink, x, y, span/2)) {
    // Only the notched steel beyond the hand (119,164)..(209,184).
    // Level the point with the tangent; heat the same bevel from row 177.
    const scale = span/100, w = 45*scale, h = 10*scale;
    const turn = tangent + .06;
    sink.part(strike, x, y, art.w*scale, art.h*scale, turn, 0xffb774, 1,
      164/art.w, 174/art.h, false, x-w, y-h, x+w, y+h);
    sink.part(strike, x, y, art.w*scale, art.h*scale, turn, 0xff781d, .95,
      164/art.w, 174/art.h, true, x-w, y+3*scale, x+w, y+h);
  } else {
    // Tangential heat streak. The dark scale shows through a notch in the hot lip.
    sink.add('disc', x, y, span * .46, span * .085, tangent, 0x402522, .88);
    sink.add('disc', x - dx * .015, y - dy * .015, span * .43, span * .054, tangent, 0xe97532, .94);
    sink.add('disc', x + dx * .04 + dy * .21, y + dy * .04 - dx * .21,
      span * .18, span * .032, tangent - .15, 0xffce75, .95);
    sink.add('disc', x + dx * .039 - dy * .16, y + dy * .039 + dx * .16,
      span * .22, span * .038, tangent + .13, 0xffe5a0, .95);
    sink.add('box', x + dx * .047 + dy * .05, y + dy * .047 - dx * .05,
      span * .065, span * .105, tangent + .42, 0x402522, .96);
  }

  // Two flakes cooling off the edge, not a second blade or a floor glow.
  sink.add('box', x - dx * .14 + dy * .29, y - dy * .14 - dx * .29,
    span * .106, span * .046, tangent - .35, 0xffb354, .91 - .36 * t);
  sink.add('box', x + dx * .16 - dy * .11, y + dy * .16 + dx * .11,
    span * .068, span * .05, tangent + .5, 0xf89843, .83 - .42 * t);
}
