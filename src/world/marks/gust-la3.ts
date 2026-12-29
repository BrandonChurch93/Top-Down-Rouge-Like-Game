import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Bank-Turn Toll (LA3-blighted-mire:135). Lift the grey-green of pool_2 and
// the straw of rush_2 towards mist. The gust owns travel, spacing and fade.
export function gustLA3(sink: WorldSink, x: number, y: number, angle: number,
  span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const curl = seed & 1 ? 1 : -1;
  const lead = .18 + ((seed >>> 1) & 3) * .02;
  // The pool's ragged end trails the pale lip. Keep all four corners
  // inside the puff, even as it turns at the bank.
  const open = !cutting(sink, x, y, span / 2);
  if (open && frameInfo('floor-la3/pool_2')) {
    sink.picture('floor-la3/pool_2', x, y, -.96 * span, curl * .154 * span,
      angle, 0xffffff, alpha * .52, .5, .5);
  } else {
    sink.add('disc', x, y, span * .49, span * .077, angle, 0xa5b4ab, alpha * .52);
  }
  sink.add('disc', x + u * lead - v * curl * .03, y + v * lead + u * curl * .03,
    span * .24, span * .11, angle, 0xd3e3da, alpha * .72);
  if (seed & 4) {
    const px = x - u * .16 + v * curl * .078, py = y - v * .16 - u * curl * .078;
    const turn = angle + curl * .27;
    if (open && frameInfo('floor-la3/rush_2')) {
      sink.picture('floor-la3/rush_2', px, py, .4 * span, curl * .1875 * span, turn, 0xffffff, alpha * .85, .5, .5);
    } else {
      sink.add('box', px, py, span * .29, span * .052, turn, 0xd5bc87, alpha * .85);
    }
  }
}
