import type { WorldSink } from '../../contracts/world';

/** Hierarch W3: grit kicked across the marble under the painted gilt flanges.
 * The caller carries this contact through the sweep; only debris spreads here. */
export function reaveLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const spread = t * (2 - t), fade = 1 - t * t;
  const grit = (along: number, across: number, width: number, depth: number, tint: number, alpha: number): void =>
    sink.add('disc', x + along * c - across * s, y + along * s + across * c,
      depth * span, width * span, angle, tint, alpha * fade);
  grit(-0.045, 0, 0.23 + 0.12 * spread, 0.102, 0x77879c, 0.62);
  grit(0.012, -0.12 * spread, 0.175 + 0.1 * spread, 0.077, 0xe2e5ea, 0.78);
  grit(0.06, 0.09 + 0.09 * spread, 0.13, 0.058, 0xfff6df, 0.71);

  // A short fan, not a second sweep edge. Keep the long axis of each
  // sliver on its own flight path and let the shorter ones fall out first.
  const flake = (turn: number, reach: number, length: number, colour: number): void => {
    const a = angle + turn;
    const d = span * (0.085 + reach * spread);
    sink.add('diamond', x + Math.cos(a) * d, y + Math.sin(a) * d,
      span * length * (1 - 0.5 * t), span * 0.072, a, colour, fade * (1 - t * (0.32 - length)));
  };
  flake(-1.08, 0.258, 0.31, 0xeeb04c);
  flake(-0.24, 0.21, 0.22, 0xffdf83);
  flake(0.84, 0.29, 0.26, 0xd99639);
}
