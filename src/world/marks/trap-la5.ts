import type { WorldSink } from '../../contracts/world';

// Hoarfrost Vault: three ice barbs sharing one iron socket on each buried arrow.
const barbs = [
  [-2.72, .43, .22],
  [-.61, .47, .21],
  [-1.74, .49, .25],
] as const;

export function trapLA5(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = still ? .5 : Math.min(1, Math.max(0, t));
  // Strike in the first 120 ms of the three-second patch, then rock once in the snow.
  const fall = Math.min(1, p / .04);
  const recoil = Math.max(0, 1 - (p - .04) / .07) * fall;
  const tilt = .16 * (1 - fall) - .11 * recoil;
  const foot = y + r * (.12 - .17 * (1 - fall * fall) + .05 * recoil);
  const iron = 0x182739;
  sink.add('disc', x, y + .14 * r, .43 * r, .15 * r, -.12, iron, .72);
  for (const [angle, length, width] of barbs) {
    const a = angle + tilt;
    const u = Math.cos(a) * length * r, v = Math.sin(a) * length * r;
    sink.add('tri', x + .5 * u, foot + .5 * v, length * r, width * r, a, iron, 1);
    sink.add('tri', x + .47 * u, foot + .47 * v, length * .69 * r, width * .59 * r, a, 0x689ac2, 1);
    // A narrow facet along one edge, not a glow over the stripes.
    sink.add('tri', x + .49 * u + .057 * v, foot + .49 * v - .057 * u,
      length * .62 * r, width * .27 * r, a + .105, 0xd5ffff, 1);
  }
  sink.add('diamond', x, foot, .34 * r, .29 * r, tilt, iron, 1);
  sink.add('diamond', x, foot - .02 * r, .18 * r, .15 * r, tilt, 0xb2ddff, 1);
}
