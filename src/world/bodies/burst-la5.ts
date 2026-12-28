import type { WorldSink } from '../../contracts/world';

// Landing x/y, lift and tumble in standing-height units. Blunt fractured
// faces stay close to the mine; the long flying crystals are separate shots.
const ice = [
  [-.48, -.08, .15, 1.8, .106], [.42, -.21, .13, -2.2, .093],
  [-.22, .26, .08, -1.3, .088], [.32, .19, .19, 2.4, .118],
  [-.13, -.32, .14, -2.6, .077], [.06, .07, .06, 1.1, .083],
] as const;

export function burstLA5(sink: WorldSink, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  if (!(h > 0 && fade > 0) || !Number.isFinite(x + y + h + t + fade)) return;
  const p = Math.max(0, Math.min(1, t));
  const spread = 1 - (1 - p) ** 3;
  const fall = .29 * (1 - p);
  const ink = 0x090e19, face = tough ? 0xd9dfda : 0x81d5ee;
  const shade = tough ? 0x87949a : 0x326589;
  for (const [dx, dy, lift, spin, size] of ice) {
    const px = x + h * dx * spread;
    const py = y + h * (dy * spread - fall - lift * 4 * p * (1 - p));
    const a = spin * (.35 + p), u = size * h;
    sink.add('box', px, py, 1.45 * u, 1.11 * u, a, ink, fade);
    sink.add('box', px, py, 1.14 * u, .84 * u, a, shade, fade);
    sink.add('tri', px, py, 1.12 * u, .82 * u, a, face, fade);
    sink.add('box', px + .27 * u * Math.sin(a), py - .27 * u * Math.cos(a),
      .81 * u, .17 * u, a, 0xf4ffff, fade);
  }
  // Two bent, riveted lengths of binding, never a closed hoop.
  for (const side of [-1, 1]) {
    const px = x + side * .255 * h * spread;
    const py = y - h * (fall + side * .075 * spread);
    const a = side * (.37 + 1.75 * p);
    for (const end of [-1, 1]) {
      const bend = a + end * .34;
      const bx = px + end * .066 * h * Math.cos(bend);
      const by = py + end * .066 * h * Math.sin(bend);
      sink.add('box', bx, by, .158 * h, .089 * h, bend, ink, fade);
      sink.add('box', bx, by, .131 * h, .053 * h, bend, tough ? 0x272633 : 0x495568, fade);
      sink.add('disc', bx, by, .016 * h, .016 * h, 0, 0xbac3c9, fade);
    }
  }
}
