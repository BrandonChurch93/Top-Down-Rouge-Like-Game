import type { WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import type { PlatesOwn } from '../sim/boss/breaker-la6';
import type { BossFight, Clock } from '../sim/contract/types';

type Floor = { boss: Pick<BossFight, 'own'> | null; clock: Pick<Clock, 'tick'> };

/** After the ash floor, before danger marks. The live B1 patch owns the entire hot interval. */
export function stepPlates(state: Floor, sink: Pick<WorldSink, 'add'> & Pick<PictureSink, 'part'>): void {
  const plates = state.boss?.own['breaker.la6'] as PlatesOwn | undefined;
  if (!plates) return;
  const now = state.clock.tick;
  for (const c of plates.cracks) {
    if (now < c.hotUntil) continue;
    const dx = c.x1 - c.x0, dy = c.y1 - c.y0;
    const length = Math.hypot(dx, dy), r = c.r;
    if (!(length > 0 && r > 0)) continue;
    const u = dx / length, v = dy / length, angle = Math.atan2(dy, dx);
    const box = (x: number, y: number, w: number, h: number, ink: number, alpha = 1, tilt = 0) =>
      sink.add('box', c.x0 + u * x - v * y, c.y0 + v * x + u * y, w, h, angle + tilt, ink, alpha);
    const ready = now >= c.cooledAt;
    const cool = ready ? 1 : (now - c.hotUntil) / (c.cooledAt - c.hotUntil);
    const edge = Math.min(0.14 * r, length * 0.09);
    const mid = length / 2;
    // A fresh clinker loses its umber tint before the pale, baitable lip appears.
    // Crop the Citadel's 760 × 328 basalt in lane space. A rush shortened by
    // the arena wall exposes less paving, not a squeezed or extended crossing.
    const x = (c.x0 + c.x1) / 2, y = (c.y0 + c.y1) / 2;
    const scale = Math.max(length / 760, 2 * r / 328, 1 / 98.534446);
    box(mid, 0, length, 2 * r, 0x846052);
    sink.part?.('floor-la6/base', x, y, 760 * scale, 328 * scale, angle,
      0xc2e3ff, .8, .5, .5, false, x - mid, y - r, x + mid, y + r);
    box(mid, 0, length - edge, 2 * r - edge, 0xbec4c6, cool * .45);
    const rim = c.flash ? 0xfff9df : 0xc8c6b9;
    const count = Math.min(12, Math.max(1, Math.round(length / (1.8 * r))));
    const span = length / count;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * span;
      const side = (i + c.id) % 2 ? 1 : -1;
      // Broken highlights rather than a continuous warning outline. Only the rim
      // brightens at B2 lock; the landing ring is drawn on top, in its own ink.
      if (ready) {
        for (const sign of [-1, 1]) {
          box(x + sign * side * edge * 0.24, sign * (r - edge), span - 1.5 * edge, edge, rim);
        }
      }
      const reach = Math.min(r, span);
      box(x, side * (r - 0.37 * reach), edge * 0.55, 0.68 * reach, 0x39343b, 1, side * 0.32);
      box(x + reach * 0.18, side * (r - 0.69 * reach), edge * 0.4, 0.27 * reach, 0x39343b, 1, side * 0.92);
    }
    if (ready) {
      for (const x of [edge, length - edge]) box(x, 0, edge, 1.33 * r, rim);
    }
  }
}
