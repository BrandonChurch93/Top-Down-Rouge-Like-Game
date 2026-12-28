import type { WorldSink } from '../../contracts/world';

// Bank-Turn Toll (LA3-blighted-mire:135). Lift the grey-green of pool_2 and
// the straw of rush_2 towards mist. The gust owns travel, spacing and fade.
export function gustLA3(sink: WorldSink, x: number, y: number, angle: number,
  span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const curl = seed & 1 ? 1 : -1;
  const lead = .18 + ((seed >>> 1) & 3) * .02;
  // A tapering wisp and a rolled lip, always inside the original puff.
  sink.add('disc', x, y, span * .49, span * .077, angle, 0xa5b4ab, alpha * .52);
  sink.add('disc', x + u * lead - v * curl * .03, y + v * lead + u * curl * .03,
    span * .24, span * .11, angle, 0xd3e3da, alpha * .72);
  if (seed & 4) {
    sink.add('box', x - u * .16 + v * curl * .078, y - v * .16 - u * curl * .078,
      span * .29, span * .052, angle + curl * .27, 0xd5bc87, alpha * .85);
  }
}
