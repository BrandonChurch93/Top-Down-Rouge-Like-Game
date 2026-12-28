import type { WorldSink } from '../../contracts/world';

// Drift Summon: the crust splits in place under two inward curls of snow.
export function callLA5(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const ink = 0x111626, snow = 0xf2fcff;
  const split = r * Math.min(1, p * 1.4);
  if (split > 0) {
    for (const a of [-2.6, -.52, 1.34]) {
      const dx = split * Math.cos(a), dy = split * Math.sin(a);
      sink.add('tri', x + .19 * dx, y + .19 * dy, .48 * split, .15 * split, a, ink, 1);
      sink.add('tri', x + .33 * dx - .07 * dy, y + .33 * dy + .07 * dx,
        .26 * split, .089 * split, a + .96, ink, 1);
    }
  }

  for (const side of [-1, 1]) {
    const a = 4.6 * p + (side < 0 ? Math.PI : 0);
    const reach = (.72 - .16 * p) * r;
    // Offset each arc towards its tail so the head dips into the drift.
    const cx = x + .09 * r * Math.sin(a), cy = y - .09 * r * Math.cos(a);
    sink.add('sector', cx, cy, reach, reach, a, ink, 1, 1.06, .58);
    sink.add('sector', cx, cy, .91 * reach, .91 * reach, a, 0xa6b9c8, 1, .94, .74);
    sink.add('sector', cx, cy, .89 * reach, .89 * reach, a + .28, snow, 1, .64, .87);
  }
}
