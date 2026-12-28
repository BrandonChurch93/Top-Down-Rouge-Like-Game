import type { WorldSink } from '../../contracts/world';

const rock = 'props-la5/small';
const cleft = 0x102033, blue = 0x538cba, frost = 0xb7e4f6;

// S2: the Matriarch's blue ice clings to a dark, snow-capped crag.
// The caller supplies the centre even in flight, not the prop's foot.
export function dropLA5(sink: WorldSink, x: number, y: number, r: number,
  phase: 'fall' | 'rest' | 'spent' | 'shattered', t: number, alpha: number, cracked: boolean): void {
  if (!(r > 0 && alpha > 0) || !Number.isFinite(x + y + r + t + alpha)) return;
  const p = Math.max(0, Math.min(1, t));
  const a = Math.min(alpha, 1);
  if (phase === 'spent' || phase === 'shattered') {
    // Expiry settles in place. A dive splits the ice away from the core.
    const burst = phase === 'shattered';
    const spread = burst ? p * (2 - p) : 0;
    const size = (burst ? .87 : .61) * (1 - .7 * p) * r;
    sink.picture(rock, x - .14 * r, y + .08 * r, size * 1.3, size * .69, 0, 0x91b9dc, a, .5, .5);
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4 + .35;
      const d = r * (.26 + .055 * i + spread * .39);
      const w = size * (i % 2 ? .46 : .68);
      sink.picture('arena-la5/rim_' + (8 + i % 3), x + Math.cos(angle) * d,
        y + Math.sin(angle) * d * .76, w, w * .55, .22 * Math.sin(angle), 0xc9e3fa, a, .5, .5);
    }
    return;
  }

  sink.picture(rock, x, y, 2 * r, 1.84 * r, 0, 0x91bbdf, a, .5, .5);
  // Broken planes on the lit shoulder; no outline around the collision disk.
  sink.add('tri', x - .26 * r, y - .24 * r, 1.06 * r, .38 * r, -1.06, blue, .81 * a);
  sink.add('tri', x - .34 * r, y - .28 * r, .86 * r, .14 * r, -1.03, frost, .94 * a);
  sink.add('tri', x + .43 * r, y - .14 * r, .81 * r, .28 * r, 2.08, blue, .74 * a);
  sink.add('tri', x + .51 * r, y - .15 * r, .69 * r, .096 * r, 2.06, frost, .9 * a);
  if (phase !== 'rest' || !cracked) return;

  function split(ax: number, ay: number, bx: number, by: number, width: number): void {
    const dx = bx - ax, dy = by - ay;
    const mx = x + (ax + bx) * r / 2, my = y + (ay + by) * r / 2;
    const angle = Math.atan2(dy, dx), length = Math.hypot(dx, dy) * r;
    sink.add('box', mx + .045 * r, my, length, width * r, angle, frost, .86 * a);
    sink.add('box', mx, my, length + .04 * r, width * r, angle, cleft, a);
  }
  split(.16, -.78, -.18, -.09, .116);
  split(-.18, -.09, .12, .04, .115);
  split(.12, .04, -.16, .7, .089);
  split(.12, .04, .62, -.18, .067);
}
