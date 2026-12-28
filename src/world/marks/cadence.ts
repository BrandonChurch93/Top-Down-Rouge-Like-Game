import type { WorldSink } from '../../contracts/world';
import { AURA_CHIME, NEUTRAL } from './numbers';

/** Harmonic Cadence S1. Isolated four-point catches, inside the eight
 * straight faces of the existing aura. The caller supplies the live clock. */
export function cadence(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1) || !Number.isFinite(r + x + y)) return;
  const turn = 2 * Math.PI / AURA_CHIME.sides;
  const edge = Math.cos(turn / 2) - .09;
  for (let i = 0; i < AURA_CHIME.sides; i++) {
    const a = turn * i;
    const ux = Math.cos(a), uy = Math.sin(a);
    // The two chimes answer out of step. No swept rim, even halfway out.
    const lag = i % 2 ? .14 : 0;
    const u = Math.max(0, (t - lag) / (1 - lag));
    const reach = r * (edge - (edge - .58) * (1 - u) ** 2);
    const drift = r * (i % 2 ? -.08 : .08) * u;
    const px = x + ux * reach - uy * drift, py = y + uy * reach + ux * drift;
    const span = r * (.048 + .038 * Math.sin(Math.PI * u));
    const alpha = Math.min(1, (1 - t) * 4) * (t < lag ? .45 : 1);
    cadenceStar(sink, px, py, span, alpha);
  }
}

/** The same Highdawn inlay on the eight faces and on the linked statues. */
export function cadenceStar(sink: WorldSink, x: number, y: number, span: number, alpha: number): void {
  sink.add('diamond', x, y, .52 * span, span, 0, NEUTRAL.outer, alpha);
  sink.add('diamond', x, y, .45 * span, .82 * span, Math.PI / 2, NEUTRAL.outer, alpha);
  sink.add('diamond', x, y, .29 * span, .63 * span, Math.PI / 2, 0xffc05d, alpha);
  sink.add('diamond', x, y, .32 * span, .78 * span, 0, NEUTRAL.aura, alpha);
}
