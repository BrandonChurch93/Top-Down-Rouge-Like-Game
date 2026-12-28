import type { WorldSink } from '../../contracts/world';

// Uneven clumps on either side of the puncture, not spokes that could
// masquerade as any of the eight locked Venom Spray directions.
const chips = [
  [-.61, -.18, .16, .095], [-.46, .24, .21, .067], [-.34, -.37, .11, .052],
  [.38, .31, .18, .082], [.58, -.24, .14, .071], [.65, .08, .17, .047],
] as const;

export function smashLA4(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const throwOut = 1 - (1-p)**2;
  const lift = 4*p*(1-p);
  const ink = 0x291c1a, ochre = 0xb27a42, sand = 0xf3cd8a;
  // The floor breaks on frame zero; its lip stays at the lock while
  // fragments lift, tumble and settle back towards the sand.
  sink.add('disc', x, y, .18*r, .066*r, -.14, ink, 1);
  for (const [u, v, height, size] of chips) {
    const d = .21 + .79*throwOut;
    const a = x + r*u*d, b = y + r*(v*d - lift*height);
    const roll = u * (1 + 4*p);
    const w = r*size;
    sink.add('tri', a, b, w*1.46, w, roll, ink, 1-p*p);
    sink.add('tri', a, b-w*.09, w, w*.73, roll, ochre, 1-p*p);
    sink.add('tri', a, b-w*.21, w*.72, w*.32, roll, sand, 1-p*p);
    sink.add('disc', x + r*u*d*.73, y + r*(v*d*.76 - lift*height*.52),
      w*.73, w*.28, Math.atan2(v, u), sand, .84*(1-p));
  }

  // EN24-3: seat the gold ferrule and bone point under venomTail's
  // existing crimson sac at y - .32 L (B2 has a 2 L radius).
  const seat = (.16 + .045*(1-p)**3)*r;
  sink.add('tri', x, y - seat/2, seat + .03*r, .132*r, Math.PI/2, 0x19141a, 1);
  sink.add('tri', x, y - seat/2, seat, .079*r, Math.PI/2, 0xffdf9a, 1);
  sink.add('disc', x, y - seat, .102*r, .064*r, -.18, ink, 1);
  sink.add('disc', x, y - seat, .084*r, .047*r, -.18, 0xcc923c, 1);
}
