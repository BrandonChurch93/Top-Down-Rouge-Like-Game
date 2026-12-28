import type { WorldSink } from '../../contracts/world';

/** Orb 3 breaks into the spokes of the Warlock's iron halo. The existing
 * danger disk keeps its own warning, perimeter and wall cuts. */
export function cinderBurst(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const iron = 0x210e20, crimson = 0xde1647, flare = 0xff5681, pearl = 0xfff2df;
  const spread = t * (2 - t);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
    const tip = .57 + .22*spread - (i % 2)*.105;
    const root = .17 + .22*spread;
    const length = tip - root;
    const mid = root + length/2;
    const w = (.19 - .07*spread)*r;
    sink.add('tri', x + dx*mid, y + dy*mid, length*r, w, a, iron, 1);
    sink.add('tri', x + dx*mid, y + dy*mid, length*r*.74, w*.54, a, i % 2 ? flare : pearl, 1);
  }

  // Same offset crimson crescents and bright kernel as the flying orb,
  // contracting as the spokes separate rather than leaving a fire pool.
  const core = (.34 - .17*spread)*r;
  const disc = (size: number, colour: number, u = 0, v = 0) =>
    sink.add('disc', x + u*core, y + v*core, size*core, size*core, 0, colour, 1);
  disc(1, iron);
  disc(.86, crimson);
  disc(.69, 0x490d2e, -.09, .08);
  disc(.55, flare, .04, -.04);
  disc(.32, pearl, .12, -.08);
}
