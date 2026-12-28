import type { WorldPainter } from '../contracts/world';

/** Sand-Plunge Collapse: loose sand to ride into, not the later breach ring.
 * The neutral circle is already the reach of the rider's centre, not its hull. */
export const burrow: WorldPainter = (item, sink) => {
  const r = item.size;
  if (r <= 0) return;
  const t = item.flags & 4096 ? 0 : item.t; // WorldFlags.reduceMotion
  const turn = Math.PI * 2;
  for (let arm = 0; arm < 3; arm++) {
    const start = turn * (arm / 3 + 0.58 * t);
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const angle = start + 2.65 * u;
      const c = Math.cos(angle), s = Math.sin(angle);
      const reach = r * (0.17 + 0.72 * u);
      const x = item.x + reach * c, y = item.y + reach * s;
      // Tangential brush strokes get further apart as the claws throw sand.
      const long = r * (0.09 + 0.05 * u);
      const short = r * (0.065 - 0.026 * u);
      const tilt = angle + 1.16;
      sink.add('disc', x, y, long, short, tilt, 0xb47e48, 0.83);
      sink.add('disc', x - short * c * 0.46, y - short * s * 0.46,
        long * 0.93, short * 0.64, tilt, i % 3 ? 0xffdf9f : 0xffefc8, 0.97);
      if (i % 2 === 0) {
        const grain = r * (i === 10 ? 0.025 : 0.018);
        const d = i === 10 ? r - grain : reach + short * 1.6;
        sink.add('disc', item.x + d * c, item.y + d * s, grain, grain, 0, 0xffe5aa, 1);
      }
    }
  }
};
