import type { WorldSink } from '../../contracts/world';

const fault = [[-.44, 0], [-.24, -.069], [-.06, .063], [.21, -.042], [.44, .018]] as const;
const chips = [
  [-.34, 1, .17, 0xe0a357], [-.21, -1, .23, 0x52767b],
  [.02, 1, .25, 0x8cb8b0], [.16, -1, .19, 0xf2c682], [.33, 1, .14, 0xbd8046],
] as const;

// The entire strip breaks at impact. Only the sand and glass move;
// the far end and the later crosswise ridge are separate.
export function hornToss(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const lift = 4*p*(1-p), unit = Math.min(width, depth*.34);
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let i = 1; i < fault.length; i++) {
    const [a, b] = fault[i-1]!, [d, e] = fault[i]!;
    const u = (a+d)*depth/2, v = (b+e)*unit/2;
    const dx = (d-a)*depth, dy = (e-b)*unit;
    sink.add('box', x + u*c - v*s, y + u*s + v*c, Math.hypot(dx, dy) + .036*unit,
      (.135 - .072*p*p)*unit, angle + Math.atan2(dy, dx), 0x271918, 1);
  }
  for (const [along, side, size, colour] of chips) {
    const u = along*depth, v = side*(.078 + .14*lift)*unit;
    const turn = angle + side*(1.1 + (along + .45)*p);
    const h = unit*size*(.72 + .28*lift);
    const px = x + u*c - v*s, py = y + u*s + v*c;
    sink.add('tri', px, py, h, .66*h, turn, 0x14121a, 1);
    sink.add('tri', px, py, .68*h, .36*h, turn, colour, 1);
  }
}
