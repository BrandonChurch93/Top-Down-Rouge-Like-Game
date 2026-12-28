import type { WorldSink } from '../../contracts/world';

// The Hob scatters blackthorn once. Leave clear space between the two
// seed cases for the patch's stripes; neither follows its draining edge.
export function spillLA7(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const roll = still ? 0 : Math.max(0, 1 - 7 * Math.max(0, t)) ** 2;
  const ink = 0x201922;
  function burr(dx: number, dy: number, scale: number, turn: number, shell: number): void {
    const k = scale * r;
    const cx = x + dx * r * (1 - .27 * roll);
    const cy = y + dy * r * (1 - .27 * roll);
    for (let i = 0; i < 4; i++) {
      const a = turn + i * Math.PI / 2 + (i === 1 ? .24 : 0);
      const u = Math.cos(a) * k, v = Math.sin(a) * k;
      // A taper from the husk and a short barb that curls back at its tip.
      sink.add('tri', cx + .58 * u, cy + .58 * v, .73 * k, .40 * k, a + .13, ink, 1);
      sink.add('tri', cx + .78 * u - .17 * v, cy + .78 * v + .17 * u,
        .43 * k, .24 * k, a + 2.04, ink, 1);
    }
    sink.add('disc', cx, cy, .56 * k, .47 * k, turn, ink, 1);
    sink.add('disc', cx - .04 * k, cy - .06 * k, .39 * k, .30 * k, turn, shell, 1);
    sink.add('disc', cx - .13 * k, cy - .16 * k, .17 * k, .08 * k, turn, 0xd3bd85, 1);
  }
  burr(-.21, .11, .33, -.37 + roll, 0x92703b);
  burr(.28, -.16, .24, .49 - .8 * roll, 0x818043);
}
