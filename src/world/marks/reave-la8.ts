import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

/** Hierarch W3: grit kicked across the marble under the painted gilt flanges.
 * The caller carries this contact through the sweep; only debris spreads here. */
export function reaveLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const spread = t * (2 - t), fade = 1 - t * t;
  const clear = !cutting(sink, x, y, span / 2);
  const gilt = clear && frameInfo('floor-la8/leaf');
  const grit = (along: number, across: number, width: number, depth: number, tint: number, alpha: number): void =>
    sink.add('disc', x + along * c - across * s, y + along * s + across * c,
      depth * span, width * span, angle, tint, alpha * fade);
  if (clear && frameInfo('fx-steel/grit') && frameInfo('fx-steel/dust-2')) {
    // Centre the burst on the strike, not on the sheet's offset pivot.
    const fan = span * (.36 + .32 * spread);
    sink.picture('fx-steel/dust-2', x, y, fan, fan * .69, angle + Math.PI / 2, 0xbad9ff, .78 * fade, .5, .5);
    sink.picture('fx-steel/grit', x, y, fan, fan * .79, angle + .72, 0xc3dbff, fade, .5, .5);
  } else {
    grit(-0.045, 0, 0.23 + 0.12 * spread, 0.102, 0x77879c, 0.62);
    grit(0.012, -0.12 * spread, 0.175 + 0.1 * spread, 0.077, 0xe2e5ea, 0.78);
    grit(0.06, 0.09 + 0.09 * spread, 0.13, 0.058, 0xfff6df, 0.71);
  }

  // A short fan, not a second sweep edge. Keep the long axis of each
  // sliver on its own flight path and let the shorter ones fall out first.
  const flake = (turn: number, reach: number, length: number, colour: number): void => {
    const a = angle + turn;
    const d = span * (0.085 + reach * spread);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const size = span * length * (1 - .5 * t), alpha = fade * (1 - t * (.32 - length));
    if (gilt) sink.picture('floor-la8/leaf', px, py, size, size * 13 / 23, a - .4, 0xffffff, alpha, .5, .5);
    else sink.add('diamond', px, py, size, span * .072, a, colour, alpha);
  };
  flake(-1.08, 0.258, 0.31, 0xeeb04c);
  flake(-0.24, 0.21, 0.22, 0xffdf83);
  flake(0.84, 0.29, 0.26, 0xd99639);
}
